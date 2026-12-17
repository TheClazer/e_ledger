"""Run every experiment in the paper. Usage: python run_experiments.py [--quick]
Writes CSVs to results/ and figures to figures/."""
import sys, os, json, itertools
from multiprocessing import Pool
import numpy as np, pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from verisource.data import load_plants
from verisource.cbam import Scenario, BENCHMARK, FREE_ALLOC_SHARE
from verisource.experiment import run, POLICIES

QUICK = "--quick" in sys.argv
SEEDS = 20 if QUICK else 100
os.makedirs("results", exist_ok=True); os.makedirs("figures", exist_ok=True)
SEC = lambda d: d.segment_ours != "integrated_major"
POOLS = {"all": None, "secondary": SEC}
LABEL = {"none": "Verify none", "random": "Random", "biggest": "Volume-first", "plugin": "Point-estimate greedy",
         "voi_static": "VOI (no learning)", "verisource": "VeriSource (VOI + learning)", "oracle": "Oracle"}


def job(args):
    tag, pool, K, sc_kw = args
    df, piv, cap = run(seeds=SEEDS, K=K, scenario=Scenario(**sc_kw), pool_filter=POOLS[pool])
    gap = piv["none"] - piv["oracle"]
    ok = gap > 1.0
    out = dict(tag=tag, pool=pool, K=K, **sc_kw, n_seeds=int(ok.sum()))
    for p in POLICIES:
        out[f"cost_{p}_MEUR"] = piv[p].mean() / 1e6
        c = cap[p][ok]
        out[f"captured_{p}"] = c.mean()
        out[f"captured_{p}_se"] = c.std(ddof=1) / np.sqrt(len(c)) if len(c) > 1 else np.nan
    return out


def liability_map():
    d = load_plants()
    rows = []
    for yr in range(2026, 2035):
        for s in (0.8, 0.9, 1.0):
            sc = Scenario(year=yr, direct_share=s)
            dflt = sc.default_cost_per_t()
            for _, r in d.iterrows():
                v = sc.verified_cost_per_t(r.baseline_gei_tco2e_per_t, r.route)
                rows.append(dict(year=yr, direct_share=s, sl=r.sl, route=r.route, state=r.state,
                                 gei=r.baseline_gei_tco2e_per_t, default_eur_t=dflt, verified_eur_t=v,
                                 best="verify" if v < dflt else "default", saving_eur_t=max(0, dflt - v)))
    m = pd.DataFrame(rows)
    m.to_csv("results/liability_map.csv", index=False)
    summ = (m.groupby(["year", "direct_share", "route"])
              .agg(plants=("sl", "size"), default_cheaper=("best", lambda x: (x == "default").sum()),
                   median_default_eur_t=("default_eur_t", "median"), median_verified_eur_t=("verified_eur_t", "median"),
                   median_saving_eur_t=("saving_eur_t", "median")).reset_index())
    summ.to_csv("results/liability_summary.csv", index=False)
    # break-even GEI per route and year (s = 0.9): verified cheaper iff s*g - f*B_r < D(1+m) - f*B_def
    be = []
    for yr in range(2026, 2035):
        sc = Scenario(year=yr)
        for r in ("BF-BOF", "DRI-EAF"):
            g = (sc.default_direct * (1 + sc.markup) - sc.free_share * BENCHMARK[sc.default_benchmark]
                 + sc.free_share * BENCHMARK[r]) / sc.direct_share
            be.append(dict(year=yr, route=r, breakeven_gei=g))
    pd.DataFrame(be).to_csv("results/breakeven.csv", index=False)
    # figure
    fig, ax = plt.subplots(figsize=(7, 4))
    sub = m[(m.direct_share == 0.9) & (m.year.isin([2026, 2030, 2034]))]
    for yr, col in zip([2026, 2030, 2034], ["#1f77b4", "#ff7f0e", "#2ca02c"]):
        s = sub[sub.year == yr]
        ax.scatter(s.gei, s.verified_eur_t, s=10, color=col, alpha=.6, label=f"{yr} verified")
        ax.axhline(s.default_eur_t.iloc[0], color=col, ls="--", lw=1, label=f"{yr} default value")
    ax.set_xlabel("Plant intensity from CCTS gazette (tCO2e/t)"); ax.set_ylabel("CBAM cost (EUR per tonne)")
    ax.set_title("CBAM cost per tonne: verified actual vs default (226 Indian plants)")
    ax.legend(fontsize=7, ncol=2); fig.tight_layout(); fig.savefig("figures/fig_liability.png", dpi=200); plt.close(fig)
    return summ


def plots(res):
    cols = ["random", "biggest", "plugin", "voi_static", "verisource"]
    for pool in ("all", "secondary"):
        s = res[(res.tag == "K") & (res.pool == pool)].sort_values("K")
        fig, ax = plt.subplots(figsize=(6, 3.8))
        for p in cols:
            ax.errorbar(s.K, s[f"captured_{p}"], yerr=s[f"captured_{p}_se"], marker="o", ms=3, capsize=2, label=LABEL[p])
        ax.set_xlabel("Audit slots K"); ax.set_ylabel("Share of oracle savings captured")
        ax.set_title(f"Audit planning, 2026, pool = {pool} plants"); ax.legend(fontsize=7); ax.set_ylim(0, 1.02)
        fig.tight_layout(); fig.savefig(f"figures/fig_K_{pool}.png", dpi=200); plt.close(fig)
    for yr in (2026, 2028):
        s = res[(res.tag == "default") & (res.year == yr)].sort_values("default_direct")
        fig, ax = plt.subplots(figsize=(6, 3.8))
        for p in cols:
            ax.errorbar(s.default_direct, s[f"captured_{p}"], yerr=s[f"captured_{p}_se"], marker="o", ms=3, capsize=2, label=LABEL[p])
        ax.axvline(4.28, color="k", ls=":", lw=1); ax.text(4.25, 0.05, "final 2026 India default", rotation=90, fontsize=7, ha="right")
        ax.set_xlabel("India default value, direct (tCO2e/t), what-if revision"); ax.set_ylabel("Share of oracle savings captured")
        ax.set_title(f"When defaults move toward actual intensities ({yr})"); ax.legend(fontsize=7); ax.set_ylim(-0.05, 1.02)
        fig.tight_layout(); fig.savefig(f"figures/fig_default_{yr}.png", dpi=200); plt.close(fig)


if __name__ == "__main__":
    summ = liability_map()
    jobs = []
    for pool in ("all", "secondary"):
        for K in (1, 3, 5, 8, 12):
            jobs.append(("K", pool, K, dict(year=2026)))
    for yr in (2026, 2028):
        for D in (4.28, 3.8, 3.4, 3.0, 2.8, 2.6):
            jobs.append(("default", "secondary", 5, dict(year=yr, default_direct=D)))
    for s in (0.8, 1.0):
        jobs.append(("sens_direct", "secondary", 5, dict(year=2026, direct_share=s)))
    jobs.append(("sens_bench", "secondary", 5, dict(year=2026, default_benchmark="DRI-EAF")))
    for f in (5000.0, 25000.0):
        jobs.append(("sens_fee", "secondary", 5, dict(year=2026, audit_fee=f)))
    for pr in (60.0, 100.0):
        jobs.append(("sens_price", "secondary", 5, dict(year=2026, price=pr)))
    for yr in (2030, 2034):
        jobs.append(("year", "secondary", 5, dict(year=yr)))
    with Pool(4) as p:
        res = pd.DataFrame(p.map(job, jobs))
    res.to_csv("results/experiments.csv", index=False)
    plots(res)
    print(res[["tag", "pool", "K", "year", "default_direct", "n_seeds", "cost_none_MEUR", "cost_oracle_MEUR"]
              + [f"captured_{p}" for p in ["biggest", "plugin", "voi_static", "verisource"]]].round(3).to_string())

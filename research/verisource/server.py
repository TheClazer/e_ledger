"""VeriSource web app: FastAPI backend that runs the real planner, plus a static frontend in web/.

Run on Windows (from this folder):
    python -m pip install -r requirements.txt
    python server.py
Then open http://127.0.0.1:8000
"""
import os
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from verisource.data import load_plants
from verisource.cbam import Scenario, PARAM_SOURCES, INDIA_DEFAULT_HR_DIRECT
from verisource.session import plan

HERE = os.path.dirname(os.path.abspath(__file__))
PLANTS = load_plants()
app = FastAPI(title="VeriSource")
app.mount("/static", StaticFiles(directory=os.path.join(HERE, "web")), name="static")
app.mount("/figures", StaticFiles(directory=os.path.join(HERE, "figures")), name="figures")

SEG_LABEL = {"secondary_dri_mixed": "Secondary and DRI-based", "integrated_major": "Integrated majors (blast furnace)",
             "gas_dri": "Gas-based DRI"}
POLICY_LABEL = {"none": "Audit nobody", "random": "Random audits", "biggest": "Biggest suppliers first",
                "plugin": "Point-estimate greedy", "voi_static": "VOI without learning", "verisource": "VeriSource",
                "oracle": "Perfect information"}


class ScenarioIn(BaseModel):
    year: int = Field(2026, ge=2026, le=2034)
    price: float = Field(75.32, gt=0, le=500)
    direct_share: float = Field(0.9, ge=0.5, le=1.0)
    default_benchmark: str = "BF-BOF"
    audit_fee: float = Field(15000, ge=0, le=500000)
    default_direct: float = Field(INDIA_DEFAULT_HR_DIRECT, ge=1.0, le=8.0)
    ccts_price: float = Field(0.0, ge=0, le=300)


class Article9In(BaseModel):
    year: int = Field(2026, ge=2026, le=2034)
    price: float = Field(75.32, gt=0, le=500)
    direct_share: float = Field(0.9, ge=0.5, le=1.0)
    stringency: float = Field(1.0, ge=0.5, le=1.0)
    ccts_price: float = Field(8.0, ge=0, le=300)


class PlanIn(ScenarioIn):
    segments: list[str] = ["secondary_dri_mixed"]
    states: list[str] = []
    n: int = Field(30, ge=5, le=80)
    seed: int = Field(7, ge=0, le=100000)
    K: int = Field(5, ge=0, le=20)
    demand_share: float = Field(0.5, ge=0.05, le=0.95)


def scenario(s: ScenarioIn, year=None):
    if s.default_benchmark not in ("BF-BOF", "DRI-EAF"):
        raise HTTPException(400, "default_benchmark must be BF-BOF or DRI-EAF")
    return Scenario(year=year or s.year, price=s.price, direct_share=s.direct_share, default_benchmark=s.default_benchmark,
                    audit_fee=s.audit_fee, default_direct=s.default_direct, ccts_price=s.ccts_price)


def clean(df):
    return df.replace({np.nan: None}).to_dict(orient="records")


@app.get("/")
def index():
    return FileResponse(os.path.join(HERE, "web", "index.html"))


@app.get("/api/meta")
def meta():
    counts = PLANTS.segment_ours.value_counts().to_dict()
    return dict(plants=len(PLANTS), routes=PLANTS.route.value_counts().to_dict(),
                segments=[dict(id=k, label=SEG_LABEL.get(k, k), count=int(v)) for k, v in counts.items()],
                states=sorted(PLANTS.state.unique().tolist()), defaults=PlanIn().model_dump(),
                policy_labels=POLICY_LABEL)


@app.post("/api/plan")
def run_plan(p: PlanIn):
    cand = PLANTS[PLANTS.segment_ours.isin(p.segments)] if p.segments else PLANTS
    if p.states:
        cand = cand[cand.state.isin(p.states)]
    if len(cand) < 3:
        raise HTTPException(400, f"Only {len(cand)} plants match these filters. Widen the plant types or states.")
    rng = np.random.default_rng(p.seed)
    idx = rng.choice(cand.index.values, size=min(p.n, len(cand)), replace=False)
    sc = scenario(p)
    r = plan(idx, sc, p.K, demand_share=p.demand_share, seed=p.seed)
    pl = r["plan"]
    # cost trajectory of this pool, 2026 to 2034, for the same settings
    traj = []
    for y in range(2026, 2035):
        s2 = scenario(p, y)
        tg = PLANTS.set_index("registration").loc[pl.registration, "target_2026_27_tco2e_per_t"].values
        v = [s2.verified_cost_per_t(g, rt, t) for g, rt, t in zip(pl.baseline_gei_tco2e_per_t, pl.route, tg)]
        traj.append(dict(year=y, default=s2.default_cost_per_t(), verified_median=float(np.median(v)),
                         verified_p10=float(np.percentile(v, 10)), verified_p90=float(np.percentile(v, 90))))
    c = r["compare"]
    gap = c["none"] - c["oracle"]
    return dict(demand_t=r["Q"], default_eur_t=r["default_eur_t"], pool_size=len(idx), candidates=len(cand),
                log=clean(r["log"]), plan=clean(pl), compare=c,
                captured=(c["none"] - c["verisource"]) / gap if gap > 1 else None, trajectory=traj)


@app.post("/api/plants")
def plant_map(s: ScenarioIn):
    sc = scenario(s)
    m = PLANTS[["registration", "entity_name", "state", "route", "segment_ours", "baseline_output_t", "baseline_gei_tco2e_per_t",
                "target_2026_27_tco2e_per_t"]].copy()
    m["verified_eur_t"] = [sc.verified_cost_per_t(g, rt, t) for g, rt, t in
                           zip(m.baseline_gei_tco2e_per_t, m.route, m.target_2026_27_tco2e_per_t)]
    d = sc.default_cost_per_t()
    return dict(default_eur_t=d, plants=clean(m), default_cheaper=int((m.verified_eur_t >= d).sum()))


@app.post("/api/article9")
def article9(a: Article9In):
    g = PLANTS.baseline_gei_tco2e_per_t.values; T = PLANTS.target_2026_27_tco2e_per_t.values * a.stringency
    rt = PLANTS.route.values; w = PLANTS.baseline_output_t.values

    def at(pc):
        base = Scenario(year=a.year, price=a.price, direct_share=a.direct_share)
        sc = Scenario(year=a.year, price=a.price, direct_share=a.direct_share, ccts_price=pc)
        gross = np.array([base.verified_cost_per_t(x, r) for x, r in zip(g, rt)])
        net = np.array([sc.verified_cost_per_t(x, r, t) for x, r, t in zip(g, rt, T)])
        paid = pc * np.maximum(0, g - T)
        return gross, net, paid

    curve = []
    for pc in np.linspace(0, 120, 41):
        gross, net, paid = at(pc)
        curve.append(dict(ccts=float(pc), share=float(((gross - net) * w).sum() / (gross * w).sum())))
    gross, net, paid = at(a.ccts_price)
    plants = PLANTS[["registration", "entity_name", "state", "route"]].copy()
    plants["gei"] = g; plants["target"] = T; plants["gross"] = gross; plants["net"] = net; plants["india_paid"] = paid
    lo, hi = 0.0, 5000.0
    for _ in range(50):
        mid = (lo + hi) / 2; gr, nt, _ = at(mid)
        lo, hi = (mid, hi) if ((gr - nt) * w).sum() / (gr * w).sum() < 0.5 else (lo, mid)
    return dict(curve=curve, retained_share=float(((gross - net) * w).sum() / (gross * w).sum()),
                gross_eur_t=float((gross * w).sum() / w.sum()), net_eur_t=float((net * w).sum() / w.sum()),
                india_paid_eur_t=float((paid * w).sum() / w.sum()), median_gap=float(np.median((g - T) / g)),
                price_for_half=round(hi, 1) if hi < 4999 else None, inr_per_eur=100.751, plants=clean(plants))


@app.get("/api/evidence")
def evidence():
    out = {}
    for name in ["liability_summary", "breakeven", "contract_summary"]:
        f = os.path.join(HERE, "results", name + ".csv")
        if os.path.exists(f):
            out[name] = clean(pd.read_csv(f))
    return out


@app.get("/api/sources")
def sources():
    return dict(params=PARAM_SOURCES, plants="Gazette of India G.S.R. 517(E), 26 June 2026: draft GEI targets, iron and steel sector "
                "(255 plants). Plant type labels are ours, from names and intensity clusters.")


if __name__ == "__main__":
    import threading, webbrowser
    import uvicorn
    print("VeriSource running at http://127.0.0.1:8000  (Ctrl+C to stop)")
    threading.Timer(1.5, lambda: webbrowser.open("http://127.0.0.1:8000")).start()
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="warning")

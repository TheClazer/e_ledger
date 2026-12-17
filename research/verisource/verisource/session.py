"""One planning session, used by the app and the command line tool."""
import copy
import numpy as np
import pandas as pd
from .data import load_plants, design_matrix
from .belief import Belief
from .planner import Problem, run_policy, _voi, allocate


def plan(pool_idx, scenario, K, demand_share=0.5, cap_share=0.05, cap_max=30000, seed=0):
    plants = load_plants()
    states = sorted(plants.state.unique()); segments = sorted(plants.segment_ours.unique())
    pool = plants.loc[pool_idx].reset_index(drop=True)
    pool["entity_name"] = pool.entity_name.fillna("")
    train = plants.drop(index=pool_idx)
    caps = np.minimum(cap_share * pool.baseline_output_t.values, cap_max)
    Q = demand_share * caps.sum()
    prob = Problem(pool, scenario, Q, caps)
    X = design_matrix(pool, states, segments)
    belief = Belief(train, states, segments)
    rng = np.random.default_rng(seed)
    # step-by-step audit log
    known = np.full(len(pool), prob.d); chosen = []; log = []
    for step in range(K):
        mu, sd = belief.predictive(X)
        v = np.array([-np.inf if i in chosen else _voi(prob, known, i, mu[i], sd[i], rng) for i in range(len(pool))])
        i = int(np.argmax(v))
        if v[i] <= 0:
            break
        g = prob.true_g[i]
        lo, hi = np.exp(mu[i] - 1.645 * sd[i]), np.exp(mu[i] + 1.645 * sd[i])
        log.append(dict(step=step + 1, plant=pool.registration[i], name=pool.entity_name[i] if isinstance(pool.entity_name[i], str) else "",
                        state=pool.state[i], route=pool.route[i], capacity_t=round(caps[i]),
                        predicted_gei=round(float(np.exp(mu[i])), 2), band_90=f"{lo:.2f} to {hi:.2f}",
                        expected_value_eur=round(float(v[i])), revealed_gei=round(float(g), 3)))
        chosen.append(i); known[i] = prob.verified_cost(i, g); belief.observe(X[i], np.log(g))
    total, qty, c = prob.total_cost(chosen)
    plan_df = pool[["registration", "entity_name", "state", "route", "baseline_gei_tco2e_per_t"]].copy()
    plan_df["capacity_t"] = caps.round(); plan_df["buy_t"] = qty.round()
    plan_df["audited"] = [i in chosen for i in range(len(pool))]
    plan_df["declare"] = ["actual" if (i in chosen and c[i] < prob.d) else "default" for i in range(len(pool))]
    plan_df["cbam_eur_per_t"] = c.round(1)
    plan_df["cbam_cost_eur"] = (c * qty).round()
    comp = {}
    for p in ["none", "random", "biggest", "plugin", "voi_static", "oracle"]:
        ch = run_policy(p, prob, K, belief=copy.deepcopy(Belief(train, states, segments)), X=X, rng=np.random.default_rng(seed))
        comp[p] = prob.total_cost(ch)[0]
    comp["verisource"] = total
    return dict(Q=Q, default_eur_t=prob.d, log=pd.DataFrame(log), plan=plan_df, compare=comp)

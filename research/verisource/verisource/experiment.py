import copy
import numpy as np
import pandas as pd
from .data import load_plants, design_matrix
from .belief import Belief
from .cbam import Scenario
from .planner import Problem, run_policy

POLICIES = ["none", "random", "biggest", "plugin", "voi_static", "verisource", "oracle"]


def make_instance(plants, rng, N=30, pool_filter=None, cap_share=0.05, cap_max=30000, q_frac=0.5):
    cand = plants if pool_filter is None else plants[pool_filter(plants)]
    idx = rng.choice(cand.index.values, size=N, replace=False)
    pool = plants.loc[idx].reset_index(drop=True)
    train = plants.drop(index=idx)
    caps = np.minimum(cap_share * pool.baseline_output_t.values, cap_max)
    Q = q_frac * caps.sum()
    return pool, train, caps, Q


def run(seeds=200, N=30, K=5, scenario=None, pool_filter=None, policies=POLICIES, **kw):
    plants = load_plants()
    states = sorted(plants.state.unique())
    segments = sorted(plants.segment_ours.unique())
    sc = scenario or Scenario()
    rows = []
    for s in range(seeds):
        rng = np.random.default_rng(s)
        pool, train, caps, Q = make_instance(plants, rng, N=N, pool_filter=pool_filter, **kw)
        prob = Problem(pool, sc, Q, caps)
        X = design_matrix(pool, states, segments)
        base_belief = Belief(train, states, segments)
        for p in policies:
            b = copy.deepcopy(base_belief)
            chosen = run_policy(p, prob, K, belief=b, X=X, rng=np.random.default_rng(1000 + s))
            cost = prob.total_cost(chosen)[0]
            rows.append(dict(seed=s, policy=p, cost=cost, n_audits=len(chosen), Q=Q))
    df = pd.DataFrame(rows)
    piv = df.pivot(index="seed", columns="policy", values="cost")
    gap = (piv["none"] - piv["oracle"]).clip(lower=1e-9)
    captured = {p: ((piv["none"] - piv[p]) / gap) for p in policies}
    return df, piv, pd.DataFrame(captured)

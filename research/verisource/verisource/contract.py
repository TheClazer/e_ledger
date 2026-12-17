"""Multi-year supply contracts, 2026 to 2034.

The exporter fixes a tonnage split across suppliers for the whole contract. A myopic buyer ranks suppliers by
their 2026 CBAM cost; a horizon-aware buyer ranks them by discounted 2026-2034 cost. Both assume the chosen
suppliers are verified (verification beats the default for almost every plant, see the liability map).
"""
import numpy as np
from .cbam import Scenario
from .planner import allocate

YEARS = list(range(2026, 2035))


def cost_matrix(pool, base_kw=None):
    base_kw = base_kw or {}
    C = np.zeros((len(YEARS), len(pool)))
    for t, y in enumerate(YEARS):
        sc = Scenario(year=y, **base_kw)
        d = sc.default_cost_per_t()
        C[t] = [min(d, sc.verified_cost_per_t(g, r)) for g, r in zip(pool.baseline_gei_tco2e_per_t, pool.route)]
    return C


def evaluate(pool, caps, Q, rate=0.08, base_kw=None):
    C = cost_matrix(pool, base_kw)
    disc = np.array([(1 + rate) ** -t for t in range(len(YEARS))])
    npv_per_t = disc @ C
    _, q_myopic = allocate(C[0], caps, Q)
    _, q_horizon = allocate(npv_per_t, caps, Q)
    yearly_best = sum(disc[t] * allocate(C[t], caps, Q)[0] for t in range(len(YEARS)))
    return dict(myopic=float(npv_per_t @ q_myopic), horizon=float(npv_per_t @ q_horizon), resource_yearly=yearly_best,
                overlap=float(np.minimum(q_myopic, q_horizon).sum() / Q))

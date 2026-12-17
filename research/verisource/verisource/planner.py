"""Verification and sourcing policies.

Decision per year: which K supplier installations to audit (verify actual emissions), then how many
tonnes to buy from each supplier to meet demand Q at least total CBAM cost plus audit fees.
Unverified suppliers must declare the default value, so their cost is known. Verified suppliers
declare min(actual, default) cost.
"""
import numpy as np


def allocate(costs, caps, Q):
    """Fractional knapsack: fill demand Q from cheapest per-tonne cost. Returns (total, qty)."""
    order = np.argsort(costs, kind="stable")
    qty = np.zeros(len(costs))
    left = Q
    for i in order:
        take = min(caps[i], left)
        qty[i] = take
        left -= take
        if left <= 1e-9:
            break
    if left > 1e-6:
        raise ValueError("demand exceeds pool capacity")
    return float(costs @ qty), qty


class Problem:
    def __init__(self, pool, scenario, Q, caps):
        self.pool, self.sc, self.Q, self.caps = pool, scenario, Q, caps
        self.d = scenario.default_cost_per_t()
        self.routes = pool.route.values
        self.true_g = pool.baseline_gei_tco2e_per_t.values
        self.targets = pool.target_2026_27_tco2e_per_t.values if "target_2026_27_tco2e_per_t" in pool else [None] * len(pool)

    def verified_cost(self, i, g):
        return min(self.d, self.sc.verified_cost_per_t(g, self.routes[i], self.targets[i]))

    def total_cost(self, verified, gvals=None):
        g = self.true_g if gvals is None else gvals
        c = np.full(len(self.pool), self.d)
        for i in verified:
            c[i] = self.verified_cost(i, g[i])
        tot, qty = allocate(c, self.caps, self.Q)
        return tot + self.sc.audit_fee * len(verified), qty, c


def _voi(prob, known_costs, i, mu, sd, rng, n=256):
    """Expected cost reduction from auditing i, given current known per-tonne costs."""
    base, _ = allocate(known_costs, prob.caps, prob.Q)
    g = np.exp(mu + sd * rng.standard_normal(n))
    out = 0.0
    c = known_costs.copy()
    for gk in g:
        c[i] = prob.verified_cost(i, gk)
        out += base - allocate(c, prob.caps, prob.Q)[0]
    return out / n - prob.sc.audit_fee


def run_policy(name, prob, K, belief=None, X=None, rng=None):
    n = len(prob.pool)
    rng = rng or np.random.default_rng(0)
    known = np.full(n, prob.d)
    chosen = []
    if name == "none" or K == 0:
        return chosen
    if name == "random":
        return list(rng.choice(n, size=min(K, n), replace=False))
    if name == "biggest":
        return list(np.argsort(-prob.caps, kind="stable")[:K])
    if name == "all":
        return list(range(n))
    if name == "oracle":
        for _ in range(K):
            best, bi = 0.0, None
            cur = prob.total_cost(chosen)[0]
            for i in range(n):
                if i in chosen:
                    continue
                gain = cur - prob.total_cost(chosen + [i])[0]
                if gain > best:
                    best, bi = gain, i
            if bi is None:
                break
            chosen.append(bi)
        return chosen
    mu, sd = belief.predictive(X)
    if name == "plugin":
        # point estimate, no uncertainty, no learning
        sav = np.array([(prob.d - prob.verified_cost(i, np.exp(mu[i]))) * prob.caps[i] for i in range(n)])
        order = [i for i in np.argsort(-sav, kind="stable") if sav[i] * 1.0 > prob.sc.audit_fee]
        return order[:K]
    if name == "voi_static":
        v = np.array([_voi(prob, known, i, mu[i], sd[i], rng) for i in range(n)])
        return [i for i in np.argsort(-v, kind="stable") if v[i] > 0][:K]
    if name == "verisource":
        for _ in range(K):
            mu, sd = belief.predictive(X)
            v = np.array([-np.inf if i in chosen else _voi(prob, known, i, mu[i], sd[i], rng) for i in range(n)])
            i = int(np.argmax(v))
            if v[i] <= 0:
                break
            chosen.append(i)
            g = prob.true_g[i]                      # the audit reveals the plant's real intensity
            known[i] = prob.verified_cost(i, g)
            belief.observe(X[i], np.log(g))
        return chosen
    raise ValueError(name)

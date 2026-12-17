"""Check the greedy sourcing fill against scipy's LP solver on random instances. python tests_optimiser.py"""
import numpy as np
from scipy.optimize import linprog
from verisource.planner import allocate
rng = np.random.default_rng(0); worst = 0.0
for t in range(500):
    n = rng.integers(3, 40); c = rng.uniform(0, 400, n); u = rng.uniform(100, 30000, n); Q = rng.uniform(0.1, 0.95) * u.sum()
    g, _ = allocate(c, u, Q)
    r = linprog(c, A_eq=np.ones((1, n)), b_eq=[Q], bounds=list(zip(np.zeros(n), u)), method="highs")
    worst = max(worst, abs(g - r.fun) / max(r.fun, 1))
print(f"500 random instances, worst relative gap vs LP solver: {worst:.2e}")

"""How well do public facts predict a plant's intensity? 10-fold cross-validation. python run_belief_check.py"""
import numpy as np, pandas as pd, json
from verisource.data import load_plants, design_matrix
from verisource.belief import Belief
d = load_plants(); states = sorted(d.state.unique()); segs = sorted(d.segment_ours.unique())
rng = np.random.default_rng(0); folds = rng.permutation(len(d)) % 10
pred = np.zeros(len(d)); sd = np.zeros(len(d))
for k in range(10):
    tr, te = d[folds != k], d[folds == k]
    b = Belief(tr, states, segs); mu, s = b.predictive(design_matrix(te, states, segs))
    pred[folds == k], sd[folds == k] = mu, s
g = d.baseline_gei_tco2e_per_t.values; gh = np.exp(pred)
naive = np.exp(np.mean(np.log(g)))
out = dict(mae=float(np.mean(np.abs(g - gh))), mae_naive=float(np.mean(np.abs(g - naive))),
           r2_log=float(1 - np.sum((np.log(g) - pred) ** 2) / np.sum((np.log(g) - np.log(g).mean()) ** 2)),
           coverage90=float(np.mean(np.abs(np.log(g) - pred) <= 1.645 * sd)))
json.dump(out, open("results/belief_check.json", "w"), indent=1); print(out)

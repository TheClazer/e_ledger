"""Bayesian linear model of log plant intensity from public attributes.

Prior is fitted on plants OUTSIDE the candidate pool (no leakage). Inside the pool the posterior is
updated each time an audit reveals a plant's true intensity, so one audit also sharpens the
estimate for plants that share its segment or state.
"""
import numpy as np
from .data import design_matrix


class Belief:
    def __init__(self, train_df, states, segments, prior_var=1.0):
        self.states, self.segments = states, segments
        X = design_matrix(train_df, states, segments)
        y = train_df.log_gei.values
        p = X.shape[1]
        # empirical Bayes noise level from a ridge fit
        lam = 1.0 / prior_var
        w = np.linalg.solve(X.T @ X + lam * np.eye(p), X.T @ y)
        resid = y - X @ w
        self.s2 = float(resid.var() * len(y) / max(len(y) - p, 1))
        S0inv = np.eye(p) / prior_var
        self.Sinv = S0inv + X.T @ X / self.s2
        self.b = X.T @ y / self.s2
        self._refresh()

    def _refresh(self):
        self.S = np.linalg.inv(self.Sinv)
        self.m = self.S @ self.b

    def observe(self, x, y):
        self.Sinv = self.Sinv + np.outer(x, x) / self.s2
        self.b = self.b + x * y / self.s2
        self._refresh()

    def predictive(self, X):
        mu = X @ self.m
        var = np.einsum("ij,jk,ik->i", X, self.S, X) + self.s2
        return mu, np.sqrt(var)

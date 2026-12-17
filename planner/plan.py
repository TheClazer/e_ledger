"""E-Ledger sourcing planner (runs inside a processor's node).

Question: an EU buyer orders T tonnes of galvanised coil. Which hot-rolled coil should the processor buy,
and how much from each offer, to keep coil cost plus EU CBAM cost lowest?

Rules that make it a real decision and not a sort:
- Coil with a proven figure (its supplier's claim proof checked at the registry) lets the output lot
  carry a proven intensity: own registered intensity + yield-weighted input intensity.
- Coil without one (a trader off the ledger) has no proof, so the whole export falls back to the
  EU default value with its mark-up (binary switch y).
- Offers are capped by the tonnes each supplier proved it holds.
- Optional maxI: a buyer's ceiling on the output intensity (forces proven coil).

Mixed-integer linear program solved with HiGHS. Input and output are JSON on stdin and stdout.
"""
import json
import sys
import time

import highspy


def cbam_eur(cb, T, gi_intensity=None):
    """EUR owed on T tonnes: default mode when gi_intensity is None, else proven."""
    e = cb["defaultE"] if gi_intensity is None else cb["directShare"] * gi_intensity
    return cb["priceEur"] * max(0.0, e - cb["benchmarkFree"]) * T


def evaluate(prob, qty):
    """Cost of any purchase plan under the same rules (used for the baselines)."""
    T, cb, offers = prob["tonnesOut"], prob["cbam"], prob["offers"]
    coil = sum(q * o["priceInrPerT"] for q, o in zip(qty, offers))
    unproven = any(q > 1e-9 and not o["proven"] for q, o in zip(qty, offers))
    gi = None if unproven else prob["ownI"] + sum(q * o["I"] for q, o in zip(qty, offers) if q > 0) / T
    eur = cbam_eur(cb, T, gi)
    return {"coilInr": coil, "cbamEur": eur, "cbamInr": eur * cb["inrPerEur"], "totalInr": coil + eur * cb["inrPerEur"],
            "mode": "default value" if unproven else "proven", "giIntensity": gi}


def cheapest_coil(prob):
    """What a buyer does without the ledger: fill the order from the lowest coil price."""
    need, qty = prob["tonnesOut"] * prob["yield"], [0.0] * len(prob["offers"])
    for i in sorted(range(len(prob["offers"])), key=lambda i: prob["offers"][i]["priceInrPerT"]):
        take = min(prob["offers"][i]["available"], need)
        qty[i], need = take, need - take
        if need <= 1e-9:
            break
    return qty if need <= 1e-6 else None


def solve(prob):
    T, cb = prob["tonnesOut"], prob["cbam"]
    offers = [o for o in prob["offers"] if o.get("available", 0) > 0]
    prob = {**prob, "offers": offers}
    need, n = T * prob["yield"], len(offers)
    h = highspy.Highs()
    h.setOptionValue("output_flag", False)
    inf = highspy.kHighsInf
    # variables: x_0..x_{n-1} tonnes bought, y default-mode switch, z proven CBAM EUR
    for o in offers:
        h.addVar(0.0, float(o["available"]))
    h.addVar(0.0, 1.0)
    h.addVar(0.0, inf)
    Y, Z = n, n + 1
    h.changeColIntegrality(Y, highspy.HighsVarType.kInteger)
    inr = cb["inrPerEur"]
    for i, o in enumerate(offers):
        h.changeColCost(i, float(o["priceInrPerT"]))
    h.changeColCost(Y, inr * cbam_eur(cb, T, None))
    h.changeColCost(Z, inr)
    # mass: coil bought = output x yield
    h.addRow(need, need, n, list(range(n)), [1.0] * n)
    # unproven coil only if the switch is on
    for i, o in enumerate(offers):
        if not o["proven"]:
            h.addRow(-inf, 0.0, 2, [i, Y], [1.0, -float(o["available"])])
    # z >= price*(share*(ownI*T + sum x_i I_i) - bFree*T) - M*y
    proven = [i for i, o in enumerate(offers) if o["proven"]]
    p, s = cb["priceEur"], cb["directShare"]
    Imax = max([offers[i]["I"] for i in proven], default=0.0)
    M = p * s * (prob["ownI"] * T + need * Imax) + 1.0
    rhs = p * s * prob["ownI"] * T - p * cb["benchmarkFree"] * T
    idx = proven + [Y, Z]
    val = [-p * s * offers[i]["I"] for i in proven] + [M, 1.0]
    h.addRow(rhs, inf, len(idx), idx, val)
    if prob.get("maxI") is not None:
        h.changeColBounds(Y, 0.0, 0.0)
        h.addRow(-inf, (prob["maxI"] - prob["ownI"]) * T, len(proven), proven, [offers[i]["I"] for i in proven])
    t0 = time.perf_counter()
    h.run()
    ms = (time.perf_counter() - t0) * 1000
    st = h.modelStatusToString(h.getModelStatus())
    if st != "Optimal":
        return {"status": st, "summary": f"no plan: {st.lower()} (not enough coil, or the ceiling cannot be met)", "buy": [], "solveMs": ms}
    sol = h.getSolution().col_value
    qty = [round(sol[i], 3) for i in range(n)]
    best = evaluate(prob, qty)
    base_q = cheapest_coil(prob)
    base = evaluate(prob, base_q) if base_q else None
    buy = [{"supplier": o["supplier"], "key": o.get("key"), "tonnes": q, "priceInrPerT": o["priceInrPerT"],
            "proven": o["proven"], "I": o.get("I")} for o, q in zip(offers, qty)]
    lines = ", ".join(f"{b['tonnes']:g} t from {b['supplier']}" for b in buy if b["tonnes"] > 0)
    save = (base["totalInr"] - best["totalInr"]) if base else None
    summary = f"buy {lines}; export at {best['mode']}" + (f" {best['giIntensity']:.4f} t/t" if best["giIntensity"] else "")
    if save is not None:
        summary += f"; Rs {save / 1e5:,.2f} lakh below buying the cheapest coil"
    return {"status": st, "solveMs": round(ms, 2), "buy": buy, "plan": best, "cheapestCoil": base,
            "saveInr": save, "saveInrPerT": (save / T) if save is not None else None, "summary": summary,
            "cbamPerT": {"defaultEur": cbam_eur(cb, 1, None), "planEur": best["cbamEur"] / T}}


if __name__ == "__main__":
    import os
    problem = json.load(sys.stdin)
    # HiGHS (1.16 and later) prints a banner on the C-level stdout when a solver is created, before
    # output_flag can be set. Send fd 1 to stderr while solving so stdout carries only the JSON answer.
    sys.stdout.flush()
    saved = os.dup(1)
    os.dup2(2, 1)
    try:
        answer = solve(problem)
    finally:
        sys.stdout.flush()
        os.dup2(saved, 1)
        os.close(saved)
    print(json.dumps(answer))

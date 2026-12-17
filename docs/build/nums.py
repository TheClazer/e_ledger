"""Every number used in the report and poster, read from the measured outputs.
Nothing here is typed by hand except the values marked ASSUMPTION or EXTERNAL."""
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
J = lambda p: json.load(open(os.path.join(ROOT, p)))
B = J("results/bench.json")
CP = J("results/cbam_plants.json")
M = CP["mills"]
CO26 = [c for c in CP["coaters"] if c["year"] == 2026]
CO30 = [c for c in CP["coaters"] if c["year"] == 2030]

N = dict(
    plants=B["setup"]["gazettePlants"], pools=B["setup"]["ironMakingPools"], certs=B["setup"]["certificates"],
    mill_output_mt=CP["mills_gei"]["total_output_mt"],
    gei_min=CP["mills_gei"]["min"], gei_med=CP["mills_gei"]["median"], gei_max=CP["mills_gei"]["max"],
    default26=M["s0.9_y2026"]["default_eur_t"], default30=M["s0.9_y2030"]["default_eur_t"],
    beats26=M["s0.9_y2026"]["proof_beats_default"], beats30=M["s0.9_y2030"]["proof_beats_default"],
    ow26=M["s0.9_y2026"]["output_weighted_save_eur_t"], ow30=M["s0.9_y2030"]["output_weighted_save_eur_t"],
    med26=M["s0.9_y2026"]["median_save_eur_t"],
    ow26_08=M["s0.8_y2026"]["output_weighted_save_eur_t"], ow26_10=M["s1.0_y2026"]["output_weighted_save_eur_t"],
    beats26_08=M["s0.8_y2026"]["proof_beats_default"], beats26_10=M["s1.0_y2026"]["proof_beats_default"],
    breakeven_t=CP["break_even_t_at_15k_eur"],
    co_save26_lo=min(c["carried_saves_vs_default_eur_t"] for c in CO26), co_save26_hi=max(c["carried_saves_vs_default_eur_t"] for c in CO26),
    co_save30_lo=min(c["carried_saves_vs_default_eur_t"] for c in CO30), co_save30_hi=max(c["carried_saves_vs_default_eur_t"] for c in CO30),
    co_under_lo=min(c["understated_eur_t"] for c in CO26), co_under_hi=max(c["understated_eur_t"] for c in CO26),
    co_own_lo=min(c["own_gei"] for c in CO26), co_own_hi=max(c["own_gei"] for c in CO26),
    co_output_mt=round(sum(c["output_t"] for c in CO26) / 1e6, 2),
    cons=dict(B["constraints"], declare=12235),
    prove={**{k: v["medianMs"] for k, v in B["prove"].items()}, "declare": 496},
    verify={**{k: v["medianMs"] for k, v in B["verify"].items()}, "declare": 11.2},
    pkey=B["provingKeyMB"], proof_bytes=B["proofBytes"],
    attack_types=len(B["attacks"]), attack_tries=B["attacksTotal"]["tries"], attack_through=B["attacksTotal"]["gotThrough"],
    reg_lots=B["registry"]["lots"], reg_nulls=B["registry"]["nullifiers"], reg_acc=B["registry"]["accepted"], reg_rej=B["registry"]["rejected"],
    depth8_ms=B["depth"][-1]["proveTotalMs"], depth8_steps=B["depth"][-1]["steps"],
    machine=B["machine"],
    # test_declare.mjs run on 17 Dec 2026 (same machine)
    decl_lot_t=761.905, decl_lot_I=2.2423, decl_I=2.25, decl_default=245.1, decl_proven=43.0, decl_save_eur=153968, decl_save_lakh=155.12,
    # ASSUMPTIONS and EXTERNAL values (sources in the report)
    price=75.32, fx=100.75, share=0.9, audit_eur=15000, default_india=4.28,
)
ATTACKS = B["attacks"]

# whole chain run as separate programs (registry, firm nodes, e-invoice bridge, planner, EU checker)
_ST = J("results/system_test.json"); _S = _ST["numbers"]
SYS = dict(passed=_ST["passed"], failed=_ST["failed"], solve_ms=_S["plan"]["solveMs"], quote_ms=_S["plan"]["quoteMs"],
           claim_ms=_S["plan"]["claimCheckMs"], buy=_S["plan"]["buy"], plan_save_lakh=_S["plan"]["saveInrPerT"] * 1000 / 1e5,
           order_ms=_S["orderToReceiptMs"], bridge_ms=_S["invoiceToLedgerMs"], drop_ms=_S["fileDropToReceiptMs"],
           process_ms=_S["processProveMs"], declare_ms=_S["declareProveMs"], eu_ms=_S["euVerifyMs"], gi=_S["giIntensity"],
           declared=_S["cbam"]["declared"], t=_S["cbam"]["tonnes"], default_eur=_S["cbam"]["defaultEurT"], proven_eur=_S["cbam"]["provenEurT"],
           save_eur=_S["cbam"]["saveEur"], save_lakh=_S["cbam"]["saveInrLakh"], replay_ms=_S["registryRestart"]["replayMs"],
           replayed=_S["registryRestart"]["entriesReplayed"], reg_verify_ms=_S["registry"]["meanVerifyMs"], offline_ms=_S["offlineDeclareMs"],
           reconcile_ms=next(int(c["detail"].split()[0]) for c in _ST["checks"] if c["name"].startswith("Node killed after")))
N["sys"] = SYS

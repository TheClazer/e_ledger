import os
import numpy as np
import pandas as pd

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "..", "data", "raw", "ccts_steel_plants.csv")

ROUTE = {"integrated_major": "BF-BOF", "secondary_dri_mixed": "DRI-EAF", "gas_dri": "DRI-EAF"}


def load_plants(path=RAW):
    """Plants that make CBAM-covered crude or finished steel from their own iron.

    Ferro-alloy plants (no India default for their CN codes in our sources) and downstream
    rolling / stainless / EAF units (their CCTS intensity excludes upstream metal, so it is not
    comparable with CBAM embedded emissions) are dropped. 226 plants remain (17 integrated, 208 secondary DRI-based, 1 gas DRI).
    """
    d = pd.read_csv(path)
    d = d[d.segment_ours.isin(ROUTE)].copy()
    d["route"] = d.segment_ours.map(ROUTE)
    d["log_out"] = np.log(d.baseline_output_t)
    d["log_gei"] = np.log(d.baseline_gei_tco2e_per_t)
    return d.reset_index(drop=True)


def design_matrix(df, states, segments):
    """Public attributes only: intercept, segment, state, log output."""
    cols = [np.ones(len(df))]
    for s in segments[1:]:
        cols.append((df.segment_ours == s).astype(float).values)
    for s in states[1:]:
        cols.append((df.state == s).astype(float).values)
    cols.append(((df.log_out - 11.5) / 1.5).values)
    return np.column_stack(cols)

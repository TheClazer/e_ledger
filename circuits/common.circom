pragma circom 2.1.6;
include "circomlib/circuits/poseidon.circom";
include "circomlib/circuits/comparators.circom";
include "circomlib/circuits/bitify.circom";

// Root of a binary Poseidon Merkle tree from a leaf and its path.
template MerkleRoot(D) {
    signal input leaf;
    signal input path[D];
    signal input idx[D];
    signal output root;
    component h[D];
    signal cur[D + 1];
    signal l[D]; signal r[D];
    cur[0] <== leaf;
    for (var i = 0; i < D; i++) {
        idx[i] * (idx[i] - 1) === 0;
        l[i] <== cur[i] + idx[i] * (path[i] - cur[i]);
        r[i] <== path[i] + idx[i] * (cur[i] - path[i]);
        h[i] = Poseidon(2);
        h[i].inputs[0] <== l[i];
        h[i].inputs[1] <== r[i];
        cur[i + 1] <== h[i].out;
    }
    root <== cur[D];
}

// Sound a <= b for values range-checked to n bits.
template LeqN(n) {
    signal input a; signal input b;
    component ra = Num2Bits(n); ra.in <== a;
    component rb = Num2Bits(n); rb.in <== b;
    component c = LessEqThan(n); c.in[0] <== a; c.in[1] <== b;
    c.out === 1;
}
template LtN(n) {
    signal input a; signal input b;
    component ra = Num2Bits(n); ra.in <== a;
    component rb = Num2Bits(n); rb.in <== b;
    component c = LessThan(n); c.in[0] <== a; c.in[1] <== b;
    c.out === 1;
}

// A lot: intensity I (1e-4 tCO2e/t), tonnes t (kg), owner key, product code, blinding salt.
template LotLeaf() {
    signal input I; signal input t; signal input pk; signal input product; signal input salt;
    signal output out;
    component p = Poseidon(5);
    p.inputs[0] <== I; p.inputs[1] <== t; p.inputs[2] <== pk; p.inputs[3] <== product; p.inputs[4] <== salt;
    out <== p.out;
}

// A registered plant or certificate (public list): id, intensity, tonnes cap, operator key, fixed-intensity flag.
template PlantLeaf() {
    signal input id; signal input gei; signal input cap; signal input pk; signal input minI;
    signal output out;
    component p = Poseidon(5);
    p.inputs[0] <== id; p.inputs[1] <== gei; p.inputs[2] <== cap; p.inputs[3] <== pk; p.inputs[4] <== minI;
    out <== p.out;
}

template PubKey() {
    signal input sk; signal output pk;
    component p = Poseidon(1); p.inputs[0] <== sk; pk <== p.out;
}

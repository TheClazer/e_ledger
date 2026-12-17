pragma circom 2.1.6;
include "common.circom";

// A mill or certificate holder issues a lot from its registered pool. The pool's private
// running state (tonnes drawn, carbon drawn) is a leaf in the registry; the proof spends the
// old state and writes the new one. Caps: tonnes drawn <= cap, carbon drawn <= cap * gei,
// and no lot below the pool's floor (a certificate's floor is its own certified intensity).
template Issue(D, PD) {
    signal input root;
    signal input plantRoot;
    signal output nullifier;
    signal output stateLeaf;
    signal output lotLeaf;

    signal input sk;
    signal input plantId; signal input gei; signal input cap; signal input minI;
    signal input plantPath[PD]; signal input plantIdx[PD];
    signal input drawnT; signal input drawnC; signal input stSalt;
    signal input stPath[D]; signal input stIdx[D];
    signal input I; signal input t; signal input product; signal input salt; signal input newStSalt;

    component key = PubKey(); key.sk <== sk;
    component pl = PlantLeaf();
    pl.id <== plantId; pl.gei <== gei; pl.cap <== cap; pl.pk <== key.pk; pl.minI <== minI;
    component pr = MerkleRoot(PD);
    pr.leaf <== pl.out;
    for (var j = 0; j < PD; j++) { pr.path[j] <== plantPath[j]; pr.idx[j] <== plantIdx[j]; }
    pr.root === plantRoot;

    component st = Poseidon(5);
    st.inputs[0] <== plantId; st.inputs[1] <== drawnT; st.inputs[2] <== drawnC;
    st.inputs[3] <== key.pk; st.inputs[4] <== stSalt;
    component mr = MerkleRoot(D);
    mr.leaf <== st.out;
    for (var j = 0; j < D; j++) { mr.path[j] <== stPath[j]; mr.idx[j] <== stIdx[j]; }
    mr.root === root;
    component nh = Poseidon(2); nh.inputs[0] <== st.out; nh.inputs[1] <== sk;
    nullifier <== nh.out;

    component ri = Num2Bits(20); ri.in <== I;
    component fl = LeqN(20); fl.a <== minI; fl.b <== I;
    component pos = LtN(40); pos.a <== 0; pos.b <== t;
    signal nT <== drawnT + t;
    signal nC <== drawnC + t * I;
    component capT = LeqN(48); capT.a <== nT; capT.b <== cap;
    component capC = LeqN(68); capC.a <== nC; capC.b <== cap * gei;

    component ns = Poseidon(5);
    ns.inputs[0] <== plantId; ns.inputs[1] <== nT; ns.inputs[2] <== nC;
    ns.inputs[3] <== key.pk; ns.inputs[4] <== newStSalt;
    stateLeaf <== ns.out;
    component lf = LotLeaf();
    lf.I <== I; lf.t <== t; lf.pk <== key.pk; lf.product <== product; lf.salt <== salt;
    lotLeaf <== lf.out;
}
component main {public [root, plantRoot]} = Issue(20, 10);

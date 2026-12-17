pragma circom 2.1.6;
include "common.circom";

// Year close for a pool. The mill proves that the tonnes it put on the ledger equal its
// verified output and the carbon it put on the ledger is at least its verified emissions.
// So if it sold some lots below its average, the rest had to carry the difference, and
// output it sold off the ledger shows up as missing tonnes. The pool state is spent.
template Close(D, PD) {
    signal input root;
    signal input plantRoot;
    signal input closeT;
    signal input closeC;
    signal output nullifier;
    signal input sk;
    signal input plantId; signal input gei; signal input cap; signal input minI;
    signal input plantPath[PD]; signal input plantIdx[PD];
    signal input drawnT; signal input drawnC; signal input stSalt;
    signal input stPath[D]; signal input stIdx[D];

    component key = PubKey(); key.sk <== sk;
    component pl = PlantLeaf();
    pl.id <== plantId; pl.gei <== gei; pl.cap <== cap; pl.pk <== key.pk; pl.minI <== minI;
    component pr = MerkleRoot(PD);
    pr.leaf <== pl.out;
    for (var j = 0; j < PD; j++) { pr.path[j] <== plantPath[j]; pr.idx[j] <== plantIdx[j]; }
    // the plant is on the public list
    pr.root === plantRoot;
    component st = Poseidon(5);
    st.inputs[0] <== plantId; st.inputs[1] <== drawnT; st.inputs[2] <== drawnC;
    st.inputs[3] <== key.pk; st.inputs[4] <== stSalt;
    component mr = MerkleRoot(D);
    mr.leaf <== st.out;
    for (var j = 0; j < D; j++) { mr.path[j] <== stPath[j]; mr.idx[j] <== stIdx[j]; }
    mr.root === root;
    component nh = Poseidon(2); nh.inputs[0] <== st.out; nh.inputs[1] <== sk; nullifier <== nh.out;
    drawnT === closeT;
    component cc = LeqN(68); cc.a <== closeC; cc.b <== drawnC;
}
component main {public [root, plantRoot, plantId, closeT, closeC]} = Close(20, 10);

pragma circom 2.1.6;
include "common.circom";

// CBAM export declaration: "this whole registered lot of product `cn` and `tExp` tonnes is exported
// on shipping bill `invoiceHash`, and its carried intensity is at most `declaredI`".
// Spends the lot (same spent tag as a sale), so one low-carbon lot cannot back two declarations.
template Declare(D) {
    signal input root;
    signal input cn;
    signal input tExp;
    signal input declaredI;
    signal input invoiceHash;
    signal output nullifier;

    signal input sk;
    signal input I; signal input t; signal input product; signal input salt;
    signal input path[D]; signal input idx[D];

    component key = PubKey(); key.sk <== sk;
    component lf = LotLeaf();
    lf.I <== I; lf.t <== t; lf.pk <== key.pk; lf.product <== product; lf.salt <== salt;
    component mr = MerkleRoot(D);
    mr.leaf <== lf.out;
    for (var j = 0; j < D; j++) { mr.path[j] <== path[j]; mr.idx[j] <== idx[j]; }
    mr.root === root;
    component nh = Poseidon(2); nh.inputs[0] <== lf.out; nh.inputs[1] <== sk;
    nullifier <== nh.out;
    product === cn;
    t === tExp;
    component le = LeqN(20); le.a <== I; le.b <== declaredI;
    signal inv2 <== invoiceHash * invoiceHash;
}
component main {public [root, cn, tExp, declaredI, invoiceHash]} = Declare(20);

pragma circom 2.1.6;
include "common.circom";

// A sale on an e-invoice: spend one registered lot, give tSold to the buyer's key at the
// same intensity, keep the rest as change. invoiceHash ties the proof to one signed invoice.
template Transfer(D) {
    signal input root;
    signal input buyerPk;
    signal input invoiceHash;
    signal output nullifier;
    signal output buyerLeaf;
    signal output changeLeaf;

    signal input sk;
    signal input I; signal input t; signal input product; signal input salt;
    signal input path[D]; signal input idx[D];
    signal input tSold; signal input buyerSalt; signal input changeSalt;

    component key = PubKey(); key.sk <== sk;
    component lf = LotLeaf();
    lf.I <== I; lf.t <== t; lf.pk <== key.pk; lf.product <== product; lf.salt <== salt;
    component mr = MerkleRoot(D);
    mr.leaf <== lf.out;
    for (var j = 0; j < D; j++) { mr.path[j] <== path[j]; mr.idx[j] <== idx[j]; }
    mr.root === root;

    component nh = Poseidon(2); nh.inputs[0] <== lf.out; nh.inputs[1] <== sk;
    nullifier <== nh.out;

    component le = LeqN(40); le.a <== tSold; le.b <== t;
    component pos = LtN(40); pos.a <== 0; pos.b <== tSold;

    component bl = LotLeaf();
    bl.I <== I; bl.t <== tSold; bl.pk <== buyerPk; bl.product <== product; bl.salt <== buyerSalt;
    buyerLeaf <== bl.out;
    component cl = LotLeaf();
    cl.I <== I; cl.t <== t - tSold; cl.pk <== key.pk; cl.product <== product; cl.salt <== changeSalt;
    changeLeaf <== cl.out;

    signal inv2 <== invoiceHash * invoiceHash;
}
component main {public [root, buyerPk, invoiceHash]} = Transfer(20);

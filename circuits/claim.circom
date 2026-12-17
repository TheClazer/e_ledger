pragma circom 2.1.6;
include "common.circom";

// The buyer's green claim: "I hold a registered lot of at least tMin tonnes whose intensity is
// below the star threshold". Reveals nothing else: not the supplier, the chain, or the intensity.
template Claim(D) {
    signal input root;
    signal input threshold;
    signal input tMin;
    signal input invoiceHash;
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
    component lt = LtN(20); lt.a <== I; lt.b <== threshold;
    component ge = LeqN(40); ge.a <== tMin; ge.b <== t;
    signal inv2 <== invoiceHash * invoiceHash;
}
component main {public [root, threshold, tMin, invoiceHash]} = Claim(20);

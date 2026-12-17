pragma circom 2.1.6;
include "common.circom";

// A processing batch: up to K registered input lots (fully spent, remainder returned as change)
// become one output lot. Carbon rule: I_out * t_out = gei * t_out + sum(t_used_i * I_i), floored.
template Step(K, D, PD) {
    signal input root;
    signal input plantRoot;
    signal output nullifier[K];
    signal output changeLeaf[K];
    signal output outLeaf;

    signal input sk;
    signal input plantId; signal input gei; signal input cap; signal input minI;
    signal input plantPath[PD]; signal input plantIdx[PD];

    signal input active[K];
    signal input inI[K]; signal input inT[K]; signal input inProduct[K]; signal input inSalt[K];
    signal input inPath[K][D]; signal input inIdx[K][D];
    signal input changeT[K]; signal input changeSalt[K];

    signal input outI; signal input outT; signal input outProduct; signal input outSalt;

    component key = PubKey(); key.sk <== sk;
    signal pk <== key.pk;

    // the processor is a registered plant, and its intensity is the registered one
    component pl = PlantLeaf();
    pl.id <== plantId; pl.gei <== gei; pl.cap <== cap; pl.pk <== pk; pl.minI <== minI;
    component pr = MerkleRoot(PD);
    pr.leaf <== pl.out;
    for (var j = 0; j < PD; j++) { pr.path[j] <== plantPath[j]; pr.idx[j] <== plantIdx[j]; }
    pr.root === plantRoot;

    component leaf[K]; component mr[K]; component nh[K]; component ch[K];
    component rI[K]; component used[K];
    signal u[K]; signal emb[K]; signal accT[K + 1]; signal accC[K + 1];
    accT[0] <== 0; accC[0] <== 0;
    for (var i = 0; i < K; i++) {
        active[i] * (active[i] - 1) === 0;
        leaf[i] = LotLeaf();
        leaf[i].I <== inI[i]; leaf[i].t <== inT[i]; leaf[i].pk <== pk;
        leaf[i].product <== inProduct[i]; leaf[i].salt <== inSalt[i];
        mr[i] = MerkleRoot(D);
        mr[i].leaf <== leaf[i].out;
        for (var j = 0; j < D; j++) { mr[i].path[j] <== inPath[i][j]; mr[i].idx[j] <== inIdx[i][j]; }
        active[i] * (mr[i].root - root) === 0;

        nh[i] = Poseidon(2); nh[i].inputs[0] <== leaf[i].out; nh[i].inputs[1] <== sk;
        nullifier[i] <== active[i] * nh[i].out;

        rI[i] = Num2Bits(20); rI[i].in <== inI[i];
        used[i] = LeqN(40); used[i].a <== changeT[i]; used[i].b <== inT[i];
        u[i] <== active[i] * (inT[i] - changeT[i]);
        emb[i] <== u[i] * inI[i];
        accT[i + 1] <== accT[i] + u[i];
        accC[i + 1] <== accC[i] + emb[i];

        ch[i] = LotLeaf();
        ch[i].I <== inI[i]; ch[i].t <== changeT[i]; ch[i].pk <== pk;
        ch[i].product <== inProduct[i]; ch[i].salt <== changeSalt[i];
        changeLeaf[i] <== active[i] * ch[i].out;
    }

    // mass: no more out than in, and something comes out
    component mass = LeqN(48); mass.a <== outT; mass.b <== accT[K];
    component pos = LtN(48); pos.a <== 0; pos.b <== outT;
    component rg = Num2Bits(20); rg.in <== gei;
    component ro = Num2Bits(20); ro.in <== outI;

    // carbon: outI is the floor of (own + embedded carbon) / outT
    signal total <== gei * outT + accC[K];
    signal lo <== outI * outT;
    component c1 = LeqN(68); c1.a <== lo; c1.b <== total;
    component c2 = LtN(68); c2.a <== total; c2.b <== lo + outT;

    component ol = LotLeaf();
    ol.I <== outI; ol.t <== outT; ol.pk <== pk; ol.product <== outProduct; ol.salt <== outSalt;
    outLeaf <== ol.out;
}

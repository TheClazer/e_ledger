# Within one certificate holder, a product made from another of its products
# (by name: bright bar from bar, CR from HR, heat-treated/forged from bar) should not
# carry a lower intensity than its input. Chain links are inferred from product names.
import csv, json, collections, re
rows=[r for r in csv.DictReader(open('data/gsc/gsc_2026-11-30.csv')) if r['qty_mt']]
by=collections.defaultdict(list)
for r in rows: by[r['unit']].append((r['product'], round(2.2*(1-float(r['greenness_pct'])/100),3)))
UP=[r'^bar|bars? ?& ?rods?|ms round|hot rolled bar|^bars', r'hr coil']
def kind(p):
    s=p.lower()
    if 'cr coil' in s: return 'CR'
    if 'hr coil' in s: return 'HR'
    if 'bright' in s or 'forg' in s or 'heat' in s: return 'DOWN_BAR'
    if re.search(r'hot rolled bar|bar ?& ?rod|ms round|^bars|round bars',s): return 'BAR'
    return None
pairs=[]
for u,ps in by.items():
    k=[(p,i,kind(p)) for p,i in ps]
    for p,i,kk in k:
        if kk=='CR':
            for q,j,kq in k:
                if kq=='HR': pairs.append((u,q,j,p,i))
        if kk=='DOWN_BAR':
            ups=[(q,j) for q,j,kq in k if kq=='BAR']
            if ups:
                q,j=min(ups,key=lambda z:z[1]); pairs.append((u,q,j,p,i))
out=[dict(holder=u,input=q,I_in=j,product=p,I_out=i,step=round(i-j,3)) for u,q,j,p,i in pairs]
for o in out: print(o['step'],'|',o['holder'][:30],'|',o['input'][:25],o['I_in'],'->',o['product'][:28],o['I_out'])
neg=[o for o in out if o['step']<0]
print(len(out),'pairs, steps below zero:',len(neg))
json.dump(dict(pairs=out,n=len(out),negative=len(neg),note='chain links inferred from product names; not stated in the register'),open('results/chain_order.json','w'),indent=1)

import zipfile,os,sys
src,out=sys.argv[1],sys.argv[2]
if os.path.exists(out): os.remove(out)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
    ct=os.path.join(src,'[Content_Types].xml'); z.write(ct,'[Content_Types].xml')
    for root,_,fs in os.walk(src):
        for f in fs:
            p=os.path.join(root,f); a=os.path.relpath(p,src).replace(os.sep,'/')
            if a!='[Content_Types].xml': z.write(p,a)

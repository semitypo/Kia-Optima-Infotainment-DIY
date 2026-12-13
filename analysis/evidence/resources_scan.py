from pathlib import Path
import math,collections,struct,zlib,hashlib,json,re,sys,base64
src=Path(sys.argv[1]).resolve()
lgk=src/'CAVNEU_K/upgrade.lgk'
sha=lambda b:hashlib.sha256(b).hexdigest()
g=src/'BIN/G40'
out={}
def row(b,o,n=3):return struct.unpack_from('<'+'I'*n,b,o)
def inflate(b):
 d=zlib.decompressobj()
 try:
  y=d.decompress(b,4194304)
  if d.eof:return y
 except zlib.error:pass
 return b''
for f in sorted(g.iterdir()):
 b=f.read_bytes()
 r=out[f.name]=dict(sha=sha(b),same_G45=(src/'BIN/G45'/f.name).exists() and b==(src/'BIN/G45'/f.name).read_bytes())
 if 'variant' in f.name:
  for i in [5,6,7]:
   k,o,n=row(b,12+i*12)
   x=json.loads(base64.b64decode(b[o:o+n]).decode('cp949' if i==5 else 'utf8'))
   r[str(i)]=list(x)[:15]
   if i==5:
    cars=x['CAR_LIST']
    r['related']=[k for k,v in cars.items() if v.get('Platform')=='ECN-LGE']
    r['diff']={k:[v,cars['JFPEPHEV'].get(k)] for k,v in cars['JFPHEV'].items() if v!=cars['JFPEPHEV'].get(k)}
 if b[:4]!=b'PRNM':continue
 end=68
 for i in range(3):
  k,o,n=row(b,32+i*12);assert o==end;end=o+n
  s=b[o:end];t=r[s[:8].decode()]=dict(offset=o,size=n,body=sha(s[32:]))
  c=row(s,28 if i==0 else 8,1)[0];t['count']=c
  if i==1:
   labels=collections.Counter();ok=0;total=0
   for j in range(c):
    key,h,m,l=row(s,32+j*16,4)
    total+=m
    for u in range(m):
     id,a,z=row(s,h+u*12);start=h+m*12+2*a
     data=s[start:start+2*z]
     try:label=data.decode('utf-16le')
     except UnicodeError:continue
     ok+=len(data)==2*z and start+2*z<=h+12*m+2*l and s[start+2*z:start+2*z+2]==bytes(2)
     for word in ['Android Auto','amplifier','SPDIF','USB','ignition','battery','charging','rear view','CAN bus','volume']:
      if word.lower() in label.lower():labels[word]+=1
   t.update(labels=labels,valid=ok,total=total)
  else:
   dims=collections.Counter();ok=0
   for j in range(c):
    id,h,l=row(s,(40 if i else 32+24*c)+12*j)
    y=inflate(s[h+(4 if i else 28):h+l])
    if not y:continue
    if i and (len(y)!=row(s,h,1)[0] or row(y,4,1)[0]!=id):continue
    ok+=1;dims[str(struct.unpack_from('<HH',y,8) if i else struct.unpack_from('<HH',s,h))]+=1
   t.update(valid=ok,dims=dims.most_common(5))
 assert end==len(b)
print(json.dumps(out,indent=2))
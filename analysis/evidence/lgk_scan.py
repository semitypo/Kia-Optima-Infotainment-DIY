from pathlib import Path
import math,collections,struct,zlib,hashlib,json,re,sys,base64
src=Path(sys.argv[1]).resolve()
lgk=src/'CAVNEU_K/upgrade.lgk'
sha=lambda b:hashlib.sha256(b).hexdigest()
markers=[b'ANDROID!',b'AVB0',b'PK\x03\x04',b'PK\x05\x06',b'\x7fELF',b'hsqs',b'UBI#',b'CrAU',b'dex\n',b'\x3a\xff\x26\xed',b'build.prop',b'ustar',b'\xfd7zXZ\x00',b'Linux version',b'\x27\x05\x19\x56',b'\xd0\x0d\xfe\xed',b'\x04\x22\x4d\x18',b'\x28\xb5\x2f\xfd',b'7z\xbc\xaf\x27\x1c',b'\x1f\x8b\x08',b'\x00'*16,b'\xff'*16,b'EXT4',b'AndroidAuto',b'CAMERA',b'SPDIF',b'JFPHEV',b'KERNEL',b'PowerManager',b'usb.config',b'CANBUS',b'LAN7D',b'ECN-LGE',b'Android'.decode().encode('utf-16le')]
hits={repr(k):[] for k in markers}
digest=hashlib.sha256()
pos=0;prev=b'';ent=[];valid=[];ext=[];seen=set();dups=0
with lgk.open('rb') as f,lgk.open('rb') as probe:
 while data:=f.read(4<<20):
  digest.update(data)
  for j in range(0,len(data),65536):
   chunk=data[j:j+65536]
   if len(chunk)==65536:
    ent.append(-sum((n/65536)*math.log2(n/65536) for n in collections.Counter(chunk).values()))
  for j in range(0,len(data)-4095,4096):
   h=hashlib.blake2s(data[j:j+4096],digest_size=16).digest()
   dups+=h in seen;seen.add(h)
  buf=prev+data
  for k in markers:
   i=buf.find(k,len(prev)-len(k)+1 if prev else 0)
   while i>=0:
    off=pos+i-len(prev);hits[repr(k)].append(off)
    if k==b'\x1f\x8b\x08':
     probe.seek(off);dz=zlib.decompressobj(31)
     try:
      y=dz.decompress(probe.read(65536),262144)
      if dz.eof or len(y)>=4096:valid.append([off,len(y),dz.eof])
     except zlib.error:pass
    i=buf.find(k,i+1)
  for j in range(1080,len(data)-1,4096):
   if data[j:j+2]==b'\x53\xef':ext.append(pos+j)
  pos+=len(data);prev=data[-64:]
print(json.dumps(dict(size=pos,sha256=digest.hexdigest(),hits=hits,ext_aligned_magic=ext,gzip_candidates=valid,duplicate_4K=dups,full_64K_blocks=len(ent),entropy_range=[min(ent),max(ent)],min_offset=ent.index(min(ent))*65536)))
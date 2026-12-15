"""Regenerate the built-in course samples from the included public road geometry."""
import bisect
import json
import math
from pathlib import Path

maps = Path(__file__).resolve().parents[1] / "maps"
data = json.loads((maps / "mount-nebo.geojson").read_text(encoding="utf-8"))
A = data["geometry"]["coordinates"]
H = data["properties"]["elevationSamplesMetres"]
# Local horizontal scale, then smooth the centre line and sample it every 4 m.
P=[((a-A[0][0])*98895, (A[0][1]-b)*110810) for a,b in A]
def arc(P):
 S=[0]
 for a,b in zip(P,P[1:]):S.append(S[-1]+math.dist(a,b))
 return S
def get(P,S,s):
 i=max(0,min(len(S)-2,bisect.bisect(S,s)-1))
 return [a+(b-a)*(s-S[i])/(S[i+1]-S[i]) for a,b in zip(P[i],P[i+1])]
def avg(P,S,s,rad):
 w=[math.exp(-.5*(i/5)**2) for i in range(-14,15)]
 return [sum(k*j for k,j in zip(w,a))/sum(w) for a in zip(*(get(P,S,s+i*rad/5) for i in range(-14,15)))]
S=arc(P); print('Source',len(P),S[-1],len(H))
V=[[h] for h in H];D=[i*S[-1]/200 for i in range(len(H))]
R=[]
for i in range(3946):
 s=S[-1]*i/3945
 x,z=avg(P,S,s,11)
 y=avg(V,D,s,57)[0]
 R.append([x,y,z])
T=arc(R);scale=15780/T[-1]
R=[[x*scale,y,z*scale] for x,y,z in R];T=arc(R)
M=[get(R,T,4*i) for i in range(3946)]
print('Smoothed',T[-1],scale,M[0],M[-1])
M2=[[round(x,2),round(y,2),round(z,2)] for x,y,z in M]
(maps / "path.json").write_bytes(json.dumps(M2, separators=(",", ":")).encode("ascii"))

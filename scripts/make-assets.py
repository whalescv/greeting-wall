import random, math, wave, subprocess
from pathlib import Path
import numpy as np
p=Path(__file__).resolve().parents[1]/'public'; random.seed(32)
# Layered botanical illustration, drawn specifically for this project.
s=['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1000"><defs>
<radialGradient id="bg" cx="66%" cy="48%" r="75%"><stop stop-color="#514631"/><stop offset=".47" stop-color="#24392b"/><stop offset="1" stop-color="#0b211b"/></radialGradient>
<radialGradient id="light"><stop stop-color="#fff1bc" stop-opacity=".88"/><stop offset=".25" stop-color="#e5ba6f" stop-opacity=".56"/><stop offset="1" stop-color="#db9b44" stop-opacity="0"/></radialGradient>
<radialGradient id="gold" cx="27%" cy="22%" r="77%"><stop stop-color="#fff1bd"/><stop offset=".23" stop-color="#d6b06a"/><stop offset=".65" stop-color="#9c6b37"/><stop offset="1" stop-color="#3f3325"/></radialGradient>
<radialGradient id="wine" cx="28%" cy="22%" r="80%"><stop stop-color="#b67770"/><stop offset=".25" stop-color="#8b3b3b"/><stop offset=".75" stop-color="#4b2027"/><stop offset="1" stop-color="#291d20"/></radialGradient>
<linearGradient id="paper" x2=".8" y2="1"><stop stop-color="#f8efdc"/><stop offset="1" stop-color="#d8c4a0"/></linearGradient>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><filter id="blur"><feGaussianBlur stdDeviation="12"/></filter>
</defs><path fill="url(#bg)" d="M0 0h900v1000H0z"/>''']
for i in range(48):
 x=random.randrange(900); y=random.randrange(1000); r=random.randrange(9,52); s.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#light)" opacity="{random.uniform(.17,.65):.2f}"/>')
# Pine sprays around the edges with varying needles.
def branch(x,y,ang,L):
 dx,dy=math.cos(ang),math.sin(ang); s.append(f'<path d="M{x} {y} l{dx*L:.1f} {dy*L:.1f}" stroke="#776448" stroke-width="3" fill="none"/>')
 for j in range(3,int(L),6):
  t=j/L; xx=x+dx*j; yy=y+dy*j
  for sign in [-1,1]:
   a=ang+sign*random.uniform(.48,1.26); l=random.uniform(30,79)*(1-.55*t); col=random.choice(['#183c2d','#2a4b36','#405943','#526247','#294334','#688064','#223b2e'])
   ex=xx+math.cos(a)*l; ey=yy+math.sin(a)*l
   s.append(f'<path d="M{xx:.1f} {yy:.1f} Q{(xx+ex)/2+dx*8:.1f} {(yy+ey)/2+dy*8:.1f} {ex:.1f} {ey:.1f}" stroke="{col}" stroke-width="{random.uniform(1,2.6):.1f}" stroke-linecap="round" fill="none"/>')
for i in range(24):
 x=random.uniform(450,950); y=random.uniform(-60,90); branch(x,y,random.uniform(.85,2.7),random.uniform(130,330))
for i in range(19):
 x=random.uniform(740,950); y=random.uniform(190,1020); branch(x,y,random.uniform(2.2,4.1),random.uniform(120,290))
for i in range(15):
 x=random.uniform(150,750); y=random.uniform(950,1050); branch(x,y,random.uniform(-2.8,-.1),random.uniform(90,250))
# Hanging ornaments, warm lit metallic details.
for x,y,r,c in [(673,302,92,'wine'),(793,532,67,'gold'),(435,132,38,'gold')]:
 s.append(f'<path d="M{x} 0V{y-r-15}" stroke="#ad9667" stroke-width="1.5"/><ellipse cx="{x+12}" cy="{y+17}" rx="{r+8}" ry="{r+8}" fill="#0a1611" opacity=".48" filter="url(#blur)"/><circle cx="{x}" cy="{y}" r="{r}" fill="url(#{c})"/><path d="M{x-13} {y-r+4}v-14h26v14" fill="#a58955" stroke="#e1c794"/><path d="M{x-8} {y-r-10}q8 -17 16 0" stroke="#d4b879" fill="none"/>')
 for z in [-.45,0,.45]:
  ry=r*math.sqrt(1-z*z); yy=y+r*z; s.append(f'<path d="M{x-ry:.1f} {yy:.1f} Q{x} {yy+14:.1f} {x+ry:.1f} {yy:.1f}" stroke="#ead5a0" opacity=".32" fill="none"/>')
# stationery / envelope tilted in the foreground
s.append('''<g transform="translate(403 667) rotate(-13)"><rect x="-176" y="-79" width="410" height="283" rx="3" fill="#07140f" opacity=".65" filter="url(#blur)"/><rect x="-185" y="-89" width="410" height="283" rx="3" fill="url(#paper)"/><path d="M-185 194L20 54 225 194M-185 -89L20 65 225 -89" stroke="#ad9672" stroke-width="1.5" fill="none"/><path d="M-185 -89L20 65 225 -89Z" fill="#e6d6b7" opacity=".83"/><circle cx="20" cy="66" r="31" fill="#732f34"/><circle cx="20" cy="66" r="23" stroke="#ad6665" fill="none" stroke-width="1.4"/><path d="M20 45v42M-1 66h42M5 51l30 30M5 81l30-30" stroke="#d19982" stroke-width="1.2"/><circle cx="20" cy="66" r="4" fill="#e7b19b"/></g>''')
# light strands and little pinpoints
for i in range(34):
 x=random.uniform(260,900); y=random.uniform(10,990); r=random.uniform(12,35); s.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="url(#light)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{random.uniform(1.2,3):.1f}" fill="#f8dca0" opacity=".8"/>')
s.append('<path fill="#fff" opacity=".045" filter="url(#grain)" d="M0 0h900v1000H0z"/></svg>'); (p/'festive-scene.svg').write_text(''.join(s))
# Original instrumental composition and recording. Soft bell/piano texture.
sr=22050; beat=.7; bars=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67],[64,67,71,76],[60,64,67,72],[53,57,60,65],[55,59,62,67],[57,60,64,69],[52,55,59,64],[53,57,60,65],[55,59,62,67],[60,64,67,72],[57,60,64,69],[53,57,60,65],[60,64,67,72]]
mel=[76,79,77,74,72,76,74,71,72,74,76,79,81,79,76,74,76,79,84,81,79,76,74,72,69,72,74,76,77,74,72,72]
y=np.zeros(int(sr*(len(bars)*4*beat+2)))
def add(note,t,vol,d=2.6):
 f=440*2**((note-69)/12); n=int(sr*d); q=np.arange(n)/sr; env=(1-np.exp(-q*35))*np.exp(-q*1.9); tone=(np.sin(2*np.pi*f*q)+.24*np.sin(2*np.pi*2*f*q)*np.exp(-q*1.3)+.09*np.sin(2*np.pi*3.01*f*q)*np.exp(-q*3))*env*vol; k=int(t*sr); m=min(n,len(y)-k); y[k:k+m]+=tone[:m]
for i,b in enumerate(bars):
 for j,n in enumerate(b): add(n,i*4*beat+j*beat,.10)
 for j in range(2): add(mel[i*2+j],i*4*beat+j*2*beat,.13,2.5)
y[:int(sr*.15)]*=np.linspace(0,1,int(sr*.15)); y[-sr:]*=np.linspace(1,0,sr); y=np.int16(y/max(abs(y))*.7*32767)
w=p/'winter-instrumental.wav';
with wave.open(str(w),'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes(y.tobytes())
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(w),'-codec:a','libmp3lame','-q:a','5',str(p/'winter-instrumental.mp3')],check=True); w.unlink()

import numpy as np, wave
sr=44100; D=30.5; n=int(sr*D); out=np.zeros(n); rng=np.random.default_rng(4)
def add(t0,sig,g=1.0):
    i=int(t0*sr); j=min(n,i+len(sig)); 
    if i<n: out[i:j]+=g*sig[:j-i]
def lp(x,a):  # one-pole lowpass, a may be array
    y=np.empty_like(x); s=0.0; a=np.broadcast_to(a,x.shape)
    for k in range(len(x)): s+=a[k]*(x[k]-s); y[k]=s
    return y
def T(d): return np.arange(int(d*sr))/sr
def whoosh(t0,d=0.7,g=.35,up=True):
    t=T(d); x=rng.standard_normal(len(t)); p=t/d
    c=(0.02+0.25*np.sin(np.pi*p)**1.5) ; y=lp(x,c); y=y-lp(y,0.01)
    add(t0,y*np.sin(np.pi*p)**2/ (np.abs(y).max()+1e-9),g)
def pop(t0,f=600,g=.3,d=.09):
    t=T(d); ph=2*np.pi*np.cumsum(f*(1+3.5*t/d))/sr
    add(t0,np.sin(ph)*np.exp(-t*45)*(1-np.exp(-t*900)),g)
def tick(t0,g=.18,f=2600):
    t=T(.03); add(t0,(np.sin(2*np.pi*f*t)+.5*rng.standard_normal(len(t))*np.exp(-t*600))*np.exp(-t*160),g)
def blip(t0,f=1200,g=.22):
    t=T(.18); add(t0,np.sin(2*np.pi*f*(1-.15*t/.18)*t)*np.exp(-t*25)*(1-np.exp(-t*1500)),g)
def impact(t0,g=.6):
    t=T(.6); ph=2*np.pi*np.cumsum(110*np.exp(-t*6)+45)/sr
    x=np.sin(ph)*np.exp(-t*7)+.4*lp(rng.standard_normal(len(t)),.15)*np.exp(-t*30)
    add(t0,x,g)
def squelch(t0,d=.29,g=.25):
    t=T(d); f=140+260*(t/d)**1.5+25*np.sin(2*np.pi*18*t)
    x=np.sin(2*np.pi*np.cumsum(f)/sr)*(np.sin(np.pi*t/d)**.7)
    x+=.5*lp(rng.standard_normal(len(t)),.05)*np.sin(np.pi*t/d)
    add(t0,x,g)
def chime(t0,g=.18):
    t=T(.9); x=sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in [(988,1,5),(1482,.6,6),(1976,.3,8)])
    add(t0,x*(1-np.exp(-t*800)),g); t2=T(.7); add(t0+.09,np.sin(2*np.pi*1319*t2)*np.exp(-t2*6)*(1-np.exp(-t2*800)),g*.8)
def buzz(t0,g=.22,d=.65):
    t=T(d); f=95; x=np.sign(np.sin(2*np.pi*f*t))*.5+np.sin(2*np.pi*f*1.5*t)*.3
    x=lp(x,.08)*(1+.6*np.sin(2*np.pi*9*t))*np.minimum(1,t/.03)*np.exp(-t*3)
    add(t0,x,g)
def gurgle(t0,d=.5,g=.12):
    for k in range(6): pop(t0+rng.random()*d,250+rng.random()*350,g*(.5+rng.random()*.5),.07)

# ambient microscopic liquid bed
bed=lp(rng.standard_normal(n),.004); bed/=np.abs(bed).max()
tt=np.arange(n)/sr; out+=.10*bed*(0.7+.3*np.sin(2*np.pi*.13*tt))
for s in np.arange(0.5,D-1,0.9): pop(s+rng.random()*.6,300+rng.random()*500,.04+.03*rng.random(),.06)

def eout(x): x=np.clip(x,0,1); return 1-(1-x)**3
# S1
for k in range(16): pop(0.12+k*.04+rng.random()*.05,450+rng.random()*600,.10)
whoosh(0.15,.6,.2)
prev=0
for s in np.arange(0.8,2.1,1/sr*64):
    v=int(round(38*eout((s-.8)/1.3)))
    if v!=prev: tick(s); prev=v
impact(2.05,.55); whoosh(2.3,.5,.15)
# transitions
for s in [4.8,10.8,15.8,21.3,26.8]: whoosh(s,.75,.38)
# S2
pop(5.05,260,.35,.15)
for i,s in enumerate([6.2,7.0,7.8,8.6]): blip(s,1100+i*120)
whoosh(9.25,.45,.14)
# S3
for i,s in enumerate([11.5,12.3,13.1]): pop(s,350+i*180,.4,.12); pop(s+.05,700+i*200,.15)
# S4
for i,s in enumerate([.9,1.6,2.3,3.0,3.7]):
    st=16+s; squelch(st,.29,.22)
    for c in range(min(1<<i,6)): pop(st+.29+c*.018+rng.random()*.01,480+i*70+rng.random()*120,.28/(1+c*.25))
last=32
for s in np.arange(20.5,21.2,1/sr*64):
    v=int(32+(2097152-32)*eout((s-20.5)/.7))
    if len(str(v))!=len(str(last)) or (s*1000)%45<1.5: 
        if v!=last: tick(s,.14,3000); last=v
impact(21.2,.5)
# S5
chime(22.45); buzz(23.95)
# S6
for k in range(34): gurgle(27+rng.random()*2.2,.3,.06)
for i in range(9): pop(27.4+i*.07,500+rng.random()*300,.18)
impact(28.2,.55); blip(29.1,1400,.12)

# light room reverb
y=out.copy()
for dl,g in [(0.031,.25),(0.047,.2),(0.071,.15),(0.113,.1)]:
    d=int(dl*sr); y[d:]+=g*out[:-d]
fi,fo=int(.05*sr),int(.6*sr); y[:fi]*=np.linspace(0,1,fi); y[-fo:]*=np.linspace(1,0,fo)
y=y/np.abs(y).max()*.89
st=np.stack([y,np.roll(y,int(.008*sr))],1)
w=wave.open('sfx.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((st*32767).astype(np.int16).tobytes());w.close()

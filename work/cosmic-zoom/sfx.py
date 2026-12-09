import numpy as np, wave, json
from scipy.signal import butter, sosfilt
sr=44100; D=33.0; n=int(sr*D); out=np.zeros(n); rng=np.random.default_rng(7)
S=[0,4.2,7.9,11.6,15.3,19.0,22.7,26.4]; WH=.8
def T(d): return np.arange(int(d*sr))/sr
def add(t0,x,g=1):
    i=int(t0*sr); j=min(n,i+len(x))
    if 0<=i<n: out[i:j]+=g*x[:j-i]
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],btype='band',fs=sr,output='sos'),x)
def lpf(x,f): return sosfilt(butter(2,f,btype='low',fs=sr,output='sos'),x)
def hpf(x,f): return sosfilt(butter(2,f,btype='high',fs=sr,output='sos'),x)
def sweep_noise(d,f0,f1,bw=.6):
    t=T(d); x=rng.standard_normal(len(t)); y=np.zeros_like(x); N=24
    for k in range(N):
        a,b=int(k*len(t)/N),int((k+1)*len(t)/N); fc=f0*(f1/f0)**((k+.5)/N)
        seg=bp(x[max(0,a-2000):b],fc*(1-bw/2),min(fc*(1+bw/2),sr/2-100))[-(b-a):]; y[a:b]=seg
    return y/ (np.abs(y).max()+1e-9)
def riser(t_end,d=.85,g=.5,big=False):
    t=T(d); y=sweep_noise(d,200,6000 if not big else 9000)
    env=(t/d)**(2.2 if not big else 1.6); env[-int(.03*sr):]*=np.linspace(1,0,int(.03*sr))
    tone=np.sin(2*np.pi*np.cumsum(60+400*(t/d)**2)/sr)*.35*(t/d)**2
    add(t_end-d,(y+tone)*env,g*(1.4 if big else 1))
def boom(t0,g=.8,f=55):
    t=T(1.6); ph=2*np.pi*np.cumsum(f+90*np.exp(-t*18))/sr
    x=np.sin(ph)*np.exp(-t*2.6)+.5*lpf(rng.standard_normal(len(t)),300)*np.exp(-t*9)
    add(t0,x,g)
def shing(t0,g=.25):
    t=T(1.2); x=hpf(rng.standard_normal(len(t)),4000)*np.exp(-t*7)
    x+=.3*sum(np.sin(2*np.pi*f*t)*np.exp(-t*4) for f in [2637,3951,5274])
    add(t0,x,g)
def tick(t0,g=.22):
    t=T(.035); add(t0,(np.sin(2*np.pi*3200*t)+.6*rng.standard_normal(len(t)))*np.exp(-t*180),g)
def ui(t0,g=.15):
    t=T(.25); add(t0,np.sin(2*np.pi*(1800-600*t)*t)*np.exp(-t*22)*(1-np.exp(-t*2000)),g)
def whoosh(t0,d=.7,g=.3):
    t=T(d); add(t0,sweep_noise(d,500,2500)*np.sin(np.pi*t/d)**2,g)
def hum(t0,d,f,g):
    t=T(d); x=(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2*f*t)+.2*np.sin(2*np.pi*3.01*f*t))*(1+.3*np.sin(2*np.pi*7*t))
    env=np.minimum(1,t/.4)*np.minimum(1,(d-t)/.5); add(t0,lpf(x,1500)*env,g)
def bubbles(t0,d,count,g):
    for k in range(count):
        s=t0+rng.random()*d; f=300+rng.random()*700; t=T(.08)
        add(s,np.sin(2*np.pi*np.cumsum(f*(1+4*t/.08))/sr)*np.exp(-t*50),g*(.4+.6*rng.random()))
def ping(t0,f=1400,g=.22):
    t=T(2.0); x=np.sin(2*np.pi*f*t)*np.exp(-t*3)+.3*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*5); add(t0,x*(1-np.exp(-t*900)),g)
def whir(t0,d,g):
    t=T(d); x=bp(rng.standard_normal(len(t)),300,1200)*(1+.8*np.sin(2*np.pi*14*t))*np.sin(np.pi*t/d); add(t0,x/np.abs(x).max(),g)

# beds: micro (liquid) then space (rumble)
bed1=lpf(rng.standard_normal(n),220); bed1/=np.abs(bed1).max()
bed2=lpf(rng.standard_normal(n),70);  bed2/=np.abs(bed2).max()
tt=np.arange(n)/sr; micro=np.clip((15.3-tt)/0.8,0,1); space=1-micro
out+=.14*bed1*micro*(.8+.2*np.sin(2*np.pi*.2*tt))+.30*bed2*space
bubbles(0.3,14.5,60,.05)

# intro
boom(0.3,.7,48); shing(0.32,.18); whoosh(2.3,.6,.22)
# whips + arrivals
for i in range(1,8):
    big=(i==4)
    riser(S[i],.85,.45,big); boom(S[i],.75 if not big else 1.0, 50 if i<4 else 38); shing(S[i],.2 if i<4 else .14)
    ui(S[i]+.15,.12)
for s in json.load(open('ticks.json')): tick(s)
# layer accents
hum(0.6,3.0,110,.05)                    # atom energy hum
whir(4.4,2.5,.10)                         # DNA twist
bubbles(8.0,2.6,26,.09)                   # cell cytoplasm
boom(11.65,.25,90)                        # iris soft organic thump
whoosh(15.4,2.2,.16)                      # atmosphere wind
ping(19.15,1250,.18)                      # moon sonar
boom(22.8,.35,32)                         # sun rumble
shing(26.5,.12); ping(27.65,1800,.16)     # galaxy + "you are here"
# outro
whoosh(29.6,.8,.28); boom(30.2,.9,40); shing(30.25,.2); ui(30.6,.12); ui(31.0,.12)

# reverb (simple multi-tap)
y=out.copy()
for dl,g in [(.029,.3),(.043,.25),(.067,.2),(.101,.15),(.149,.1),(.211,.07)]:
    d=int(dl*sr); y[d:]+=g*out[:-d]
fi,fo=int(.2*sr),int(.8*sr); y[:fi]*=np.linspace(0,1,fi); y[-fo:]*=np.linspace(1,0,fo)
y/=np.abs(y).max()/.89
st=np.stack([y,np.roll(y,int(.011*sr))],1)
w=wave.open('sfx.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((st*32767).astype(np.int16).tobytes());w.close()
print('ok')

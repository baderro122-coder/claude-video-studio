import numpy as np, wave
SR=44100;D=30;t=np.arange(D*SR)/SR;out=np.zeros_like(t)
rng=np.random.default_rng(3)
def env(a,b,att=.02,rel=.1):
    e=np.zeros_like(t);m=(t>=a)&(t<b);x=t[m]-a;L=b-a
    e[m]=np.minimum(1,x/att)*np.minimum(1,(L-x)/rel);return e
# warm pad: chord progression (C, Am, F, G) with soft sines + slow tremolo
chords=[[261.63,329.63,392.0],[220.0,261.63,329.63],[174.61,220.0,261.63],[196.0,246.94,293.66]]
for i in range(8):
    a=i*3.75;b=a+4.4;e=env(a,b,1.2,1.6)
    for f in chords[i%4]:
        out+=e*0.05*(np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*2*f*t))*(0.85+0.15*np.sin(2*np.pi*.3*t))
# plucked arpeggio (time-lapse pulse), 4 per second
notes=[523.25,659.25,783.99,659.25,587.33,698.46,880.0,698.46]
for k in range(int(D*4)):
    a=k/4; f=notes[k%8]*(1 if (k//16)%2==0 else 0.8909)
    m=(t>=a)&(t<a+.6);x=t[m]-a
    out[m]+=0.06*np.sin(2*np.pi*f*x)*np.exp(-x*7)
# cracks
for c in [12.3,12.7,13.0,13.25,13.45]:
    m=(t>=c)&(t<c+.08);x=t[m]-c;out[m]+=0.35*rng.standard_normal(m.sum())*np.exp(-x*60)
# pop at hatch
m=(t>=13.6)&(t<13.9);x=t[m]-13.6;out[m]+=0.3*np.sin(2*np.pi*(300-600*x)*x)*np.exp(-x*15)+0.2*rng.standard_normal(m.sum())*np.exp(-x*40)
# cheeps: begging bursts 15.5-23 at 1.4Hz, adult chirps later
def chirp(a,f0,f1,L,amp):
    m=(t>=a)&(t<a+L);x=t[m]-a;ph=2*np.pi*(f0*x+(f1-f0)*x*x/(2*L));out[m]+=amp*np.sin(ph)*np.sin(np.pi*x/L)**2
k=15.5
while k<23:
    for j in range(3): chirp(k+j*.09,3200,4200,.07,.09)
    k+=1/1.4
for a in [23.4,24.6,25.5,26.6,27.0,27.3,27.9]:
    chirp(a,4200,5600,.06,.1);chirp(a+.08,5200,3800,.08,.09)
# wing flutters
for a,b in [(23.6,24.3),(24.8,25.5),(26.5,28.5)]:
    m=(t>=a)&(t<b);x=t[m]-a;out[m]+=0.07*rng.standard_normal(m.sum())*(0.5+0.5*np.sin(2*np.pi*10*x))**2*np.sin(np.pi*x/(b-a))
# master fade
out*=np.minimum(1,t/1.0)*np.minimum(1,(D-t)/1.5)
out=out/np.max(np.abs(out))*0.8
st=np.stack([out,out],1);d=(st*32767).astype(np.int16)
w=wave.open('scenes/audio.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(d.tobytes());w.close()

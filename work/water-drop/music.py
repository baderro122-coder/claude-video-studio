import numpy as np, wave
SR=44100; D=28.0; N=int(SR*D); t=np.arange(N)/SR
rng=np.random.default_rng(3)
def env(st,att,rel,dur):
    e=np.zeros(N); i0=int(st*SR); n=int(dur*SR); x=np.arange(n)/SR
    a=np.minimum(1,x/att)*np.minimum(1,np.maximum(0,(dur-x)/rel)); e[i0:i0+n]=a[:max(0,min(n,N-i0))]; return e
def nf(name):  # note -> freq
    names={'C':-9,'D':-7,'E':-5,'F':-4,'G':-2,'A':0,'B':2}
    return 440*2**((names[name[0]]+(1 if '#' in name else 0)+12*(int(name[-1])-4))/12)
def onepole(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.empty_like(x); s=0.0
    for i in range(len(x)): s=(1-a)*x[i]+a*s; y[i]=s
    return y
L=np.zeros(N); Rr=np.zeros(N)
# pad: Fmaj7 Cadd9 Am7 G6, bar 3.5s
chords=[['F3','A3','C4','E4'],['C3','G3','D4','E4'],['A2','E3','G3','C4'],['G2','D3','B3','E4']]
bar=3.5
for b in range(8):
    ch=chords[b%4]
    for k,n in enumerate(ch):
        f=nf(n); e=env(b*bar,1.4,1.6,bar+1.4)
        for det,pan in ((-0.25,0.3),(0.25,0.7)):
            w=np.sin(2*np.pi*(f+det)*t)+0.25*np.sin(2*np.pi*2*(f+det)*t)+0.1*np.sin(2*np.pi*3*(f+det)*t)
            L+=0.05*e*w*(1-pan); Rr+=0.05*e*w*pan
# pluck arpeggio from bar 1
arp=[['A4','C5','E5','C5'],['G4','C5','D5','E5'],['E4','A4','C5','E5'],['D4','G4','B4','D5']]
step=bar/8
for b in range(1,8):
    pat=arp[b%4]
    for j in range(8):
        if b==7 and j>3: break
        st=b*bar+j*step; i0=int(st*SR); n=int(1.6*SR); n=min(n,N-i0)
        if n<=0: continue
        x=np.arange(n)/SR; f=nf(pat[j%4])*(2 if j>=4 and j%2 else 1)
        s=(np.sin(2*np.pi*f*x)+0.3*np.sin(2*np.pi*2*f*x))*np.exp(-x*3.2)*np.minimum(1,x/0.004)
        pan=0.35+0.3*((j%2))
        L[i0:i0+n]+=0.06*s*(1-pan); Rr[i0:i0+n]+=0.06*s*pan
# SFX
def add(sig,st,g,pan=.5):
    i0=int(st*SR); n=min(len(sig),N-i0); L[i0:i0+n]+=g*sig[:n]*(1-pan); Rr[i0:i0+n]+=g*sig[:n]*pan
def plink(f0=1400):
    x=np.arange(int(.6*SR))/SR; fr=f0*(1+0.6*np.exp(-x*25)); ph=2*np.pi*np.cumsum(fr)/SR
    return np.sin(ph)*np.exp(-x*9)
add(plink(1500),1.0,.35,.45)
add(plink(1800),9.8,.25,.55)   # condense
add(plink(1100),17.6,.35,.6)   # splash
add(plink(1300),23.5,.3,.4)
# shimmer rise (evaporation) 4.6-9.5
x=np.arange(int(5*SR))/SR; fr=600+1400*(x/5)**1.5; sh=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.sin(np.pi*x/5)**2*(0.5+0.5*np.sin(2*np.pi*7*x))
add(sh,4.6,.05)
# rain noise 14.3-19
noise=rng.standard_normal(N)
hp=noise-onepole(noise,2500)
rain=onepole(hp,7000)*env(14.3,1.0,1.2,4.9)
L+=0.09*rain; Rr+=0.09*np.roll(rain,300)
# river burble 18-23.5
lp=onepole(noise,500); mod=0.6+0.4*np.sin(2*np.pi*3.1*t)*np.sin(2*np.pi*0.7*t)
riv=lp*mod*env(18,1.0,1.5,5.8)
L+=0.18*riv; Rr+=0.18*np.roll(riv,500)
# sea waves early & end
waves=onepole(noise,350)*(0.5+0.5*np.sin(2*np.pi*t/5.5))**2*(env(0,1,2.5,6)+env(23,1.5,2,5))
L+=0.2*waves; Rr+=0.2*np.roll(waves,800)
# reverb: FFT convolution with decaying noise IR
def reverb(x,seed):
    n=int(2.4*SR); ir=np.random.default_rng(seed).standard_normal(n)*np.exp(-np.arange(n)/SR*2.6); ir[0]=0
    m=1<<int(np.ceil(np.log2(len(x)+n))); y=np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(ir,m),m)[:len(x)]
    return y/np.max(np.abs(ir).sum()**.5)
L2=L+0.35*reverb(L,1); R2=Rr+0.35*reverb(Rr,2)
fade=np.minimum(1,t/1.2)*np.minimum(1,(D-t)/2.2)
st=np.stack([L2*fade,R2*fade],1); st=st/np.max(np.abs(st))*0.89
with wave.open('music.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype('<i2').tobytes())
print('ok')

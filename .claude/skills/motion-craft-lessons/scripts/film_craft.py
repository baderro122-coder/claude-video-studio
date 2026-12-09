"""Measure film craft: shots, cut types, camera motion profile per shot (via phase correlation), fades."""
import cv2,numpy as np,sys,json,statistics as st
path=sys.argv[1]; W=320
cap=cv2.VideoCapture(path); fps=cap.get(cv2.CAP_PROP_FPS) or 24
prev=None; diffs=[];lum=[];shift=[];zoom=[]
win=None
while True:
    ok,f=cap.read()
    if not ok or (len(sys.argv)>2 and len(lum)>=float(sys.argv[2])*fps): break
    h=int(f.shape[0]*W/f.shape[1]); g=cv2.cvtColor(cv2.resize(f,(W,h),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32)
    lum.append(g.mean())
    if win is None: win=cv2.createHanningWindow((W,h),cv2.CV_32F)
    if prev is not None:
        diffs.append(np.abs(g-prev).mean())
        (dx,dy),resp=cv2.phaseCorrelate(prev,g,win); shift.append((dx,dy,resp))
        # zoom proxy: log-polar phase correlation
        c=(W/2,h/2); M=W/np.log(W/2)
        fl=cv2.WARP_POLAR_LOG+cv2.INTER_LINEAR; lp1=cv2.warpPolar(prev,(W,h),c,W/2,fl); lp2=cv2.warpPolar(g,(W,h),c,W/2,fl)
        (zx,zy),_=cv2.phaseCorrelate(lp1,lp2); zoom.append(np.exp(zx*np.log(W/2)/W)-1)
    else: diffs.append(0); shift.append((0,0,1)); zoom.append(0)
    prev=g
n=len(diffs); d=np.array(diffs); L=np.array(lum)
# cut detection: diff spike vs local median
cuts=[]
for i in range(1,n):
    lo=max(0,i-12); loc=np.median(d[lo:i]) if i>lo else 0
    if d[i]>max(12,4*loc+4) and (not cuts or i-cuts[-1]>3): cuts.append(i)
# dissolves: sustained moderate diff with luminance blend... approximate: windows of 6-30 frames where diff steady and phase response low
shots=[0]+cuts+[n]
lens=[(b-a)/fps for a,b in zip(shots,shots[1:])]
# camera move per shot: speed = |shift| px/frame at W=320; classify static / move ; ramp profile
cam=[];prof=[]
for a,b in zip(shots,shots[1:]):
    seg=[(np.hypot(s[0],s[1]) if s[2]>0.15 else 0) for s in shift[a+1:b]]
    zs=[abs(z) for z in zoom[a+1:b]]
    if len(seg)<6: continue
    sp=np.convolve(seg,np.ones(5)/5,'same'); zm=np.convolve(zs,np.ones(5)/5,'same')
    moving=(sp>0.15)|(zm>0.0015)
    cam.append(moving.mean())
    # ramp: frames for speed to go from 10% to 90% of its peak at start of the move
    if sp.max()>0.5:
        pk=sp.max(); i0=np.argmax(sp>0.1*pk); i1=np.argmax(sp>0.9*pk)
        j1=len(sp)-1-np.argmax(sp[::-1]>0.9*pk); j0=len(sp)-1-np.argmax(sp[::-1]>0.1*pk)
        if i1>i0 and j0>j1 and (i1-i0)>=3 and (j0-j1)>=3 and pk>1.0: prof.append(((i1-i0)/fps,(j0-j1)/fps,pk))
# fades from/to black
dark=L<12
fade_in=next((i for i in range(n) if not dark[i]),0)/fps
# cut type: flash (lum jump up >40%) vs hard
types={'hard':0,'to/from black':0,'flash':0}
for c in cuts:
    a=L[max(0,c-2)];b=L[min(n-1,c+1)]
    if min(a,b)<12: types['to/from black']+=1
    elif b>a*1.4 and b-a>20: types['flash']+=1
    else: types['hard']+=1
def q(xs):
    xs=sorted(xs);m=len(xs)
    return f'n={m} p10={xs[m//10]:.2f} p25={xs[m//4]:.2f} median={xs[m//2]:.2f} p75={xs[3*m//4]:.2f} p90={xs[9*m//10]:.2f}' if m else 'n=0'
print(json.dumps({'file':path.split('/')[-1],'seconds':round(n/fps,1),'shots':len(lens)},ensure_ascii=False))
print('SHOT LENGTH (s):',q(lens))
print('cuts per minute: %.1f'%(len(cuts)/(n/fps)*60))
print('CUT TYPES:',types)
print('share of shot time with camera moving: median %.0f%%, shots with any camera move: %.0f%%'%(100*st.median(cam),100*np.mean([c>0.2 for c in cam])))
if prof:
    print('CAMERA MOVE ease-in (10->90%% of peak speed) s:',q([p[0] for p in prof]))
    print('CAMERA MOVE ease-out (90->10%%) s:',q([p[1] for p in prof]))
mv=[p for p in prof];print('camera moves kept',len(mv),'peak speed px/frame@320w median %.1f'%st.median([p[2] for p in mv]) if mv else '')
print('opening from black: %.2f s'%fade_in)
np.save('/tmp/'+path.split('/')[-1]+'.npy',np.array([d,L]))
open('/tmp/'+path.split('/')[-1]+'.cuts.json','w').write(json.dumps([c/fps for c in cuts]))

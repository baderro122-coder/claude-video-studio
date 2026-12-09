"""Group Lottie keyframes into whole MOVES (start->settle) and measure professional timing."""
import json,sys,statistics as st,collections,math
def val(v):
    if isinstance(v,list): return [x for x in v if isinstance(x,(int,float))]
    return [v] if isinstance(v,(int,float)) else []
def dist(a,b): return math.sqrt(sum((x-y)**2 for x,y in zip(a,b))) if a and b else 0
def first(x): return x[0] if isinstance(x,list) else x
def moves_of(prop,fr):
    k=prop.get('k')
    if not (isinstance(k,list) and k and isinstance(k[0],dict) and 't' in k[0]): return []
    keys=[];  
    for j,kf in enumerate(k):
        s=val(kf.get('s'))
        if not s and j>0: s=val(k[j-1].get('e'))
        keys.append((kf['t']/fr,s,kf))
    out=[];run=[]
    for (t0,s0,kf0),(t1,s1,_) in zip(keys,keys[1:]):
        changing = dist(s0,s1)>1e-3 and not kf0.get('h')
        if changing: run.append((t0,t1,s0,s1,kf0))
        elif run: out.append(run); run=[]
    if run: out.append(run)
    res=[]
    for r in out:
        start,end=r[0][0],r[-1][1]; a,b=r[0][2],r[-1][3]
        o=r[0][4].get('o',{}); i=r[-1][4].get('i',{})
        ox,oy=first(o.get('x',0.0)),first(o.get('y',0.0)); ix,iy=first(i.get('x',1.0)),first(i.get('y',1.0))
        # overshoot: any intermediate key beyond the final value along the move direction
        over=0
        if len(a)==len(b) and dist(a,b)>0 and len(r)>1:
            d=[y-x for x,y in zip(a,b)]; L=dist(a,b)
            for seg in r[:-1]:
                p=seg[3]; proj=sum((pp-aa)*dd for pp,aa,dd in zip(p,a,d))/L
                over=max(over,(proj-L)/L)
        res.append(dict(start=start,end=end,dur=end-start,keys=len(r)+1,ox=ox,oy=oy,ix=ix,iy=iy,over=over))
    return res
def walk(layers,fr,acc):
    for L in layers:
        ks=L.get('ks',{}); lm=[]
        for name,key in (('pos','p'),('scale','s'),('rot','r'),('opacity','o')):
            p=ks.get(key)
            if isinstance(p,dict):
                for m in moves_of(p,fr): m['prop']=name; lm.append(m)
            elif key=='p' and isinstance(ks.get('p'),dict)==False and isinstance(ks.get('p'),dict): pass
        if isinstance(ks.get('p'),dict) and ks['p'].get('s'):  # split position
            for ax in ('x','y'):
                p=ks['p'].get(ax)
                if isinstance(p,dict):
                    for m in moves_of(p,fr): m['prop']='pos'; lm.append(m)
        acc['moves']+=lm
        if lm: acc['layers'].append(min(m['start'] for m in lm))
        if L.get('layers'): walk(L['layers'],fr,acc)
def q(xs,f='{:.2f}'):
    xs=sorted(xs);n=len(xs)
    return 'n=0' if not n else f'n={n}  p10={f.format(xs[n//10])}  p25={f.format(xs[n//4])}  median={f.format(xs[n//2])}  p75={f.format(xs[3*n//4])}  p90={f.format(xs[9*n//10])}'
M=[];stag=[];multi=0;names=[]
for f in sys.argv[1:]:
    try: d=json.load(open(f))
    except Exception: continue
    fr=d.get('fr',30); acc={'moves':[],'layers':[]}
    walk(d.get('layers',[]),fr,acc)
    for a in d.get('assets',[]):
        if a.get('layers'): walk(a['layers'],fr,acc)
    if not acc['moves']: continue
    names.append(f.split('/')[-1]); M+=acc['moves']
    ls=sorted(set(round(x,3) for x in acc['layers']))
    stag+=[b-a for a,b in zip(ls,ls[1:]) if 0<b-a<=0.8]
print('animations:',len(names)); print('whole moves:',len(M))
print('\nWHOLE-MOVE duration (s), by property:')
for p in ('pos','scale','rot','opacity'): print(f'  {p:8s}',q([m['dur'] for m in M if m['prop']==p]))
two=[m for m in M if m['keys']==2]
print('\nTwo-key moves (designed ease, not hand-keyed):',len(two))
def kind(m):
    if abs(m['ox']-m['oy'])<.02 and abs(m['ix']-m['iy'])<.02: return 'linear'
    if m['iy']>1.02 or m['oy']<-.02: return 'overshoot/anticipation in curve'
    so = m['ox']-m['oy']>0.1; si = m['iy']-m['ix']>0.1
    return 'ease-in-out' if so and si else 'ease-out (soft land)' if si else 'ease-in (soft start)' if so else 'near-linear'
c=collections.Counter(kind(m) for m in two)
for k,v in c.most_common(): print(f'  {k:32s}{v/len(two)*100:5.0f}%')
io=[m for m in two if kind(m)=='ease-in-out']
if io:
    print('  ease-in-out median handles: out x=%.2f  in x=%.2f  (AE influence: out %.0f%%, in %.0f%%)'%(st.median([m['ox'] for m in io]),st.median([m['ix'] for m in io]),st.median([m['ox'] for m in io])*100,(1-st.median([m['ix'] for m in io]))*100))
    asym=[(1-m['ix'])-m['ox'] for m in io]; print('  landing ease stronger than start ease in %.0f%% of ease-in-out moves'%(100*sum(a>0.05 for a in asym)/len(asym)))
ov=[m['over'] for m in M if m['keys']>=3 and m['prop'] in('pos','scale')]
print('\nOVERSHOOT in multi-key pos/scale moves:  share with overshoot >2%%: %.0f%%'%(100*sum(o>0.02 for o in ov)/max(1,len(ov))))
print('  overshoot size when present:',q([o*100 for o in ov if o>0.02],'{:.0f}%'))
print('\nSTAGGER between layers entering (s):',q(stag))
# overlap between consecutive moves of same layer set: next starts before previous ends
M2=sorted(M,key=lambda m:m['start']); ovl=[]
for a,b in zip(M2,M2[1:]):
    if b['start']<a['end'] and b['start']>a['start']: ovl.append((a['end']-b['start'])/max(a['dur'],1e-6))
print('OVERLAP: next move begins while previous still running, overlap fraction',q(ovl,'{:.0%}'))

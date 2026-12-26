import numpy as np
from PIL import Image, ImageFilter
r=np.random.default_rng(7)
def smooth(h,w,sy,sx):
    a=Image.fromarray((r.random((max(2,h//sy),max(2,w//sx)))*255).astype('uint8')).resize((w,h),Image.BICUBIC)
    return np.asarray(a).astype(float)/255
# خشب الجوز: ألواح أفقية بعروق
W,H=1400,1000; planks=5; out=np.zeros((H,W,3)); ph=H//planks
for i in range(planks):
    y=np.arange(ph)[:,None]/ph; warp=smooth(ph,W,90,420)*2.2+smooth(ph,W,30,160)*.35
    rings=.5+.5*np.sin((y*3.2+warp)*2*np.pi*2.1)
    fib=smooth(ph,W,2,140)*.6+smooth(ph,W,1,40)*.4
    v=.50+.20*(rings-.5)+.34*(fib-.5)+(r.random()-.5)*.10
    pores=(smooth(ph,W,1,18)>.80)*.10; v=v-pores
    e=np.minimum(np.arange(ph),np.arange(ph)[::-1])[:,None]; v=v*np.clip(.35+e/5,0,1)
    c0,c1=np.array([46,24,11]),np.array([140,84,43]); out[i*ph:(i+1)*ph]=c0+(c1-c0)*np.clip(v,0,1)[...,None]
Image.fromarray(out.clip(0,255).astype('uint8')).save('wood.jpg',quality=72)
# حبيبات جلد وورق (قناة شفافية)
def tile(name,b,amp):
    n=r.random((192,192)); im=Image.fromarray((np.tile(n,(3,3))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(b))
    a=np.asarray(im)[192:384,192:384].astype(float); a=(a-a.mean())/a.std(); g=np.zeros((192,192,2),'uint8')
    g[...,0]=np.where(a>0,255,0); g[...,1]=np.clip(abs(a)*amp,0,255); Image.fromarray(g,'LA').save(name,optimize=True)
tile('leather.png',.9,13); tile('paper.png',.6,3)

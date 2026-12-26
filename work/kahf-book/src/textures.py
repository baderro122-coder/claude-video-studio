import numpy as np
from PIL import Image, ImageFilter
r=np.random.default_rng(7)
def smooth(h,w,sy,sx):
    a=Image.fromarray((r.random((max(2,h//sy),max(2,w//sx)))*255).astype('uint8')).resize((w,h),Image.BICUBIC)
    return np.asarray(a).astype(float)/255
# حبيبات جلد (قناة شفافية)
def tile(name,b,amp):
    n=r.random((192,192)); im=Image.fromarray((np.tile(n,(3,3))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(b))
    a=np.asarray(im)[192:384,192:384].astype(float); a=(a-a.mean())/a.std(); g=np.zeros((192,192,2),'uint8')
    g[...,0]=np.where(a>0,255,0); g[...,1]=np.clip(abs(a)*amp,0,255); Image.fromarray(g,'LA').save(name,optimize=True)
tile('leather.png',.9,13)

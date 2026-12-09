import math, random
random.seed(7)
W,H=1080,1920; HZ=1020  # horizon / eye level
o=[]
def poly(pts,fill,extra=''): o.append(f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x,y in pts)}" fill="{fill}" {extra}/>')
def lerp(a,b,t): return a+(b-a)*t
o.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
o.append('''<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f86c6"/><stop offset=".55" stop-color="#9cc6e8"/><stop offset="1" stop-color="#e8eef0"/></linearGradient>
<radialGradient id="sunglow" cx="250" cy="480" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff6d8" stop-opacity=".9"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
<linearGradient id="cloudshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f1f4f8"/><stop offset="1" stop-color="#b9c7d8"/></linearGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="edge"><feGaussianBlur stdDeviation="1.2"/></filter>
<linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fae8a"/><stop offset=".35" stop-color="#5d9a5a"/><stop offset="1" stop-color="#2f6e3c"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe3f2"/><stop offset=".4" stop-color="#8fc0e4"/><stop offset="1" stop-color="#3f86c0"/></linearGradient>
</defs>''')
o.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/><rect width="{W}" height="{H}" fill="url(#sunglow)"/>')
o.append('<circle cx="250" cy="480" r="62" fill="#fffbea"/>')
# cumulus: lumps of varied size, flat darker base, lit from upper-left; smaller/flatter near horizon
def cloud(cx,base,w,h,seed):
    r=random.Random(seed); g=[]
    n=int(7+w/60)
    for i in range(n):
        t=i/(n-1); x=cx-w/2+t*w+r.uniform(-w*.04,w*.04)
        hump=math.sin(math.pi*t)**.8
        rad=(h*.35+h*.55*hump)*r.uniform(.75,1.1)
        g.append((x,base-rad*.75,rad))
    s=''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr:.1f}"/>' for x,y,rr in g)
    cid=f'c{seed}'
    o.append(f'<clipPath id="{cid}"><rect x="{cx-w}" y="0" width="{2*w}" height="{base}"/></clipPath>')
    o.append(f'<g clip-path="url(#{cid})" filter="url(#edge)"><g fill="url(#cloudshade)">{s}</g>')
    # shadow on the side away from the sun (right/bottom)
    s2=''.join(f'<circle cx="{x+rr*.35:.1f}" cy="{y+rr*.3:.1f}" r="{rr*.8:.1f}"/>' for x,y,rr in g)
    o.append(f'<g fill="#9fb2c9" opacity=".35" filter="url(#soft)">{s2}</g></g>')
cloud(720,420,420,190,1); cloud(300,650,300,120,2); cloud(860,820,220,70,3); cloud(160,900,150,45,4)
# far range: pale, low contrast (aerial perspective)
far=[(0,980)]; x=0
while x<W:
    x+=random.uniform(60,130); far.append((x,random.uniform(860,960)))
far+= [(W,1030),(0,1030)]
poly(far,'#b4c6d6')
# two mountains with a V valley at x~560; light from left -> left faces lit
def mountain(left,peak,right,lit,shade,snow_lit,snow_shade,snowfrac):
    px,py=peak
    poly([left,peak,(px+ (right[0]-px)*.08, lerp(py,right[1],.5)),(px,right[1])],lit)
    poly([peak,right,(px,right[1]),(px+(right[0]-px)*.08,lerp(py,right[1],.5))],shade)
    # snow follows both slopes, jagged lower edge
    a=snowfrac
    L=(lerp(px,left[0],a),lerp(py,left[1],a)); R=(lerp(px,right[0],a),lerp(py,right[1],a))
    mid=lerp(py,left[1],a*1.25)
    jag_l=[L,(lerp(L[0],px,.3),mid-10),(lerp(L[0],px,.55),mid+12),(px,mid-5)]
    jag_r=[(px,mid-5),(lerp(px,R[0],.4),mid+18),(lerp(px,R[0],.7),mid-4),R]
    poly([peak]+jag_l[:]+[(px,mid-5)],snow_lit)
    poly([peak,(px,mid-5)]+jag_r[1:],snow_shade)
mountain((60,1080),(330,690),(570,1090),'#7f97b0','#55697f','#ffffff','#c9d6e4',.28)
mountain((550,1090),(800,620),(1080,1010),'#8aa1b8','#5b6f86','#ffffff','#cdd9e6',.26)
# foothills and meadow
poly([(0,1050),(300,1035),(560,1075),(820,1030),(1080,1045),(1080,H),(0,H)],'url(#meadow)')
# river: source = snowmelt spring high in the valley, widens and its bends open up toward the viewer
def river_center(t):  # t 0 far(source) .. 1 near
    y=lerp(1080,H+40,t**1.6)
    depth=(y-HZ)/(H-HZ)               # 0 at horizon .. 1 at bottom
    amp=40+380*depth**1.4             # bends open up when near
    x=560+amp*math.sin(t*3.2*math.pi+0.3)*0.55
    w=4+230*depth**1.5                # width proportional to distance below horizon
    return x,y,w
N=160; L=[];R=[]
for i in range(N+1):
    t=i/N; x,y,w=river_center(t)
    xa,ya,_=river_center(max(0,t-1/N)); x2,y2,_=river_center(min(1,t+1/N)); ang=math.atan2(y2-ya,x2-xa)+math.pi/2
    L.append((x+math.cos(ang)*w/2,y+math.sin(ang)*w/2)); R.append((x-math.cos(ang)*w/2,y-math.sin(ang)*w/2))
poly(L+R[::-1],'url(#water)')
# thin waterfall from the snowmelt down the valley to the river start
for k,(w_,op) in enumerate([(3,.9),(5,.8),(7,.85)]):
    pass
o.append('<path d="M392 842 C420 900 455 950 488 1000 S540 1060 560 1082" stroke="#dcebf7" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>')
o.append('<path d="M392 842 C420 900 455 950 488 1000" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>')
# a few soft highlights on the water, horizontal and shorter far away
for i in range(28):
    t=random.uniform(.15,.98); x,y,w=river_center(t)
    ln=w*random.uniform(.15,.35)
    o.append(f'<line x1="{x-ln/2:.1f}" y1="{y:.1f}" x2="{x+ln/2:.1f}" y2="{y:.1f}" stroke="#ffffff" stroke-opacity=".5" stroke-width="{max(1,w*.03):.1f}" stroke-linecap="round"/>')
# conifers stand on the ground; height proportional to distance below the horizon; lit from the left
def conifer(x,y):
    h=(y-HZ)*0.30; w=h*.42
    if h<6: return
    o.append(f'<ellipse cx="{x+w*.35:.1f}" cy="{y:.1f}" rx="{w*.55:.1f}" ry="{w*.12:.1f}" fill="#1d3f25" opacity=".35"/>')
    o.append(f'<rect x="{x-w*.05:.1f}" y="{y-h*.12:.1f}" width="{w*.1:.1f}" height="{h*.14:.1f}" fill="#4a3424"/>')
    for k in range(3):
        top=y-h+k*h*.27; base=y-h*.1-((2-k)*h*.2)
        half=w*(.32+k*.09)
        poly([(x,top),(x-half,base),(x,base)],'#3f7a48')
        poly([(x,top),(x,base),(x+half,base)],'#24502f')
pts=[]
for i in range(26):
    y=random.uniform(1085,H+80); x,_,w=river_center(((y-1080)/(H+40-1080))**(1/1.6))
    side=random.choice([-1,1]); off=w/2+(y-HZ)*0.13+random.uniform(30,80)+(y-HZ)*random.uniform(.1,.45)
    xx=x+side*off
    hw=((y-HZ)*0.30*.42)*.45
    if -40<xx<W+40 and abs(xx-x)>w/2+hw+25: pts.append((xx,y))
for x,y in sorted(pts,key=lambda p:p[1]): conifer(x,y)
o.append('</svg>')
open('river_fixed.svg','w').write('\n'.join(o))

# Dessine la carte d'Orbelle en relief et l'écrit dans site/ville-relief.js (lu par site/carte-jeu.js).
# Usage : python game/media-local/outils/carte-relief.py
# Tout est calculé : les rues et le fleuve d'abord, puis les maisons et les arbres au hasard (toujours le même tirage),
# puis les neuf lieux. Vue de biais : u et v sont les deux axes du sol, z la hauteur (voir I).
import json,math,os,random
LIEUX=dict(mediatheque=(104,112),place=(236,158),parc=(444,150),halle=(140,236),tanneurs=(66,338),pont=(318,300),quai=(206,410),musee=(372,432),stade=(486,366))
def bez(p0,p1,p2,p3,n=24): return [tuple((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d for a,b,c,d in zip(p0,p1,p2,p3)) for t in [i/n for i in range(n+1)]]
def quad(p0,c,p2,n=16): return [tuple((1-t)**2*a+2*(1-t)*t*b+t*t*d for a,b,d in zip(p0,c,p2)) for t in [i/n for i in range(n+1)]]
FLEUVE=bez((-420,470),(-200,470),(110,412),(178,356))+bez((178,356),(246,300),(420,300),(590,214))[1:]+bez((590,214),(760,128),(800,160),(1000,140))[1:]
FD="M-420 470C-200 470 110 412 178 356S420 300 590 214S800 160 1000 140"
M=(318,214); S=(318,352)
ROUTES=[quad(M,(280,170),(236,166)),quad((236,166),(170,120),(104,122)),quad(M,(385,190),(444,160)),quad(M,(230,222),(140,244)),quad((140,244),(90,280),(66,346)),[M,S],quad(S,(262,368),(206,416)),quad(S,(330,400),(372,438)),quad(S,(410,350),(486,374)),
 quad((104,122),(40,130),(-160,60)),quad((236,166),(250,70),(300,-60)),quad((444,160),(560,120),(760,60)),quad((66,346),(-20,340),(-160,380)),quad((372,438),(420,480),(440,560)),quad((486,374),(600,380),(760,330)),quad((206,416),(120,470),(60,560)),quad((104,122),(100,40),(140,-60)),quad((444,160),(440,60),(470,-60))]
def dseg(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/((dx*dx+dy*dy) or 1))); return math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
def dpoly(p,l): return min(dseg(p,a,b) for a,b in zip(l,l[1:]))
def droutes(p): return min(dpoly(p,r) for r in ROUTES)
def pts(l): return " ".join(f"{x:.1f},{y:.1f}" for x,y in l)
def poly(l,c,plus=""): return f'<polygon points="{pts(l)}" fill="{c}" {plus}/>'
def ligne(l,c,e,plus=""): return f'<polyline points="{pts(l)}" fill="none" stroke="{c}" stroke-width="{e}" stroke-linecap="round" stroke-linejoin="round" {plus}/>'
def rond(x,y,r,c,plus=""): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}" {plus}/>'
def ell(x,y,a,b,c,plus=""): return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{a}" ry="{b}" fill="{c}" {plus}/>'
def rect(x,y,l,h,c,r=0,plus=""): return f'<rect x="{x:.1f}" y="{y:.1f}" width="{l}" height="{h}" rx="{r}" fill="{c}" {plus}/>'
def ch(d,c="none",plus=""): return f'<path d="{d}" fill="{c}" {plus}/>'
def teinte(c,k):
    r=[int(c[i:i+2],16) for i in (1,3,5)]; r=[max(0,min(255,round(v*k if k<1 else v+(255-v)*(k-1)))) for v in r]; return "#%02x%02x%02x"%tuple(r)

rng=random.Random(7)
KU,KV=.87,.44
def I(cx,cy,u,v,z=0): return (cx+(u-v)*KU, cy+(u+v)*KV-z)
def face(cx,cy,f,a,b,t0,t1,z0,z1):  # rectangle sur une facade : "g" gauche (v=b), "d" droite (u=a)
    if f=="g": q=lambda t,z:I(cx,cy,-a+2*a*t,b,z)
    else: q=lambda t,z:I(cx,cy,a,b-2*b*t,z)
    return [q(t0,z0),q(t1,z0),q(t1,z1),q(t0,z1)]
def ombre(cx,cy,a,b,h):
    k=h*.9; l=[I(cx,cy,-a,b),I(cx,cy,a,b),I(cx,cy,a,-b)]; d=lambda p:(p[0]+k,p[1]+k*.18)
    return poly([l[0],l[1],l[2],d(I(cx,cy,a,-b)),d(l[1]),d(l[0])],"#1f3140",'opacity=".2"')
def bat(cx,cy,a,b,h,mur="#efe3cc",toit="#6f7f8c",r=None,forme="pignon",fen=True,n=(3,2),et=1,porte=True,chem=True,vit="#5f7d8f"):
    o=ombre(cx,cy,a,b,h); g,d=teinte(mur,1.12),teinte(mur,.8)
    o+=poly(face(cx,cy,"g",a,b,0,1,0,h),g)+poly(face(cx,cy,"d",a,b,0,1,0,h),d)
    o+=poly(face(cx,cy,"g",a,b,0,1,0,1.4),teinte(mur,.72))+poly(face(cx,cy,"d",a,b,0,1,0,1.4),teinte(mur,.58))
    if fen:
        for f,k in (("g",n[0]),("d",n[1])):
            for e in range(et):
                z=h*(e+.42)/et
                for i in range(k):
                    t=(i+.5)/k; w=.16/k*2; hh=min(4.6,h/et*.42)
                    if porte and f=="g" and e==0 and i==k//2: o+=poly(face(cx,cy,f,a,b,t-w*.8,t+w*.8,0,min(6,h/et*.75)),"#5a4334"); continue
                    o+=poly(face(cx,cy,f,a,b,t-w-.012,t+w+.012,z-.5,z+hh+.5),"#ffffff" if f=="g" else "#d9d2c4")+poly(face(cx,cy,f,a,b,t-w,t+w,z,z+hh),vit if f=="g" else teinte(vit,.75))
    if r is None: r=b*.62
    s=1.6; A,B=a+s,b+s
    if forme=="plat":
        t=[I(cx,cy,-A,-B,h),I(cx,cy,A,-B,h),I(cx,cy,A,B,h),I(cx,cy,-A,B,h)]; o+=poly(t,toit)+poly([I(cx,cy,-A,B,h),I(cx,cy,A,B,h),I(cx,cy,A,B,h-1.6),I(cx,cy,-A,B,h-1.6)],teinte(toit,1.3))+poly([I(cx,cy,A,-B,h),I(cx,cy,A,B,h),I(cx,cy,A,B,h-1.6),I(cx,cy,A,-B,h-1.6)],teinte(toit,.75)); return o
    m=0 if forme=="pignon" else min(a,b)*.75
    c1,c2=I(cx,cy,-A+m,0,h+r),I(cx,cy,A-m,0,h+r)
    o+=poly([I(cx,cy,-A,-B,h),I(cx,cy,A,-B,h),c2,c1],teinte(toit,.78))
    if m: o+=poly([I(cx,cy,A,-B,h),I(cx,cy,A,B,h),c2],teinte(toit,.72))
    else: o+=poly([I(cx,cy,a,-b,h),I(cx,cy,a,b,h),I(cx,cy,a,0,h+r)],d)
    P=[I(cx,cy,-A,B,h),I(cx,cy,A,B,h),c2,c1]; o+=poly(P,teinte(toit,1.12))
    for k in (.25,.5,.75):
        L=lambda p,q:(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k); o+=ligne([L(P[0],P[3]),L(P[1],P[2])],teinte(toit,.86),.45)
    o+=ligne([c1,c2],teinte(toit,1.35),.8)
    if chem:
        x,y=I(cx,cy,-a*.45,0,h+r-1); o+=rect(x-1.6,y-5,3.2,6,"#a9654a")+rect(x-2,y-5.6,4,1.3,"#7d4636")
    return o
def arbre(x,y,r=8,c="#4d7a4b"):
    o=ell(x+r*.7,y+.6,r*1.15,r*.38,"#1f3140",'opacity=".2"')+rect(x-.9,y-r*.7,1.8,r*.8,"#5d4835")
    for dx,dy,q,k in ((0,-1.35,1,.8),(-.45,-1.2,.68,.98),(.42,-1.3,.66,.9),(-.1,-1.85,.7,1.1),(-.35,-2,.34,1.28)): o+=rond(x+dx*r,y+dy*r,round(q*r,1),teinte(c,k))
    return o
def cypres(x,y,h=20): return ell(x+5,y,7,2,"#1f3140",'opacity=".2"')+ch(f"M{x-4} {y}q-1.5 -{h*.6} 4 -{h}q5.5 {h*.4} 4 {h}z","#3c6446")+ch(f"M{x-4} {y}q-1.5 -{h*.6} 4 -{h}q0 {h*.5} -1 {h}z","#55815a")
o='<defs><linearGradient id="ae" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2f6f8d"/><stop offset=".5" stop-color="#4a8fa9"/><stop offset="1" stop-color="#6fb0bd"/></linearGradient><linearGradient id="as" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c3cfa6"/><stop offset="1" stop-color="#9db58a"/></linearGradient><radialGradient id="al" cx=".25" cy=".1" r="1.1"><stop offset="0" stop-color="#fff2cf" stop-opacity=".5"/><stop offset=".55" stop-color="#fff2cf" stop-opacity="0"/><stop offset="1" stop-color="#1d3a4a" stop-opacity=".22"/></radialGradient></defs>'
o+=rect(-600,-600,1800,1700,"url(#as)")
# prés et champs
for x,y,a,b,c in ((-60,220,90,26,"#b2c48f"),(600,60,110,30,"#b8c795"),(560,450,120,30,"#8fab7c"),(-50,60,90,28,"#a9be8a"),(20,460,90,18,"#8fab7c")): o+=ell(x,y,a,b,c)
# le fleuve et ses quais de pierre
o+=f'<path d="{FD}" fill="none" stroke="#7f8c70" stroke-width="68" opacity=".45"/><path d="{FD}" fill="none" stroke="#d8cdb4" stroke-width="61"/><path d="{FD}" fill="none" stroke="#a89c84" stroke-width="56"/><path d="{FD}" fill="none" stroke="url(#ae)" stroke-width="51"/>'
for dy,da,op in ((-16,"14 90 30 60",.4),(-6,"26 130 8 80",.3),(5,"10 70 40 120",.3),(15,"22 100 12 75",.35)): o+=f'<path d="{FD}" transform="translate(0 {dy})" fill="none" stroke="#d5edf0" stroke-width="1.1" stroke-dasharray="{da}" opacity="{op}" stroke-linecap="round"/>'
for r in ROUTES[:5]+ROUTES[6:]: o+=ligne(r,"#a99c80",15.5)
for r in ROUTES[:5]+ROUTES[6:]: o+=ligne(r,"#ddd2ba",14)
for r in ROUTES[:5]+ROUTES[6:]: o+=ligne(r,"#efe7d6",9)
o+=ell(318,212,20,11,"#a99c80")+ell(318,211,19,10,"#efe7d6")+ell(318,352,17,9,"#a99c80")+ell(318,351,16,8,"#efe7d6")
# places et parc
px,py=LIEUX["place"]; SOL={}; SOL["place"]=poly([I(px,py-6,-34,-34),I(px,py-6,34,-34),I(px,py-6,34,34),I(px,py-6,-34,34)],"#cfc2a7")+poly([I(px,py-7,-32,-32),I(px,py-7,32,-32),I(px,py-7,32,32),I(px,py-7,-32,32)],"#e8dec9")
for k in range(-3,4): SOL["place"]+=ligne([I(px,py-7,k*8,-32),I(px,py-7,k*8,32)],"#d6c9ae",.6)+ligne([I(px,py-7,-32,k*8),I(px,py-7,32,k*8)],"#d6c9ae",.6)
gx,gy=LIEUX["parc"]; SOL["parc"]=ell(gx,gy-8,76,37,"#7f9f6c")+ell(gx,gy-10,74,35,"#96b67c")+ell(gx,gy-10,58,25,"none",'stroke="#e5dcc4" stroke-width="3.4"')+ch(f"M{gx-58} {gy-10}Q{gx} {gy+6} {gx+58} {gy-14}","none",'stroke="#e5dcc4" stroke-width="3"')+ell(gx+16,gy-16,21,8,"#7d8f6b")+ell(gx+16,gy-17,20,7.4,"#5b9db2")+ell(gx+11,gy-19,9,2,"#a9d3da",'opacity=".7"')
qx,qy=LIEUX["quai"]; SOL["quai"]=poly([(qx-66,qy+16),(qx-56,qy-16),(qx+30,qy-42),(qx+72,qy-10),(qx+40,qy+22)],"#c9bda3")+poly([(qx-64,qy+13),(qx-55,qy-17),(qx+30,qy-43),(qx+69,qy-11),(qx+39,qy+19)],"#e4dac4")
FOND0=o
DESSIN={}; ICI=None                                    # un lieu : la liste (profondeur, dessin) de ses morceaux
def pose(y,d): DESSIN.setdefault(ICI,[]).append((y,d))
MURS=["#efe3cc","#f3ead8","#e6d2b3","#ead9c6","#dfcdb6","#f0dcc0"]; TOITS=["#5f7180","#697b88","#566673","#b5674a","#a85c44","#c07a57","#75675d"]
VERTS=["#4d7a4b","#5c8752","#456f4c","#6d8f4e"]
MAISONS=[]; ARBRES=[]                                   # (x, y, hauteur, mur, toit, forme) ; (x, y, rayon, vert)
U=20
zones={"mediatheque":56,"place":54,"parc":86,"halle":58,"tanneurs":54,"pont":40,"quai":64,"musee":58,"stade":78}
for i in range(-30,40):
    for j in range(-30,40):
        x,y=I(280,235,i*U-60,j*U-60)
        if not(-170<x<730 and -50<y<530): continue
        if dpoly((x,y),FLEUVE)<47 or droutes((x,y))<14: continue
        if any(math.hypot(x-LIEUX[k][0],(y-(LIEUX[k][1]-10))*1.45)<r for k,r in zones.items()): continue
        dc=math.hypot(x-225,(y-190)*1.2); dens=max(.07,.74-dc/300)
        if y>330: dens=max(.06,.42-math.hypot(x-320,(y-410)*1.3)/330)
        q=rng.random()
        if q<dens:
            h=rng.choice([8,9,10,12,14]) if dc<170 else rng.choice([7,8,9]); rng.uniform(6.2,7.8); rng.uniform(5.4,6.6)
            MAISONS.append((x,y,h,rng.choice(MURS),rng.choice(TOITS),"pignon" if rng.random()<.7 else "croupe"))
        elif q<dens+.2: ARBRES.append((x+rng.uniform(-4,4),y+rng.uniform(-2,2),rng.uniform(5,8.5),rng.choice(VERTS)))
# --- les lieux
ICI="mediatheque"
x,y=LIEUX["mediatheque"]; d=bat(x,y,30,17,15,"#d9d6cc","#e9e5da",forme="plat",fen=False)
for k in range(13): d+=poly(face(x,y,"g",30,17,.03+k*.074,.03+k*.074+.052,1.5,13),"#4e7d92" if k%3 else "#86b4c2")
for k in range(9): d+=poly(face(x,y,"d",30,17,.05+k*.105,.05+k*.105+.045,1,14),"#a06f45")
d+=bat(x-6,y-14,13,9,9,"#b98355","#7f9d6b",forme="plat",fen=False)+poly(face(x,y,"g",30,17,.44,.56,0,9),"#22404e"); pose(y+6,d)
ICI="place"
x,y=px,py; d=ell(x,y-7,9,4.6,"#a79a80")+ell(x,y-8.4,8,3.9,"#6db0bf")+rect(x-1,y-17,2,9,"#b7aa90")+ell(x,y-17,4,1.8,"#cfc2a7")+ch(f"M{x-4} {y-9}q4 -16 8 0","none",'stroke="#e6f6f8" stroke-width=".9"'); pose(y-6,d)
def etal(x,y,c):
    a,b,h=8,5.5,8; e=ombre(x,y,a,b,6)+poly(face(x,y,"g",a,b,0,1,0,3.4),"#a97a4c")+poly(face(x,y,"d",a,b,0,1,0,3.4),"#835a35")
    for k in range(5): p=I(x,y,-6+k*3,b-1,4.4); e+=rond(p[0],p[1],1.2,["#d6493b","#e8a33a","#6d9a3f","#d6493b","#f0c64f"][k])
    for k in range(6):
        t0,t1=-a-1+k*(2*a+2)/6,-a-1+(k+1)*(2*a+2)/6; col=c if k%2==0 else "#f7f1e4"; e+=poly([I(x,y,t0,b+2,h),I(x,y,t1,b+2,h),I(x,y,t1,-b,h+4.5),I(x,y,t0,-b,h+4.5)],col)+poly([I(x,y,t0,b+2,h),I(x,y,t1,b+2,h),I(x,y,t1,b+2,h-1.8),I(x,y,t0,b+2,h-1.8)],teinte(col,.85))
    return e
for u,v,c in ((-20,-18,"#b5483b"),(6,-22,"#2f6c80"),(-22,8,"#c98a2e"),(20,-4,"#4f7d52"),(2,20,"#b5483b"),(22,20,"#2f6c80")):
    q=I(x,y-7,u,v); pose(q[1]+2,etal(q[0],q[1],c))
def passant(x,y,c,p="#d9a77f"): return ell(x+1.6,y,2.6,.9,"#1f3140",'opacity=".25"')+ch(f"M{x-1.6} {y}v-4.4q1.6 -1.6 3.2 0v4.4z",c)+rond(x,y-6.4,1.35,p)
for _ in range(16):
    q=I(px,py-7,rng.uniform(-29,29),rng.uniform(-29,29)); pose(q[1],passant(q[0],q[1],rng.choice(["#34495a","#a94b3f","#d2a04b","#55786a","#efe9dc"])))
ICI="parc"
x,y=gx,gy
for dx,dy,r in ((-52,-20,10),(-38,-32,9),(-15,-38,10),(12,-38,8.5),(40,-32,11),(58,-18,9),(60,0,8),(34,8,9),(-58,-2,9),(-34,12,8.5),(-8,-3,7)): pose(y+dy,arbre(x+dx,y+dy,r,rng.choice(["#4d7a4b","#6a9152","#47714e"])))
sx,sy=x-24,y-12; s=ell(sx+8,sy,17,5,"#1f3140",'opacity=".2"')+ch(f"M{sx-1.5} {sy}q1 -12 -1 -20h4q-1 10 1 20z","#5d4835")
for k in range(-6,7): s+=ch(f"M{sx} {sy-25}q{k*2.2} -5 {k*2.6} {10+(6-abs(k))*1.6}","none",f'stroke="{"#7fa35a" if k%2 else "#94b66a"}" stroke-width="2.6" stroke-linecap="round"')
pose(sy+1,s); 
ICI="halle"
x,y=LIEUX["halle"]; d=ombre(x,y,36,17,20)
for f,k in (("g",9),("d",5)):
    d+=poly(face(x,y,f,36,17,0,1,0,15),"#3b4f58" if f=="g" else "#2d3e46")
    for i in range(k):
        t=(i+.5)/k; w=.38/k; q=face(x,y,f,36,17,t-w,t+w,0,10); m=((q[2][0]+q[3][0])/2,(q[2][1]+q[3][1])/2-4); d+=poly([q[0],q[1],q[2],m,q[3]],"#f0c67a" if f=="g" else "#c79a55")
T1="#6d8791"; A,B,h=39,20,15
def pan(z0,z1,b0,b1,a0,a1,c,cd): return poly([I(x,y,-a0,-b0,z0),I(x,y,a0,-b0,z0),I(x,y,a1,-b1,z1),I(x,y,-a1,-b1,z1)],teinte(c,.75))+poly([I(x,y,a0,-b0,z0),I(x,y,a0,b0,z0),I(x,y,a1,b1,z1),I(x,y,a1,-b1,z1)],teinte(c,.72))+poly([I(x,y,-a0,b0,z0),I(x,y,a0,b0,z0),I(x,y,a1,b1,z1),I(x,y,-a1,b1,z1)],teinte(c,1.1))
d+=pan(h,h+9,B,8,A,28,T1,0)+poly([I(x,y,-28,8,24),I(x,y,28,8,24),I(x,y,28,8,29),I(x,y,-28,8,29)],"#cfe3e4")+poly([I(x,y,28,8,24),I(x,y,28,-8,24),I(x,y,28,-8,29),I(x,y,28,8,29)],"#9cb9bd")
for k in range(12): d+=ligne([I(x,y,-28+k*5.1,8,24),I(x,y,-28+k*5.1,8,29)],"#5d757e",.7)
d+=pan(29,34,9.5,0,29.5,26,T1,0); pose(y+8,d)
ICI="tanneurs"
x,y=LIEUX["tanneurs"]; d=bat(x,y,24,17,24,"#b8674c","#59646c",r=12,n=(5,3),et=2,vit="#f3d58b",chem=False)
d+=poly(face(x,y,"g",24,17,.18,.82,8.6,11.6),"#f6ecd6")+poly(face(x,y,"g",24,17,.2,.8,9.2,11),"#8f2f3b")
for k in range(5): d+=poly(face(x,y,"g",24,17,.22+k*.135,.25+k*.135,0,9),"#f6ecd6")
d+=poly(face(x,y,"d",24,17,.35,.65,5,19),"#8f2f3b")+poly(face(x,y,"d",24,17,.4,.6,12,15),"#f3d58b"); pose(y+7,d)
# kiosque et péniche du quai
ICI="quai"
x,y=qx,qy; d=ell(x+7,y-3,26,7.5,"#1f3140",'opacity=".2"')+ell(x,y-3,22,8,"#a8997d")+ell(x,y-6,22,8,"#efe6d4")
for i,c in enumerate(("#34495a","#a94b3f","#55786a")): d+=passant(x-9+i*9,y-6,c)+ch(f"M{x-7+i*9} {y-11}l4 3","none",'stroke="#d9a441" stroke-width="1.6"')
for a in range(8): 
    t=a*math.pi/4+.3; X,Y=x+20*math.cos(t),y-6+7*math.sin(t); d+=ligne([(X,Y),(X,Y-17)],"#2d4a44",1.2)
d+=ell(x,y-23,24,8.6,"#3b655b")+ch(f"M{x-24} {y-23}Q{x-8} {y-31} {x} {y-41}Q{x+8} {y-31} {x+24} {y-23}Q{x} {y-12} {x-24} {y-23}z","#4d7d70")+ch(f"M{x-24} {y-23}Q{x-8} {y-31} {x} {y-41}Q{x-3} {y-27} {x-6} {y-17.4}Q{x-18} {y-19} {x-24} {y-23}z","#6d9d8d")+rond(x,y-42,1.6,"#e0b04c"); pose(y+4,d)
for u in (-46,46): pose(y+6,arbre(x+u,y+8,7))
def peniche(cx,cy,k=1,c="#7c2f35"):
    q=lambda t,w,z=0:(cx+k*(t*KU*.98+w*.55),cy+k*(-t*KV*.98+w*.62)-z*k)   # t : le long du fleuve, w : la largeur
    def tour(l,w,z): return [q(-l,-w*.8,z),q(-l,w*.8,z),q(-l*.9,w,z),q(l*.62,w,z),q(l,0,z),q(l*.62,-w,z),q(-l*.9,-w,z)]
    def coque(l,w,z0,z1,c): # le bordé visible (côté bas) puis le pont
        a,b=tour(l,w,z0),tour(l,w,z1); return poly([a[0],a[1],b[1],b[0]],teinte(c,.7))+poly([a[1],a[2],a[3],b[3],b[2],b[1]],c)+poly([a[3],a[4],b[4],b[3]],teinte(c,1.18))
    d=poly([(x+2.5,y+2.5) for x,y in tour(37,9,0)],"#17384a",'opacity=".32"')+poly(tour(38.5,9.8,-.6),"#cfe8ec",'opacity=".5"')
    d+=coque(36,8,0,5.5,c)+poly(tour(36,8,5.5),"#efe6d4")+poly(tour(33.5,6.4,5.5),"#c9a876")
    def boite(t0,t1,w,z0,z1,c,toit):
        A=[q(t0,-w,z1),q(t0,w,z1),q(t1,w,z1),q(t1,-w,z1)]; o=poly([q(t0,w,z0),q(t1,w,z0),A[2],A[1]],c)+poly([q(t0,-w,z0),q(t0,w,z0),A[1],A[0]],teinte(c,.78))
        return o+poly(A,toit,f'stroke="{teinte(toit,1.3)}" stroke-width=".5"')
    d+=boite(-28,4,4.6,5.5,12,"#f3ead8","#4b6572")
    for n in range(5): d+=poly([q(-26+n*6,4.6,7.4),q(-22.4+n*6,4.6,7.4),q(-22.4+n*6,4.6,10.4),q(-26+n*6,4.6,10.4)],"#3f6275")
    d+=boite(9,19,4,5.5,8,"#6d8a52","#83a363")
    return d
ICI="musee"
x,y=LIEUX["musee"]; d=bat(x-13,y-6,15,18,17,"#c98a62","#5f7180",r=11,n=(3,3),et=2,chem=False)+bat(x+17,y+4,15,18,15,"#d79c73","#5f7180",r=11,n=(3,3),et=1,vit="#3f6275",chem=False)
q=(x+38,y+14); d+=ligne([(q[0],q[1]),(q[0],q[1]-46)],"#54402f",1.6)+ch(f"M{q[0]+1.5} {q[1]-44}q15 14 14 31h-14z","#f4ecdb",'stroke="#b9ab90" stroke-width=".6"')+ch(f"M{q[0]-1.5} {q[1]-38}q-9 12 -9 25h9z","#b5483b"); pose(y+14,d)
ICI="stade"
x,y=LIEUX["stade"]; d=ell(x+8,y-8,66,31,"#1f3140",'opacity=".2"')+ell(x,y-9,64,30,"#8d9499")+ell(x,y-16,64,30,"#d9dcd8")+ell(x,y-16,58,26.5,"#b9c0c1")+ell(x,y-14,52,23,"#8f979b")+ell(x,y-12.5,49,21,"#b4573f")+ell(x,y-12.5,43,17.6,"#5d8f55")
d+='<clipPath id="ac">'+ell(x,y-12.5,43,17.6,"#000")+"</clipPath><g clip-path='url(#ac)'>"+"".join(rect(x-43+k*14.4,y-32,7.2,40,"#6da062") for k in range(6))+"</g>"
d+=ell(x,y-12.5,8,3.5,"none",'stroke="#f5f2e8" stroke-width=".9"')+ligne([(x,y-30),(x,y+5)],"#f5f2e8",.9)+ch(f"M{x-42} {y-17}h8v9h-8M{x+42} {y-17}h-8v9h8","none",'stroke="#f5f2e8" stroke-width=".9"')
for i in range(70):
    t=rng.uniform(math.pi*1.02,math.pi*1.98); k=rng.uniform(.91,.99); d+=rond(x+60*k*math.cos(t),y-15+27.5*k*math.sin(t),.95,rng.choice(["#a94b3f","#34495a","#f0e6d0","#d2a04b"]))
for a in (-60,60): d+=ligne([(x+a,y-12),(x+a,y-52)],"#6b7479",1.5)+rect(x+a-6,y-57,12,6,"#5a6469",1)+"".join(rond(x+a-4+k*4,y-54,1.3,"#fff3c4") for k in range(3))
pose(y+14,d)
# pont de pierre
def pont():
    x=318; d=""
    d+=ch(f"M{x+11} 268L{x+11} 340L{x+30} 346L{x+30} 276z","#17384a",'opacity=".28"')
    for yy in (285,303,321): d+=ch(f"M{x-15} {yy-5}l-7 5l7 6h30l7 -6l-7 -5z","#9f927a")+ch(f"M{x-15} {yy+1}l-7 -1v4l7 6h30l7 -6v-4l-7 1z","#80745f")
    d+=rect(x-15,256,30,92,"#b7a98d",1)+rect(x-11,254,22,95,"#ece3d0")
    for k in range(16): d+=ligne([(x-10,258+k*6),(x+10,258+k*6)],"#d8ccb3",.6)
    for s in (-15,11): d+=rect(x+s,255,4,93,"#d6c9ad",1)+rect(x+s,255,1.4,93,"#f3ead6",1)
    for s in (-13,13):
        for yy in (258,303,346): d+=ligne([(x+s,yy),(x+s,yy-11)],"#34424a",1.1)+rond(x+s,yy-12,1.9,"#ffe7a3",'stroke="#34424a" stroke-width=".6"')
    return d
ICI="pont"; pose(300,pont()); ICI="bateaux"; pose(340,peniche(263,337,.74)); pose(270,peniche(478,262,.74,"#2f5a66"))

OIE='<g>'+ell(0,0,17,3.6,"#e3f3f4",'opacity=".45"')+ch("M-11-3Q-13-9-8-9Q-1-12 5-8L6-15Q6-21 11-21Q15-20 14-16L12.4-10Q12-1 3 0H-5Q-10 0-11-3z","#fbfaf5",'stroke="#5d7a88" stroke-width=".5"')+ch("M-10-5Q-2-9 5-5Q0 0-6-.6z","#dcdcd4")+ch("M14.4-18.6l5 1.6-5 1.3z","#dd7b2a")+rond(11.6,-18.2,.85,"#20303a")+"</g>"

# --- Les retouches du 25 décembre : combler quelques trous, loin des berges, et enlever un arbre sur sept.
CHAT=(528,92)
vu=lambda p: -60<p[0]<640 and 6<p[1]<470
def libre(p,ecart): return all(math.hypot(p[0]-m[0],(p[1]-m[1])*1.5)>ecart for m in MAISONS) and all(math.hypot(p[0]-LIEUX[k][0],(p[1]-(LIEUX[k][1]-10))*1.45)>r+4 for k,r in zones.items()) and dpoly(p,FLEUVE)>78 and droutes(p)>15 and math.hypot(p[0]-CHAT[0],(p[1]-CHAT[1])*1.4)>42
for _ in range(9):
    c=[(x,y) for x in range(-20,600,9) for y in range(24,462,8) if libre((x,y),30) and droutes((x,y))<62]
    if not c: break
    p=max(c,key=lambda p:min(70,min(math.hypot(p[0]-m[0],(p[1]-m[1])*1.5) for m in MAISONS))-droutes(p)*.35)
    for q in ((0,0),(17.4,8.8)) if _%3 else ((0,0),(17.4,8.8),(-17.4,8.8)):
        z=(p[0]+q[0],p[1]+q[1])
        if droutes(z)>14 and dpoly(z,FLEUVE)>70: MAISONS.append((z[0],z[1],rng.choice([8,9,9,10]),rng.choice(MURS),rng.choice(TOITS),"pignon"))
ARBRES=[a for a in ARBRES if all(math.hypot(a[0]-m[0],(a[1]-m[1])*1.4)>9 for m in MAISONS) and math.hypot(a[0]-CHAT[0],a[1]-CHAT[1])>24]
ARBRES=[a for i,a in enumerate(ARBRES) if i%7!=3]
MAISONS=[m for m in MAISONS if math.hypot(m[0]-CHAT[0],m[1]-CHAT[1])>24]
# Des modèles, dessinés une fois et posés partout : la carte reste légère.
MOD={}
def modele(m):
    h=8 if m[2]<9 else 9 if m[2]<11 else 13; t=TOITS.index(m[4]); c=(h,t%3,t,m[5] if h<13 else "pignon")
    if c not in MOD: MOD[c]=(f"cm{len(MOD)}",bat(0,0,7,6,h,MURS[c[1]*2],TOITS[c[2]],n=(3,2) if h>9 else (3,1),et=2 if h>=12 else 1,forme=c[3]))
    return MOD[c][0],h
el=[]; lum=""; visibles=0; dormeurs=0
for i,m in enumerate(sorted(MAISONS,key=lambda m:m[1])):
    x,y=round(m[0],1),round(m[1],1); g,h=modele(m); gene=any(0<(n[1]-m[1])<26 and abs(n[0]-m[0])<17 for n in MAISONS) or any(0<(n[1]-m[1])<18 and abs(n[0]-m[0])<11 for n in ARBRES)
    dort=vu((x,y)) and not gene and 45<y<395 and 14<x<530 and all(math.hypot(x-c[0],(y-c[1]+10)*1.2)>66 for c in LIEUX.values()); dormeurs+=dort; dort=dort and dormeurs%2==0; visibles+=vu((x,y))
    el.append((y,f'<g class="cj-maison" data-x="{x}" data-y="{y}" data-h="{h}"{" data-dort" if dort else ""}><use href="#{g}" x="{x}" y="{y}"/></g>'))
    if not gene and not dort:      # la nuit, une fenêtre allumée
        z=h*.42 if h<12 else h*.71; t=(.17,.83)[i%2]; lum+=poly(face(x,y,"g",7,6,t-.1,t+.1,z,z+3.6),"#ffdf8a")
for i,a in enumerate(sorted(ARBRES,key=lambda a:a[1])):
    x,y=round(a[0],1),round(a[1],1); el.append((y,f'<g class="cj-arbre" data-x="{x}" data-y="{y}" data-i="{i+10}"><use href="#ca{VERTS.index(a[3])}" transform="translate({x} {y}) scale({round(a[2]/10,2)})"/></g>'))
el.append((CHAT[1],f'<g class="cj-arbre" data-x="{CHAT[0]}" data-y="{CHAT[1]}" data-i="4"><use href="#ca0" transform="translate({CHAT[0]} {CHAT[1]}) scale(1.2)"/></g>'))
for x,y in ((300,150),(352,140),(40,250),(270,452),(438,430)): el.append((y,cypres(x,y)))
decor="".join(d for _,d in sorted(DESSIN["bateaux"]+el,key=lambda t:t[0]))
lieux={l:f'<g transform="translate({-LIEUX[l][0]} {-LIEUX[l][1]})">'+SOL.get(l,"")+"".join(d for _,d in sorted(DESSIN[l],key=lambda t:t[0]))+"</g>" for l in LIEUX}
defs="<defs>"+"".join(f'<g id="{n}">{d}</g>' for n,d in MOD.values())+"".join(f'<g id="ca{i}">{arbre(0,0,10,c)}</g>' for i,c in enumerate(VERTS))+"</defs>"
# Les chemins à pied, du rond-point au lieu, en passant par les rues dessinées ci-dessus.
arr=lambda l:[[round(x),round(y)] for x,y in l]
ch_={"place":ROUTES[0],"mediatheque":ROUTES[0]+ROUTES[1][1:],"parc":ROUTES[2],"halle":ROUTES[3],"tanneurs":ROUTES[3]+ROUTES[4][1:],"pont":[M,(318,292)]}
for l,k in (("quai",6),("musee",7),("stade",8)): ch_[l]=[M,S]+ROUTES[k][1:]
# Où la taupe peut sortir : de l'herbe, loin de tout.
taupes=[]
for x in range(30,540,13):
    for y in range(40,456,11):
        if libre((x,y),24) and all(math.hypot(x-a[0],y-a[1])>15 for a in ARBRES) and all(math.dist((x,y),t)>95 for t in taupes): taupes.append((x,y))
sortie=dict(defs=defs,fond=FOND0,decor=decor,lumieres=lum,lieux=lieux,oie=OIE,chemins={l:arr(p) for l,p in ch_.items()},taupes=taupes)
import re
txt=json.dumps(sortie,ensure_ascii=False,separators=(",",":"))
txt=re.sub(r"(\d+\.\d)\d+(?=[ ,\"zMLQqlhvHV])",r"\1",txt)
f=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","site","ville-relief.js")
open(f,"w",encoding="utf-8",newline="\n").write("// Le dessin de la ville en relief : écrit par outils/carte-relief.py, ne pas modifier à la main.\nwindow.VILLE_RELIEF = "+txt+";\n")
print(sum(vu(a) for a in ARBRES),"arbres visibles ;",len(MAISONS),"maisons dont",visibles,"visibles ;",len(ARBRES)+1,"arbres ;",len(MOD),"modèles ;",len(taupes),"trous de taupe ;",round(len(txt)/1024),"Ko")

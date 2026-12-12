import json, random, zipfile, math, os
from PIL import Image, ImageDraw
random.seed(7)
S=128
img=Image.new('RGBA',(S,S),(0,0,0,0))
px=img.load()
C=dict(
 skin=(255,226,210),skinS=(240,196,180),
 hair=(255,168,200),hairL=(255,200,222),hairD=(228,122,165),
 eye=(120,70,170),eyeL=(190,150,240),eyeW=(255,255,255),
 blk=(38,32,48),blkL=(64,56,80),wht=(252,250,255),whtS=(225,222,235),
 pink=(255,120,170),pinkD=(220,80,135),mouth=(210,100,120),blush=(255,170,180),shoe=(60,40,50),gold=(255,214,120))
def put(x,y,c):
    if 0<=x<S and 0<=y<S: px[x,y]=c+(255,) if len(c)==3 else c
def rect(x,y,w,h,c):
    for i in range(w):
        for j in range(h): put(x+i,y+j,c)
def box_regions(u,v,w,h,d):
    return {'top':(u+d,v,w,d),'bottom':(u+d+w,v,w,d),'right':(u,v+d,d,h),'front':(u+d,v+d,w,h),'left':(u+d+w,v+d,d,h),'back':(u+2*d+w,v+d,w,h)}
def fill_box(u,v,w,h,d,c,shade=None):
    for k,(x,y,ww,hh) in box_regions(u,v,w,h,d).items():
        cc=c
        if shade and k in('right','left','back','bottom'): cc=shade
        rect(x,y,ww,hh,cc)

# ---------- 基础皮肤（左上 64x64，slim 布局）----------
# 头 (0,0)
R=box_regions(0,0,8,8,8)
for k in R: rect(*R[k],C['hair'])
x,y,_,_=R['front']; rect(x,y,8,8,C['skin'])
for i in range(8): put(x+i,y,C['hair'])
for i in (0,1,6,7): put(x+i,y+1,C['hair'])
# 大眼睛：2x3
for ex in (1,5):
    rect(x+ex,y+3,2,3,C['eye']); put(x+ex,y+3,C['blk']); put(x+ex+1,y+3,C['blk'])
    put(x+ex,y+4,C['eyeW']); put(x+ex+1,y+5,C['eyeL'])
put(x+1,y+6,C['blush']); put(x+6,y+6,C['blush']); put(x+4,y+6,C['mouth'])
x,y,_,_=R['bottom']; rect(x,y,8,8,C['skin'])
for side in ('right','left'):
    x,y,w,h=R[side]
    for j in range(5,8): rect(x+ (0 if side=='left' else 5),y+j,3,1,C['skin'])
# 帽子层 (32,0)：刘海
H=box_regions(32,0,8,8,8)
for k in ('top','back','right','left'): rect(*H[k],C['hairL'] if k=='top' else C['hair'])
for k in ('right','left'):
    x,y,w,h=H[k]
    for i in range(w):
        for j in range(4,8): px[x+i,y+j]=(0,0,0,0)
x,y,_,_=H['front']
bang=[8,8,3,5,2,6,3,8]  # 每列刘海长度
for i,l in enumerate(bang):
    for j in range(min(l,3) if i not in(0,7) else l): put(x+i,y+j,C['hair'] if j<l-1 else C['hairD'])
# 身体 (16,16)：女仆裙
B=box_regions(16,16,8,12,4)
for k in B: rect(*B[k],C['blk'])
x,y,_,_=B['front']
rect(x+2,y,4,2,C['wht']); put(x+3,y+2,C['wht']); put(x+4,y+2,C['wht'])
rect(x+3,y,2,1,C['pink'])
rect(x+2,y+4,4,8,C['wht']); rect(x+1,y+5,1,7,C['whtS']); rect(x+6,y+5,1,7,C['whtS'])
for i in range(8): put(x+i,y+7,C['blkL'])
x,y,_,_=B['back']; rect(x+3,y+6,2,2,C['wht'])
# 手臂 slim
def arm(u,v):
    A=box_regions(u,v,3,12,4)
    for k in A: rect(*A[k],C['skin'])
    for k in ('front','back','right','left','top'):
        x,y,w,h=A[k]
        if k=='top': rect(x,y,w,h,C['blk']); continue
        rect(x,y,w,7,C['blk']); rect(x,y+7,w,1,C['wht'])
arm(40,16); arm(32,48)
# 腿：过膝白袜 + 鞋
def leg(u,v):
    Lg=box_regions(u,v,4,12,4)
    for k in Lg: rect(*Lg[k],C['wht'])
    for k in ('front','back','right','left'):
        x,y,w,h=Lg[k]; rect(x,y,w,2,C['skin']); rect(x,y+2,w,1,C['pink']); rect(x,y+10,w,2,C['shoe'])
    x,y,w,h=Lg['bottom']; rect(x,y,w,h,C['shoe'])
leg(0,16); leg(16,48)

# ---------- 自定义方块 ----------
cur=[64,0]  # 在右半边/下半边分配 UV
rowh=[0]
def alloc(w,h,d):
    W=2*(w+d); Hh=d+h
    if cur[0]+W>S: cur[0]=64 if cur[1]<64 else 0; cur[1]+=rowh[0]; rowh[0]=0
    if cur[1]<64 and cur[0]<64: cur[0]=64
    u,v=cur[0],cur[1]; cur[0]+=W; rowh[0]=max(rowh[0],Hh)
    if cur[1]+Hh>S: raise Exception('uv full')
    return u,v
def cube(name,pos,offset,size,paint,rot=(0,0,0),scale=0):
    w,h,d=size
    u,v=alloc(w,h,d)
    paint(u,v,w,h,d)
    return {"mirror":False,"mcScale":scale,"offset":dict(zip('xyz',map(float,offset))),"color":"0","hidden":False,"texture":True,
            "rotation":dict(zip('xyz',map(float,rot))),"show":True,"scale":{"x":1.0,"y":1.0,"z":1.0},
            "storeID":random.randint(10**17,9*10**18),"textureSize":1,"size":dict(zip('xyz',map(float,size))),
            "pos":dict(zip('xyz',map(float,pos))),"u":u,"singleTex":False,"v":v,"recolor":False,"name":name,"glow":False}
def solid(c,shade=None): return lambda u,v,w,h,d: fill_box(u,v,w,h,d,c,shade)
def vanilla(name,u,v,size,offset,scale=0):
    return {"mirror":False,"mcScale":scale,"offset":dict(zip('xyz',map(float,offset))),"color":"0","hidden":False,"texture":True,
            "rotation":{"x":0.0,"y":0.0,"z":0.0},"show":True,"scale":{"x":1.0,"y":1.0,"z":1.0},"storeID":random.randint(10**17,9*10**18),
            "textureSize":1,"size":dict(zip('xyz',map(float,size))),"pos":{"x":0.0,"y":0.0,"z":0.0},"u":u,"singleTex":False,"v":v,
            "recolor":False,"name":name,"glow":False}
def hair_long(u,v,w,h,d):
    fill_box(u,v,w,h,d,C['hair'],C['hairD'])
    x,y,ww,hh=box_regions(u,v,w,h,d)['back']
    for i in range(ww):
        for j in range(hh):
            if (i%3==0): put(x+i,y+j,C['hairD'])
        put(x+i,y+hh-1,C['hairL'] if i%2 else C['hairD'])
def tail(u,v,w,h,d):
    fill_box(u,v,w,h,d,C['hair'],C['hairD'])
    for k,(x,y,ww,hh) in box_regions(u,v,w,h,d).items():
        if k in('top','bottom'): continue
        for j in range(hh):
            if j%4==3: rect(x,y+j,ww,1,C['hairL'])
def skirt(u,v,w,h,d):
    fill_box(u,v,w,h,d,C['blk'],C['blkL'])
    for k,(x,y,ww,hh) in box_regions(u,v,w,h,d).items():
        if k in('top','bottom'): continue
        rect(x,y+hh-1,ww,1,C['wht'])
        for i in range(0,ww,2): put(x+i,y+hh-1,C['whtS'])
def apron(u,v,w,h,d):
    fill_box(u,v,w,h,d,C['wht'],C['whtS'])
    x,y,ww,hh=box_regions(u,v,w,h,d)['front']
    for i in range(ww): put(x+i,y+hh-1,C['whtS'] if i%2 else C['wht'])
    put(x+ww//2,y+2,C['pink']); put(x+ww//2-1,y+2,C['pink'])
def sakura(u,v,w,h,d):
    fill_box(u,v,w,h,d,C['pink'],C['pinkD'])
    x,y,ww,hh=box_regions(u,v,w,h,d)['front']; put(x+ww//2,y+hh//2,C['gold'])

head=[vanilla('Head',0,0,(8,8,8),(-4,-8,-4)), vanilla('Hat',32,0,(8,8,8),(-4,-8,-4),0.5),
 cube('后发',(0,0,0),(-4.5,-8.3,3.6),(9,14,2),hair_long),
 cube('左鬓发',(0,0,0),(-5,-6,-3.5),(1,8,2),solid(C['hair'],C['hairD'])),
 cube('右鬓发',(0,0,0),(4,-6,-3.5),(1,8,2),solid(C['hair'],C['hairD'])),
 cube('左双马尾',(-5.3,-6.5,1.5),(-1,0,-1),(2,12,2),tail,(0,0,14)),
 cube('右双马尾',(5.3,-6.5,1.5),(-1,0,-1),(2,12,2),tail,(0,0,-14)),
 cube('左发带',(-5.3,-7,1.5),(-1.5,-1,-1.5),(3,2,3),solid(C['pink'],C['pinkD'])),
 cube('右发带',(5.3,-7,1.5),(-1.5,-1,-1.5),(3,2,3),solid(C['pink'],C['pinkD'])),
 cube('呆毛',(0,-8.4,-0.5),(-0.5,-3,0),(1,3,1),solid(C['hair'],C['hairD']),(-25,0,0)),
 cube('女仆头饰',(0,0,0),(-4.5,-9,-1.5),(9,1,2),solid(C['wht'],C['whtS'])),
 cube('樱花发夹',(0,0,0),(2,-8.2,-4.8),(2,2,1),sakura)]
body=[vanilla('Body',16,16,(8,12,4),(-4,0,-2)),
 cube('裙子上',(0,0,0),(-4.5,8,-2.5),(9,4,5),skirt),
 cube('裙摆',(0,0,0),(-5.5,12,-3.5),(11,5,7),skirt),
 cube('围裙',(0,0,0),(-3,4,-4.0),(6,12,1),apron),
 cube('蝴蝶结',(0,0,0),(-2.5,8,2.4),(5,3,1),solid(C['wht'],C['whtS'])),
 cube('领结',(0,0,0),(-1.5,0.3,-2.6),(3,2,1),solid(C['pink'],C['pinkD']))]
els=[
 {"id":"head","show":False,"showInEditor":True,"dup":False,"pos":{"x":0.0,"y":0.0,"z":0.0},"rotation":{"x":0.0,"y":0.0,"z":0.0},"children":head},
 {"id":"body","show":False,"showInEditor":True,"dup":False,"pos":{"x":0.0,"y":0.0,"z":0.0},"rotation":{"x":0.0,"y":0.0,"z":0.0},"children":body},
 {"id":"right_arm","show":False,"showInEditor":True,"dup":False,"pos":{"x":0.0,"y":0.0,"z":0.0},"rotation":{"x":0.0,"y":0.0,"z":0.0},"children":[vanilla('Right Arm',40,16,(3,12,4),(-2,-2,-2))]},
 {"id":"left_arm","show":False,"showInEditor":True,"dup":False,"pos":{"x":0.0,"y":0.0,"z":0.0},"rotation":{"x":0.0,"y":0.0,"z":0.0},"children":[vanilla('Left Arm',32,48,(3,12,4),(-1,-2,-2))]},
 {"id":"right_leg","show":False,"showInEditor":True,"dup":False,"pos":{"x":0.0,"y":0.0,"z":0.0},"rotation":{"x":0.0,"y":0.0,"z":0.0},"children":[vanilla('Right Leg',0,16,(4,12,4),(-2,0,-2))]},
 {"id":"left_leg","show":False,"showInEditor":True,"dup":False,"pos":{"x":0.0,"y":0.0,"z":0.0},"rotation":{"x":0.0,"y":0.0,"z":0.0},"children":[vanilla('Left Leg',16,48,(4,12,4),(-2,0,-2))]}]
cfg={"scaling":0.0,"skinType":"slim","textures":{"skin":{"customGridSize":False,"anim":[]}},"hideHeadIfSkull":True,
     "skinSize":{"x":S,"y":S},"version":1,"removeArmorOffset":True,"modelId":"sakura_skyblock_kanban","elements":els}
desc={"name":"樱空物语·小樱","desc":"樱空物语整合包的原创看板娘：粉色双马尾、樱花发夹、女仆装。","cam":{"pos":{"x":0.5,"y":1.0,"z":0.5},"zoom":64.0,"copyProt":"normal","look":{"x":0.25,"y":0.5,"z":0.25}}}
os.makedirs('out',exist_ok=True)
img.save('out/skin.png')
with zipfile.ZipFile('out/sakura_kanban.cpmproject','w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('config.json',json.dumps(cfg,ensure_ascii=False,indent=1))
    z.writestr('description.json',json.dumps(desc,ensure_ascii=False,indent=1))
    z.write('out/skin.png','skin.png')
json.dump(cfg,open('out/config.json','w'),ensure_ascii=False)
print('ok, uv cursor',cur,rowh)

from pathlib import Path
import time,struct,json,zipfile,math,random
P=Path('NovaStation')
P.mkdir(exist_ok=True)
def out(path,data):
    p=P/path
    p.parent.mkdir(exist_ok=True,parents=True)
    if isinstance(data,bytes): p.write_bytes(data)
    else: p.write_text(data if isinstance(data,str) else json.dumps(data,indent=2),encoding='utf-8')
def n(t,*v):return struct.pack('<'+t,*v)
def string(s):
    b=s.encode()
    return n('H',len(b))+b
def tag(t,k,b): return bytes([t])+string(k)+b
name='NOVA 08 - Pocket Computer'
def world():
    flat=dict(biome_id=1,block_layers=[dict(block_name='minecraft:'+b,count=c) for b,c in [('bedrock',1),('dirt',2),('grass_block',1)]],encoding_version=6,preset_id='ClassicFlat',structure_options=None,world_version='version.post_1_18')
    t=b'\x0a\0\0'
    for k,v in dict(LevelName=name,FlatWorldLayers=json.dumps(flat),baseGameVersion='*',InventoryVersion='1.21.50').items():t+=tag(8,k,string(v))
    for k,v in dict(StorageVersion=10,NetworkVersion=766,Generator=2,GameType=1,Difficulty=0,SpawnX=0,SpawnY=-60,SpawnZ=22,WorldVersion=1,Platform=2,eduOffer=0,spawnradius=0,randomtickspeed=1,commandsEnabled=1,serverChunkTickRange=4,LimitedWorldOriginX=0,LimitedWorldOriginY=64,LimitedWorldOriginZ=0).items():
        if k!='commandsEnabled':t+=tag(3,k,n('i',v))
    for k,v in dict(commandsEnabled=1,cheatsEnabled=1,hasBeenLoadedInCreative=1,MultiplayerGame=0,LANBroadcast=0,ForceGameType=0,doimmediaterespawn=1,commandblocksenabled=1,showcoordinates=0,dodaylightcycle=0,doweathercycle=0,domobspawning=0,sendcommandfeedback=0,commandblockoutput=0,doinsomnia=0,fallDamage=0,isFromWorldTemplate=0).items():t+=tag(1,k,n('B',v))
    for k,v in dict(Time=5200,RandomSeed=810281,LastPlayed=int(time.time()),currentTick=0,worldStartCount=1).items():t+=tag(4,k,n('q',v))
    for k,arr in [('lastOpenedWithVersion',[1,21,50,7,0]),('MinimumCompatibleClientVersion',[1,21,0,0,0])]:t+=tag(9,k,b'\x03'+n('i',5)+n('5i',*arr))
    t+=b'\0'
    out('level.dat',n('II',10,len(t))+t)
    out('levelname.txt',name)
    # Empty LevelDB with bytewise comparator and initial version metadata.
    def record(data):
        crc=0xffffffff
        for b in b'\1'+data:
            crc^=b
            for _ in range(8):crc=(crc>>1)^(0x82f63b78 if crc&1 else 0)
        crc^=0xffffffff
        return n('IHB',(((crc>>15)|(crc<<17))+0xa282ead8)&0xffffffff,len(data),1)+data
    c=b'leveldb.BytewiseComparator'
    out('db/CURRENT',b'MANIFEST-000001\n')
    out('db/MANIFEST-000001',record(bytes([1,len(c)])+c+bytes([2,0,3,2,4,0])))
    uid='daf7dc28-78b0-4291-b8da-b5d05cbec092'
    out('world_behavior_packs.json',[dict(pack_id=uid,version=[1,0,0])])
    out('world_resource_packs.json',[])
    out('behavior_packs/Nova/manifest.json',dict(format_version=2,header=dict(name='NOVA 08',description='Desktop, arithmetic and eight-step program memory',uuid=uid,version=[1,0,0],min_engine_version=[1,21,50]),modules=[dict(type='data',uuid='f4549616-b10e-4a31-97eb-e9cf980a4922',version=[1,0,0])]))
    out('behavior_packs/Nova/functions/tick.json',dict(values=['nova/tick']))
world()

F={}
def use(f):global L;L=F.setdefault(f,[])
def emit(*c):L.extend(c)
def y(h):return h-61
def pos(a,b,c):return f'{a} {y(b)} {c}'
def box(a,b,c,d,e,f,m):
    if (a,b,c)==(d,e,f):emit(f'setblock {pos(a,b,c)} {m}')
    else:emit(f'fill {pos(a,b,c)} {pos(d,e,f)} {m}')
def pt(a,b,c,m):box(a,b,c,a,b,c,m)
def line(a,b,c,d,m):box(a,b,c,d,b,c,m)
def face(a,b,d,e,m,z=4):box(a,b,z,d,e,z,m)
def con(s):return s+'_concrete'
black,grey,slate,white,blue,cyan,aqua,pink,red,orange,yellow,green,purple,navy=[con(k) for k in 'black gray light_gray white blue cyan light_blue pink red orange yellow lime purple blue'.split()]
lamp='sea_lantern'
quartz='quartz_block'
dark='polished_blackstone'
use('build')
emit('gamerule commandblockoutput false','gamerule sendcommandfeedback false','gamerule dodaylightcycle false','gamerule domobspawning false','gamerule doweathercycle false','gamerule falldamage false','weather clear','time set 5000')
# Table with trim and an inset desk mat
box(-39,0,-7,39,0,28,'spruce_planks')
box(-38,1,-6,38,1,27,'dark_oak_planks')
for z in range(-5,27,4):line(-37,1,z,37,'spruce_planks')
box(-36,1,-4,36,1,25,grey)
box(-35,1,-3,35,1,24,black)
line(-34,1,25,34,cyan)
for i,m in enumerate([aqua,blue,purple,pink,orange,yellow]):line(-15+5*i,1,25,-11+5*i,m)
for x in [-38,38]:
    box(x,1,-6,x,1,27,'spruce_planks')
    for z in [-5,26]:pt(x,1,z,lamp)
# Stand, cabling and enclosure
box(-9,2,0,9,2,9,slate)
box(-8,3,1,8,3,8,quartz)
box(-4,3,1,4,9,5,grey)
box(-3,3,5,3,8,5,slate)
box(-17,7,-3,17,26,2,slate)
box(-19,6,-1,19,27,4,quartz)
box(-18,5,0,18,28,4,quartz)
face(-18,7,18,27,grey,5)
face(-17,8,17,26,black,5)
face(-17,8,17,26,black)
face(-17,8,17,26,'air',5)
line(-17,6,5,17,quartz)
for x in range(-16,-8,2):pt(x,6,6,grey)
for i,m in enumerate([aqua,blue,purple,pink,orange]):pt(-2+i,6,6,m)
pt(15,6,6,lamp)
pt(16,6,6,green)
# Tower with fan rings and indicator strip
for x in [23,31]:box(x,2,-3,x+1,2,8,dark)
box(22,3,-4,33,24,8,grey)
box(23,3,-4,32,24,9,dark)
face(23,4,32,23,black,9)
for x in [22,33]:
    box(x,3,-3,x,24,9,slate)
    for i,m in enumerate([blue,aqua,cyan,purple,pink,orange,yellow]):
        box(x,4+i*3,10,x,6+i*3,10,m)
for cy in (9,18):
    for u in range(-4,5):
        for v in range(-4,5):
            r=u*u+v*v
            if 10<=r<=18:
                m=[aqua,blue,purple,pink,red,orange,yellow,green,cyan][int((math.atan2(v,u)+math.pi)*9/(2*math.pi))%9]
                pt(27+u,cy+v,10,m)
            elif r<=2:pt(27+u,cy+v,10,lamp if r==0 else grey)
            elif r<10 and (u*v>=0 if abs(u)>abs(v) else u*v<=0):pt(27+u,cy+v,10,slate)
line(24,23,10,29,grey)
pt(31,23,10,lamp)
for z in range(-2,7,2):box(22,6,z,22,21,z,black)
# Books and a potted cactus
for i,m in enumerate([cyan,pink,yellow]):
    box(-33,2+2*i,1,-22,3+2*i,9,m)
    line(-32,2+2*i,9,-23,white)
box(-31,8,2,-25,12,8,'red_terracotta')
box(-32,12,1,-24,13,9,'orange_terracotta')
box(-31,13,2,-25,13,8,'dirt')
box(-29,14,4,-27,22,6,'green_concrete')
box(-28,14,6,-28,22,6,green)
box(-33,16,4,-30,17,5,'green_concrete')
box(-33,17,4,-32,19,5,green)
box(-26,18,4,-23,19,5,'green_concrete')
box(-24,19,4,-23,21,5,green)
box(-29,23,5,-27,23,5,pink)
pt(-28,24,5,red)
# Oversized mechanical keyboard and corded mouse
box(-1,2,8,0,2,12,grey)
box(-21,2,12,17,2,23,slate)
box(-20,3,12,16,3,22,grey)
line(-20,3,23,16,quartz)
for row in range(4):
    for col in range(12):
        xx=-20+3*col
        zz=12+3*row
        m=quartz if row!=0 else [red,orange,yellow,green,cyan,aqua,blue,purple,pink,slate,slate,red][col]
        if row==3 and col in range(3,9):continue
        if row>0 and col in (0,11):m=(slate if col==0 else aqua)
        box(xx,4,zz,xx+1,4,zz+1,m)
box(-11,4,21,5,4,22,white)
box(25,2,10,25,2,14,grey)
line(24,2,14,25,grey)
box(21,2,15,27,2,22,grey)
box(22,2,14,26,2,23,grey)
box(22,3,15,26,3,22,quartz)
box(21,3,16,27,3,21,white)
box(22,4,16,26,4,21,quartz)
box(24,4,15,24,4,18,grey)
box(24,5,16,24,5,17,aqua)
# Observation deck, control bank
box(-10,0,36,10,11,49,dark)
box(-10,12,36,10,12,49,'polished_andesite')
box(-8,12,37,8,12,48,grey)
for x in [-9,9]:
    box(x,12,37,x,12,48,cyan)
    for z in [37,42,48]:pt(x,12,z,lamp)
for z in [36,49]:line(-10,13,z,10,'glass')
for x in [-10,10]:box(x,13,36,x,13,49,'glass')
keys=[aqua,yellow,purple,green,red,orange,blue,white]
for i,m in enumerate(keys):
    pt(i-3,12,40,m)
    pt(i-3,13,40,'stone_button ["facing_direction"=1]')
    pt(i-3,12,39,m)
pt(0,12,44,lamp)
box(-10,1,36,10,13,39,'air')
emit('setworldspawn 0 -48 44','spawnpoint @a 0 -48 44','function nova/reset','function nova/home','tp @a 0.5 -48 44.5 180 3','tag @a add nova_ready')
print('Build:',len(L))

font={
'0':'75557','1':'26227','2':'71747','3':'71717','4':'55711','5':'74717','6':'74757','7':'71111','8':'75757','9':'75717',
'N':'57775','O':'75557','V':'55552','A':'25755','R':'75765','E':'74747','C':'74447','P':'75744','L':'44447','Y':'55222','M':'57555','U':'55557',
'+':'02720','-':'00700','x':'05250','=':'07070','>':'42124'}
def label(t,x,h,m):
    for ch in t:
        for j,row in enumerate(font[ch]):
            for i in range(3):
                if int(row)&(4>>i):pt(x+i,h-j,4,m)
        x+=4
use('home')
emit('scoreboard players set mode nova 0')
# A block-pixel tropical dusk, reflected sun, layered ridges
for h,m in enumerate([black,blue,cyan,aqua,pink,orange,orange,pink,pink,purple,purple,purple,blue,blue,blue,'blue_terracotta','blue_terracotta','blue_terracotta','blue_terracotta'],8):line(-17,h,4,17,m)
for h,r in enumerate([2,3,4,4,4,4,4,3,2],14):line(8-r,h,4,8+r,yellow if h<17 else lamp)
for h in [14,16]:line(4,h,4,12,orange)
for x in range(-17,18):
    bg=max(0,6-abs(x+8)//2,4-abs(x+1)//2,5-abs(x-16)//2)
    if bg:face(x,12,x,11+bg,blue)
    fg=max(0,7-abs(x+16)//2,4-abs(x+6),6-abs(x-18)//2)
    if fg:face(x,11,x,10+fg,black)
for x,h,w in [(8,11,2),(7,10,1),(9,9,2)]:line(x-w,h,4,x+w,yellow)
for x,h in [(-2,23),(1,25),(15,22),(13,25),(-11,19),(-16,25)]:pt(x,h,4,lamp)
label('NOVA',-15,25,white)
for i,m in enumerate([aqua,yellow,purple,green,red,orange,blue,white]):line(i*4-15,8,4,i*4-14,m)
def setval(k,v):return f'scoreboard players set {k} nova {v}'
def op(k,o,v):return f'scoreboard players operation {k} nova {o} {v} nova'
def cond(k,val,c):return f'execute if score {k} nova matches {val} run {c}'
def fun(t):return 'function nova/'+t
use('reset')
emit(*(setval(k,v) for k,v in dict(acc=0,arg=0,oper=0,ten=10,hundred=100,three=3,rec=0,size=0,mode=1).items()))
use('math')
emit(op('answer','=','acc'),cond('oper',0,op('answer','+=','arg')),cond('oper',1,op('answer','-=','arg')),cond('oper',2,op('answer','*=','arg')),'scoreboard players add answer nova 100',op('answer','%=','hundred'))
use('display')
emit(setval('mode',1),fun('math'))
face(-17,8,17,26,black)
line(-17,19,4,17,grey)
label('NOVA',-16,25,white)
label('=',3,17,white)
for i,m in enumerate(keys):line(i*4-15,8,4,i*4-14,m)
for k in ('acc','answer'):
    emit(op(k+'T','=',k),op(k+'T','/=','ten'),op(k+'U','=',k),op(k+'U','%=','ten'))
for k,x,h,m,digits in [('accT',-16,17,aqua,'0123456789'),('accU',-12,17,aqua,'0123456789'),('oper',-7,17,pink,'+-x'),('arg',-2,17,yellow,'0123456789'),('answerT',8,17,green,'0123456789'),('answerU',12,17,green,'0123456789'),('size',13,25,orange,'012345678')]:
    for i,ch in enumerate(digits):
        start=len(L)
        label(ch,x,h,m)
        L[start:]=[cond(k,i,cmd) for cmd in L[start:]]
for i,t in enumerate(['MEM','REC']):
    start=len(L)
    label(t,0,25,[slate,red][i])
    L[start:]=[cond('rec',i,cmd) for cmd in L[start:]]
for i in range(8):
    emit(cond('size',f'{i+1}..',f'fill {pos(-15+i*4,10,4)} {pos(-13+i*4,10,4)} {orange}'))
use('record')
emit('scoreboard players add size nova 1')
for i in range(1,9):
    emit(cond('size',i,op('op'+str(i),'=','oper')),cond('size',i,op('val'+str(i),'=','arg')))
emit(cond('size',8,setval('rec',0)))
use('step')
emit(fun('math'),op('acc','=','answer'))
use('play')
emit(setval('rec',0),op('tmp1','=','oper'),op('tmp2','=','arg'))
for i in range(1,9):
    for cmd in [op('oper','=','op'+str(i)),op('arg','=','val'+str(i)),fun('step')]:emit(cond('size',f'{i}..',cmd))
emit(op('oper','=','tmp1'),op('arg','=','tmp2'))
use('toggle')
emit('scoreboard players add rec nova 1',cond('rec',2,setval('rec',0)),cond('rec',1,setval('size',0)))
for i,commands in enumerate([
 ['scoreboard players add acc nova 1',op('acc','%=','hundred')],
 ['scoreboard players add arg nova 1',op('arg','%=','ten')],
 ['scoreboard players add oper nova 1',op('oper','%=','three')],
 [cond('rec',1,fun('record')),fun('step')],
 [fun('reset')],[fun('toggle')],[fun('play')],[fun('home')]]):
    use('key'+str(i))
    emit(setval('lock'+str(i),1),*commands)
    if i!=7:emit(fun('display'))
    emit(f'playsound note.pling @a ~ ~ ~ 0.7 {0.6+i*0.15:.2f}')
use('input')
for i in range(8):
    block=f'block {pos(i-3,13,40)} stone_button ["button_pressed_bit"=true,"facing_direction"=1]'
    emit(f'execute if {block} unless score lock{i} nova matches 1 run function nova/key{i}',f'execute unless {block} if score lock{i} nova matches 1 run scoreboard players set lock{i} nova 0')
emit('execute if score mode nova matches 0 run titleraw @a actionbar {"rawtext":[{"text":"§bA+   §eB+   §dOP   §a=   §cCLR   §6REC   §9RUN   §fHOME"}]}',
'execute if score mode nova matches 1 run titleraw @a actionbar {"rawtext":[{"text":"§bA+   §eB+   §dOP   §a=   §cCLR   §6REC   §9RUN   §fHOME"}]}')
use('init')
emit('scoreboard objectives add nova dummy',setval('boot',0),'tag @a add nova_start')
use('wait')
emit('scoreboard players add boot nova 1',cond('boot','40..',fun('build')))
use('tick')
emit('execute if entity @a[tag=!nova_start] run function nova/init','execute as @p[tag=nova_start,tag=!nova_ready] at @s run function nova/wait','execute as @p[tag=nova_ready,x=0,y=-48,z=44,r=20] at @s run function nova/input')
use('view')
emit('tp @s 0.5 -48 44.5 180 3')
for k,cmds in F.items():
    out('behavior_packs/Nova/functions/nova/'+k+'.mcfunction','\n'.join(cmds)+'\n')
print(len(F),'functions',sum(len(l) for l in F.values()),'commands')
def package():
    with zipfile.ZipFile('NOVA08.mcworld','w',zipfile.ZIP_DEFLATED) as z:
        for p in P.rglob('*'):
            if p.is_file():z.write(p,p.relative_to(P))
package()


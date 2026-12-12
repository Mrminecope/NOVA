"""Build a separate world, reusing the original desk and casing geometry."""
from pathlib import Path
import json,struct,zipfile,time,math
# Keep the original generator unchanged. Reuse the world format and construction primitives.
base=Path('build.py').read_text(encoding='utf-8-sig')
def part(start,end):
    return base[base.index(start):base.index(end,base.index(start))]
exec(part('P=Path','world()\n\nF={}').replace("NovaStation","Nova32").replace('NOVA 08 - Pocket Computer','NOVA 32 - Aurora').replace('daf7dc28-78b0-4291-b8da-b5d05cbec092','e2b0a72c-1776-44cc-a493-a4c37ba9ac87').replace('f4549616-b10e-4a31-97eb-e9cf980a4922','9208cb62-aa8f-43df-89ef-461efc168651'))
world()
pack='behavior_packs/Nova/'
mf=json.loads((P/pack/'manifest.json').read_text())
mf['header'].update(name='NOVA 32',description='32-bit computer with 64 KiB RAM, 8 demos, music and arcade')
mf['modules'].append(dict(type='script',language='javascript',uuid='dbb2631f-e686-4a92-bbad-f511af202e0d',version=[1,0,0],entry='scripts/main.js'))
mf['dependencies']=[dict(module_name='@minecraft/server',version='1.16.0')]
out(pack+'manifest.json',mf)
for js in ['main.js','computer.js','display.js']:
    out(pack+'scripts/'+js,(Path('Aurora')/js).read_text(encoding='utf-8-sig'))
exec(part('F={}','# Table with'))
# Local coordinates use the top of the grass as datum.
box(-54,0,-24,54,0,24,'dark_oak_planks')
box(-53,1,-23,53,1,23,'spruce_planks')
box(-52,1,-22,52,1,22,cyan)
box(-51,1,-21,51,1,21,black)
for j,c in enumerate([cyan,aqua,lamp,purple,pink,red,orange,yellow]):
    line(-32+j*8,1,22,-25+j*8,c)
box(-12,2,-17,12,2,-5,slate)
box(-11,3,-16,11,3,-6,quartz)
box(-6,3,-16,6,4,-13,grey)
box(-32,6,-20,32,42,-16,grey)
box(-34,5,-17,34,43,-13,quartz)
box(-33,4,-17,33,44,-13,quartz)
face(-33,5,33,43,black,-12)
face(-32,6,32,42,black,-12)
line(-31,4,-12,31,slate)
for i,c in enumerate([aqua,blue,purple,pink,orange]):pt(-2+i,4,-12,c)
for x in range(-30,-18,2):pt(x,4,-12,grey)
pt(31,4,-12,lamp)
# Shift the original peripherals outwards to fit the widescreen.
def offset(start,end,x,y,z):
    mark=len(L)
    exec(part(start,end),globals())
    for j in range(mark,len(L)):
        w=L[j].split()
        for k in range(6 if w[0]=='fill' else 3):w[k+1]=str(int(w[k+1])+(x,y,z)[k%3])
        L[j]=' '.join(w)
offset('# Tower with','# Books and',15,0,-16)
offset('# Books and','# Oversized',-15,0,-15)
offset('# Oversized','# Observation',0,0,-7)
box(-1,2,-6,0,2,4,grey)
box(25,2,2,40,2,2,grey)
box(40,2,-7,40,2,2,grey)
# A third fan. The front rings light up while a program runs.
start=len(L)
box(30,24,-14,41,33,-2,grey)
face(31,23,40,32,black,-1)
for x in [30,41]:
    for j,c in enumerate([orange,pink,purple]):box(x,24+j*3,0,x,26+j*3,0,c)
box(31,33,-12,40,33,0,slate)
line(32,32,0,37,slate)
pt(39,32,0,lamp)
for j in range(start,len(L)):
    w=L[j].split()
    for k in range(6 if w[0]=='fill' else 3):w[k+1]=str(int(w[k+1])+(7,0,-6)[k%3])
    L[j]=' '.join(w)
# Raised console
box(-11,0,40,11,13,50,dark)
box(-11,14,40,11,14,50,grey)
for x in [-10,10]:
    box(x,14,40,x,14,49,cyan)
    for z in [41,45,49]:pt(x,14,z,lamp)
for i,m in enumerate([aqua,yellow,purple,green,red,orange,blue,white]):
    pt(i-3,14,40,m)
    pt(i-3,15,40,'stone_button ["facing_direction"=1]')
pt(0,14,44,lamp)
pt(1,14,44,lamp)
emit('setworldspawn 0 -46 44','spawnpoint @a 0 -46 44','tp @a 1.0 -46 44.1 180 -3','tag @a add studio_ready','tickingarea remove auroraboot')
use('init')
emit('tickingarea add -55 -60 -24 55 -60 50 auroraboot','scoreboard objectives add studio dummy','scoreboard players set boot studio 0','tag @a add studio_start')
use('wait')
emit('scoreboard players add boot studio 1','execute if score boot studio matches 75.. run function nova/build')
use('tick')
emit('execute if entity @a[tag=!studio_start] run function nova/init','execute as @p[tag=studio_start,tag=!studio_ready] at @s run function nova/wait')
use('view')
emit('tp @s 1.0 -46 44.1 180 -3')
for k,cmds in F.items():out(pack+'functions/nova/'+k+'.mcfunction','\n'.join(cmds)+'\n')
with zipfile.ZipFile('NOVA32.mcworld','w',zipfile.ZIP_DEFLATED) as z:
    for p in P.rglob('*'):
        if p.is_file():z.write(p,p.relative_to(P))
print(name,len(F['build']),'build commands')

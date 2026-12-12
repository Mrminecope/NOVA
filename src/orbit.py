"""Build a separate world, reusing the original desk and casing geometry."""
from pathlib import Path
import json,struct,zipfile,time,math
# Keep the original generator unchanged. Reuse the world format and construction primitives.
base=Path('build.py').read_text(encoding='utf-8-sig')
def part(start,end):
    return base[base.index(start):base.index(end,base.index(start))]
exec(part('P=Path','world()\n\nF={}').replace("NovaStation","Nova64").replace('NOVA 08 - Pocket Computer','NOVA 64 - Orbit Pro').replace('daf7dc28-78b0-4291-b8da-b5d05cbec092','daf31690-1776-44cc-a493-a4c37ba9ac87').replace('f4549616-b10e-4a31-97eb-e9cf980a4922','f443ea23-aa8f-43df-89ef-461efc168651'))
world()
pack='behavior_packs/Nova/'
mf=json.loads((P/pack/'manifest.json').read_text())
mf['header'].update(name='NOVA 64',description='64-bit programmable computer with 1 MiB, vector graphics and two games')
mf['modules'].append(dict(type='script',language='javascript',uuid='a33b803a-e686-4a92-bbad-f511af202e0d',version=[1,0,0],entry='scripts/main.js'))
mf['dependencies']=[dict(module_name='@minecraft/server',version='1.16.0')]
out(pack+'manifest.json',mf)
for js in ['main.js','computer.js','display.js','words.js']:
    out(pack+'scripts/'+js,(Path('Orbit')/js).read_text(encoding='utf-8-sig'))
exec(part('F={}','# Table with'))
# Local coordinates use the top of the grass as datum.
box(-60,0,-28,60,0,24,'dark_oak_planks')
box(-59,1,-27,59,1,23,'spruce_planks')
box(-58,1,-26,58,1,22,cyan)
box(-57,1,-25,57,1,21,black)
for j,c in enumerate([cyan,aqua,lamp,purple,pink,red,orange,yellow]):
    line(-32+j*8,1,22,-25+j*8,c)
box(-14,2,-22,14,2,-7,slate)
box(-13,3,-21,13,3,-8,quartz)
box(-6,3,-20,6,4,-17,grey)
box(-43,6,-24,43,50,-20,grey)
box(-45,5,-21,45,51,-17,quartz)
box(-44,4,-21,44,52,-17,quartz)
face(-44,5,44,51,black,-16)
face(-43,6,43,50,black,-16)
line(-42,4,-16,42,slate)
for i,c in enumerate([aqua,blue,purple,pink,orange]):pt(-2+i,4,-16,c)
for x in range(-41,-29,2):pt(x,4,-16,grey)
pt(42,4,-16,lamp)
# Shift the original peripherals outwards to fit the widescreen.
def offset(start,end,x,y,z):
    mark=len(L)
    exec(part(start,end),globals())
    for j in range(mark,len(L)):
        w=L[j].split()
        for k in range(6 if w[0]=='fill' else 3):w[k+1]=str(int(w[k+1])+(x,y,z)[k%3])
        L[j]=' '.join(w)
offset('# Tower with','# Books and',22,0,-20)
offset('# Books and','# Oversized',-22,0,-19)
offset('# Oversized','# Observation',0,0,-7)
box(-1,2,-8,0,2,4,grey)
box(25,2,2,47,2,2,grey)
box(47,2,-11,47,2,2,grey)
# Extend the upper half of the tower to fit two more fans.
box(44,24,-24,55,42,-12,grey)
face(45,23,54,41,black,-11)
for x in [44,55]:
    for j,c in enumerate([orange,pink,purple,blue,aqua,cyan]):box(x,24+j*3,-10,x,26+j*3,-10,c)
box(45,42,-22,54,42,-10,slate)
line(46,41,-10,51,slate)
pt(53,41,-10,lamp)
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
emit('setworldspawn 0 -46 44','spawnpoint @a 0 -46 44','tp @a 1.0 -46 44.1 180 0','tag @a add studio_ready','tickingarea remove orbitboot','tickingarea add -55 -55 -16 55 -11 -10 orbitdisplay')
use('init')
emit('tickingarea add -61 -60 -28 61 -60 50 orbitboot','scoreboard objectives add studio dummy','scoreboard players set boot studio 0','tag @a add studio_start')
use('wait')
emit('scoreboard players add boot studio 1','execute if score boot studio matches 100.. run function nova/build')
use('tick')
emit('execute if entity @a[tag=!studio_start] run function nova/init','execute as @p[tag=studio_start,tag=!studio_ready] at @s run function nova/wait')
use('view')
emit('tp @s 1.0 -46 44.1 180 0')
for k,cmds in F.items():out(pack+'functions/nova/'+k+'.mcfunction','\n'.join(cmds)+'\n')
with zipfile.ZipFile('NOVA64.mcworld','w',zipfile.ZIP_DEFLATED) as z:
    for p in P.rglob('*'):
        if p.is_file():z.write(p,p.relative_to(P))
print(name,len(F['build']),'build commands')

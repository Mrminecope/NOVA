"""Check the actual scoreboard command stream in the exported Bedrock world."""
from zipfile import ZipFile
from pathlib import Path
import json
with ZipFile('NOVA08.mcworld') as archive:
    assert archive.testzip() is None
    funcs={Path(k).stem:archive.read(k).decode().splitlines() for k in archive.namelist() if k.endswith('.mcfunction')}
    for k in archive.namelist():
        if k.endswith('.json'): json.loads(archive.read(k))
s={}
def run(f):
    for l in funcs[f]:
        w=l.split()
        if w[0]=='execute':
            assert w[1:3]==['if','score'] and w[4:6]==['nova','matches']
            if w[6].endswith('..'):
                if s[w[3]]<int(w[6][:-2]):continue
            elif s[w[3]]!=int(w[6]):continue
            w=w[8:]
        if w[0]=='function':run(w[1].split('/')[1])
        elif w[0]=='scoreboard':
            k=w[3]
            if w[2]=='set':s[k]=int(w[5])
            elif w[2]=='add':s[k]+=int(w[5])
            else:
                assert w[2]=='operation'
                a,b=s.get(k,0),s[w[6]]
                s[k]={'=':lambda:b,'+=':lambda:a+b,'-=':lambda:a-b,'*=':lambda:a*b,'%=':lambda:a%b,'/=':lambda:a//b}[w[5]]()
        else:assert w[0] in ['setblock','fill','playsound']
run('reset')
for a in range(100):
    for b in range(10):
        for op,expected in enumerate([a+b,a-b,a*b]):
            s.update(acc=a,arg=b,oper=op)
            run('math')
            assert s['answer']==expected%100
print('3000 arithmetic combinations passed')
run('key4')
for key in [0,0,1,1,5,3,2,2,3,5]:
    run('key'+str(key))
assert (s['acc'],s['size'],s['rec'])==(8,2,0)
run('key6')
assert s['acc']==20
run('key6')
assert s['acc']==44
run('key5')
for i in range(8):run('key3')
assert s['rec']==0 and s['size']==8
old=s['acc']
run('key6')
assert s['acc']==(old*256)%100
run('key7')
assert s['mode']==0
run('key4')
assert s['size']==s['acc']==s['arg']==s['oper']==0
print('Recorded, replayed, filled all eight slots, returned home and reset successfully.')

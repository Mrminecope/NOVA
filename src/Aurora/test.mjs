import assert from 'node:assert/strict';
import {fresh,step,press,alu,ops,rom,ball} from './computer.js';
import {draw} from './display.js';
import {readFileSync} from 'node:fs';
const eq=assert.equal;
let s=fresh();
const key=seq=>{for(const k of seq)press(s,Number(k))};
for(let i=0;i<16384;i++)alu(s,0xffffffff-i,12,i);
for(let i=0;i<16384;i++)eq(alu(s,0,11,i),0xffffffff-i);
eq(s.changed,65535);
for(const [op,v] of Object.entries({ADD:9,SUB:5,MUL:14,DIV:3,MOD:1,SET:2,AND:2,OR:7,XOR:5,SHL:28,SHR:1,LOAD:4294967293,ADDM:4,NOT:4294967288,ROL:28,ROR:3221225473,INC:8,DEC:6,MIN:2,MAX:7,EQ:0,LT:0,GT:1,POPC:3,SQRT:2,POW:49,XCHG:4294967293}))eq(alu(s,7,ops.indexOf(op),2),v,op);
eq(s.ram[2],7);
for(const a of [1,0,0x7fffffff,0x80000000,0xffffffff,123456789])for(const b of [0,1,5,31,32,10000,0xffffffff]){
 const u=x=>Number(BigInt.asUintN(32,x));
 eq(alu(s,a,2,b),u(BigInt(a)*BigInt(b)));
 if(b<=32)eq(alu(s,a,28,b),u(BigInt(a)**BigInt(b)));
 eq(alu(s,alu(s,a,17,b),18,b),a);
}
s=fresh();s.files[0]=[[5,4],[20,0],[14,1],[29,5],[5,56],[30,7],[5,45],[15,0],[5,99]];
s.running=true;for(let j=0;j<50&&s.running;j++)step(s);eq(s.a,0);eq(s.pc,8);
for(let i=0;i<rom.length;i++){
 s.page=4;s.rom=i;key('3');
 for(let j=0;j<100&&s.running;j++)step(s,true);
 if(i)eq(s.ra,[0,55,40320,0,479001600,2147483648,32,65535][i]);else assert(s.running);
 key('5');console.log(rom[i][0],s.ra)
}
s=fresh();key("2481133655682476");step(s);step(s);eq(s.a,12);
key('8');
for(let i=0;i<4;i++){key('2481'+'6'.repeat(256)+'8818');eq(s.files[i].length,256)}
s=fresh();
for(let i=1;i<=8;i++){key(String(i));const a=draw(s);eq(a.length,2405);assert(a.every(x=>Number.isInteger(x)&&x>=0&&x<16));key('8')}
key('5'+'2'.repeat(15)+'4'.repeat(7)+'6');eq(s.art[419],1);key('7');eq(s.art[419],0);
key('863');for(let i=0;i<100;i++)ball(s);assert(s.game.score>0);
key('876');assert(s.playing);key('5');eq(s.notes[0],0);
const src=readFileSync(new URL('main.js',import.meta.url),'utf8').split('let state,prev')[1];
const data=new Map(),world={setDynamicProperty(k,v){assert(v.length<32767);data.set(k,v)},getDynamicProperty:k=>data.get(k),afterEvents:{buttonPush:{subscribe(){}}},getAllPlayers:()=>[player]};
const player={hasTag:()=>true,dimension:{id:'minecraft:overworld',getBlock:()=>({setType(){}})},location:{x:1,z:44,y:-46},onScreenDisplay:{setActionBar(){}},playSound(){}};
const boot=()=>{let tick;let system={runInterval(fn){tick=fn}};const get=new Function('world','system','fresh','draw','menus','colors','let state,prev'+src+';return ()=>({state,save})')(world,system,fresh,draw,(new Array(9)).fill([]),[]);tick();return get()};
const a=boot();a.state.ram.fill(4294967295);a.state.changed=65535;a.state.files=a.state.files.map(()=>Array(256).fill([31,4294967295]));a.save();const b=boot();assert.deepEqual(b.state.ram,a.state.ram);assert.deepEqual(b.state.files,a.state.files);
console.log('Passed ALU, flow, RAM, program files, drawing, arcade, music controls and full-capacity save/reload');

import {math,low} from './words.js';
import {fresh,press,alu,step,rom,ball,menus,store} from './computer.js';
import {draw,colors} from './display.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const eq=assert.equal, u=v=>BigInt.asUintN(128,v);
const max=2n**128n-1n;
let seed=82485136n;
const next=()=>seed=u(seed*6364136223846793005n+1n);
for(let i=0;i<1000;i++){
 let a=[0n,1n,max,2n**127n,2n**53n+1n][i]??next(), b=i<5?max:next()||1n;
 const k=b%128n;
 for(const [o,v] of Object.entries({0:a+b,1:a-b,2:a*b,3:a/b,4:a%b,5:b,6:a&b,7:a|b,8:a^b,9:a<<k,10:a>>k,16:~a,17:a<<k|a>>(128n-k),18:a>>k|a<<(128n-k),19:a+1n,20:a-1n,21:a<b?a:b,22:a>b?a:b,23:+(a===b),24:+(a<b),25:+(a>b),26:a.toString(2).split('1').length-1})){
   eq(math(String(a),+o,String(b)),String(u(BigInt(v))),o)
 }
 let r=BigInt(math(String(a),27,0));assert(r*r<=a&&(r+1n)**2n>a);
 eq(math(String(a),28,String(k)),String(u(a**k)));eq(low(String(a)),Number(a%262144n))
}
console.log('1000 full-width arithmetic cases passed');
let s=fresh();
const keys=seq=>{for(const k of seq)press(s,+k)};
for(let i=0;i<262144;i++)alu(s,String(max-BigInt(i)),12,i);
for(let i=0;i<262144;i++)eq(alu(s,'0',11,i),String(max-BigInt(i)));
eq(alu(s,'9',31,0),String(max));eq(alu(s,'3',38,0),'27');eq(alu(s,'11',39,0),'2');
eq(alu(s,'12',3,0),'12');eq(s.err,'DIV ZERO');
s=fresh();
for(let i=0;i<rom.length;i++){
 s.page=4;s.rom=i;keys('3');for(let j=0;j<300&&s.running;j++)step(s,true);
 if(i)eq(s.ra,String([0,55,40320,0,479001600,2147483648,32,4294967295,2432902008176640000n,9223372036854775808n,18446744073709551615n,0,295232799039604140847618609643520000000n,2n**127n,max,0][i]));
 else assert(s.running);
 console.log(rom[i][0],s.ra);keys('5')
}
assert(s.video.filter(Boolean).length>350);alu(s,'15',32,7);eq(alu(s,'0',37,15),'7');
s=fresh();keys('2481133655682476');step(s);step(s);eq(s.a,'12');
keys('8');for(let i=0;i<16;i++){keys('2481'+'6'.repeat(512)+'8818');eq(s.files[i].length,512)}
s=fresh();for(let i=1;i<=8;i++){keys(String(i));let a=draw(s);eq(a.length,3915);assert(a.every(x=>Number.isInteger(x)&&x>=0&&x<16));keys('8')}
keys('5'+'2'.repeat(25)+'4'.repeat(11)+'6');eq(s.art[719],1);keys('7');eq(s.art[719],0);
keys('863');for(let i=0;i<30;i++)ball(s);eq(s.game.score,1);keys('553');for(let j=0;j<80;j++)ball(s);assert(s.game.score>0);
s=fresh();keys('65');eq(s.mode,2);
for(const solution of [[6,12,18],[0,4,20,24],[2,10,12,14,22],[5,7,9,11,13,17,22],[1,3,6,8,12,15,19,21,23]]){
  for(const i of solution){keys('2'.repeat((i+25-s.game.cursor)%25)+'3');assert(draw(s).every(c=>c>=0&&c<=15))}
  eq(s.game.status,'WIN');keys('7')
}
s=fresh();for(const [op,ans] of [[40,1n],[41,0n],[42,1n],[43,~(7n&3n)],[44,~(7n|3n)],[45,~(7n^3n)]]){
 eq(alu(s,'7',op,'3'),String(u(ans)));
}
alu(s,'0',34,0);alu(s,'0',46,2559);eq(s.video.filter(Boolean).length,220);alu(s,'0',47,23);eq(s.video[23],s.pen);
keys('1'+'2'.repeat(38)+'3');eq(s.a,'1'+'0'.repeat(38));eq(draw(s).length,3915);
keys('83'+'1');eq(s.addr,262143);keys('4');eq(s.ram[262143],s.a);
const src=readFileSync(new URL('main.js',import.meta.url),'utf8').split('let state,prev')[1];
const data=new Map(),world={setDynamicProperty(k,v){assert(v.length<32767);data.set(k,v)},getDynamicProperty:k=>data.get(k),afterEvents:{buttonPush:{subscribe(){}}},getAllPlayers:()=>[player]};
const player={hasTag:()=>true,dimension:{id:'minecraft:overworld',getBlock:()=>({setType(){}})},location:{x:1,z:44,y:-46},onScreenDisplay:{setActionBar(){}},playSound(){}};
const boot=()=>{let tick;let system={runInterval(fn){tick=fn}};const get=new Function('world','system','fresh','draw','menus','colors','math','let state,prev'+src+';return ()=>({state,save})')(world,system,fresh,draw,menus,colors,math);for(let i=0;i<10;i++)tick();return get()};
const a=boot();for(let j=0;j<262144;j++)store(a.state,j,max-BigInt(j));
a.state.files=a.state.files.map(()=>Array(512).fill([31,String(max)]));a.save();const b=boot();assert.deepEqual(b.state.ram,a.state.ram);assert.deepEqual(b.state.files,a.state.files);
console.log('Passed RAM, graphics, sixteen files, recording, three games and full-capacity persistence');
const desktop=draw(fresh());
for(let i=0;i<8;i++)assert(desktop.slice(38*87+6+i*10,38*87+11+i*10).some(Boolean));
s=fresh();s.page=4;s.gpu=true;s.video[2559]=5;eq(draw(s)[40*87+82],5);
console.log("Verified bottom-right pixel and all dock icons");

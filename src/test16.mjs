import {fresh,press,step,alu,ball,rom,ops} from './computer.js';
import {draw,colors} from './display.js';
import assert from 'node:assert/strict';
const s=fresh(),keys=(...ks)=>ks.forEach(k=>press(s,k));
function screen(){
 let a=draw(s);assert.equal(a.length,1479);assert(a.every(i=>colors[i]));
 return a;
}
const calc=[65535,65531,65530,32766,1,2,0,65535,65535,65524,16383,99,65533,96,65533,65533];
s.ram[2]=99;
for(let i=0;i<16;i++){
 s.ram[2]=99;
 assert.equal(alu(s,65533,i,2),calc[i],ops[i]);
}
assert.equal(alu(s,65535,0,1),0);
assert.equal(alu(s,0,1,1),65535);
assert.equal(alu(s,42,3,0),42);
assert.equal(s.err,'DIV ZERO');
for(let i=0;i<256;i++){s.a=i*257;s.addr=i;s.page=3;keys(4);screen()}
for(let i=0;i<256;i++){s.addr=i;keys(5);assert.equal(s.a,i*257)}
Object.assign(s,fresh());
for(let i=0;i<8;i++){s.page=0;keys(i+1);screen()}
Object.assign(s,fresh());
keys(2,4,8,1,3,3,1,3,3,6,5,5,6);
assert.deepEqual(s.code,[[0,2],[2,2]]);
assert.equal(s.a,8);
keys(8,2,4,6);
step(s);step(s);
assert.equal(s.a,20);assert(!s.running);
keys(4,8,1);
for(let j=0;j<128;j++)keys(6);
assert(!s.rec);assert.equal(s.code.length,128);
s.code=[[5,3],[1,1],[14,1],[15,0]];s.pc=0;s.running=true;
for(let i=0;i<10&&s.running;i++)step(s);
assert.equal(s.a,0);assert(!s.running);
for(let i=0;i<4;i++){
 s.page=4;s.rom=i;keys(3);
 let j=0;
 while(s.running&&j++<150)step(s,true);
 console.log(rom[i][0],s.ra,j);
 if(i)assert.equal(s.ra,[0,55,40320,0][i]);
 else assert(s.running&&s.ra>0);
 keys(5);screen();
}
keys(8,5,6);assert(s.art.includes(1));keys(7);assert(!s.art.includes(1));
keys(8,6,3);
for(let i=0;i<1500&&s.game.status==='PLAY';i++){
 if(Math.abs(s.game.bat-s.game.x)>3)keys(s.game.x<s.game.bat?1:2);
 ball(s);screen();
}
assert(s.game.score>0);
console.log('16 ALU/flow tests, wrap, zero division, RAM, recording, jump loop, ROM, display, art and arcade passed');

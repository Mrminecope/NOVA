import {math} from './words.js';
import {world, system} from '@minecraft/server';
import {fresh,press,step,ball,menus} from './computer.js';
import {colors,draw} from './display.js';
let state,prev=[],owner,dirty=true,persist=false,t=0,phase=-1;
const property='eclipse:state';
const cache=[];
function save(){
 const {ram,files,changed,...rest}=state;
 for(const i of Object.keys(changed||{}))world.setDynamicProperty('eclipse:ram'+i,JSON.stringify(ram.slice(i*512,(+i+1)*512)));
 state.changed={};
 for(let i=0;i<16;i++){
   const raw=JSON.stringify(files[i]);
   if(cache[i]!==raw){world.setDynamicProperty('eclipse:file'+i,raw);cache[i]=raw}
 }
 world.setDynamicProperty(property,JSON.stringify(rest));
 persist=false;
}
function render(dim){
 const next=draw(state);
 let done=true,quota=560;
 for(let j=0;j<next.length;j++){
   if(prev[j]===next[j])continue;
   if(--quota<0){done=false;break}
   const block=dim.getBlock({x:j%87-43,y:-11-Math.floor(j/87),z:-16});
   if(!block){done=false;continue}
   const type='minecraft:'+colors[next[j]];
   if(block.typeId!==type)block.setType(type);
   prev[j]=next[j];
 }
 dirty=!done;
}
// Auxiliary panel. The three bars show speed, active file usage and the last result's bit count.
let panel=[];
function meters(dim){
 const value=state.page===4?state.ra:state.a;
 const n=Number(math(value,26,0));
 const levels=[2+state.speed*2,Math.ceil(state.files[state.file].length*10/512),Math.ceil(n*10/128)];
 const number=[[2,6,2,2,7],[7,1,7,4,7],[7,5,7,5,7]];
 for(let x=0;x<11;x++)for(let y=0;y<20;y++){
   const k=y*11+x,b=x>>2;
   let color=0;
   if(y<5&&x%4<3&&(number[b][y]&(4>>(x%4))))color=12;
   if(y===6)color=10;
   if(y>=8&&y<18&&x%4<3)color=18-y<=levels[b]?[2,5,9][b]:11;
   if(y===19&&x%4<3)color=[state.running?5:8,state.rec?6:8,state.playing?3:8][b];
   if(panel[k]===color)continue;
   const block=dim.getBlock({x:-57+x,y:-16-y,z:-14});
   if(!block)return;
   if(block.typeId!=='minecraft:'+colors[color])block.setType('minecraft:'+colors[color]);
   panel[k]=color;
 }
}
function fans(dim){
 const p=(state.running||state.playing)?1+Math.floor(t/4)%8:0;
 if(phase===p)return;
 for(let i=0;i<5;i++){
   for(let dx=-4;dx<=4;dx++)for(let dy=-4;dy<=4;dy++){
     const r=dx*dx+dy*dy;
     if(r>18)continue;
     const angle=(Math.floor((Math.atan2(dy,dx)+Math.PI)*4/Math.PI)+p+i)%8;
     const c=r===0?12:r<=2?11:r<10?(angle%2?15:0):[2,8,4,9,6,7,3,5][angle];
     const block=dim.getBlock({x:49+dx,y:-52+9*i+dy,z:-10});
     if(!block)return;
     const id='minecraft:'+colors[c];
     if(id!==block.typeId)block.setType(id);
   }
 }
 phase=p;
}
function legend(p){
 const row=state.page===6&&state.mode===2?['PREV','NEXT','FLIP','DOWN','SWAP','RESET','LEVEL','HOME']:menus[state.page].slice();
 if(state.page===7&&state.playing)row[5]='STOP';
 if(state.page===2&&state.running)row[5]='STOP';
 const ink=['b','e','d','a','c','6','9','f'];
 p.onScreenDisplay.setActionBar(row.map((v,i)=>v?'§'+ink[i]+(i+1)+' '+v:'').filter(Boolean).join('  '));
}
function hit(p,k){
 press(state,k);
 dirty=true;
 save();
 legend(p);
 if(state.page!==7)try{p.playSound('note.pling',{pitch:0.65+0.13*k,volume:0.45})}catch{}
}
world.afterEvents.buttonPush.subscribe(e=>{
 const b=e.block.location;
 if(state && owner && b.y===-46 && b.z===40 && b.x>=-3 && b.x<=4 && e.source?.id===owner.id)hit(owner,b.x+4);
});
system.runInterval(()=>{
 t++;
 const p=world.getAllPlayers().find(q=>q.hasTag('studio_ready')&&q.dimension.id==='minecraft:overworld'&&Math.abs(q.location.x)<12&&q.location.z>38&&q.location.z<52&&q.location.y>=-47&&q.location.y<-40);
 if(!p){if(persist)save();owner=undefined;return}
 if(!state){
   const raw=world.getDynamicProperty(property);
   state=fresh();
   if(raw){
     Object.assign(state,JSON.parse(raw));
     for(let i=0;i<512;i++){
       const bank=world.getDynamicProperty('eclipse:ram'+i);
       if(bank)state.ram.splice(i*512,512,...JSON.parse(bank));
     }
     state.files=state.files.map((_,i)=>JSON.parse(world.getDynamicProperty('eclipse:file'+i)||'[]'));
   }
   state.playing=false;state.beat=-1;
   state.running=false;
   if(state.game?.status==='PLAY')state.game.status='PAUSE';
 }
 if(!owner||owner.id!==p.id){
   owner=p;prev=[];panel=[];phase=-1;dirty=true;
   p.selectedSlotIndex=8;
   legend(p);
 }else if(p.selectedSlotIndex<8){
   const key=p.selectedSlotIndex+1;
   p.selectedSlotIndex=8;
   hit(p,key);
 }
 if(state.running&&(state.speed>0||t%4===0)){
   for(let i=0;i<([1,1,4,16,32][state.speed])&&state.running;i++)step(state,state.page===4);
   dirty=persist=true;if(!state.running)save();
 }
 if(state.playing&&t%[8,6,4][state.tempo]===0){
   state.beat=(state.beat+1)%16;
   const note=state.notes[state.beat];
   if(note)try{p.playSound('note.harp',{pitch:2**(([0,0,2,4,5,7,9,11,12][note]-6)/12),volume:0.7})}catch{}
   if(state.page===7||!state.page)dirty=true;
 }
 if(state.page===6&&t%(state.mode?2:4)===0&&ball(state))dirty=persist=true;
 if(t%20===0){if(persist)save();legend(p)}
 try{
   if(dirty)render(p.dimension);
   if(t%4===0){fans(p.dimension);meters(p.dimension)}
 }catch{dirty=true}
},1);

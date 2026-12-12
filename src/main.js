import {world, system} from '@minecraft/server';
import {fresh,press,step,ball,menus} from './computer.js';
import {colors,draw} from './display.js';
let state,prev=[],owner,dirty=true,persist=false,t=0,phase=-1;
const property='studio:state';
function save(){
 world.setDynamicProperty(property,JSON.stringify(state));
 persist=false;
}
function render(dim){
 const next=draw(state);
 let done=true,quota=480;
 for(let j=0;j<next.length;j++){
   if(prev[j]===next[j])continue;
   if(--quota<0){done=false;break}
   const block=dim.getBlock({x:j%51-25,y:-27-Math.floor(j/51),z:-6});
   if(!block){done=false;continue}
   const type='minecraft:'+colors[next[j]];
   if(block.typeId!==type)block.setType(type);
   prev[j]=next[j];
 }
 dirty=!done;
}
function fans(dim){
 const p=state.running?1+Math.floor(t/4)%8:0;
 if(phase===p)return;
 for(let i=0;i<3;i++){
   for(let dx=-4;dx<=4;dx++)for(let dy=-4;dy<=4;dy++){
     const r=dx*dx+dy*dy;
     if(r>18)continue;
     const angle=(Math.floor((Math.atan2(dy,dx)+Math.PI)*4/Math.PI)+p+i)%8;
     const c=r===0?12:r<=2?11:r<10?(angle%2?15:0):[2,8,4,9,6,7,3,5][angle];
     const block=dim.getBlock({x:35+dx,y:-52+9*i+dy,z:0});
     if(!block)return;
     const id='minecraft:'+colors[c];
     if(id!==block.typeId)block.setType(id);
   }
 }
 phase=p;
}
function legend(p){
 const row=menus[state.page].slice();
 if(state.page===2&&state.running)row[5]='STOP';
 const ink=['b','e','d','a','c','6','9','f'];
 p.onScreenDisplay.setActionBar(row.map((v,i)=>v?'§'+ink[i]+(i+1)+' '+v:'').filter(Boolean).join('  '));
}
function hit(p,k){
 press(state,k);
 dirty=true;
 save();
 legend(p);
 try{p.playSound('note.pling',{pitch:0.65+0.13*k,volume:0.45})}catch{}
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
   state=raw?JSON.parse(raw):fresh();
   state.running=false;
   if(state.game?.status==='PLAY')state.game.status='PAUSE';
 }
 if(!owner||owner.id!==p.id){
   owner=p;prev=[];phase=-1;dirty=true;
   p.selectedSlotIndex=8;
   legend(p);
 }else if(p.selectedSlotIndex<8){
   const key=p.selectedSlotIndex+1;
   p.selectedSlotIndex=8;
   hit(p,key);
 }
 if(state.running&&t%4===0){step(state,state.page===4);dirty=persist=true;if(!state.running)save()}
 if(state.page===6&&t%4===0&&ball(state))dirty=persist=true;
 if(t%20===0){if(persist)save();legend(p)}
 try{
   if(dirty)render(p.dimension);
   if(t%4===0)fans(p.dimension);
 }catch{dirty=true}
},1);

import {low,bits128} from './words.js';
import {ops,rom,alu,flow} from './computer.js';
const glyph={
 '0':'75557','1':'26227','2':'71747','3':'71717','4':'55711','5':'74717','6':'74757','7':'71111','8':'75757','9':'75717',
 A:'25755',B:'65656',C:'34443',D:'65556',E:'74747',F:'74744',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57555',N:'55755',O:'25552',P:'75744',Q:'75571',R:'75655',S:'34716',T:'72222',U:'55557',V:'55552',W:'55575',X:'55255',Y:'55222',Z:'71247',
 '+':'02720','-':'00700','/':'11244','=':'07070','>':'42124',':':'02020','.':'00002','<':'12421'
};
const nums=(x,n=20)=>String(x).padStart(n,'0');
export const colors=['black_concrete','white_concrete','light_blue_concrete','yellow_concrete','purple_concrete','lime_concrete','red_concrete','orange_concrete','blue_concrete','pink_concrete','cyan_concrete','gray_concrete','sea_lantern','magenta_concrete','blue_terracotta','light_gray_concrete'];
export const keys=[2,3,4,5,6,7,8,1];
const icons=[
 [31,17,31,21,31],[9,18,18,18,9],[14,31,14,31,14],[31,21,17,21,31],[3,6,12,24,16],[14,31,21,31,17],[15,9,9,27,27],[14,21,27,21,14]];
const title=[[17,25,25,21,19,19,17],[14,17,17,17,17,17,14],[17,17,17,17,10,10,4],[14,17,17,31,17,17,17],[4,12,4,4,4,4,14],[14,17,1,2,4,8,31],[14,17,17,14,17,17,14]];
export function draw(s){
 const a=Array(3915).fill(0);
 function dot(x,y,c){if(x>=0&&x<87&&y>=0&&y<45)a[y*87+x]=c}
 function rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,c)}
 function word(t,x,y,c){
   for(const ch of t){
     const g=glyph[ch]||'00000';
     for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(Number(g[j])&(4>>i))dot(x+i,y+j,c);
     x+=4;
   }
 }
 function center(t,y,c){word(t,Math.floor((88-4*t.length)/2),y,c)}
 function bar(t,c){
   rect(0,0,87,7,11);word(t,2,1,c);
   if(s.rec)word('REC',74,1,6);
 }
 function bits(n){
   const data=bits128(n);
   for(let i=0;i<128;i++)dot(5+(i%64)+2*((i%64)>>3),42+2*(i>>6),data[i]==='1'?2:11);
 }
 function big(n,y,c,edit=false){
   const v=nums(n,39);
   for(let j=0;j<39;j++){
     const x=4+4*((j+1)%20),row=y+(j>=19?6:0);
     word(v[j],x,row,j<39-String(n).length?11:c);
     if(edit&&38-j===s.digit)rect(x,row+5,3,1,12);
   }
 }
 if(!s.page){
   const [mid,haze,hot,cold]=[[8,10,3,2],[4,13,7,9],[6,7,3,9]][s.sky];
   rect(0,0,87,36,14);
   for(let x=0;x<87;x++){
     const edge=Math.floor(11+Math.cos(x/15)*4+Math.sin(x/7)*2);
     rect(x,edge,1,30-edge,mid);rect(x,edge+5,1,25-edge,haze);
     rect(x,edge+10,1,20-edge,cold);
   }
   for(let i=0;i<55;i++)dot((i*31+1)%87,(i*7+Math.floor(i/5)*3)%17,i%4?1:12);
   for(const [x,y] of [[3,5],[36,4],[44,11],[80,7],[76,17],[41,20]]){
     rect(x-1,y,3,1,1);rect(x,y-1,1,3,12);
   }
   for(let y=-14;y<=14;y++)for(let x=-16;x<=16;x++){
     const r=Math.sqrt(x*x+y*y),v=Math.atan2(y,x);
     if(r<12.8+1.2*Math.cos(8*v)+0.65*Math.sin(19*v))dot(61+x,14+y,r<9.8?0:r<10.9?12:r<12?hot:7);
   }
   rect(69,7,5,1,12);rect(71,5,1,5,12);
   for(let x=0;x<87;x++){
     const ridge=Math.floor(Math.min(30,25+Math.abs(x-6)*0.6,19+Math.abs(x-41)*0.8,24+Math.abs(x-52),17+Math.abs(x-82)*0.74));
     rect(x,ridge,1,31-ridge,0);
     if((x>40&&x<49)||(x<82&&x>72))rect(x,ridge,1,(x%3)+1,14);
     if(x%4===0&&x!==60&&x>35&&x<76){
       let h=2+((x*3)%5);rect(x,31-h,1,h,0);rect(x-1,33-h,3,1,0);
     }
   }
   for(let y=31;y<=35;y++){
     rect(0,y,87,1,y%2?mid:14);rect(53+y%4,y,15-y%5,1,y%2?hot:7);
     for(let j=0;j<6;j++)rect((y*7+13*j)%86,y,3,1,j%2?cold:haze);
   }
   for(let pass=1;pass>=0;pass--)title.forEach((ch,k)=>{
     const scale=k<4?1:2;
     for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(ch[y]&(16>>x)){
       const u=(k<4?9:3)+(k%4)*6*scale+x*scale,v=(k<4?4:13)+y*scale;
       if(pass)rect(u-1,v-1,scale+2,scale+2,0);else rect(u,v,scale,scale,k<4?12:y<3?1:y<5?cold:mid);
     }
   });
   rect(0,36,87,9,0);
   icons.forEach((g,i)=>{for(let j=0;j<5;j++)for(let x=0;x<5;x++)if(g[j]&(16>>x))dot(6+i*10+x,38+j,i===6&&s.playing?5:keys[i])});
   if(s.playing)rect(65,36,1+s.beat%7,1,5);
 }
 if(s.page===1){
   bar('ALU '+ops[s.op]+'   '+(s.field?'B':'A'),2);
   big(s.a,8,2,!s.field);big(s.b,20,3,s.field);
   let result;
   if(flow(s.op))result='CODE ONLY';
   else if([12,31,32,33,34,35,36,46,47].includes(s.op))result=ops[s.op]+' '+low(s.b);
   else if(s.b==='0'&&(s.op===3||s.op===4))result='DIV ZERO';
   else result=alu(s,s.a,s.op,s.b);
   if(/^[0-9]+$/.test(result))big(result,33,5);else center(result,36,5);
 }
 if(s.page===2){
   const code=s.files[s.file];
   bar((s.running?'RUN ':'FILE ')+(s.file+1)+'   '+nums(s.pc,3)+'/'+nums(code.length,3),5);
   big(s.a,8,2);
   const ins=code[s.pc];
   center(ins?'> '+ops[ins[0]]:'END',21,3);
   if(ins)big(ins[1],28,1);
   bits(s.a);
 }
 if(s.page===3){
   bar('RAM '+nums(s.addr,6),9);
   big(s.ram[s.addr],8,3);big(s.a,20,2);
   word('BANK '+nums(s.addr>>8,4),4,34,5);
   for(let i=0;i<256;i++)dot(50+i%32,32+(i>>5),i===(s.addr&255)?12:s.ram[(s.addr&~255)+i]!=='0'?5:11);
   bits(s.ram[s.addr]);
 }
 if(s.page===4){
   bar('ROM '+(s.rom+1)+(s.running?' RUN':'')+(s.gpu?'   GPU':''),5);
   if(s.gpu){s.video.forEach((c,i)=>dot(3+i%80,9+Math.floor(i/80),c))}
   else{
     center(rom[s.rom][0],10,1);center('PC '+nums(s.rpc,3),19,7);
     big(s.ra,28,2);bits(s.ra);
   }
 }
 if(s.page===5){
   word('INK',7,1,1);
   for(let i=0;i<16;i++){rect(23+4*i,2,3,3,i);if(i===s.ink)rect(23+4*i,6,3,1,12)}
   rect(2,7,82,38,11);
   s.art.forEach((c,j)=>rect(3+2*(j%40),8+2*Math.floor(j/40),2,2,c));
   for(const [x,y] of [[-1,0],[2,1],[0,2],[1,-1]])dot(3+s.x*2+x,8+s.y*2+y,12);
 }
 if(s.page===6){
   const g=s.game;
   if(s.mode===2){
     bar('LIGHTS OUT   '+((s.level||0)+1)+'/5',2);
     word('ALL',5,13,15);word('DARK',5,20,1);word('TO WIN',3,27,5);
     word('MOVES',64,13,15);word(nums(g.score,3),68,20,3);
     if(g.status==='WIN')word('WIN',68,30,5);
     for(let j=0;j<25;j++){
       const x=27+(j%5)*7,y=9+Math.floor(j/5)*7;
       if(j===g.cursor)rect(x-1,y-1,7,7,9);
       rect(x,y,5,5,g.cells[j]?3:11);rect(x+1,y+1,3,3,g.cells[j]?12:14);
     }
   }else{
   word(nums(g.score,2),2,1,5);center(g.status,1,1);word('HI '+nums(s.mode?s.record:s.best,2),66,1,3);
   if(s.mode){
     rect(0,7,87,38,14);rect(10,7,67,38,0);
     for(let i=0;i<5;i++){
       let u=11+13*i;rect(u,7,12,38,i%2?14:0);
       for(let j=0;j<5;j++)rect(u-1,7+(g.frame+8*j)%38,1,2,10);
     }
     for(const side of [3,80])for(let i=0;i<7;i++)rect(side,8+i*5,3,3,i%2?9:4);
     for(let n of g.rocks){
       let u=14+13*n,v=8+g.row;
       rect(u-1,v+1,8,4,6);rect(u,v,6,6,7);rect(u,v,3,2,3);rect(u+3,v+2,2,2,6);
     }
     const x=16+13*g.lane;
     rect(x,35,2,6,12);rect(x-1,37,4,4,2);rect(x-4,39,10,2,1);rect(x,38,2,2,8);
     if(g.status==='PLAY')rect(x,41,2,2+g.frame%2,7);
   }else{
     rect(17,10,53,29,11);rect(18,11,51,27,0);
     g.bricks.forEach((b,j)=>{if(b)rect(20+6*(j%8),15+2*(j>>3),5,1,[9,7,3,2][j>>3])});
     rect(g.bat+13,33,11,2,2);dot(g.x+18,g.y+7,12);
   }
 }
 }
 if(s.page===7){
   bar(s.playing?'PLAY':'BEATS',9);word('BPM '+[75,100,150][s.tempo],42,1,3);
   for(let i=0;i<16;i++){
     const note=s.notes[i],x=4+5*i;
     rect(x,9,4,31,i===s.beat?10:i%4?14:11);
     if(note)rect(x,37-(note-1)*4,4,3,[2,10,5,3,7,6,9,13][note-1]);
     if(i===s.cursor)rect(x,42,4,2,12);
   }
 }
 if(s.page===8){
   const pages=[['NOVA 128','FILE '+(s.file+1)+' / 16','CPU '+[5,20,80,320,640][s.speed]+' IPS','OP '+ops[s.op],'SKY '+(s.sky+1)],
   ['128 BIT CPU','4 MIB RAM','262144 WORDS','48 OPCODES','16 ROM APPS'],
   ['ECLIPSE','87 X 45','3915 PIXELS','16 COLORS','16 X 512 CODE']];
   pages[s.info].forEach((t,j)=>center(t,j*9+1,[2,1,3,5,9][j]));
 }
 if(s.err){rect(0,37,87,8,0);center(s.err,38,6)}
 return a;
}

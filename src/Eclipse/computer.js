import {math,low} from './words.js';
// NOVA 128. Each stored instruction consists of an opcode and an unsigned word.
export const ops=['ADD','SUB','MUL','DIV','MOD','SET','AND','OR','XOR','SHL','SHR','LOAD','SAVE','ADDM','JNZ','HALT','NOT','ROL','ROR','INC','DEC','MIN','MAX','EQ','LT','GT','POPC','SQRT','POW','JZ','JMP','XCHG','PLOT','CLS','MOVE','LINE','INK','PEEK','MULM','SUBM','NE','LE','GE','NAND','NOR','XNOR','BOX','RING'];
export const rom=[
  // Programs use RAM addresses 262140 through 262143 as scratch space.
  ['FIBONACCI',[[5,0],[12,262140],[5,1],[12,262141],[11,262140],[13,262141],[12,262142],[11,262141],[12,262140],[11,262142],[12,262141],[14,4],[15,0]]],
  ['SUM 1 TO 10',[[5,0],[12,262140],[5,10],[12,262141],[11,262140],[13,262141],[12,262140],[11,262141],[1,1],[14,3],[11,262140],[15,0]]],
  ['FACTORIAL 8',[[5,1],...[2,3,4,5,6,7,8].map(n=>[2,n]),[15,0]]],
  ['BIT SWEEP',[[5,1],[9,1],[14,1],[15,0]]],
  ['FACTORIAL 12',[[5,1],...Array.from({length:11},(_,i)=>[2,i+2]),[15,0]]],
  ['POWER 2 TO 31',[[5,2],[28,31],[15,0]]],
  ['COUNT ONES',[[5,4294967295],[26,0],[15,0]]],
  ['ROOT OF MAX64',[[5,'18446744073709551615'],[27,0],[15,0]]],
  ['FACTORIAL 20',[[5,1],...Array.from({length:19},(_,i)=>[2,i+2]),[15,0]]],
  ['POWER 2 TO 63',[[5,2],[28,63],[15,0]]],
  ['64 BIT MAX',[[5,'18446744073709551615'],[15,0]]],
  ['ORBIT LOOM',loom()],
  ['FACTORIAL 34',[[5,1],...Array.from({length:33},(_,i)=>[2,i+2]),[15,0]]],
  ['POWER 2 TO 127',[[5,2],[28,127],[15,0]]],
  ['128 BIT MAX',[[5,0],[16,0],[15,0]]],
  ['SOLAR ENGINE',solar()]
];
function solar(){
 const code=[[33,0]];
 for(let i=0;i<36;i++){
   const t=i*Math.PI/18,x=Math.round(39+22*Math.cos(t)),y=Math.round(15+6*Math.sin(3*t));
   code.push([36,[8,2,10,4,13,9][i%6]],[34,80*y+x],[47,9]);
 }
 code.push([36,3],[34,1239],[47,10],[36,7],[47,7],[36,12],[47,4],[15,0]);
 return code;
}
function loom(){
 const code=[[33,0]];
 for(let i=0;i<63;i++){
   const point=n=>Math.round(39+37*Math.cos(n*2*Math.PI/63))+80*Math.round(15+15*Math.sin(n*2*Math.PI/63));
   code.push([36,[4,13,9,7,3,12,2,8,10][Math.floor(i/7)]],[34,point(i)],[35,point(i*2)]);
 }
 code.push([15,0]);return code;
}
export const menus=[
 ['CALC','CODE','RAM','ROM','ART','GAME','MUSIC','MORE'],
 ['A/B','DIG','+','-','OP','=','CLR','HOME'],
 ['BACK','NEXT','PUT','REC','STEP','RUN','TOP','HOME'],
 ['-1','+1','+256','SAVE','LOAD','TO B','ZERO','HOME'],
 ['PREV','NEXT','START','STEP','STOP','TO A','GPU','HOME'],
 ['LEFT','RIGHT','UP','DOWN','INK','DOT','UNDO','HOME'],
 ['LEFT','RIGHT','GO','NEW','SWAP','','','HOME'],
 ['LEFT','RIGHT','UP','DOWN','REST','PLAY','BPM','HOME'],
 ['FILE','SPEED','SKY','INFO','GO B','+8 OP','-OP','HOME']
];

export function fresh(){
 return {page:0,a:'0',b:'0',op:0,field:0,digit:0,ram:Array(262144).fill('0'),addr:0,files:Array.from({length:16},()=>[]),file:0,pc:0,rec:false,
   running:false,err:'',rom:12,rpc:0,ra:'0',video:Array(2560).fill(0),pen:2,pos:0,gpu:false,mode:1,record:0,sky:0,info:0,art:Array(40*18).fill(0),x:14,y:6,ink:1,undo:[],best:0,
   speed:2,notes:[1,3,5,8,0,5,6,3,4,0,2,5,3,2,1,0],cursor:0,tempo:1,playing:false,beat:-1};
}
export function store(s,m,v){s.ram[m]=String(v);(s.changed||(s.changed={}))[m>>9]=true}
export const flow=o=>[14,15,29,30].includes(o);
function line(s,to){
 let x=s.pos%80,y=Math.floor(s.pos/80),u=to%80,v=Math.floor(to/80);
 const n=Math.max(1,Math.abs(x-u),Math.abs(y-v));
 for(let i=0;i<=n;i++)s.video[80*Math.round(y+(v-y)*i/n)+Math.round(x+(u-x)*i/n)]=s.pen;
 s.pos=to;
}
export function alu(s,a,o,b){
 const m=low(b),p=m%2560;
 if((o===3||o===4)&&String(b)==='0'){s.err='DIV ZERO';return a}
 switch(o){
 case 11:return s.ram[m];
 case 12:store(s,m,a);return a;
 case 13:return math(a,0,s.ram[m]);
 case 31:{const old=s.ram[m];store(s,m,a);return old}
 case 32:s.video[low(a)%2560]=m&15;return a;
 case 33:s.video.fill(m&15);return a;
 case 34:s.pos=p;return a;
 case 35:line(s,p);return a;
 case 36:s.pen=m&15;return a;
 case 37:return String(s.video[p]);
 case 40:case 41:case 42:return math(math(a,o===40?23:o===41?25:24,b),23,0);
 case 43:case 44:case 45:return math(math(a,o-37,b),16,0);
 case 46:case 47:{
   const x=s.pos%80,y=Math.floor(s.pos/80);
   if(o===46){
     const u=p%80,v=Math.floor(p/80);
     for(let i=Math.min(x,u);i<=Math.max(x,u);i++){s.video[80*y+i]=s.pen;s.video[80*v+i]=s.pen}
     for(let j=Math.min(y,v);j<=Math.max(y,v);j++){s.video[80*j+x]=s.pen;s.video[80*j+u]=s.pen}
   }else{
     const r=m%80;
     for(let i=0;i<=Math.ceil(r*0.71);i++){
       const j=Math.round(Math.sqrt(Math.max(0,r*r-i*i)));
       for(const [dx,dy] of [[i,j],[j,i]])for(const h of [-1,1])for(const k of [-1,1]){
         const u=x+h*dx,v=y+k*dy;
         if(u>=0&&v>=0&&u<80&&v<32)s.video[80*v+u]=s.pen;
       }
     }
   }
   return a;
 }
 case 38:case 39:return math(a,o===38?2:1,s.ram[m]);
 default:return math(a,o,b);
 }
}
export function step(s,builtin=false){
 const p=builtin?rom[s.rom][1]:s.files[s.file], ip=builtin?'rpc':'pc', reg=builtin?'ra':'a';
 if(!p.length){s.err='EMPTY';s.running=false;return}
 if(s[ip]>=p.length)s[ip]=0;
 const [o,b]=p[s[ip]++];
 s.err='';
 if((o===14 && s[reg]!=='0')||(o===29 && s[reg]==='0')||o===30){
   if(b>=p.length)s.err='BAD JUMP';else s[ip]=Number(b);
 }else if(o===15)s.running=false;
 else s[reg]=alu(s,s[reg],o,b);
 if(s[ip]>=p.length||s.err)s.running=false;
}
function put(s,index){
 if(index>=512){s.err='FULL';s.rec=false;return}
 s.files[s.file][index]=[s.op,s.b];
 if(s.files[s.file].length===512)s.rec=false;
}
function toggle(g,i){
 for(const d of [0,-1,1,-5,5])if(i+d>=0&&i+d<25&&Math.abs(i%5-(i+d)%5)<=1)g.cells[i+d]^=1;
}
function newGame(s){
 if(s.mode===2){
   const g=s.game={status:'READY',score:0,cells:Array(25).fill(0),cursor:12};
   const level=s.level||0;
   for(const i of [[6,12,18],[0,4,20,24],[2,10,12,14,22],[5,7,9,11,13,17,22],[1,3,6,8,12,15,19,21,23]][level])toggle(g,i);
   return;
 }
 if(s.mode){s.game={lane:2,score:0,status:'READY',row:0,rocks:[1,3],frame:0};return}
 s.game={x:24,y:18,dx:1,dy:-1,bat:24,score:0,status:'READY',bricks:Array(32).fill(1)};
}
export function ball(s){
 const g=s.game;
 if(!g||g.status!=='PLAY')return false;
 if(s.mode){
   g.frame++;
   g.row+=g.score>=12?3:g.score>=5?2:1;
   if(g.row>=23&&g.rocks.includes(g.lane))g.status='OVER';
   else if(g.row>=28){
     g.score++;s.record=Math.max(g.score,s.record);g.row=0;
     const lane=Math.floor(Math.random()*5);
     g.rocks=[lane,(lane+2)%5];if(g.score>=5)g.rocks.push((lane+3)%5);
     if(g.score>=25)g.status='WIN';
   }
   return true;
 }
 if(g.x+g.dx<1||g.x+g.dx>49)g.dx*=-1;
 if(g.y+g.dy<7)g.dy=1;
 g.x+=g.dx;g.y+=g.dy;
 if(g.y>=8&&g.y<16&&g.x>=2&&g.x<49&&(g.x-2)%6<5){
   const j=Math.floor((g.y-8)/2)*8+Math.floor((g.x-2)/6);
   if(g.bricks[j]){g.bricks[j]=0;g.dy*=-1;g.score++;s.best=Math.max(s.best,g.score);if(g.score===32)g.status='WIN'}
 }
 if(g.y===25&&Math.abs(g.x-g.bat)<=5){g.dy=-1;if(g.x!==g.bat)g.dx=Math.sign(g.x-g.bat)}
 if(g.y>26)g.status='OVER';
 return true;
}
export function press(s,k){
 if(k<1||k>8)return;
 s.err='';
 if(s.page===0){
   
   s.page=k;
   if(k===6&&!s.game)newGame(s);
   return;
 }
 if(k===8){
   s.running=false;s.gpu=false;
   if(s.page===6&&s.game.status==='PLAY')s.game.status='PAUSE';
   s.page=0;return;
 }
 switch(s.page){
 case 1:{
   const reg=s.field?'b':'a';
   if(k===1)s.field^=1;
   if(k===2)s.digit=(s.digit+1)%39;
   if(k===3||k===4)s[reg]=math(s[reg],k===3?0:1,'1'+'0'.repeat(s.digit));
   if(k===5)s.op=(s.op+1)%ops.length;
   if(k===6){
     if(s.rec)put(s,s.files[s.file].length);
     if(flow(s.op))s.err='CODE ONLY';
     else s.a=alu(s,s.a,s.op,s.b);
   }
   if(k===7){s[reg]='0';s.digit=0}
   break;
 }
 case 2:
   if(k!==6)s.running=false;
   if(k===1)s.pc=Math.max(0,s.pc-1);
   if(k===2)s.pc=Math.min(s.files[s.file].length,s.pc+1);
   if(k===3){s.rec=false;put(s,s.pc);s.pc=Math.min(s.files[s.file].length,s.pc+1)}
   if(k===4){s.rec=!s.rec;if(s.rec){s.files[s.file]=[];s.pc=0}}
   if(k===5){s.rec=false;step(s)}
   if(k===6){s.rec=false;s.running=!s.running;if(s.running&&s.pc>=s.files[s.file].length)s.pc=0}
   if(k===7)s.pc=0;
   break;
 case 3:
   if(k<=3)s.addr=(s.addr+[-1,1,256][k-1])&262143;
   if(k===4)store(s,s.addr,s.a);
   if(k===5)s.a=s.ram[s.addr];
   if(k===6)s.b=String(s.addr);
   if(k===7)store(s,s.addr,0);
   break;
 case 4:
   if(k<3){s.rom=(s.rom+(k===1?-1:1)+rom.length)%rom.length;s.rpc=0;s.ra='0';s.gpu=false;s.running=false}
   if(k===3){s.rpc=0;s.ra='0';s.gpu=s.rom===11||s.rom===15;s.running=true}
   if(k===4){s.running=false;step(s,true)}
   if(k===5)s.running=false;
   if(k===6)s.a=s.ra;
   if(k===7)s.gpu=!s.gpu;
   break;
 case 5:{
   if(k<=2)s.x=(s.x+(k===1?39:1))%40;
   if(k===3||k===4)s.y=(s.y+(k===3?17:1))%18;
   if(k===5)s.ink=(s.ink+1)%16;
   if(k===6){
     const j=s.y*40+s.x;
     s.undo.push([j,s.art[j]]);if(s.undo.length>64)s.undo.shift();
     s.art[j]=s.ink;
   }
   if(k===7&&s.undo.length){const [j,c]=s.undo.pop();s.art[j]=c}
   break;
 }
 case 6:{
   const g=s.game;
   if(k===5){s.mode=(s.mode+1)%3;newGame(s);break}
   if(s.mode===2){
     if(k===7){s.level=((s.level||0)+1)%5;newGame(s);break}
     if(k===6){newGame(s);break}
     if(g.status==='WIN')break;
     if(k===3){
       toggle(g,g.cursor);g.score++;g.status=g.cells.some(Boolean)?'SOLVE':'WIN';
     }else g.cursor=(g.cursor+({1:-1,2:1,4:5}[k]||0)+25)%25;
     break;
   }
   if(k<=2&&s.mode)g.lane=Math.min(4,Math.max(0,g.lane+(k===1?-1:1)));
   else if(k<=2)g.bat=Math.min(44,Math.max(6,g.bat+(k===1?-5:5)));
   if(k===3){
     if(g.status==='OVER'||g.status==='WIN')newGame(s);
     s.game.status=g.status==='PLAY'?'PAUSE':'PLAY';
   }
   if(k===4)newGame(s);
   break;
 }
 case 7:
   if(k<3)s.cursor=(s.cursor+(k===1?15:1))%16;
   if(k===3||k===4)s.notes[s.cursor]=(s.notes[s.cursor]+(k===3?1:8))%9;
   if(k===5)s.notes[s.cursor]=0;
   if(k===6){s.playing=!s.playing;s.beat=-1}
   if(k===7)s.tempo=(s.tempo+1)%3;
   break;
 case 8:
   if(k===1){s.rec=false;s.file=(s.file+1)%16;s.pc=0}
   if(k===2)s.speed=(s.speed+1)%5;
   if(k===3)s.sky=(s.sky+1)%3;
   if(k===4)s.info=(s.info+1)%3;
   if(k===5){s.addr=low(s.b);s.page=3}
   if(k===6||k===7)s.op=(s.op+(k===6?8:47))%48;
   break;
 }
}

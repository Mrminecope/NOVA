import {math,low} from './words.js';
// NOVA 64. Each stored instruction consists of an opcode and an unsigned word.
export const ops=['ADD','SUB','MUL','DIV','MOD','SET','AND','OR','XOR','SHL','SHR','LOAD','SAVE','ADDM','JNZ','HALT','NOT','ROL','ROR','INC','DEC','MIN','MAX','EQ','LT','GT','POPC','SQRT','POW','JZ','JMP','XCHG','PLOT','CLS','MOVE','LINE','INK','PEEK','MULM','SUBM'];
export const rom=[
  // Programs use RAM addresses 131068 through 131071 as scratch space.
  ['FIBONACCI',[[5,0],[12,131068],[5,1],[12,131069],[11,131068],[13,131069],[12,131070],[11,131069],[12,131068],[11,131070],[12,131069],[14,4],[15,0]]],
  ['SUM 1 TO 10',[[5,0],[12,131068],[5,10],[12,131069],[11,131068],[13,131069],[12,131068],[11,131069],[1,1],[14,3],[11,131068],[15,0]]],
  ['FACTORIAL 8',[[5,1],...[2,3,4,5,6,7,8].map(n=>[2,n]),[15,0]]],
  ['BIT SWEEP',[[5,1],[9,1],[14,1],[15,0]]],
  ['FACTORIAL 12',[[5,1],...Array.from({length:11},(_,i)=>[2,i+2]),[15,0]]],
  ['POWER 2 TO 31',[[5,2],[28,31],[15,0]]],
  ['COUNT ONES',[[5,4294967295],[26,0],[15,0]]],
  ['ROOT OF MAX',[[5,'18446744073709551615'],[27,0],[15,0]]],
  ['FACTORIAL 20',[[5,1],...Array.from({length:19},(_,i)=>[2,i+2]),[15,0]]],
  ['POWER 2 TO 63',[[5,2],[28,63],[15,0]]],
  ['64 BIT MAX',[[5,0],[16,0],[15,0]]],
  ['ORBIT LOOM',loom()]
];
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
 return {page:0,a:'0',b:'0',op:0,field:0,digit:0,ram:Array(131072).fill('0'),addr:0,files:Array.from({length:8},()=>[]),file:0,pc:0,rec:false,
   running:false,err:'',rom:8,rpc:0,ra:'0',video:Array(2560).fill(0),pen:2,pos:0,gpu:false,mode:1,record:0,sky:0,info:0,art:Array(40*18).fill(0),x:14,y:6,ink:1,undo:[],best:0,
   speed:2,notes:[1,3,5,8,0,5,6,3,4,0,2,5,3,2,1,0],cursor:0,tempo:1,playing:false,beat:-1};
}
export function store(s,m,v){s.ram[m]=String(v);(s.changed||(s.changed={}))[m>>10]=true}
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
function newGame(s){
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
   if(k===2)s.digit=(s.digit+1)%20;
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
   if(k<=3)s.addr=(s.addr+[-1,1,256][k-1])&131071;
   if(k===4)store(s,s.addr,s.a);
   if(k===5)s.a=s.ram[s.addr];
   if(k===6)s.b=String(s.addr);
   if(k===7)store(s,s.addr,0);
   break;
 case 4:
   if(k<3){s.rom=(s.rom+(k===1?-1:1)+rom.length)%rom.length;s.rpc=0;s.ra='0';s.gpu=false;s.running=false}
   if(k===3){s.rpc=0;s.ra='0';s.gpu=s.rom===11;s.running=true}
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
   if(k===5){s.mode^=1;newGame(s);break}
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
   if(k===1){s.rec=false;s.file=(s.file+1)%8;s.pc=0}
   if(k===2)s.speed=(s.speed+1)%4;
   if(k===3)s.sky=(s.sky+1)%3;
   if(k===4)s.info=(s.info+1)%3;
   if(k===5){s.addr=low(s.b);s.page=3}
   if(k===6||k===7)s.op=(s.op+(k===6?8:39))%40;
   break;
 }
}

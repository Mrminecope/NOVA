// NOVA 32. Each stored instruction consists of an opcode and an unsigned word.
export const ops=['ADD','SUB','MUL','DIV','MOD','SET','AND','OR','XOR','SHL','SHR','LOAD','SAVE','ADDM','JNZ','HALT','NOT','ROL','ROR','INC','DEC','MIN','MAX','EQ','LT','GT','POPC','SQRT','POW','JZ','JMP','XCHG'];
export const rom=[
  // Programs use RAM addresses 16380 through 16383 as scratch space.
  ['FIBONACCI',[[5,0],[12,16380],[5,1],[12,16381],[11,16380],[13,16381],[12,16382],[11,16381],[12,16380],[11,16382],[12,16381],[14,4],[15,0]]],
  ['SUM 1 TO 10',[[5,0],[12,16380],[5,10],[12,16381],[11,16380],[13,16381],[12,16380],[11,16381],[1,1],[14,3],[11,16380],[15,0]]],
  ['FACTORIAL 8',[[5,1],...[2,3,4,5,6,7,8].map(n=>[2,n]),[15,0]]],
  ['BIT SWEEP',[[5,1],[9,1],[14,1],[15,0]]],
  ['FACTORIAL 12',[[5,1],...Array.from({length:11},(_,i)=>[2,i+2]),[15,0]]],
  ['POWER 2 TO 31',[[5,2],[28,31],[15,0]]],
  ['COUNT ONES',[[5,4294967295],[26,0],[15,0]]],
  ['ROOT OF MAX',[[5,4294967295],[27,0],[15,0]]]
];
export const menus=[
 ['CALC','CODE','RAM','ROM','ART','GAME','MUSIC','MORE'],
 ['A/B','DIG','+','-','OP','=','CLR','HOME'],
 ['BACK','NEXT','PUT','REC','STEP','RUN','TOP','HOME'],
 ['-1','+1','+256','SAVE','LOAD','TO B','ZERO','HOME'],
 ['PREV','NEXT','START','STEP','STOP','TO A','','HOME'],
 ['LEFT','RIGHT','UP','DOWN','INK','DOT','UNDO','HOME'],
 ['LEFT','RIGHT','GO','NEW','','','','HOME'],
 ['LEFT','RIGHT','UP','DOWN','REST','PLAY','BPM','HOME'],
 ['FILE','SPEED','SKY','INFO','GO B','+8 OP','-OP','HOME']
];

export function fresh(){
 return {page:0,a:0,b:0,op:0,field:0,digit:0,ram:Array(16384).fill(0),addr:0,files:[[],[],[],[]],file:0,pc:0,rec:false,
   running:false,err:'',rom:4,rpc:0,ra:0,sky:0,info:0,art:Array(30*14).fill(0),x:14,y:6,ink:1,undo:[],best:0,
   speed:1,notes:[1,3,5,8,0,5,6,3,4,0,2,5,3,2,1,0],cursor:0,tempo:1,playing:false,beat:-1};
}
export function store(s,m,v){s.ram[m]=v;s.changed=(s.changed||0)|(1<<(m>>10))}
export const flow=o=>[14,15,29,30].includes(o);
export function alu(s,a,o,b){
 const m=b&16383,k=b&31;
 if((o===3||o===4)&&!b){s.err='DIV ZERO';return a}
 switch(o){
 case 0:return (a+b)>>>0;
 case 1:return (a-b)>>>0;
 case 2:return Math.imul(a,b)>>>0;
 case 3:return Math.floor(a/b);
 case 4:return a%b;
 case 5:return b;
 case 6:return (a&b)>>>0;
 case 7:return (a|b)>>>0;
 case 8:return (a^b)>>>0;
 case 9:return (a<<k)>>>0;
 case 10:return a>>>k;
 case 11:return s.ram[m];
 case 12:store(s,m,a);return a;
 case 13:return (a+s.ram[m])>>>0;
 case 16:return (~a)>>>0;
 case 17:return (a<<k|a>>>(32-k))>>>0;
 case 18:return (a>>>k|a<<(32-k))>>>0;
 case 19:return (a+1)>>>0;
 case 20:return (a-1)>>>0;
 case 21:return Math.min(a,b);
 case 22:return Math.max(a,b);
 case 23:return +(a===b);
 case 24:return +(a<b);
 case 25:return +(a>b);
 case 26:{let n=0;while(a){a&=a-1;n++}return n}
 case 27:return Math.floor(Math.sqrt(a));
 case 28:{let n=1;while(b){if(b&1)n=Math.imul(n,a);a=Math.imul(a,a);b>>>=1}return n>>>0}
 case 31:{const old=s.ram[m];store(s,m,a);return old}
 default:return a;
 }
}
export function step(s,builtin=false){
 const p=builtin?rom[s.rom][1]:s.files[s.file], ip=builtin?'rpc':'pc', reg=builtin?'ra':'a';
 if(!p.length){s.err='EMPTY';s.running=false;return}
 if(s[ip]>=p.length)s[ip]=0;
 const [o,b]=p[s[ip]++];
 s.err='';
 if((o===14 && s[reg])||(o===29 && !s[reg])||o===30){
   if(b>=p.length)s.err='BAD JUMP';else s[ip]=b;
 }else if(o===15)s.running=false;
 else s[reg]=alu(s,s[reg],o,b);
 if(s[ip]>=p.length||s.err)s.running=false;
}
function put(s,index){
 if(index>=256){s.err='FULL';s.rec=false;return}
 s.files[s.file][index]=[s.op,s.b];
 if(s.files[s.file].length===256)s.rec=false;
}
function newGame(s){
 s.game={x:24,y:18,dx:1,dy:-1,bat:24,score:0,status:'READY',bricks:Array(32).fill(1)};
}
export function ball(s){
 const g=s.game;
 if(!g||g.status!=='PLAY')return false;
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
   s.running=false;
   if(s.page===6&&s.game.status==='PLAY')s.game.status='PAUSE';
   s.page=0;return;
 }
 switch(s.page){
 case 1:{
   const reg=s.field?'b':'a';
   if(k===1)s.field^=1;
   if(k===2)s.digit=(s.digit+1)%10;
   if(k===3||k===4)s[reg]=(s[reg]+(k===3?1:-1)*10**s.digit)>>>0;
   if(k===5)s.op=(s.op+1)%ops.length;
   if(k===6){
     if(s.rec)put(s,s.files[s.file].length);
     if(flow(s.op))s.err='CODE ONLY';
     else s.a=alu(s,s.a,s.op,s.b);
   }
   if(k===7){s[reg]=0;s.digit=0}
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
   if(k<=3)s.addr=(s.addr+[-1,1,256][k-1])&16383;
   if(k===4)store(s,s.addr,s.a);
   if(k===5)s.a=s.ram[s.addr];
   if(k===6)s.b=s.addr;
   if(k===7)store(s,s.addr,0);
   break;
 case 4:
   if(k<3){s.rom=(s.rom+(k===1?-1:1)+rom.length)%rom.length;s.rpc=s.ra=0;s.running=false}
   if(k===3){s.rpc=s.ra=0;s.running=true}
   if(k===4){s.running=false;step(s,true)}
   if(k===5)s.running=false;
   if(k===6)s.a=s.ra;
   break;
 case 5:{
   if(k<=2)s.x=(s.x+(k===1?29:1))%30;
   if(k===3||k===4)s.y=(s.y+(k===3?13:1))%14;
   if(k===5)s.ink=(s.ink+1)%16;
   if(k===6){
     const j=s.y*30+s.x;
     s.undo.push([j,s.art[j]]);if(s.undo.length>64)s.undo.shift();
     s.art[j]=s.ink;
   }
   if(k===7&&s.undo.length){const [j,c]=s.undo.pop();s.art[j]=c}
   break;
 }
 case 6:{
   const g=s.game;
   if(k<=2)g.bat=Math.min(44,Math.max(6,g.bat+(k===1?-5:5)));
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
   if(k===1){s.rec=false;s.file=(s.file+1)%4;s.pc=0}
   if(k===2)s.speed=(s.speed+1)%3;
   if(k===3)s.sky=(s.sky+1)%3;
   if(k===4)s.info=(s.info+1)%3;
   if(k===5){s.addr=s.b&16383;s.page=3}
   if(k===6||k===7)s.op=(s.op+(k===6?8:31))%32;
   break;
 }
}


// NOVA 16. Each stored instruction consists of an opcode and an unsigned word.
export const ops=['ADD','SUB','MUL','DIV','MOD','SET','AND','OR','XOR','SHL','SHR','LOAD','SAVE','ADDM','JNZ','HALT'];
export const rom=[
  // Programs use RAM addresses 252 through 255 as scratch space.
  ['FIBONACCI',[[5,0],[12,252],[5,1],[12,253],[11,252],[13,253],[12,254],[11,253],[12,252],[11,254],[12,253],[14,4],[15,0]]],
  ['SUM 1 TO 10',[[5,0],[12,252],[5,10],[12,253],[11,252],[13,253],[12,252],[11,253],[1,1],[14,3],[11,252],[15,0]]],
  ['FACTORIAL 8',[[5,1],...[2,3,4,5,6,7,8].map(n=>[2,n]),[15,0]]],
  ['BIT SWEEP',[[5,1],[9,1],[14,1],[15,0]]]
];
export const menus=[
 ['CALC','CODE','RAM','ROM','ART','GAME','INFO','SKY'],
 ['A/B','DIG','+','-','OP','=','CLR','HOME'],
 ['BACK','NEXT','PUT','REC','STEP','RUN','TOP','HOME'],
 ['-1','+1','+16','SAVE','LOAD','TO B','ZERO','HOME'],
 ['PREV','NEXT','START','STEP','STOP','TO A','','HOME'],
 ['LEFT','RIGHT','UP','DOWN','INK','DOT','UNDO','HOME'],
 ['LEFT','RIGHT','GO','NEW','','','','HOME'],
 ['PREV','NEXT','','','','','','HOME']
];
export function fresh(){
 return {page:0,a:0,b:0,op:0,field:0,digit:0,ram:Array(256).fill(0),addr:0,code:[],pc:0,rec:false,
   running:false,err:'',rom:0,rpc:0,ra:0,sky:0,info:0,art:Array(21*10).fill(0),x:10,y:4,ink:1,undo:[],best:0};
}
export function alu(s,a,o,b){
 const m=b&255;
 if((o===3||o===4)&&!b){s.err='DIV ZERO';return a}
 switch(o){
  case 0:return (a+b)&65535;
  case 1:return (a-b)&65535;
  case 2:return (a*b)&65535;
  case 3:return Math.floor(a/b);
  case 4:return a%b;
  case 5:return b;
  case 6:return a&b;
  case 7:return a|b;
  case 8:return a^b;
  case 9:return (a<<(b&15))&65535;
  case 10:return a>>>(b&15);
  case 11:return s.ram[m];
  case 12:s.ram[m]=a;return a;
  case 13:return (a+s.ram[m])&65535;
  default:return a;
 }
}
export function step(s,builtin=false){
 const p=builtin?rom[s.rom][1]:s.code, ip=builtin?'rpc':'pc', reg=builtin?'ra':'a';
 if(!p.length){s.err='EMPTY';s.running=false;return}
 if(s[ip]>=p.length)s[ip]=0;
 const [o,b]=p[s[ip]++];
 s.err='';
 if(o===14 && s[reg]){
   if(b>=p.length)s.err='BAD JUMP';else s[ip]=b;
 }else if(o===15)s.running=false;
 else s[reg]=alu(s,s[reg],o,b);
 if(s[ip]>=p.length||s.err)s.running=false;
}
function put(s,index){
 if(index>=128){s.err='FULL';s.rec=false;return}
 s.code[index]=[s.op,s.b];
 if(s.code.length===128)s.rec=false;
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
   if(k===8){s.sky=(s.sky+1)%3;return}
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
   if(k===2)s.digit=(s.digit+1)%5;
   if(k===3||k===4)s[reg]=(s[reg]+(k===3?1:-1)*10**s.digit)&65535;
   if(k===5)s.op=(s.op+1)%ops.length;
   if(k===6){
     if(s.rec)put(s,s.code.length);
     if(s.op===14||s.op===15)s.err='CODE ONLY';
     else s.a=alu(s,s.a,s.op,s.b);
   }
   if(k===7){s[reg]=0;s.digit=0}
   break;
 }
 case 2:
   if(k!==6)s.running=false;
   if(k===1)s.pc=Math.max(0,s.pc-1);
   if(k===2)s.pc=Math.min(s.code.length,s.pc+1);
   if(k===3){s.rec=false;put(s,s.pc);s.pc=Math.min(s.code.length,s.pc+1)}
   if(k===4){s.rec=!s.rec;if(s.rec){s.code=[];s.pc=0}}
   if(k===5){s.rec=false;step(s)}
   if(k===6){s.rec=false;s.running=!s.running;if(s.running&&s.pc>=s.code.length)s.pc=0}
   if(k===7)s.pc=0;
   break;
 case 3:
   if(k<=3)s.addr=(s.addr+[-1,1,16][k-1])&255;
   if(k===4)s.ram[s.addr]=s.a;
   if(k===5)s.a=s.ram[s.addr];
   if(k===6)s.b=s.addr;
   if(k===7)s.ram[s.addr]=0;
   break;
 case 4:
   if(k<3){s.rom=(s.rom+(k===1?-1:1)+rom.length)%rom.length;s.rpc=s.ra=0;s.running=false}
   if(k===3){s.rpc=s.ra=0;s.running=true}
   if(k===4){s.running=false;step(s,true)}
   if(k===5)s.running=false;
   if(k===6)s.a=s.ra;
   break;
 case 5:{
   if(k<=2)s.x=(s.x+(k===1?20:1))%21;
   if(k===3||k===4)s.y=(s.y+(k===3?9:1))%10;
   if(k===5)s.ink=(s.ink+1)%9;
   if(k===6){
     const j=s.y*21+s.x;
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
 case 7:if(k<3)s.info=(s.info+(k===1?3:1))%4;break;
 }
}

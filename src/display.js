import {ops,rom,alu} from './computer.js';
const glyph={
 '0':'75557','1':'26227','2':'71747','3':'71717','4':'55711','5':'74717','6':'74757','7':'71111','8':'75757','9':'75717',
 A:'25755',B:'65656',C:'34443',D:'65556',E:'74747',F:'74744',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57555',N:'55755',O:'25552',P:'75744',Q:'75571',R:'75655',S:'34716',T:'72222',U:'55557',V:'55552',W:'55575',X:'55255',Y:'55222',Z:'71247',
 '+':'02720','-':'00700','/':'11244','=':'07070','>':'42124',':':'02020','.':'00002','<':'12421'
};
const nums=(x,n=5)=>String(x).padStart(n,'0');
export const colors=['black_concrete','white_concrete','light_blue_concrete','yellow_concrete','purple_concrete','lime_concrete','red_concrete','orange_concrete','blue_concrete','pink_concrete','cyan_concrete','gray_concrete','sea_lantern','magenta_concrete','blue_terracotta','light_gray_concrete'];
export const keys=[2,3,4,5,6,7,8,1];
const icons=[
 [31,17,31,21,31],[9,18,18,18,9],[14,31,14,31,14],[31,21,17,21,31],[3,6,12,24,16],[14,31,21,31,17],[4,0,12,4,14],[4,14,31,14,4]];
const title=[[17,25,25,21,19,19,17],[14,17,17,17,17,17,14],[17,17,17,17,10,10,4],[14,17,17,31,17,17,17],[4,12,4,4,4,4,14],[15,16,16,30,17,17,14]];
export function draw(s){
 const a=Array(1479).fill(0);
 function dot(x,y,c){if(x>=0&&x<51&&y>=0&&y<29)a[y*51+x]=c}
 function rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,c)}
 function word(t,x,y,c){
   for(const ch of t){
     const g=glyph[ch]||'00000';
     for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(Number(g[j])&(4>>i))dot(x+i,y+j,c);
     x+=4;
   }
 }
 function center(t,y,c){word(t,Math.floor((52-4*t.length)/2),y,c)}
 function bar(t,c){rect(0,0,51,7,11);word(t,2,1,c);if(s.rec)word('REC',38,1,6)}
 function bits(n,y){for(let i=0;i<16;i++)rect(2+i*3,y,2,2,n&(32768>>i)?2:11)}
 if(!s.page){
   const theme=[[14,8,4,13,9,7,3,2],[0,14,8,10,2,5,3,5],[14,4,6,7,3,1,9,7]][s.sky];
   for(let y=0;y<22;y++)rect(0,y,51,1,theme[Math.floor(y/4)]);
   for(let i=0;i<29;i++)dot((i*17+i*i*5+4)%51,(i*7+2)%13,i%3?1:12);
   for(let y=-7;y<=7;y++){
     const w=Math.floor(Math.sqrt(49-y*y));
     if(y<2||y%2===0)rect(40-w,10+y,2*w+1,1,y<0?12:theme[6]);
   }
   for(let x=0;x<51;x++){
     const b=Math.min(19,11+Math.abs(x-4)*0.7,13+Math.abs(x-16)*0.55,10+Math.abs(x-49)*0.65,14+Math.abs(x-29)*0.8);
     rect(x,Math.floor(b),1,10,14);
     rect(x,Math.floor(b)+2+(x%4===0?1:0),1,10,0);
   }
   for(let y=18;y<22;y++){
     rect(0,y,51,1,theme[1]);
     rect(37+(y%3),y,7-(y%3),1,theme[5]);
     for(let j=0;j<3;j++)rect((y*7+12*j)%34,y,3,1,theme[2]);
   }
   for(let pass=1;pass>=0;pass--)title.forEach((ch,k)=>{
     for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(ch[y]&(16>>x)){
       const u=(k<4?3+k*6:4+(k-4)*6)+x,v=(k<4?3:11)+y;
       if(pass)rect(u-1,v-1,3,3,0);else dot(u,v,k<4?(y<4?1:theme[7]):3);
     }
   });
   rect(0,22,51,7,0);
   icons.forEach((g,i)=>{for(let j=0;j<5;j++)for(let x=0;x<5;x++)if(g[j]&(16>>x))dot(2+i*6+x,23+j,keys[i])});
 }
 if(s.page===1){
   bar('ALU '+ops[s.op],2);
   word(nums(s.a),2,9,2);word(nums(s.b),30,9,3);
   rect((s.field?30:2)+4*(4-s.digit),15,3,1,12);
   let result;
   if(s.op>=14)result='CODE ONLY';
   else if(s.op===12)result='SAVE '+nums(s.b&255,3);
   else if(!s.b&&(s.op===3||s.op===4))result='DIV ZERO';
   else result='= '+nums(alu(s,s.a,s.op,s.b));
   center(result,18,5);bits(s.a,26);
 }
 if(s.page===2){
   bar(s.running?'RUN':'CODE',5);
   word(nums(s.pc,3)+'/'+nums(s.code.length,3),2,9,7);
   word(nums(s.a),31,9,2);
   for(let j=0;j<2;j++){
     const ins=s.code[s.pc+j];
     const str=ins?ops[ins[0]]+' '+nums(ins[1]):(j?'':'END');
     word((j?' ':'>')+str,2,16+j*7,j?15:5);
   }
 }
 if(s.page===3){
   bar('RAM '+nums(s.addr,3),4);
   word('M '+nums(s.ram[s.addr]),2,9,3);
   word('A '+nums(s.a),2,17,2);bits(s.ram[s.addr],25);
   for(let i=0;i<256;i++)dot(34+i%16,8+(i>>4),i===s.addr?12:s.ram[i]?5:11);
 }
 if(s.page===4){
   bar('ROM '+(s.rom+1),5);center(rom[s.rom][0],9,1);
   center(nums(s.rpc,2)+' > '+nums(s.ra),17,2);
   bits(s.ra,25);
 }
 if(s.page===5){
   word('INK',4,1,1);
   for(let i=0;i<9;i++){rect(19+3*i,2,2,3,i);if(i===s.ink)rect(19+3*i,6,2,1,12)}
   rect(3,7,44,22,11);
   s.art.forEach((c,j)=>rect(4+2*(j%21),8+2*Math.floor(j/21),2,2,c));
   for(const [x,y] of [[-1,0],[2,1],[0,2],[1,-1]])dot(4+s.x*2+x,8+s.y*2+y,12);
 }
 if(s.page===6){
   const g=s.game;
   word(nums(g.score,2),1,1,5);center(g.status,1,1);word(nums(s.best,2),43,1,3);
   rect(0,6,51,1,11);
   g.bricks.forEach((b,j)=>{if(b)rect(2+6*(j%8),8+2*(j>>3),5,1,[9,7,3,2][j>>3])});
   rect(g.bat-5,26,11,2,2);dot(g.x,g.y,12);
 }
 if(s.page===7){
   const pages=[['NOVA 16','16 BIT CPU','512 B RAM','128 STEPS'],['DISPLAY','51 X 29','1479 PIXELS','16 COLORS'],['CPU','16 OPCODES','4 ROM APPS','8 KEYS'],['STUDIO','256 WORDS','16 BIT DATA','65535 MAX']];
   pages[s.info].forEach((t,j)=>center(t,j*7+1,[2,1,3,5][j]));
 }
 if(s.err){rect(0,22,51,7,0);center(s.err,23,6)}
 return a;
}

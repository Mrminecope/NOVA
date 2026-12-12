import {ops,rom,alu,flow} from './computer.js';
const glyph={
 '0':'75557','1':'26227','2':'71747','3':'71717','4':'55711','5':'74717','6':'74757','7':'71111','8':'75757','9':'75717',
 A:'25755',B:'65656',C:'34443',D:'65556',E:'74747',F:'74744',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57555',N:'55755',O:'25552',P:'75744',Q:'75571',R:'75655',S:'34716',T:'72222',U:'55557',V:'55552',W:'55575',X:'55255',Y:'55222',Z:'71247',
 '+':'02720','-':'00700','/':'11244','=':'07070','>':'42124',':':'02020','.':'00002','<':'12421'
};
const nums=(x,n=10)=>String(x).padStart(n,'0');
export const colors=['black_concrete','white_concrete','light_blue_concrete','yellow_concrete','purple_concrete','lime_concrete','red_concrete','orange_concrete','blue_concrete','pink_concrete','cyan_concrete','gray_concrete','sea_lantern','magenta_concrete','blue_terracotta','light_gray_concrete'];
export const keys=[2,3,4,5,6,7,8,1];
const icons=[
 [31,17,31,21,31],[9,18,18,18,9],[14,31,14,31,14],[31,21,17,21,31],[3,6,12,24,16],[14,31,21,31,17],[15,9,9,27,27],[14,21,27,21,14]];
const title=[[17,25,25,21,19,19,17],[14,17,17,17,17,17,14],[17,17,17,17,10,10,4],[14,17,17,31,17,17,17],[30,1,1,14,1,1,30],[14,17,1,2,4,8,31]];
export function draw(s){
 const a=Array(2405).fill(0);
 function dot(x,y,c){if(x>=0&&x<65&&y>=0&&y<37)a[y*65+x]=c}
 function rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,c)}
 function word(t,x,y,c){
   for(const ch of t){
     const g=glyph[ch]||'00000';
     for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(Number(g[j])&(4>>i))dot(x+i,y+j,c);
     x+=4;
   }
 }
 function center(t,y,c){word(t,Math.floor((66-4*t.length)/2),y,c)}
 function bar(t,c){
   rect(0,0,65,7,11);word(t,2,1,c);
   if(s.rec)word('REC',52,1,6);
 }
 function bits(n){for(let i=0;i<32;i++)rect(1+i*2,34,1,2,n>>>(31-i)&1?2:11)}
 if(!s.page){
   const [base,glow,edge,band,snow,accent]=[[14,8,2,10,12,5],[14,4,9,13,1,3],[0,8,3,7,12,9]][s.sky];
   rect(0,0,65,29,base);
   for(let x=0;x<65;x++){
     const w=Math.floor(10+5*Math.sin(x/9)+2*Math.cos(x/4));
     rect(x,w-3,1,24,glow);
     rect(x,w,1,4+(x%3),band);
     rect(x,w+3,1,1+(x%2),edge);
   }
   for(let i=0;i<35;i++)dot((i*23+2)%65,(i*7+i*i)%17,i%3?1:12);
   for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++)
     if(x*x+y*y<39&&(x-3)**2+(y+2)**2>29)dot(51+x,y+8,12);
   for(const [x,y] of [[35,5],[59,12],[29,10]]){rect(x-1,y,3,1,1);rect(x,y-1,1,3,12)}
   for(let x=0;x<65;x++){
     let h=Math.floor(Math.min(22,14+Math.abs(x-3)*0.8,12+Math.abs(x-39)*0.85,16+Math.abs(x-55)*0.7,14+Math.abs(x-64)*0.9));
     rect(x,h,1,24-h,h<=16?snow:8);
     rect(x,h+(h<=16?1+x%3:0),1,23-h,14);
     rect(x,23,1,6,band);
     if((x*7)%13<3)dot(x,23+x%5,edge);
   }
   for(let i=0;i<6;i++)rect(48+i%2,23+i,6-i,1,i%2?edge:12);
   for(const [x,y,h] of [[1,28,10],[6,28,7],[28,28,6],[32,27,9],[36,27,6],[60,27,8],[64,28,11]]){
     for(let i=0;i<h;i++){const r=Math.floor(i/3);rect(x-r,y-h+i,2*r+1,1,0)}
     rect(x,y,1,2,0);
   }
   for(let pass=1;pass>=0;pass--)title.forEach((ch,k)=>{
     for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(ch[y]&(16>>x)){
       const u=(k<4?4+k*6:10+(k-4)*6)+x,v=(k<4?4:13)+y;
       if(pass)rect(u-1,v-1,3,3,0);else dot(u,v,k<4?(y<4?1:edge):accent);
     }
   });
   rect(0,29,65,8,0);
   icons.forEach((g,i)=>{for(let j=0;j<5;j++)for(let x=0;x<5;x++)if(g[j]&(16>>x))dot(2+i*8+x,31+j,i===6&&s.playing?5:keys[i])});
   if(s.playing)rect(49,29,1+s.beat%7,1,5);
 }
 if(s.page===1){
   bar('ALU '+ops[s.op],2);
   word('A '+nums(s.a),5,8,2);word('B '+nums(s.b),5,16,3);
   rect(13+4*(9-s.digit),s.field?22:14,3,1,12);
   let result;
   if(flow(s.op))result='CODE ONLY';
   else if(s.op===12)result='SAVE '+nums(s.b&16383,5);
   else if(s.op===31)result='SWAP '+nums(s.b&16383,5);
   else if(!s.b&&(s.op===3||s.op===4))result='DIV ZERO';
   else result='= '+nums(alu(s,s.a,s.op,s.b));
   word(result,5,26,5);bits(s.a);
 }
 if(s.page===2){
   const code=s.files[s.file];
   bar((s.running?'RUN ':'F')+(s.file+1)+' '+nums(s.pc,3)+'/'+nums(code.length,3),5);
   word('A '+nums(s.a),3,9,2);
   for(let j=0;j<2;j++){
     const ins=code[s.pc+j],str=ins?ops[ins[0]]+' '+nums(ins[1]):(j?'':'END');
     word((j?' ':'>')+str,1,17+j*8,j?15:5);
   }
   bits(s.a);
 }
 if(s.page===3){
   bar('RAM '+nums(s.addr,5),9);
   word('M '+nums(s.ram[s.addr]),1,9,3);
   word('A '+nums(s.a),1,17,2);
   word('BANK '+nums(s.addr>>8,2),1,25,5);
   bits(s.ram[s.addr]);
   for(let i=0;i<256;i++)dot(49+i%16,10+(i>>4),i===(s.addr&255)?12:s.ram[(s.addr&~255)+i]?5:11);
 }
 if(s.page===4){
   bar('ROM '+(s.rom+1)+(s.running?' RUN':''),5);center(rom[s.rom][0],9,1);
   center('PC '+nums(s.rpc,3),17,7);center(nums(s.ra),25,2);bits(s.ra);
 }
 if(s.page===5){
   word('INK',1,1,1);
   for(let i=0;i<16;i++){rect(16+3*i,2,2,3,i);if(i===s.ink)rect(16+3*i,6,2,1,12)}
   rect(1,7,62,30,11);
   s.art.forEach((c,j)=>rect(2+2*(j%30),8+2*Math.floor(j/30),2,2,c));
   for(const [x,y] of [[-1,0],[2,1],[0,2],[1,-1]])dot(2+s.x*2+x,8+s.y*2+y,12);
 }
 if(s.page===6){
   word(nums(s.game.score,2),1,1,5);center(s.game.status,1,1);word('HI '+nums(s.best,2),44,1,3);
   const g=s.game;

   rect(6,7,53,29,11);rect(7,8,51,27,0);
   g.bricks.forEach((b,j)=>{if(b)rect(9+6*(j%8),12+2*(j>>3),5,1,[9,7,3,2][j>>3])});
   rect(g.bat+2,30,11,2,2);dot(g.x+7,g.y+4,12);
 }
 if(s.page===7){
   bar(s.playing?'PLAY':'BEATS',9);word('BPM '+[75,100,150][s.tempo],31,1,3);
   for(let i=0;i<16;i++){
     const note=s.notes[i],x=1+4*i;
     rect(x,9,3,23,i===s.beat?10:i%4?14:11);
     for(let y=0;y<8;y++)if(note===y+1)rect(x,30-y*3,3,2,[2,10,5,3,7,6,9,13][y]);
     if(i===s.cursor)rect(x,34,3,2,12);
   }
 }
 if(s.page===8){
   const pages=[['NOVA 32','FILE '+(s.file+1)+' / 4','CPU '+[5,20,80][s.speed]+' IPS','OP '+ops[s.op],'SKY '+(s.sky+1)],
   ['32 BIT CPU','64 KIB RAM','16384 WORDS','32 OPCODES','8 ROM APPS'],
   ['AURORA','65 X 37','2405 PIXELS','16 COLORS','4 X 256 CODE']];
   pages[s.info].forEach((t,j)=>center(t,j*7+1,[2,1,3,5,9][j]));
 }
 if(s.err){rect(0,29,65,8,0);center(s.err,30,6)}
 return a;
}

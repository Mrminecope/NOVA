// Unsigned 128-bit words. Eight base-65536 limbs keep intermediates exact in JS.
// Store decimal strings for the Bedrock save data and numeric display.
const z=()=>Array(8).fill(0), one=[1,0,0,0,0,0,0,0];
function limbs(n){
 const r=z();
 for(const ch of String(n)){
   let carry=Number(ch);
   for(let i=0;i<8;i++){carry+=r[i]*10;r[i]=carry&65535;carry>>>=16}
 }
 return r;
}
function decimal(a){
 let digits=[0];
 for(let i=7;i>=0;i--){
   let carry=a[i];
   for(let j=0;j<digits.length;j++){
     carry+=digits[j]*65536;digits[j]=carry%1000000;carry=Math.floor(carry/1000000);
   }
   if(carry)digits.push(carry);
 }
 let v=String(digits.pop());while(digits.length)v+=String(digits.pop()).padStart(6,'0');return v;
}
function cmp(a,b){for(let i=7;i>=0;i--)if(a[i]!==b[i])return a[i]-b[i];return 0}
function add(a,b,sign=1){
 let c=0;return a.map((v,i)=>{const n=v+b[i]*sign+c;c=n>>16;return n&65535});
}
function mul(a,b){
 let c=0;const r=z();
 for(let i=0;i<8;i++){for(let j=0;j<=i;j++)c+=a[j]*b[i-j];r[i]=c&65535;c=Math.floor(c/65536)}
 return r;
}
function div(a,b,mod){
 let q=z(),r=z();
 for(let i=127;i>=0;i--){
   r=add(r,r);r[0]|=a[i>>4]>>(i&15)&1;
   if(cmp(r,b)>=0){r=add(r,b,-1);q[i>>4]|=1<<(i&15)}
 }
 return mod?r:q;
}
function shift(a,n,rotate){
 const r=z();
 for(let i=0;i<128;i++){
   const j=rotate?(i+n+128)%128:i+n;
   if(j>=0&&j<128)r[j>>4]|=(a[i>>4]>>(i&15)&1)<<(j&15);
 }
 return r;
}
export const low=n=>{const v=limbs(n);return v[0]+65536*(v[1]&3)};
export const bits128=n=>limbs(n).reverse().map(v=>v.toString(2).padStart(16,'0')).join('');
export function math(a,o,b){
 const x=limbs(a),y=limbs(b),k=y[0]&127;
 switch(o){
 case 0:return decimal(add(x,y));
 case 1:return decimal(add(x,y,-1));
 case 2:return decimal(mul(x,y));
 case 3:case 4:return decimal(div(x,y,o===4));
 case 5:return String(b);
 case 6:return decimal(x.map((v,i)=>v&y[i]));
 case 7:return decimal(x.map((v,i)=>v|y[i]));
 case 8:return decimal(x.map((v,i)=>v^y[i]));
 case 9:case 10:case 17:case 18:return decimal(shift(x,o===9||o===17?k:-k,o>10));
 case 16:return decimal(x.map(v=>65535-v));
 case 19:case 20:return decimal(add(x,one,o===19?1:-1));
 case 21:return decimal(cmp(x,y)<0?x:y);
 case 22:return decimal(cmp(x,y)>0?x:y);
 case 23:return cmp(x,y)===0?'1':'0';
 case 24:return cmp(x,y)<0?'1':'0';
 case 25:return cmp(x,y)>0?'1':'0';
 case 26:return String(bits128(a).split('1').length-1);
 case 27:{
   let r=z();
   for(let i=63;i>=0;i--){let t=r.slice();t[i>>4]|=1<<(i&15);if(cmp(mul(t,t),x)<=0)r=t}
   return decimal(r)
 }
 case 28:{
   let r=one,p=x;
   for(let i=0;i<128;i++){if(y[i>>4]>>(i&15)&1)r=mul(r,p);p=mul(p,p)}
   return decimal(r)
 }
 default:return String(a);
 }
}

/* A finished picture as a file.
     await SI.file(canvas, {type: 'image/png', quality, text}) -> Uint8Array, or with text its base64
   A PNG is made in WebAssembly on several threads (png.c), the same pixels in a fraction of the time; every other kind, and every kind where that cannot be had, by the browser. */
{
const own=c=>{const w=c.width,h=c.height,Q=w&&h&&SI.quick?.(w*h);if(!Q)return null;let d;try{d=c.getContext('2d').getImageData(0,0,w,h).data}catch{return null}
 Q.open();const px=Q.in(d),n=Q.get(2);Q.x.pngRoom(w,h,n);const[a,b]=new Int32Array(Q.buffer,n,2),s=Q.get(a,1),f=Q.get(b,1);return{Q,f,n:Q.x.png(px,w,h,s,f)}}
const text=(Q,o,n)=>{const e=Q.get(Math.ceil(n/3)*4+8,1);return new TextDecoder('latin1').decode(Q.bytes(e,Q.x.base64(o,n,e)).slice())}
SI.file=async(c,{type='image/png',quality,text:asText}={})=>{const p=type==='image/png'?own(c):null;if(p)return asText?text(p.Q,p.f,p.n):p.Q.bytes(p.f,p.n).slice()
 const b=new Uint8Array(await(await c.convertToBlob({type,quality})).arrayBuffer());if(!asText)return b;const Q=SI.quick?.(1);if(Q){Q.open();return text(Q,Q.in(b),b.length)}let t='';for(let n=0;n<b.length;n+=8192)t+=String.fromCharCode(...b.subarray(n,n+8192));return btoa(t)}
}

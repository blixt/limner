/* What a saved picture says of itself. A picture that looks like a photograph and is none must say so, whoever finds it later: not on the picture, which stays clean, but in the file.

     sign(bytes, about) -> bytes      a PNG, JPEG or WebP file with the note in it; any other file, and one that says it already, comes back as it is
     read(bytes) -> {source, text} | null         photograph(id): does this technique look like a camera's picture?

   Two notes, for programs and for people. For programs: the XMP property Iptc4xmpExt:DigitalSourceType with the word algorithmicMedia of the IPTC ("created purely by an algorithm not based on any sampled training data"; not
   trainedAlgorithmicMedia: no trained model has anything to do with this). For people: one sentence. Neither says who sits there. */
const PHOTOS=new Set(['daguerreotype','tintype','albumen','autochrome','bw_studio','bw_35mm','slide','snapshot','polaroid','disposable','photobooth','passport','camera','phone'])
exports.photograph=id=>PHOTOS.has(id)
const SOURCE='http://cv.iptc.org/newscodes/digitalsourcetype/algorithmicMedia',SAYS='Drawn by an algorithm (Limner). This is not a photograph: no camera and no trained model made it.'
const enc=t=>new TextEncoder().encode(t),dec=b=>new TextDecoder('latin1').decode(b),join=(...l)=>{const o=new Uint8Array(l.reduce((n,a)=>n+a.length,0));let p=0;for(const a of l){o.set(a,p);p+=a.length}return o}
const packet=text=>enc(`<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:dc="http://purl.org/dc/elements/1.1/" Iptc4xmpExt:DigitalSourceType="${SOURCE}" xmp:CreatorTool="Limner"><dc:description><rdf:Alt><rdf:li xml:lang="x-default">${text}</rdf:li></rdf:Alt></dc:description></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="r"?>`)
let T;const crc=b=>{T??=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?0xedb88320^i>>>1:i>>>1;return i});let c=-1;for(const v of b)c=c>>>8^T[(c^v)&255];return~c>>>0}
const be=v=>Uint8Array.of(v>>>24,v>>>16&255,v>>>8&255,v&255),le=v=>be(v).reverse(),at32=(b,i)=>(b[i]<<24|b[i+1]<<16|b[i+2]<<8|b[i+3])>>>0,le32=(b,i)=>(b[i]|b[i+1]<<8|b[i+2]<<16|b[i+3]<<24)>>>0
/* PNG: both notes right after the head, so that whoever reads the beginning of the file finds them */
const png=(b,x,t)=>{const chunk=(k,d)=>{const q=join(enc(k),d);return join(be(d.length),q,be(crc(q)))},end=8+12+at32(b,8);return join(b.subarray(0,end),chunk('tEXt',enc('Comment\0'+t)),chunk('iTXt',join(enc('XML:com.adobe.xmp'),new Uint8Array(5),x)),b.subarray(end))}
const jpeg=(b,x)=>{const h=enc('http://ns.adobe.com/xap/1.0/\0'),n=h.length+x.length+2;let p=2;while(b[p]===0xff&&b[p+1]===0xe0)p+=2+(b[p+2]<<8|b[p+3]);return join(b.subarray(0,p),Uint8Array.of(0xff,0xe1,n>>8,n&255),h,x,b.subarray(p))}
/* WebP: only the extended form has room for a note; its head says how large the picture is and what else is in the file */
const webp=(b,x)=>{const first=dec(b.subarray(12,16)),pad=d=>d.length&1?join(d,new Uint8Array(1)):d,note=join(enc('XMP '),le(x.length),pad(x));let body=b.subarray(12,8+le32(b,4)),head;if(first==='VP8X'){head=body.slice(0,18);head[8]|=4;body=body.subarray(18)}
 else{let w,h,alpha=0;if(first==='VP8L'){const v=le32(b,21);w=(v&16383)+1;h=(v>>>14&16383)+1;alpha=v>>>28&1}else if(first==='VP8 '){w=(b[26]|b[27]<<8)&16383;h=(b[28]|b[29]<<8)&16383}else return b;const m=v=>[v-1&255,v-1>>8&255,v-1>>16&255];head=join(enc('VP8X'),le(10),Uint8Array.of(4|alpha<<4,0,0,0,...m(w),...m(h)))}
 const all=join(enc('WEBP'),head,body,note);return join(enc('RIFF'),le(all.length),all)}
const kind=b=>at32(b,0)===0x89504e47?'png':b[0]===0xff&&b[1]===0xd8?'jpeg':dec(b.subarray(0,4))==='RIFF'&&dec(b.subarray(8,12))==='WEBP'?'webp':null
exports.sign=(bytes,{text=SAYS}={})=>{const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),k=b.length>30&&kind(b);if(!k||exports.read(b))return bytes;const x=packet(text);return k==='png'?png(b,x,text):k==='jpeg'?jpeg(b,x):webp(b,x)}
exports.read=b=>{const near=b.length<65536?b:join(b.subarray(0,32768),b.subarray(b.length-32768)),t=dec(near),m=/DigitalSourceType="([^"]+)"/.exec(t);return m?{source:m[1],text:/<rdf:li xml:lang="x-default">([^<]*)</.exec(t)?.[1]||''}:null}
exports.SOURCE=SOURCE

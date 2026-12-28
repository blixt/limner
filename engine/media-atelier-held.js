/* THE ATELIER: what somebody holds, for the workshops that draw a person by pattern and never build a sitter (needs media-atelier-1.js; the things are those of engine/wear-held-*.js, made by the same makers).

   SI.heldPage.of(spec)            [{id, side: 'r' | 'l' | 'both', shield, way, up, down, shapes}] or null. Every length in dm, 0,0 where the hand has it, x to his left as one sees him from the front, y DOWN as on paper.
                                   a shape is {area: [[x, y], ..], col, ink: 0..1 how strong a line goes round it} | {line: [[x, y], ..], w, col}   the same form as SI.pierced.outlines and SI.plumed.outlines give
   SI.heldPage.draw(S, item, {x, y, k, a, flip, w})   lays it down with the pen of a sheet of the atelier (S.ink or S.pencil): k units of the sheet for a dm, turned by a, w: the width of its line there
   SI.heldPage.thing(item, k)      (S, part) => ..  the same for A.hand: in the frame of a hand (one long), between its fingers
   SI.heldPage.at({spec, place(x, y, item) -> [X, Y], scale})   the same shapes carried into the frame of a maker with a brush of his own (vase, wall, stone)
   Used by the codex, the court miniature, silk, hide painting and, through SI.heldWays (media-held.js), by pots and mosaic. Workshops that work from the sitter in the studio (oil, tempera, drawing, prints, stone where he holds something) see the thing itself and need none of this. */
{
const A=SI.atelier,clampB=v=>Math.max(0,Math.min(255,Math.round(v)))
/* a colour of the studio (light) as one on paper */
const hexOf=c=>Array.isArray(c)?'#'+c.slice(0,3).map(v=>clampB((v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)*255).toString(16).padStart(2,'0')).join(''):typeof c==='string'?(c[0]==='#'?c:SI.dyeCol(c)):'#8a7a62'
/* The makers ask the studio for stuffs, chance and little else. */
const room=spec=>({spec,age:spec.age??30,year:spec.year??1500,child:(spec.age??30)<14,scale:1,seed:spec.seed||1,noise:SI.noise2?.(7,64),rnd:n=>{let h=(spec.seed||1)>>>0;for(const ch of n)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return SI.random(h)},fabric:(name,o={})=>{const f=SI.fabrics?.[name]||{},c=Array.isArray(o.col)?o.col[0]:o.col;return{kind:f.kind||'linen',name,col:SI.linear(SI.dyeCol(c||f.col||'#8a7a62')),shine:0,rough:.7,id:o.id||19}},fig:{joints:{'l-shoulder':[1.9,5.6,0],'l-elbow':[1.9,3.3,0]}}})
const known=new WeakMap(),SHIELD=/^held_(shield|belt)$/
const of=spec=>{if(!spec)return null;if(known.has(spec))return known.get(spec);const out=[],taken={};for(const w of spec.wear||[]){if(!/^held_(?!gesture)/.test(w.id)||!SI.held?.MAKE[w.id])continue;let T=null;try{T=SI.wear[w.id](room(spec),w)?.held}catch{T=null}if(!T?.flat?.length)continue;const at=T.at||0,side=T.hand==='both'?'both':T.hand==='left'?'l':'r';if(taken[side])continue;taken[side]=1;
  const L=T.flat.slice();L.forEach((q,i)=>q.i=i);L.sort((a,b)=>(a.z||0)-(b.z||0)||a.i-b.i);const p2=p=>[p[0],-(p[1]-at)],shapes=L.map(q=>{const col=hexOf(q.mat?.col);if(q.line)return{line:q.line.map(p2),w:Array.isArray(q.w)?Math.max(...q.w):q.w||.03,col:q.ink===true?'#2a1f18':col};return{area:q.area.map(p2),col:q.feather?hexOf(q.feather):col,ink:q.ink===0||q.ink===false?0:1,...(q.feather?{plume:true}:{})}}).filter(q=>(q.line||q.area).length>1);
  let up=0,down=0;for(const q of shapes)for(const p of q.line||q.area){if(-p[1]>up)up=-p[1];if(p[1]>down)down=p[1]}out.push({id:w.id,side,way:T.way,shield:SHIELD.test(w.id),up,down,shapes})}
 const r=out.length?out:null;known.set(spec,r);return r}
const lay=(S,shapes,w,k)=>{const pen=S.ink||S.pencil||{},dark=pen.c||'#2a1a12',rim=(q,m=1)=>q.ink&&S.line(q.area,w/k*q.ink*m,{closed:true,c:dark,a:.92,cal:pen.cal??.2,wob:(pen.wob||0)/k});for(let i=0;i<shapes.length;i++){const q=shapes[i];/* what is of one colour and overlaps gets one outline round all of it */if(q.area&&!q.plume){let j=i;while(shapes[j+1]?.area&&!shapes[j+1].plume&&shapes[j+1].col===q.col)j++;if(j>i){for(let e=i;e<=j;e++)rim(shapes[e],2);for(let e=i;e<=j;e++)S.flat(shapes[e].area,{c:A.hex(q.col),a:.97});i=j;continue}}if(q.line){if(q.w*k>w*2.2)S.line(q.line,q.w+w*1.5/k,{c:dark,a:.9,in:0,out:0,cal:.04});S.line(q.line,Math.max(q.w,w*.6/k),{c:A.hex(q.col),a:.95,in:.01,out:.02,cal:.05});continue}if(S.ink?.under)S.flat(q.area,{c:S.ink.under});S.flat(q.area,{c:A.hex(q.col),a:S.ink?S.ink.wash??.95:.95});rim(q)}}
const draw=(S,item,{x=0,y=0,k=3.4,a=0,flip=1,w=null}={})=>S.within(x,y,k,a,flip,()=>lay(S,item.shapes,w??((S.ink||S.pencil)?.w||.2),k))
const HAND=1.9,thing=(item,k=1/HAND)=>(S,part)=>{if(part!==(item.shield?'front':'mid'))return;S.within(.60,-.05,k,0,1,()=>lay(S,item.shapes,.03,k))}
const at=({spec,place,scale=1})=>(of(spec)||[]).map(t=>({...t,shapes:t.shapes.map(q=>q.line?{...q,line:q.line.map(p=>place(p[0],p[1],t)),w:q.w*scale}:{...q,area:q.area.map(p=>place(p[0],p[1],t))})}))
SI.heldPage={of,draw,thing,at,hexOf}
}

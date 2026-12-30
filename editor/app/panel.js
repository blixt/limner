/* The sections of the panel. */
const{h,fill}=require('./dom.js'),store=require('./store.js'),M=require('./model.js'),U=require('./controls.js'),T=require('./parts.js'),K=require('./chance.js'),{put}=store
let app;exports.wire=a=>{app=a}
const change=(...a)=>app.change(...a)
/* Teeth are made only behind open lips; without a word one would draw at sliders that change nothing. */
const hintLine=(text,verb,act)=>h('p.hint',{},h('span',text+' '),verb?h('button.link',{onclick:act},verb):null)
const shut=()=>{const p=hintLine('Behind closed lips the teeth do not show.','Open them',()=>change('Mouth open',s=>M.shapes.apply(s,{'expression/open':.4,'expression/smile':.6}),{}));return U.keep(p,s=>{p.hidden=s.body?.shapes?.['x-mouth-open']>.05})}
/* What says itself what it is: the first of a page as well. Everything else has its name above it. Nothing is folded away: one scrolls. */
const PLAIN=new Set(['iris','eyes','haircolour','lamp','chest','framing','beardcolour'])
const group=(g,first)=>U.group({id:g.id,...(first||g.plain||PLAIN.has(g.id)?{}:{name:g.name}),controls:g.controls,kids:[g.presets?.length?U.grid({label:g.name,items:g.presets,icon:M.placeOf(g.id),on:(s,x)=>x.on(s),pick:x=>change(`${g.name}: ${x.name.toLowerCase()}`,s=>x.apply(s),{})}):null,g.id==='teeth'?shut():null]})
const plainSection=id=>M.pageOf(id).map((g,i)=>group(g,!i))
const only=(id,kids)=>U.group({id,kids})
const quick=(section,id)=>U.quick(M.groupsOf(section).flatMap(g=>g.controls).find(c=>c.id===id))
/* What is only in the picture brings one back to it. */
const seen=()=>{if(app.view()==='model')app.setView('picture')}
const S={
 hair:()=>[quick('hair','hair/col'),only('hairstyle',T.style('hair','Hair')),...M.groupsOf('hair').map(g=>group(g))],
 beard:()=>[quick('beard','beard/col'),only('beardstyle',T.style('beard','Beard')),...M.groupsOf('beard').map(g=>group(g,true))],
 eyes:()=>[quick('eyes','eyes/colour'),...plainSection('eyes')],
 clothes:()=>[only('wearing',T.worn('clothes')),...M.groupsOf('clothes').map(g=>group(g,true))],
 headwear:()=>[only('headwear',T.worn('headwear'))],
 jewels:()=>[only('jewels',T.worn('jewels'))],
 light:()=>{const names=app.can.lights?.length?app.can.lights:Object.keys(M.LIGHTS),cat=M.cat()?.lights,items=names.map(id=>({id,name:M.LIGHTS[id]?.[0]||cat?.find?.(l=>l.id===id)?.name||M.words(id),note:M.LIGHTS[id]?.[1],thumb:'light/'+id}));return[only('lightkind',U.grid({label:'Lights',items,icon:'light',on:(s,x)=>(s.light?.id||'window')===x.id,pick:x=>change('Light: '+x.name.toLowerCase(),s=>{const{id,deep,...l}=s.light||{};return{...s,light:x.id==='window'?l:{...l,id:x.id}}},{})})),...M.groupsOf('light').map(g=>group(g,true))]},
 background:()=>{const names=['auto',...(app.can.backgrounds?.length?app.can.backgrounds:Object.keys(M.GROUNDS).slice(1))],items=names.map(id=>({id,name:M.GROUNDS[id]?.[0]||M.words(id),note:M.GROUNDS[id]?.[1],thumb:'background/'+id})),more=h('div');let shown;const read=s=>{const b=M.groundOf(s);return b.id==='auto'?null:b},write=(s,v)=>({...s,background:v})
  U.keep(more,s=>{const b=M.groundOf(s);if(b.id===shown)return;shown=b.id;const c=(key,name)=>({id:'background/'+key,name,kind:'colour',on:'wall',none:'As usual',get:q=>read(q)?.[key]||null,set:(q,v)=>{const w={...read(q)};if(v)w[key]=v;else delete w[key];return write(q,w)}});fill(more,b.id==='auto'||b.id==='none'?null:[U.colours([c('col','Colour'),...(/^(pattern|screen|wall|plain)$/.test(b.id)?[c('col2','Second colour')]:[])]),(M.GROUND_OPTIONS[b.id]||[]).map(o=>U.control(M.optionControl('background',o,(q,k)=>read(q)?.[k],(q,k,v)=>write(q,{...read(q),[k]:v}))))])})
  return[only('background',[U.grid({label:'Backgrounds',items,icon:'background',on:(s,x)=>M.groundOf(s).id===x.id,pick:x=>{seen();change('Background: '+x.name.toLowerCase(),s=>{if(x.id==='auto'){const{background,...r}=s;return r}return{...s,background:{id:x.id}}},{})}}),more]),...M.groupsOf('background').map(g=>group(g))].map(whenPainted)},
 medium:()=>{const cat=new Map((M.cat()?.media||[]).map(m=>[m.id,m])),names=app.can.media?.length?app.can.media:[...cat.keys()],s=store.spec(),items=[...cat.keys(),...names.filter(id=>!cat.has(id))].filter(id=>names.includes(id)).map(id=>{const m=cat.get(id)||{},then=(m.from==null||s.year>=m.from)&&(m.to==null||s.year<=m.to);return{id,name:m.name||M.words(id),thumb:'medium/'+id,then,dim:!app.anyTime()&&!then,note:[m.what,m.from==null?'':`Usual ${m.to>=2020?'from '+U.era(m.from):`${U.era(m.from)} to ${U.era(m.to)}`}`].filter(Boolean).join('\n')}}).sort((a,b)=>b.then-a.then),more=h('div');let shown
  U.keep(more,q=>{const id=q.medium?.id;if(id===shown)return;shown=id;const m=cat.get(id),read=z=>z.medium,write=(z,v)=>({...z,medium:v});/* Said only of what a hand has chosen, not of what the dice brought. */const mine=/^Technique: /.test(store.can().undo||'');fill(more,T.warn(mine&&m&&!app.anyTime()&&m.from!=null&&(q.year<m.from?`Nobody made such pictures before ${U.era(m.from)}.`:q.year>m.to?`Few made such pictures after ${U.era(m.to)}.`:null)),m&&(m.colours?.length||m.options?.length)?U.group({id:'mediumdetails',name:'Details',controls:[...(m.colours?.length?T.colours('medium',m,read,write):[]),...T.options('medium',m,read,write)]}):null)})
  return[only('medium',[U.grid({label:'Techniques',items,icon:'medium',on:(q,x)=>q.medium?.id===x.id,pick:x=>{seen();change('Technique: '+x.name.toLowerCase(),q=>({...q,...cat.get(x.id)?.also,medium:{id:x.id,...(['panel','oil'].includes(x.id)?{inscription:false}:{})}}),{})}}),more]),U.group({id:'when',kids:[app.start.year()]}),...M.groupsOf('medium').map(g=>group(g))]},
 frame:()=>{const shapes=[['sheet','Sheet','4 / 5'],['square','Square','1 / 1'],['wide','Wide','2156 / 813']],box=h('div.shapes',{role:'radiogroup',aria:{label:'Shape of the picture'}});U.keep(box,()=>fill(box,shapes.map(([id,name,ratio])=>h('button.shape',{role:'radio',aria:{checked:String(app.shape()===id)},onclick:()=>app.setShape(id)},h('i',{style:{aspectRatio:ratio}}),name))));return[only('shape',box),...M.groupsOf('frame').map(g=>group(g,true))]}}
/* A technique that leaves its ground bare has nothing here to choose from. */
const whenPainted=el=>U.keep(el,s=>{el.hidden=!!M.cat()?.media?.find(x=>x.id===s.medium?.id)?.bare})
/* Where nothing one does here can be seen in the picture, that is said, with the way out. */
const FACE=new Set(['head','face','eyes','nose','mouth','brows','skin','ears']),ENDS={head:'neck',bust:'shoulders',half:'waist'},hint=id=>{const p=h('p.hint',{hidden:true}),say=(text,verb,act)=>fill(p,h('span',text+' '),verb?h('button.link',{onclick:()=>{act();p.update(store.spec())}},verb):null);let was
 if(id==='background')return U.keep(p,s=>{const m=M.cat()?.media?.find(x=>x.id===s.medium?.id),now=m?.bare?m.id:'';if(now===was)return;was=now;p.hidden=!now;if(now)say(`${m.name} ${m.bare}.`.replace('..','.'),'Another technique',()=>app.go('medium'))})
 const in3d=()=>app.setView('model')
 /* A body goes on below the picture: the model stands up for it (stage.js). A word leads there, and back. */
 if(id==='body')return U.keep(p,s=>{const end=app.short(s)&&(app.shape()==='sheet'&&ENDS[s.frame?.cut]||'shoulders'),three=app.view()==='model',now=[end,three].join();if(now===was)return;was=now;p.hidden=!three&&!end;if(three)say('The whole figure.','Back to the picture',()=>app.setView('picture'));else if(end)say(`The picture ends at the ${end}.`,'See the whole figure',in3d)})
 if(!FACE.has(id))return null
 return U.keep(p,s=>{const dark=/^(shroud|silhouette)$/.test(s.light?.id||''),cut=s.medium?.id==='silhouette',now=(dark?'dark':cut?'cut':'')+app.view();if(now===was)return;was=now;p.hidden=!dark&&!cut||app.view()==='model';if(!p.hidden)say(dark?'In this light the face does not show.':'A silhouette shows only the outline.','Look in 3D',in3d)})}
exports.render=(id,into)=>{const s=M.SECTIONS.find(x=>x.id===id);fill(into,h('h2.unseen',s.name),hint(id),id==='start'?app.start.panel():(S[id]||(()=>plainSection(id)))())}

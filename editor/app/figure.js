/* The page of the body, and the numbers one knows a body by.
   The catalogue (world/shapes.cjs) puts together what is mixed together; whoever looks at a body looks for its parts, from the neck down. So every slider is asked where it belongs: by its own word `part`, or by its name. A new one finds its place by itself, and one that
   fits nowhere stands under the name of its own group. Only the page is put together here: the groups themselves stay whole for the dice, the locks and the steps back.
     page(groups) -> [{id, name, controls, presets, plain}]       groups as model.js has them
     BODY                                                         which groups of the catalogue belong to the body
     below(control id)                                            is it seen below the neck only? then a picture of head and shoulders does not show it
     words{id: {name, ends}}                                      what a body's measure is called here
     short(name, group)                                           'Width of the hips' under 'Hips' is 'Width'; 'Girth of the upper arm' under 'Arms' is 'Upper arm, girth' */
const PARTS=[['neck','Neck',/^neck /],['hands','Hands',/\b(hand|finger|palm|nail)s?\b/],['arms','Arms',/\b((fore|upper)?arm|elbow|wrist)s?\b/],['legs','Legs',/\b(leg|thigh|calf|calve|knee|foot|feet|ankle)s?\b/],['hips','Hips',/\b(hip|seat|pelvis)s?\b/],['belly','Belly',/\b(belly|stomach|paunch|navel)\b/],['waist','Waist',/\b(waist|taper|trunk|middle)\b/],['shoulders','Shoulders',/\b(shoulder|slope|collar)s?\b/],['chest','Chest',/\b(chest|bust|breast|rib)s?\b/],['back','Back',/\b(back|spine|posture|stoop|carriage)\b/]]
exports.BODY=/^(build|body|neck|torso|shoulder|trunk|posture|figure|stature|height|arm|hand|chest|waist|belly|stomach|hip|leg|thigh|foot|feet|back|limb|proportion)/
const ORDER=['neck','shoulders','chest','waist','belly','hips','arms','hands','legs','back'],TRUNK=['chest','waist','belly','hips'],NAME=new Map(PARTS.map(([id,n])=>[id,n]))
/* What one says first of anybody. */
const FIRST=['weight','muscle','height','stature','size'],first=c=>/^(build|body)\//.test(c.id)?FIRST.indexOf(c.id.split('/')[1]):-1
const said=c=>`${c.id.replace(/[/-]/g,' ')} ${c.name}`.toLowerCase(),partOf=c=>c.part||(PARTS.find(([,,r])=>r.test(said(c)))||[])[0]||null
exports.page=groups=>{const main=[],under=new Map(),builds=[],rest=[],put=(id,name,c,p)=>{const g=under.get(id)||{id,name,controls:[],presets:[]};under.set(id,g);if(c)g.controls.push(c);if(p)g.presets.push(...p)}
 for(const g of groups){if(!g.shape){for(const c of g.controls)main.push([9,c]);continue}const own=g.id==='build'?'build-else':g.id;for(const c of g.controls){const k=first(c);if(k>=0){main.push([k,c]);continue}const p=partOf(c);put(p||own,p?NAME.get(p)||c.part[0].toUpperCase()+c.part.slice(1):g.name,c)}
  if(!g.presets?.length)continue;if(g.id==='build'){builds.push(g);continue}/* the ready-made forms of a part stand over its sliders */const p=PARTS.find(([id,,r])=>id===g.id||r.test(g.id+' '))?.[0]||partOf(g.controls[0])||own;put(p,NAME.get(p)||g.name,null,g.presets)}
 const place=id=>{const k=ORDER.indexOf(id);return k<0?99:k};rest.push(...[...under.values()].sort((a,b)=>place(a.id)-place(b.id)))
 /* The trunk goes over from one part into the next: a heading for every slider would only take room, so while there are few they stand under one. */
 const T=rest.filter(g=>TRUNK.includes(g.id));if(T.length>1&&T.every(g=>!g.presets.length)&&T.reduce((n,g)=>n+g.controls.length,0)<=12){const i=rest.indexOf(T[0]),end=T.at(-1).name.toLowerCase();rest.splice(i,T.length,{id:'trunk',name:`${T[0].name} to ${end}`,controls:T.flatMap(g=>g.controls),presets:[]})}
 return[{id:'person',name:'Figure',plain:true,controls:main.sort((a,b)=>a[0]-b[0]).map(x=>x[1])},...builds.map(g=>({id:g.id,name:'Ready-made',plain:true,controls:[],presets:g.presets})),...rest]}
exports.below=id=>!/^(neck\/|person\/age)/.test(id)
exports.words={'build/muscle':{name:'Strength'},'build/size':{name:'Height',ends:['Short','Tall']}}
exports.short=(name,group)=>{const s=name.replace(new RegExp(`\\s+(of|at|in) (the |both )?${group}$`,'i'),''),m=s===name&&name.match(/^(\w+) of the (.+)$/);return m?m[2][0].toUpperCase()+m[2].slice(1)+', '+m[1].toLowerCase():s.length>21?s.split(', ')[0]:s}
/* ---- height and weight ----
   Beside the sliders stand centimetres and kilograms, and can be typed in. The middle is the usual one: for children the medians of the World Health Organization (growth standards 2006, reference 2007), for grown people the mean of the world (NCD-RisC 2016, people
   born in 1996: 171 and 159 cm). The ends of the height are what the figure really does (engine/figure.js, body-size: all below the neck by 18 %). Weight is the body mass index of the figure (docs/compared/body.md) times the height squared. */
const TALL={M:[87,96,103.3,110,116,121.7,127.3,132.6,137.8,143.1,149.1,156,163.2,169,172.9,175.2,176.1,176.5],F:[86,95.1,102.7,109.4,115.1,120.8,126.6,132.5,138.6,145,151.2,156.4,159.8,161.7,162.5,162.9,163.1,163.2]},INDEX={M:[16,15.6,15.3,15.3,15.3,15.5,15.7,16,16.4,16.9,17.5,18.2,19,19.8,20.5,21.1,21.7,22.2],F:[15.7,15.4,15.3,15.2,15.3,15.4,15.7,16.1,16.6,17.2,18,18.8,19.6,20.2,20.7,21,21.3,21.4]},GROWN={M:171,F:159}
const BMI=[[-.1,15.5],[.15,18.5],[.5,23.5],[.8,29],[1,35],[1.3,46]],along=(T,x,a=0,b=1)=>{let i=1;while(i<T.length-1&&x>T[i][a])i++;const[p,q]=[T[i-1],T[i]];return p[b]+(q[b]-p[b])*(x-p[a])/(q[a]-p[a])},year=(L,age)=>{const t=Math.max(0,Math.min(L.length-1,age-2)),i=Math.min(L.length-2,Math.floor(t));return L[i]+(L[i+1]-L[i])*(t-i)}
const of=(s,f)=>{const w=Math.max(0,Math.min(1,s.female??.5));return f('M')*(1-w)+f('F')*w}
const usual=s=>{const age=s.age??35,grow=Math.max(0,Math.min(1,(age-5)/14));return of(s,k=>age>=19?GROWN[k]:year(TALL[k],age)*(1+(GROWN[k]/TALL[k].at(-1)-1)*grow))},share=s=>{const age=s.age??35;return age>=20?1:of(s,k=>year(INDEX[k],age)/23.5)}
const STEP=.155,ANY={age:35,female:0},size=s=>{const v=s.body?.shapes||{};return(v['body-size']??0)},tall=(s,v)=>usual(s)*(1+STEP*v)
const height={unit:'cm',to:(v,s=ANY)=>Math.round(tall(s,v)),from:(n,s=ANY)=>(n/usual(s)-1)/STEP},weight={unit:'kg',to:(v,s=ANY)=>Math.round(along(BMI,v)*share(s)*(tall(s,size(s))/100)**2),from:(n,s=ANY)=>along(BMI,n/share(s)/(tall(s,size(s))/100)**2,1,0)}
exports.real=id=>id==='build/weight'?weight:/^build\/(height|stature|size)$/.test(id)?height:null

/* How somebody is built, in the words of a request. The body itself is set by the sliders of world/shapes.cjs (look.shapes, look.presets); whoever asks in plain words means the same sliders:

   weight   a word ('thin', 'slim', 'usual', 'stout', 'heavy', 'very heavy', ...), kilos ('84 kg', 84), or the slider's own number, -.1 very thin, .5 usual, 1.3 very heavy
   bmi      the body mass index, 15 to 46, instead of weight
   muscle   a word ('weak', 'usual', 'strong', 'very strong') or a number 0 to 1        strength is the same
   height   centimetres (or metres, 1.78), or 'short', 'tall'. A portrait shows it only as the size of the body beside the head: whoever is tall has a head hardly larger than others
   build    a name of a body from the list of the editor ('stocky', 'lean', 'thin with age', 'broad shoulders'), or several

   Each may also stand in look or in look.body. What look.shapes says itself goes before all of these.
   read(q) puts them into q.look and returns q; a word nobody here knows is an error that says which there are. */
const forms=require('../world/shapes.cjs'),{clamp,along}=require('./chance.cjs')
const BMI=[[15.5,-.1],[18.5,.15],[23.5,.5],[29,.8],[35,1],[46,1.3]]/* the same steps as in engine/figure-body.js */
const WEIGHT={'very thin':-.05,gaunt:-.05,thin:.15,lean:.25,slender:.28,slight:.28,slim:.33,usual:.5,average:.5,normal:.5,sturdy:.66,full:.72,plump:.75,stout:.85,fat:.95,heavy:.95,'very heavy':1.2,'very fat':1.2,obese:1.1}
const MUSCLE={'very weak':.08,weak:.2,slack:.2,usual:.5,average:.5,normal:.5,sinewy:.7,strong:.82,muscular:.9,'very strong':1,'very muscular':1}
const HEIGHT={'very short':-.8,short:-.4,usual:0,average:0,normal:0,tall:.4,'very tall':.8}
const plain=s=>String(s).trim().toLowerCase().replace(/[_-]+/g,' '),no=(what,v,list)=>{throw Object.assign(Error(`${what} is ${list}, not ${JSON.stringify(v)}.`),{code:'NO_BUILD'})},names=t=>Object.keys(t).map(w=>`'${w}'`).join(', '),num=v=>typeof v==='number'?v:/^\s*[-+]?[\d.]+\s*$/.test(v)?+v:NaN
/* the usual height of grown people of our time, cm; a child has no kilos here */
const cm=v=>{const n=typeof v==='string'?parseFloat(v.replace(',','.')):+v,m=/\bm\b/.test(v)||n<3;return m?n*100:n}
exports.weightOf=(v,{height,sex}={})=>{const n=num(v);if(Number.isFinite(n)&&n<=2)return clamp(n,-.1,1.3);const kg=Number.isFinite(n)?n:/^\s*[\d.,]+\s*(kg|kilos?|kilograms?)\s*$/i.test(v)?parseFloat(String(v).replace(',','.')):NaN;if(kg>=30&&kg<=300){const h=(height!=null&&cm(height)>100?cm(height):sex==='F'?163:176)/100;return along(BMI,clamp(kg/h/h,15.5,46))}const w=WEIGHT[plain(v)];if(w==null)no('weight',v,names(WEIGHT)+", kilos ('84 kg') or a number from -.1 to 1.3");return w}
exports.read=q=>{const L=q.look||{},own=typeof L.body==='object'&&L.body||{},set=L.set?.body||{},take=(...k)=>{for(const n of k)for(const o of[q,own,L,set])if(o[n]!=null&&o[n]!=='')return o[n]},add={},presets=[]
 const height=take('height','stature'),weight=take('weight'),bmi=take('bmi'),muscle=take('muscle','strength'),build=take('build')??(typeof L.body==='string'?L.body:typeof q.body==='string'?q.body:undefined),sex=/^f|^w/i.test(q.sex||'')?'F':'M'
 if(height!=null){const w=typeof height==='string'?HEIGHT[plain(height)]:undefined,h=cm(height);if(w!=null)add['build/size']=w;else if(h>=50&&h<=250){if(!(q.age<16))add['build/size']=clamp((h/(sex==='F'?163:176)-1)*3.7,-1,1)}else no('height',height,names(HEIGHT)+' or centimetres')}
 if(bmi!=null){if(!(+bmi>=10&&+bmi<=80))no('bmi',bmi,'a number from 15 to 46');add['build/weight']=along(BMI,clamp(+bmi,15.5,46))}
 if(weight!=null)add['build/weight']=exports.weightOf(weight,{height,sex})
 if(muscle!=null){const n=num(muscle),w=Number.isFinite(n)?clamp(n):MUSCLE[plain(muscle)];if(w==null)no('muscle',muscle,names(MUSCLE)+' or a number from 0 to 1');add['build/muscle']=w}
 if(build!=null){const all=forms.groups.find(g=>g.id==='build').presets;for(const b of[].concat(build).flatMap(b=>String(b).split(','))){const w=plain(b).replace(/^build\//,''),p=all.find(p=>plain(p.id)===w||plain(p.name)===w);if(!p)no('build',b,'one of '+all.map(p=>`'${plain(p.name)}'`).join(', '));presets.push('build/'+p.id)}}
 if(!Object.keys(add).length&&!presets.length)return q
 for(const k in add)add[k]=+add[k].toFixed(3)
 const{weight:_w,muscle:_m,strength:_s,build:_b,body:_o,height:_h,stature:_t,bmi:_i,...rest}=L
 // Only the build shorthand has been consumed. Keep explicit
 // shape settings alongside it, including a zero shoulder slope.
 if(own.shapes)rest.body={shapes:own.shapes}
 q.look={...rest,...(presets.length||L.presets?{presets:[...(L.presets||[]),...presets]}:{}),shapes:{...add,...L.shapes}};return q}
/* The words a request may hold. Whoever writes another is told so in the notes, or he would wait for something that never comes. */
const KNOWN=new Set(('place lat lon people year sex age rank work faith married occasion dress chest honours marks art pierced seed light background medium pose stance hands cut things genes look weight bmi muscle strength height stature build body anyRank fine frame gaze home join smart spot town within ask').split(' '))
exports.unknown=q=>Object.keys(q).filter(k=>q[k]!=null&&!KNOWN.has(k))

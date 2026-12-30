/* EARTH AND STONE: whose yard a relief comes from.        (owner: earth; used by media-stone-sitter.js, any load order)
   A yard says in which stone it worked, how deep it cut and from which side it showed a head. It says nothing about the sitter: who he is and what he wears comes from him alone.
   spec.medium.style   one of WAYS; the world files say it for a people and a time. Without it stone and year decide (wayOf).
     SI.stoneWays.way(spec) -> {id, stone, view: 'front' | 'profile', cut: 'high' (up to in the round) | 'low'}
     SI.stoneWays.paint(spec, '#hex') -> '#hex'      what medium.paint may leave of a colour: the nearest that has been found on the stones of that yard. Where nobody has looked, or nothing was found (Nok, Ife, Khmer, Mathura, haniwa), only the earths, white and black that were there anywhere
     SI.pots.of.relief(spec)      the colour of the stone from its shade to its light, and those paints; tables with sources in docs/craft/relief.md
   What was looked at: docs/compared/stone.md, docs/references/relief*.json. */
{
const WAYS={
 /* before a rough slab or in the round, straight at you */palmyra:['limestone'],roman:['marble'],gandhara:['schist'],india:['sandstone'],khmer:['sandstone'],gothic:['limestone'],nok:['terracotta'],ife:['terracotta'],yemen:['alabaster'],haniwa:['terracotta'],
 /* cast */benin:['bronze'],bronze:['bronze'],medal:['bronze','profile'],
 clay:['terracotta'],stucco:['stucco'],figure:['wood'],steppe:['sandstone'],stone:['limestone'],
 /* a head is seen from the side, on a slab */greek:['marble','profile'],renaissance:['marble','profile'],modern:['marble','profile'],
 /* and stands hardly out of it */egypt:['limestone','profile','low'],assyria:['alabaster','profile','low'],persia:['limestone','profile','low'],maya:['limestone','profile','low'],old:['limestone','profile','low']}
/* Which yard a picture asks for: said outright, else from stone and year. */
const wayOf=(spec)=>{const m=spec.medium||{},y=spec.year??1500,s=m.stone||'';/* a way of casting or modelling says nothing about hewn stone: then the yards of the same lands are asked */if(/^(limestone|sandstone)$/.test(s)&&/^(bronze|clay|stucco|medal)$/.test(m.style||'')){const lum=(h,d)=>{const c=/^#[0-9a-f]{6}$/i.test(h||'')?parseInt(h.slice(1),16):d;return(c>>16)*.3+(c>>8&255)*.59+(c&255)*.11},dark=lum(spec.skin?.col,0xc8a080)<(lum(spec.hair?.col,0x805030)<40?168:140);return dark&&s==='sandstone'&&y>=600&&y<1500?'khmer':dark&&s==='sandstone'&&y>=-200?'india':dark&&s==='limestone'&&y>=200&&y<1000?'maya':dark&&s==='limestone'&&y>=-300&&y<200?'india':y>=1000&&y<1500?'gothic':'stone'}if(WAYS[m.style]&&!(/^(palmyra|gothic|maya)$/.test(m.style)&&/* yards that only hewed stone */!/^(limestone|sandstone|chalk|marble|alabaster|basalt|granite|slate|schist|tuff|stone|)$/.test(s)))return m.style;if(/bronze|brass|copper|gold/.test(s))return y>=1400?'medal':'bronze';if(/terracotta|clay/.test(s))return'clay';if(/stucco|plaster/.test(s))return'stucco';if(/wood|oak|lime$|cedar/.test(s))return y>=1400&&y<1850?'renaissance':'figure';if(/ivory|jade|neph|green/.test(s))return'stone'
 if(/marble/.test(s))return y<-330?'greek':y<600?'roman':y<1400?'gothic':y<1780?'renaissance':'modern';return y<-330?'old':y<600?'roman':y<1550?'gothic':y<1780?'renaissance':'modern'}
const way=spec=>{const id=wayOf(spec),[stone,view='front',cut='high']=WAYS[id];return{id,stone,view,cut}}
/* ---- paint that was found on the stones of a yard (docs/craft/relief.md) */
const EARTH=['lime','yellow_ochre','red_ochre','haematite','charcoal'],BLUE='egyptian_blue',FOUND={
 palmyra:['lead_white','yellow_ochre','red_ochre','haematite','madder','ultramarine','charcoal'],roman:[...EARTH,BLUE,'lead_white'],greek:[...EARTH,BLUE,'madder'],yemen:EARTH,
 egypt:['gypsum','yellow_ochre','orpiment','red_ochre','haematite',BLUE,'malachite','charcoal'],assyria:['lime','red_ochre','haematite',BLUE,'charcoal'],persia:['lime','yellow_ochre','red_ochre','haematite','vermilion',BLUE,'malachite','charcoal'],
 maya:['lime','yellow_ochre','haematite','maya_blue','charcoal'],gothic:['lead_white','yellow_ochre','red_ochre','minium','vermilion','azurite','ultramarine','charcoal'],renaissance:['lead_white','yellow_ochre','red_ochre','vermilion','azurite','charcoal']}
const paints=spec=>{const id=wayOf(spec),L=FOUND[id]||EARTH,w=L[0];return SI.pots.chest({pots:L,mix:L.slice(1,-1).flatMap(p=>[[w,p],[p,'charcoal']]),year:{roman:150,greek:-450,egypt:-600,assyria:-710,persia:-490,maya:700,gothic:1230}[id]})}
const paint=(spec,h)=>/^#[0-9a-f]{6}$/i.test(h||'')?paints(spec).near(SI.support.lab(h)).hex:h
/* light and shade are the only colours that a chisel adds: from the black of a drill hole to a lit edge, and the grey paper of the photographer */
SI.pots.add({shadow:{name:'shade',hex:'#17120e'},light:{name:'light',hex:'#fbf4e6'},paper:{name:'grey paper',hex:'#8b8b8c'},patina:{name:'green of old bronze',hex:'#5d7565'},bronze:{name:'bare bronze',hex:'#c89663'},brass:{name:'bare brass',hex:'#cfa865'},iron_stain:{name:'iron stain',hex:'#a0744a'}})
SI.pots.of.relief=spec=>{const m=spec.medium||{},cols=[...new Set(SI.stoneSitter.colours(spec))],ids=cols.map(c=>'stone '+c),own={};cols.forEach((c,i)=>own[ids[i]]={name:SI.stoneSitter.stuff(spec)+' '+c,hex:c});SI.pots.add(own);const metal=/bronze|copper|brass|gold/.test(SI.stoneSitter.stuff(spec)),extra=metal?['patina',/brass|gold/.test(SI.stoneSitter.stuff(spec))?'brass':'bronze']:['iron_stain'],P=m.paint>0?paints(spec).pots:[];
 return SI.pots.chest({pots:[...ids,...extra,...P,'shadow','light','paper'],mix:[...ids.flatMap(i=>[['shadow',i],['light',i],[i,extra[0]]]),...extra.map(e=>['shadow',e,'light']),...P.map(p=>['shadow',p,ids[0]]),['shadow','light'],['shadow','paper'],['paper','light']],flesh:ids.map(i=>['shadow',i,'light']),steps:10})}
SI.stoneWays={WAYS,wayOf,way,paint}
}

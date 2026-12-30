/* THE COLOURS OF THE PRINTERS, year by year.   (needs pots.js, media-east-pots.js; used by media-ukiyoe-sheet.js, -sitter.js and the press; sources: docs/craft/ukiyoe.md, "The pots")
   A print is black and a few blocks, each one flat film of dye in rice paste on bare paper. So the shop has a chest that is as old as the sheet, and it buys a few bowls for each of them:
     until 1744    black alone is printed; red lead, safflower, a yellow of plants or resin, green and brass dust come with the brush
     1744 - 1764   two or three blocks: safflower red, a green, soon a yellow and a blue
     1765 - 1828   as many blocks as the publisher pays for: safflower, madder, sappanwood, bengala, red lead, turmeric, gamboge, orpiment, dayflower, indigo. Purple is safflower and dayflower, green a yellow with one of the blues
     from 1829     Prussian blue; vermilion and bengala go into the red (since about 1820); a yellow glass of arsenic
     from 1864     magenta, from 1869 carmine, 1875 methyl violet, 1877 eosine, 1889 naphthol scarlet
     from 1905     nobody has measured the new prints: what there was before them, more of it diluted
     U.timeOf(spec) -> {year, style}      the year a sheet is cut in: a sitter of 1500 gets the first prints there were, one of 2015 the new prints, and who asks for a style stays in its years
     U.words(chest)                       the words of the shop (red, pink, green, leaf, yellow, ochre, blue, sky, violet, purple, brown, grey), each the nearest that the chest has
     U.blocksOf(year, style)              how many colours one sheet had, paper and black among them
     U.tint(chest, paper) -> hex => hex   any colour as this shop can print it: what lies near a mixture stays, everything else goes to the nearest */
{
const U=SI.ukiyoe=SI.ukiyoe||{},far=SI.pots.far
SI.pots.add({
 washi:{name:'bare paper',hex:'#ece0c3'},sumi:{name:'ink of soot, printed',hex:'#363430'},beni:{name:'safflower, printed',hex:'#cf6356'},tan:{name:'red lead, printed',hex:'#d2713f'},ai:{name:'indigo, printed',hex:'#46607a'},
 orpiment_print:{name:'orpiment, printed',hex:'#dabd6c'},bero:{name:'Prussian blue, printed',hex:'#27466e',from:1829},mica:{name:'mica',hex:'#cdc4b1'},brass_dust:{name:'brass dust',hex:'#a38d50',metal:true},
 magenta:{name:'aniline magenta (rosaniline)',hex:'#a93268',from:1864},methyl_violet:{name:'methyl violet',hex:'#604b93',from:1875},murasaki:{name:'safflower and dayflower, one over the other',hex:'#87709a'},eosine:{name:'eosine',hex:'#de6c7f',from:1877},naphthol_scarlet:{name:'naphthol scarlet',hex:'#c43a2f',from:1889}})
U.timeOf=spec=>{const s=spec.medium?.style||'',y=spec.year??1790,year=s==='meiji'?Math.max(y,1872):s==='ukiyoe'?Math.min(y,1867):y;return{year,style:s==='nianhua'?'nianhua':year>=1870?'meiji':'ukiyoe'}}
U.blocksOf=(y,style)=>style==='nianhua'?8:y<1744?6:y<1756?5:y<1765?7:y<1790?10:y<1905?11:14
/* what lay ready in one year. Mixed in the bowl or printed over each other: it is the same for the eye */
const EVER=[['washi','sumi']],/* a dark red is a red dye with ink, a warm one madder with burnt iron: without them a plum sash comes out brown. The dyes are measured, how they were joined is my reading */DEEP=[['sappan','sumi'],['madder','sumi'],['madder','bengala']],/* what is neither red nor yellow: burnt iron, a yellow, ink */DUN=y=>['washi','bengala',y,'sumi'],FLESH=[['washi','bengala','turmeric','sumi'],['washi','bengala','flavonoid','sumi'],['washi','beni','turmeric']]
const EDO={pots:['washi','sumi','beni','madder','sappan','bengala','tan','turmeric','flavonoid','gamboge','orpiment_print','dayflower','ai','murasaki'],mix:[...EVER,DUN('turmeric'),['washi','murasaki'],['murasaki','sumi'],['murasaki','beni'],['washi','beni'],['washi','bengala','sumi'],['washi','tan'],['washi','turmeric'],['washi','orpiment_print'],['washi','dayflower'],['washi','ai','sumi'],['washi','beni','dayflower'],['washi','beni','ai'],['washi','turmeric','dayflower'],['washi','orpiment_print','ai'],['washi','beni','turmeric'],['washi','turmeric','sumi'],['orpiment_print','ai','sumi'],['beni','dayflower','sumi'],...DEEP,['bengala','turmeric','washi'],['bengala','turmeric','sumi']]}
const KINDS={
 hand:{pots:['washi','sumi','tan','beni','madder','sappan','bengala','flavonoid','gamboge','ai','dayflower','brass_dust'],mix:[...EVER,DUN('flavonoid'),['washi','tan'],['washi','beni'],['washi','flavonoid'],['washi','gamboge','ai'],['washi','ai'],['washi','dayflower'],['washi','bengala','sumi'],['washi','bengala','flavonoid'],['bengala','flavonoid','sumi'],['washi','flavonoid','sumi'],...DEEP]},
 beni:{pots:['washi','sumi','beni','madder','bengala','tan','turmeric','flavonoid','dayflower','ai'],mix:[...EVER,DUN('turmeric'),['washi','beni'],['washi','turmeric','dayflower'],['washi','turmeric','ai'],['washi','turmeric'],['washi','dayflower'],['washi','ai'],['beni','turmeric','dayflower'],['washi','bengala'],['washi','bengala','turmeric'],['bengala','turmeric','sumi'],['washi','turmeric','sumi']]},
 edo:EDO,
 late:{pots:[...EDO.pots,'vermilion','bero','arsenic_yellow'],mix:[...EDO.mix,['beni','vermilion','washi'],['beni','bengala','sumi'],['washi','bero'],['bero','sumi'],['washi','orpiment_print','bero'],['orpiment_print','bero','sumi'],['washi','beni','bero']]},
 meiji:{pots:['washi','sumi','bengala','tan','vermilion','turmeric','orpiment_print','arsenic_yellow','gamboge','ai','bero','french_ultramarine','magenta','methyl_violet','eosine','naphthol_scarlet'],mix:[...EVER,DUN('turmeric'),['washi','bengala','sumi'],['washi','tan'],['washi','arsenic_yellow'],['washi','turmeric'],['washi','bero'],['bero','sumi'],['washi','ai','sumi'],['washi','arsenic_yellow','bero'],['arsenic_yellow','bero','sumi'],['washi','magenta','bero'],['washi','methyl_violet'],['methyl_violet','sumi'],['washi','eosine'],['bengala','turmeric','washi'],['bengala','turmeric','sumi'],['washi','turmeric','sumi']]},
 nianhua:{pots:['washi','sumi','vermilion','tan','bengala','gamboge','flavonoid','ai','bero','methyl_violet','magenta','emerald_green'],mix:[...EVER,DUN('gamboge'),['washi','vermilion'],['washi','tan'],['washi','bengala','sumi'],['washi','gamboge'],['washi','gamboge','sumi'],['bengala','gamboge','washi'],['washi','ai','sumi'],['washi','gamboge','ai'],['washi','ai','vermilion'],['washi','bero'],['washi','gamboge','bero'],['washi','methyl_violet'],['washi','magenta']]}}
SI.pots.of.ukiyoe=spec=>{const{year,style}=U.timeOf(spec),y=Math.max(1660,year),K=style==='nianhua'?KINDS.nianhua:y<1744?KINDS.hand:y<1765?KINDS.beni:y<1820?KINDS.edo:y<1870?KINDS.late:KINDS.meiji,
 /* safflower gives way to carmine in 1869, in two years; before, magenta comes into the violet */red=style!=='nianhua'&&y>=1864?{pots:[...K.pots,...(y<1870?['magenta']:['cochineal'])],mix:[...K.mix,...(y<1870?[['washi','magenta','bero']]:[['washi','cochineal'],['washi','cochineal','bero'],['cochineal','vermilion'],['cochineal','sumi'],['cochineal','bengala'],['washi','cochineal','turmeric']])]}:K;
 return SI.pots.chest({year:y,ground:'#ece0c3',...red,flesh:y<1744?[['washi','bengala','flavonoid','sumi'],['washi','tan','flavonoid']]:y>=1870?[['washi','bengala','turmeric','sumi'],['washi','cochineal','turmeric']]:style==='nianhua'?[['washi','bengala','flavonoid','sumi'],['washi','vermilion','flavonoid']]:FLESH})}
/* the words of the shop: what somebody means who asks the printer for it, as well-kept sheets show it (the measured ones stand in the craft note) */
const WORDS={red:'#cb6250',pink:'#e7a596',green:'#73876b',leaf:'#94985f',yellow:'#e2c988',ochre:'#c4a86c',blue:'#5c7c9b',sky:'#9db4bf',violet:'#86749c',purple:'#8c5d68',brown:'#8d6850',grey:'#9b958c'},LATE={red:'#b42f34',pink:'#e5808a',violet:'#6f5a9c',purple:'#6a3f78',blue:'#3a5c8e',green:'#467a5a',yellow:'#e3bb55'}
const lab=h=>SI.support.lab([1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)),free=c=>!c.of.some(([id])=>SI.pots.PIGMENTS[id].metal)
const onPaper=l=>SI.east.onPaper(l,lab('#ece0c3'))
const nearest=(chest,l)=>{let b=null,e=1e9;for(const c of chest.cells){if(!free(c))continue;const d=Math.hypot((c.lab[0]-l[0])*1.25,c.lab[1]-l[1],c.lab[2]-l[2]);if(d<e){e=d;b=c}}return b}
const cellHex=(c,paper)=>c.of.length===1&&c.of[0][0]==='washi'?paper:c.hex
U.words=(chest,late,paper='#ece0c3')=>Object.fromEntries(Object.entries({...WORDS,...(late?LATE:null)}).map(([k,h])=>[k,cellHex(nearest(chest,lab(h)),paper)]))
U.tint=(chest,paper='#ece0c3',slack=3)=>{const seen=new Map;return h=>{let o=seen.get(h);if(o===undefined){const l=lab(h);seen.set(h,o=chest.out(l)<slack?h:cellHex(nearest(chest,l),paper))}return o}}
/* the cloths of one sitter together: L [{lab, n}] -> hex of each */
U.bought=(chest,L,{most,paper='#ece0c3',beside}={})=>{const Q=L.map(l=>({...l,lab:onPaper(l.lab)})),all=Q.reduce((a,l)=>a+(l.n||1),0),go=Q.map((l,i)=>i);
 /* with more colours than blocks a pin or a button is printed with the block of the cloth it is nearest to: it gets none of its own, and none that a sash needed */if(Q.length>(most||14))Q.forEach((l,i)=>{if((l.n||1)>.012*all)return;let e=12;Q.forEach((g,j)=>{const d=far(g.lab,l.lab);if((g.n||1)>.012*all&&d<e){e=d;go[i]=j}})});
 const S=[...new Set(go)],D=SI.east.among(chest,S.map(i=>Q[i]),{most,beside});return go.map(i=>cellHex(D[S.indexOf(i)],paper))}
U.nearestPot=(chest,l)=>nearest(chest,onPaper(l))
}

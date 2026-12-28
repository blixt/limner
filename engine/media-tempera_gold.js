/* EGG TEMPERA ON PANEL: which school paints whom.   (docs/craft/tempera_gold.md;  the tools: media-tempera_gold-0.js)
     spec.medium {id: 'tempera_gold', style: 'italian' | 'rus' | 'byzantine' | 'coptic' | 'ethiopian', gold: false (a painted ground), ground: '#hex' (its colour), border: false, mm: width of the panel, wear: 0} */
{
const T=SI.tempera,WAYS={italian:()=>T.italy,rus:()=>T.east,byzantine:()=>T.east,coptic:()=>T.nile,ethiopian:()=>T.nile}
SI.media.tempera_gold=(B,spec)=>SI.px.work(()=>(WAYS[spec.medium?.style]?.()||T.italy)(B,spec))
SI.media.tempera_gold.frame=s=>({head:{italian:.49,coptic:.52,rus:.405,byzantine:.42,ethiopian:.47}[s.medium?.style||'italian']||.45,most:.66,air:(/rus|byz/.test(s.medium?.style)?.075:.02)+(s.hands?.06:0)/* a hand is inside the border, whole */})
SI.media.tempera_gold.warm=()=>{for(const style of['italian'])SI.kit.warm(()=>SI.media.tempera_gold(SI.kit.nobody(),{seed:1,medium:{id:'tempera_gold',style}}))}
}

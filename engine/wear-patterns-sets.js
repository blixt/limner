/* Whole programmes of embroidery by name: what the robe of an emperor carries, and where. A garment asks with   worked: 'ming_dragons'.
   Each is a list for SI.placed (wear-patterns-placed.js): all sizes in cm, places from the pit of the neck. Read the numbers there: they come from robes that are kept and from portraits, never from one piece alone. */
{
const D='dragon_round',F='dragon_front',W='dragon_walk'
/* The dragons of one robe are never all of one colour. */
const DYE={blue:{body:'#48689c',line:'#22365e',belly:'#ccd6da',back:'#ebe6d5',face:'#4f72a8',mane:'#cf8238',mane2:'#f0e2c2',fin:'#b5493a'},pink:{body:'#e2c2b6',line:'#a5645a',belly:'#f4ebe0',back:'#f3ece0',face:'#e6c4b6',mane:'#5a8c68',mane2:'#efe6d0',fin:'#48689c'},green:{body:'#58876a',line:'#294a37',belly:'#dde3cb',back:'#ece7d4',face:'#64936f',mane:'#b04a38',mane2:'#f0dfc0',fin:'#cf8238'},red:{body:'#b04a37',line:'#6d2319',belly:'#ecd2bd',back:'#efe4d0',face:'#b9533c',mane:'#4c8064',mane2:'#e9e6d2',fin:'#48689c'},ochre:{body:'#c2924e',line:'#7d5522',mane:'#5a8c78',fin:'#4c7f74'}}
const CLOUD=[{rim:'#f1ebdc',a:'#c8737a',b:'#5f9478'},{rim:'#f1ebdc',a:'#3f689c',b:'#b8503f'},{rim:'#f1ebdc',a:'#4f8a6a',b:'#dba6a0'},{rim:'#f1ebdc',a:'#6f9cc0',b:'#28467c'}],cloud=(x,down,cm,c,more)=>({figure:'cloud',at:{x,down},cm,col:CLOUD[c%4],...more}),gold=(more={})=>({work:'gold',...more})
/* On breast and back he looks at us, on the shoulders he walks towards the neck; no two of one robe are the same drawing. Fire is gold on a red robe. */
const LIT={flame:'#dfa347'},ming=()=>[{figure:D,at:'breast',cm:26,col:{...LIT,body:'#b57a24',line:'#573312',belly:'#efe0b4',face:'#b9533c',mane:'#4c8064',horn:'#f1ecdc'}},{figure:D,at:'back',cm:27,seed:7,col:{...DYE.ochre,...LIT}},{figure:D,form:'left',at:'shoulders',side:1,cm:22,col:{...DYE.blue,...LIT},seed:2},{figure:D,form:'left',at:'shoulders',side:-1,cm:22,col:{...DYE.pink,...LIT},seed:3},{figure:D,at:'skirt',cm:27,down:-10,seed:8,col:LIT},{figure:D,form:'left',at:'skirt',cm:27,down:20,col:{...DYE.green,...LIT},seed:4},{figure:D,form:'left',at:'skirt_sides',side:1,x:13,cm:25,col:{...DYE.red,...LIT},seed:5},{figure:D,form:'left',at:'skirt_sides',side:-1,x:13,cm:25,col:{...DYE.green,...LIT},seed:6}]
const SIGNS=['cups','waterweed','flames','rice','axe','fu']
SI.workedSets={
 /* The robe of office of the Ming court from about 1400: rounds with a dragon on breast, back and shoulders and down the skirt. */
 ming_dragons:ming,
 /* The emperor alone, from 1458: the twelve signs as well, in the order they are always given. The pheasant sits on the outer side of the sleeve, where nobody sees him who looks at the emperor from in front: he is left out. */
 ming_twelve:()=>[...ming(),{figure:'sign_sun',at:{x:10.5,down:-1.5,side:'top'},cm:6.4},{figure:'sign_moon',at:{x:-10.5,down:-1.5,side:'top'},cm:6.4},{figure:'sign_stars',at:'back',cm:9,down:-12},...[1,-1].flatMap(s=>SIGNS.map((n,i)=>({figure:'sign_'+n,at:{x:s*21,down:46+i*10},cm:n==='cups'?9:8.4,flip:null})))],
 one_dragon:w=>[{figure:F,at:'breast',cm:w.badge_cm||34},{figure:F,at:'back',cm:w.badge_cm||34}],
 /* Korea: the same round in gold thread alone, thin red lines between the scales; the queen's are smaller. */
 joseon_king:()=>[{figure:D,at:'breast',cm:25,...gold()},{figure:D,at:'back',cm:26,...gold({seed:4})},{figure:D,form:'left',at:'shoulders',cm:22,...gold({seed:2})}],
 /* the same with the breast dragon seen from the side, as on the portrait of the founder of the house */
 joseon_king_side:()=>[{figure:D,form:'left',at:'breast',cm:25,...gold({seed:5})},{figure:D,form:'right',at:'back',cm:26,...gold({seed:4})},{figure:D,form:'left',at:'shoulders',cm:22,...gold({seed:2})}],
 joseon_queen:()=>[{figure:D,at:'breast',cm:20,...gold()},{figure:D,at:'back',cm:20,...gold({seed:4})},{figure:D,form:'left',at:'shoulders',cm:19,...gold({seed:2})}],
 /* Hue, the nineteenth century: hardly a hand's breadth of plain silk is left. */
 nguyen_dragons:()=>[{figure:'sea',at:'hem',cm:24},{figure:F,at:'breast',cm:38,col:DYE.ochre},{figure:F,at:'back',cm:38,col:DYE.ochre},{figure:W,at:'shoulders',cm:26,col:DYE.ochre},{figure:W,at:'sleeves',cm:26,down:8,col:DYE.ochre},{figure:W,at:'skirt_sides',cm:32,down:8,col:DYE.ochre},...[1,-1].flatMap((s,i)=>[cloud(s*8.5,8,6.5,i?1:3,{n:2}),cloud(s*18,20,8,i?0:2,{n:2,tail:1}),cloud(s*21,30,7,i?3:1,{n:2}),{figure:'cloud',at:'sleeves',side:s,cm:8,down:-9,col:CLOUD[i?2:0],n:2,tail:1},{figure:'cloud',at:'sleeves',side:s,cm:8,down:22,col:CLOUD[i?1:3],n:2}]),cloud(-17,41,8,1,{tail:1,n:2}),cloud(17,42,8,3,{n:2}),cloud(-5,46,9,0),cloud(7,49,8,2,{n:2,tail:1}),cloud(-13,51,8,3,{n:2}),cloud(15,53,9,1),cloud(-1,57,10,2),cloud(20,33,7,0,{n:1}),cloud(-20,32,7,2,{n:1,tail:1})],
 /* The red mantle made in Palermo in 1133/34, worn at coronations from 1220: back to back two lions, each over a camel, a palm between them down the back. The head with its mane falls whole on the breast. */
 lion_mantle:()=>[{figure:'lion_camel',at:'mantle',cm:92,x:40,down:37,px:210,seen:{fx:12,fy:-31,x:19,down:14}},{figure:'palm',at:'back',cm:46,down:14}],
 /* Capes of the great of Ethiopia about 1890: a drop on each side of the clasp. */
 ras_cape:w=>{const c=[].concat(w.cloth?.col||'#1c1a1e')[0],b=(x,turn,more)=>({figure:'boteh',at:{x,down:24},cm:9,work:'gold',turn,col:{dark_field:c},...more});return[b(9.5,-8),b(-9.5,8,{flip:null})]},
 /* The worked piece under the opening of a blouse from the highlands of Guatemala: red, with yellow leaves. */
 huipil_neck:()=>[{figure:'neck_piece',at:'breast',cm:14,gap_cm:-1.8}],
 /* Large light flowers on a dark dress, one touching the next like a garland: along the V of the neck, over the shoulders, round the sleeves and above the belt: Mexico City, May 1938. */
 flowered_1938:w=>{const c=[].concat(w.cloth?.col2||'#e9dcc8')[0],n=x=>Math.abs(Math.round(x*7.3)),f=(x,down,cm=5.4,side)=>({figure:'rosette',form:'full',at:{x,down,...(side?{side}:{})},cm,petals:n(x+down)%3?6:5,turn:x*17+down*31,px:130,col:{gold:c,light:'#faf4e6',eye:'#b5606a'}});return[...[1,-1].flatMap(s=>[f(s*2.6,15.4,6.4),f(s*5.6,11.4,5.8),f(s*8.0,7.2,6.4),f(s*10.0,2.8,5.8),f(s*12.4,-.6,6.2,'top'),f(s*16.6,.4,5.8,'top')]),...[-13.6,-9.0,-4.5,0,4.5,9.0,13.6].map((x,i)=>f(x,27+(i%2)*.9,i%2?5.5:6.1))]},
 /* A strip down the breast and worked cuffs: the white gowns of Shewa about 1900. */
 shewa_gown:()=>[{figure:'chevron_strip',at:'breast',cm:9,gap_cm:.5},{figure:'band',at:'cuffs',cm:7,cloth:{name:'court-border',style:'chevrons'}}],
 /* The gold bands on the upper arm in the painting of the Islamic courts, 1000 to 1500: marks that are no letters. */
 arm_bands:()=>[{figure:'band',at:'arms',cm:5,down:9,cloth:{name:'court-border',style:'strokes'}}],
 /* Dakar today: a panel of close machine stitches from the neck to under the breast, double spirals in metal thread. */
 spiral_panel:w=>[{figure:'spiral_panel',at:'breast',cm:35,gap_cm:-1.5,col:w.trim?.col?{ground:w.trim.col,edge:w.trim.col}:undefined}]
}
}

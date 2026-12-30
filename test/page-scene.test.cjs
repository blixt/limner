// The gate of the painted book: only whom its little figures can show as he is steps into a scene, and only when a scene is asked for.
const test=require('node:test'),assert=require('node:assert/strict'),{engine}=require('../tools/still.cjs'),L=require('../lib/index.cjs')
const SI=engine(),base={seed:7,year:1350,age:40,female:0,skin:{col:'#b98a6c'},hair:{style:'plain',col:'#4a3222'},wear:[{id:'chest_tunic',sleeve:'long',cloth:{name:'wool',col:'#2f4f86'}}],medium:{id:'illumination',pose:'stand'}}
const gate=(o={},m={})=>SI.pageScene({...base,...o,medium:{...base.medium,...m}}),wear=(...w)=>gate({wear:[...base.wear,...w]})
test('nobody is put into a scene unasked',()=>{assert.ok(gate({},{pose:undefined}));assert.ok(gate({},{pose:undefined,figure:'bust'}));assert.equal(gate(),'')})
test('gown, mantle, crown and mitre are what the figures can wear',()=>{assert.equal(wear({id:'outer_mantle',cloth:{name:'wool',col:'#7a2430'}},{id:'head_crown'}),'');assert.equal(gate({wear:[...base.wear,{id:'outer_chasuble'},{id:'head_crown',make:'mitre'},{id:'held_staff',head:'crozier'}]}),'')})
test('what they would leave out or swap keeps him in the studio',()=>{
 for(const w of[{id:'head_turban'},{id:'outer_kimono'},{id:'extra_glasses'},{id:'extra_necklace'},{id:'outer_draped'},{id:'head_brimmed_hat'},{id:'held_cup'}])assert.ok(wear(w),w.id)
 assert.ok(gate({wear:[{id:'chest_tunic',sleeve:'long',cloth:{name:'wool',col:'#2f4f86',pattern:{kind:'stripe'}}}]}),'a printed gown');assert.ok(gate({wear:[{id:'chest_tunic',sleeve:'short'}]}),'bare arms');assert.ok(gate({wear:[]}),'no gown')
 for(const style of['h_cornrows','h_two_braids','h_afro','h_topknot'])assert.ok(gate({hair:{style,col:'#1b1410'}}),style)
 assert.ok(gate({beard:{style:'b_grooved'}}));assert.ok(gate({skin:{col:'#7a5038',marks:[{kind:'tattoo'}]}}))})
test('a throne puts no mantle, sceptre or orb on anybody',()=>{const king=[...base.wear,{id:'outer_mantle',cloth:{name:'wool',col:'#7a2430'}},{id:'head_crown',make:'lilies'}],on={pose:'throne'}
 assert.ok(gate({},on),'no mantle of his own');assert.equal(gate({wear:king},on),'');assert.equal(gate({wear:[...king,{id:'held_staff',head:'lily'}]},on),'')
 assert.ok(gate({wear:[...base.wear,{id:'head_crown',make:'mitre'},{id:'outer_chasuble'}]},on),'vestments');assert.ok(gate({wear:[...king,{id:'held_orb'}]},{pose:'desk'}),'a hand that writes holds no orb')})
test('people of the twentieth century and from other parts of the world stay themselves, whatever they ask',()=>{
 for(const[place,year]of[['Chicago',1962],['Kyoto',1880],['Cusco',1925],['Lagos',1965],['Amritsar',1900],['Isfahan',1620],['Beijing',1760]])for(const sex of['F','M']){const s=L.plan({place,year,sex,age:35,seed:'g',medium:'illumination'}).spec;assert.ok(SI.pageScene({...s,medium:{...s.medium,pose:'throne'}}),place+' '+sex)}})

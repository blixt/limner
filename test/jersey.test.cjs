/* The top maker hands the neckline pattern to chest_knit before it
   builds the garment. Inspect that pattern without drawing a sitter. */
const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/still.cjs').engine()
function pattern(age,o){
 const make=SI.wear.chest_knit,stop=new Error('pattern captured')
 let cut
 try{
  SI.wear.chest_knit=(ctx,p)=>{cut=p;throw stop}
  SI.wear.chest_tshirt({age,rnd:()=>()=>.2},o)
 }catch(e){if(e!==stop)throw e}
 finally{SI.wear.chest_knit=make}
 return cut
}
test('a young wearer keeps a closed crew neckline in every T-shirt pattern',()=>{
 for(const age of [4,13,17])for(const neck of ['crew','scoop','V']){
  const cut=pattern(age,{neck,neck_cm:14,out_cm:3,low_cm:5})
  assert.equal(cut.neck,'crew')
  assert.equal(cut.neck_cm,2)
  assert.equal(cut.low_cm,0)
  assert.equal(cut.out_cm,0)
  assert.equal(cut.scoop,false)
 }
})
test('adult V and scoop keep their depth, binding and independent shoulder heights',()=>{
 for(const neck of ['V','scoop']){
  const cut=pattern(18,{neck,neck_cm:8,rib_cm:1.2,shoulder_l_mm:7,shoulder_r_mm:2})
  assert.equal(cut.scoop?'scoop':cut.neck,neck)
  assert.equal(cut.scoop?cut.low_cm:cut.neck_cm,8)
  assert.equal(cut.rib_cm,1.2)
  assert.equal(cut.shoulder_l_mm,7)
  assert.equal(cut.shoulder_r_mm,2)
 }
})
test('the undershirt dips only under an adult modern button front',()=>{
 const cut=(age,year,placket)=>SI.wear.chest_shirt.neckline({placket},{age,year})
 assert.ok(cut(26,2026,'full')<5.42)
 assert.equal(cut(17,2026,'full'),undefined)
 assert.equal(cut(35,1830,'full'),undefined)
 assert.equal(cut(35,2026,'slit'),undefined)
})

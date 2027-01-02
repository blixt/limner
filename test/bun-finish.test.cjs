const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/still.cjs').engine()
test('bun loops can be dry and dyed without changing the crown, ends or geometry',()=>{
 const hair={style:'now-messy-bun',col:'#352015',bun_width_mm:84,bun_ends_mm:25,gel:.8}
 const draw=more=>SI.build(SI.faceless({seed:761,age:32,year:2024,female:1,body:{weight:.5,muscle:.5,shapes:{}},
  skin:{col:'#ac8164'},eyes:{iris:'#593721'},hair:{...hair,...more},
  wear:[{id:'chest_tshirt',neck:'crew',cloth:{name:'jersey',col:'#225555'}}]})).strands.filter(s=>s.mat?.id===3)
 const a=draw({}),b=draw({bun_shine:.22,bun_gel:0,bun_col:'#843523'})
 assert.equal(a.length,b.length)
 const changed=b.filter((s,i)=>{
  assert.deepEqual(s.P,a[i].P)
  if(s.mat.hair?.polish==null){assert.deepEqual(s.col,a[i].col);return false}
  assert.equal(s.mat.hair.polish,.22)
  assert.equal(s.mat.hair.gel,0)
  assert.ok(s.inBand)
  assert.notDeepEqual(s.col,a[i].col)
  const colour=s.col.slice()
  s.recolour(hair)
  assert.deepEqual(s.col,colour)
  return true
 })
 assert.equal(changed.length,1)
})

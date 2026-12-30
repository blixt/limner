/* A test file with time limits waits for its turn to draw here, before its first test: the wait is not the test's time. A test whose time ran out in the queue would still open its browser when
   its turn came, with nobody left to close it, and everybody behind it would wait for ever. */
const{before,after}=require('node:test');let free
if(!process.env.SKIP_DRAW){before(async()=>{free=await require('../lib/turn.cjs')()});after(()=>free?.())}

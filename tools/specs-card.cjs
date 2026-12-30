/* Seven invented sitters, one for each kind of technique the graphics card is asked by in another way, and never changed, so that numbers can be compared over time (tools/trace.cjs). */
const {plan}=require('../lib/index.cjs')
module.exports=[['Haarlem',1640,'M',45,'oil'],['Paris',1882,'F',30,'pastel'],['Uppsala',1912,'M',44,'pencil'],['Uppsala',1840,'M',50,'engraving'],['Ravenna',540,'F',35,'mosaic'],['Rome',120,'M',52,'relief'],['Edo',1790,'F',24,'ukiyoe']].map(([place,year,sex,age,medium])=>({name:medium,...plan({place,year,sex,age,medium,light:'window',seed:'card '+place+year}).spec}))

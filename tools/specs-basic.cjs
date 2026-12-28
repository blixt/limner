/* Invented sitters for checking the workshop. */
const base=(o)=>({seed:1,year:1850,age:35,female:0,body:{weight:.5,muscle:.5,shapes:{}},pose:{turn:.45,yaw:-.18,pitch:.02,roll:.01},skin:{col:'#d9ab90'},eyes:{iris:'#6f8494'},hair:{style:'plain',col:'#6a5038'},wear:[],...o})
module.exports=[base({name:'man 35'}),base({name:'woman 28',female:1,age:28,seed:2,pose:{turn:-.45,yaw:.18}}),base({name:'man 68',age:68,seed:3,hair:{style:'plain',col:'#6a5038',grey:.8,temples:.6,high:.4}}),base({name:'girl 7',female:1,age:7,seed:4,pose:{turn:.3,yaw:-.1},hair:{style:'plain',col:'#b99a68'}})]
module.exports.base=base

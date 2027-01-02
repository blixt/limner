#!/usr/bin/env node
const fs=require('node:fs'),path=require('node:path')
const {parseArgs}=require('node:util')
const limner=require('../lib/index.cjs')

function list(){
 const lines=['# Words for a person','','Separate phrases with commas. Include an age up to 120, a town or country and a four-digit year. For earlier dates write “year 105”.',
  'You can start with “34-year-old woman from Göteborg”. Swedish country names are accepted too.',
  'Combine hair words as in “long wavy red hair”, “dark brown bob” or “red hair in a ponytail”.',
  'Use slightly or very with a directional face phrase. Put clothing colours before garments.']
 for(const [group,phrases] of Object.entries(limner.words.list()))lines.push('','### '+group,'',phrases.join(', '))
 return lines.join('\n')+'\n'
}
async function main(args){
 const {values,positionals}=parseArgs({args,allowPositionals:true,options:{
  list:{type:'boolean'},help:{type:'boolean'},seed:{type:'string'},json:{type:'boolean'}
 }})
 const usage='node tools/person.cjs [--seed 7] "description" out.webp\nnode tools/person.cjs --json "description"\nnode tools/person.cjs --list'
 if(values.help)return console.log(usage)
 if(values.list)return process.stdout.write(list())
 const [description,file]=positionals
 if(!description||positionals.length>2||(!values.json&&!file))throw Error(usage)
 const type=file&&path.extname(file).slice(1).toLowerCase()
 if(file&&(!['webp','jpg','jpeg','png','json'].includes(type)||values.json&&type!=='json'))throw Error('Use .webp, .jpg, .png or .json. With --json use a JSON file or omit the filename.')
 const spec=limner.words(description,{seed:values.seed})
 if(values.json||type==='json'){
  const json=JSON.stringify(spec,null,2)+'\n'
  if(file)fs.writeFileSync(file,json)
  else process.stdout.write(json)
 }else{
  const {image}=await limner.draw({spec},{type})
  fs.writeFileSync(file,image)
 }
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
module.exports={list,main}

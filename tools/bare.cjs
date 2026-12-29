/* A script without its comments and the blanks at the start of its lines: for the bundles only (tools/bundle.cjs), the source keeps them. A seventh of the engine is comments, and in Safari every byte of a worker's script costs several bytes of memory.
     require('./bare.cjs')(code, name) -> code          (name: the file, for the message when something has no end)
   Strings, templates and regular expressions stay as they are, letter by letter. Whether a slash begins a regular expression is seen by what stands before it. */
const WORDS=new Set('return typeof case do else in of void delete throw new instanceof yield await'.split(' ')),HEADS=new Set(['if','while','for','with']),ID=/[\w$\u0080-\uffff]/
module.exports=(code,name='')=>{const bad=what=>Error(`bare: ${name?name+': ':''}${what} has no end`),n=code.length;let out='',i=0,from=0/* what is not yet copied */,last=''/* the last piece that counts: a word, or one sign */,value=false/* it ends a value: a slash after it divides */;const round=[]/* for every open (: does a value end at its )? */,curly=[]/* for every open {: 'template' where it stands in one */
 const cut=(a,b)=>{out+=code.slice(from,a);const old=code.slice(a,b),l=out?out[out.length-1]:'\n',r=b<n?code[b]:'\n';if(/\n/.test(old)){if(!/\n$/.test(out))out+='\n'}else if(ID.test(l)&&ID.test(r)||l===r&&/[+\-/]/.test(l)||l==='/'&&r==='*'||/\d/.test(l)&&r==='.'||l==='<'&&r==='!')out+=' ';from=b}
 const template=()=>{/* i stands behind the ` or the } */for(;i<n;i++){const c=code[i];if(c==='\\')i++;else if(c==='`'){i++;last='`';value=true;return}else if(c==='$'&&code[i+1]==='{'){i+=2;curly.push('template');last='{';value=false;return}}throw bad('a template')}
 while(i<n){const c=code[i]
  if(c==='/'&&code[i+1]==='*'){const e=code.indexOf('*/',i+2);if(e<0)throw bad('a comment');cut(i,e+2);i=e+2;continue}
  if(c==='/'&&code[i+1]==='/'){let e=code.indexOf('\n',i);if(e<0)e=n;cut(i,e);i=e;continue}
  if(c==='\n'){let e=i+1;while(e<n&&/[ \t\r\n]/.test(code[e]))e++;if(e>i+1)cut(i,e);else if(/\n$/.test(out+code.slice(from,i)))cut(i,e);i=e;continue}
  if(c===' '||c==='\t'||c==='\r'){i++;continue}
  if(c==='"'||c==="'"){for(i++;code[i]!==c;i++){if(code[i]==='\\')i++;if(i>=n)throw bad('a string')}i++;last='s';value=true;continue}
  if(c==='`'){i++;template();continue}
  if(c==='/'&&!value){let set=false;for(i++;;i++){const q=code[i];if(q===undefined||q==='\n')throw bad('a regular expression ('+code.slice(i-60,i)+')');if(q==='\\')i++;else if(q==='[')set=true;else if(q===']')set=false;else if(q==='/'&&!set)break}i++;while(i<n&&ID.test(code[i]))i++;last='r';value=true;continue}
  if(ID.test(c)){let e=i+1;while(e<n&&ID.test(code[e]))e++;const w=code.slice(i,e),dot=last==='.';i=e;value=dot||!WORDS.has(w);last=dot?'.'+w:w;continue}
  i++;if(c==='('){round.push(!HEADS.has(last));value=false}else if(c===')')value=round.pop();else if(c===']')value=true;else if(c==='{'){curly.push(value||last==='>'?'block':'');value=false}else if(c==='}'){const k=curly.pop();if(k==='template'){template();continue}value=true}else if((c==='+'||c==='-')&&code[i]===c){i++;/* after a value it belongs to that value */}else value=false
  last=c}
 return out+code.slice(from)}

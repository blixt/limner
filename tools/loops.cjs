/* Loops over numbers, written once in JavaScript and also made into WebAssembly: SI.loop(name, {parameter: kind ...}, (parameters) => {...}) in any file of the engine (engine/loops.js says how to call it).
     require('./loops.cjs').inC(files)  -> the C of all of them, for tools/build-kernel.cjs. files: [[name, text] ...]
     node tools/loops.cjs [name]        shows it
   The JavaScript is the source, and it is what runs where WebAssembly is not allowed. The C says the same sums in the same order, in doubles, so both give the same numbers to the last bit.
   What such a loop may use: numbers, the lists it is handed, `const q = [0, 0, 0]` of a fixed length, let, const, if, for, while, break, continue, return of a number at the very end or anywhere outside of a small function; + - * / % (whole numbers) & | ^ << >> >>> (by a written number) comparisons, && || ! ?:,
   Math.abs sqrt floor ceil round min max sign imul hypot (of 2 or 3) atan2 sin cos exp log pow PI, clamp mix smooth (SI's own), a solid's at(x, y, z) and `const n = S.out(x, y, z)`, noise f(x, y, z), and small functions of its own: const f = (a, b) => number, or => {...; return number} with that one return.
   In JavaScript things happen from left to right, in C the parts of a sum or of a call in any order: a small function that changes something stands alone, const a = r(), b = r().
   Anything else stops with the place where it stands. Numbers that never leave the whole ones (counters, places in a list) are found by themselves and are ints in C. */
const reader=require('./reader.cjs')
const LISTS={f32:['float','num'],f64:['double','num'],i32:['int','int'],u32:['unsigned','int'],u8:['unsigned char','int'],i8:['signed char','int']}
const HEAD=`/* Made by tools/loops.cjs from the SI.loop(...) of the engine. Do not edit. */
#define MATH(n) __attribute__((import_module("m"),import_name(#n)))
MATH(exp) double m_exp(double);MATH(cos) double m_cos(double);MATH(sin) double m_sin(double);MATH(log) double m_log(double);MATH(pow) double m_pow(double,double);MATH(atan2) double m_atan2(double,double);
typedef struct{const float*f;int X,Y,Z;double s,o[3];unsigned char*seen;int walls;}Solid;
#define IN static inline __attribute__((always_inline))
IN double lim(double v,double a,double b){return v<a?a:v>b?b:v;}IN double top(double a,double b){return a>b?a:b;}IN double mix(double a,double b,double t){return a+(b-a)*t;}
IN double smooth(double a,double b,double v){const double t=lim((v-a)/(b-a),0,1);return t*t*(3-2*t);}
IN double jmin(double a,double b){return a<b?a:b;}IN double jmax(double a,double b){return a>b?a:b;}IN int yes(double v){return v<0||v>0;}IN double sign(double v){return v>0?1:v<0?-1:v;}IN double jround(double v){return __builtin_floor(v+.5);}
/* Math.hypot as V8 has it: the largest is taken out, and the squares are summed with what rounding loses */
IN double hypot3(double a,double b,double c){a=__builtin_fabs(a);b=__builtin_fabs(b);c=__builtin_fabs(c);const double m=top(top(a,b),c);if(m==0)return 0;double n=a/m,s=n*n,r=(s-0)-s,k,p;n=b/m;k=n*n-r;p=s+k;r=(p-s)-k;s=p;n=c/m;k=n*n-r;p=s+k;return __builtin_sqrt(p)*m;}
IN double hypot2(double a,double b){a=__builtin_fabs(a);b=__builtin_fabs(b);const double m=top(a,b);if(m==0)return 0;double n=a/m,s=n*n,r=(s-0)-s;n=b/m;const double k=n*n-r,p=s+k;return __builtin_sqrt(p)*m;}
/* body.js: at, off, out */
static __attribute__((noinline)) double off(const Solid*S,double x,double y,double z){const double*o=S->o,s=S->s,ex=top(top(o[0]-x,x-o[0]-(S->X-1)*s),0),ey=top(top(o[1]-y,y-o[1]-(S->Y-1)*s),0),ez=top(top(o[2]-z,z-o[2]-(S->Z-1)*s),0),e=top(top(ex,ey),ez);
 if(e>0){if(S->seen)S->seen[S->walls]=1;const double q=off(S,lim(x,o[0],o[0]+(S->X-1.01)*s),lim(y,o[1],o[1]+(S->Y-1.01)*s),lim(z,o[2],o[2]+(S->Z-1.01)*s));return ey>0&&ex==0&&ez==0?q:top(q,.02)+e*.8;}
 const double a=lim((x-o[0])/s,0,S->X-1.001),b=lim((y-o[1])/s,0,S->Y-1.001),c=lim((z-o[2])/s,0,S->Z-1.001);const int i=(int)a,j=(int)b,k=(int)c,A=S->X,B=A*S->Y;if(S->seen)S->seen[(i>>2)+((A+3)>>2)*(j+S->Y*(k>>2))]=1;const double u=a-i,v=b-j,w=c-k;const float*f=S->f+i+A*(j+S->Y*k);
 return mix(mix(mix(f[0],f[1],u),mix(f[A],f[A+1],u),v),mix(mix(f[B],f[B+1],u),mix(f[A+B],f[A+B+1],u),v),w);}
IN double at(const Solid*S,double x,double y,double z){const double s=S->s,a=(x-S->o[0])/s,b=(y-S->o[1])/s,c=(z-S->o[2])/s;if(!(a>=0&&b>=0&&c>=0&&a<=S->X-1.001&&b<=S->Y-1.001&&c<=S->Z-1.001))return off(S,x,y,z);const int i=(int)a,j=(int)b,k=(int)c,A=S->X,B=A*S->Y;if(S->seen)S->seen[(i>>2)+((A+3)>>2)*(j+S->Y*(k>>2))]=1;const double u=a-i,v=b-j,w=c-k;const float*q=S->f+i+A*j+B*k;
 const double p=q[0],r=q[A],g=q[B],h=q[A+B],l=p+(q[1]-p)*u,m=g+(q[B+1]-g)*u,n=l+(r+(q[A+1]-r)*u-l)*v;return n+(m+(h+(q[A+B+1]-h)*u-m)*v-n)*w;}
static __attribute__((noinline)) void out(const Solid*S,double x,double y,double z,double*n){const double e=S->s*.75,a=at(S,x+e,y,z)-at(S,x-e,y,z),b=at(S,x,y+e,z)-at(S,x,y-e,z),c=at(S,x,y,z+e)-at(S,x,y,z-e);double l=__builtin_sqrt(a*a+b*b+c*c);if(!l)l=1;n[0]=a/l;n[1]=b/l;n[2]=c/l;}
/* base.js: noise2 and noise3 with a table of 256 by 256 */
IN double noise2(const float*t,double x,double y){const double a=__builtin_floor(x),b=__builtin_floor(y);double u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const int i=(int)a&255,j=(int)b&255,k=(i+1)&255,l=(j+1)&255;return((double)t[j*256+i]*(1-u)+(double)t[j*256+k]*u)*(1-v)+((double)t[l*256+i]*(1-u)+(double)t[l*256+k]*u)*v;}
static __attribute__((noinline)) double noise3(const float*t,double x,double y,double z){const double k=__builtin_floor(z),f=z-k,s=f*f*(3-2*f);return noise2(t,x+k*17.17,y+k*31.7)*(1-s)+noise2(t,x+(k+1)*17.17,y+(k+1)*31.7)*s;}
`
exports.inC=files=>{const out=[HEAD],names=[]
 for(const[file,src]of files){if(!/SI\.loop\(/.test(src)||file==='loops.js')continue;const ast=reader.parse(src)
  const walk=n=>{if(!n||typeof n!=='object')return;if(Array.isArray(n)){n.forEach(walk);return}if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&n.callee.object.name==='SI'&&n.callee.property.name==='loop'&&n.arguments[0]?.type==='Literal'){const name=n.arguments[0].value;if(names.includes(name))throw Error(`${file}: two loops called ${name}`);names.push(name);out.push(one(file,src,name,n.arguments[1],n.arguments[2]));return}for(const k in n)if(k!=='loc'&&n[k]&&typeof n[k]==='object')walk(n[k])};walk(ast)}
 return{code:out.join('\n'),names}}
function one(file,src,name,spec,fn){let count=0,changed=true,final=''
 const bad=(n,why)=>{throw Error(`${file}:${n.loc.start.line}:${n.loc.start.column+1} loop ${name}: ${why||n.type+' is nothing for a loop'}: ${src.slice(n.start,Math.min(n.end,n.start+90))}`)}
 const kinds=Object.fromEntries(spec.properties.map(p=>[p.key.name??p.key.value,p.value.value]))
 const scopes=[];const find=(id)=>{for(let i=scopes.length-1;i>=0;i--){const b=scopes[i].get(id.name);if(b)return b}bad(id,'an unknown name')}
 const put=(node,b)=>{const had=node.held??={};if(b.type===undefined)b.type=had.type??'int';b.node=node;b.c=node.name+'_'+(++count);scopes[scopes.length-1].set(node.name,b);return b}
 const widen=(b,t)=>{if(t==='num'&&b.type!=='num'){b.type='num';b.node.held.type='num';changed=true}}
 const inScope=f=>{scopes.push(new Map());try{return f()}finally{scopes.pop()}}
 const ct=t=>t==='num'?'double':'int',N=(c,t)=>({c,t}),join=(a,b)=>a==='num'||b==='num'?'num':'int'
 const int=e=>e.t==='int'?e.c:`(int)(${e.c})`,num=e=>e.t==='num'?e.c:`(double)(${e.c})`
 /* is it so? */
 const C=n=>{if(n.type==='LogicalExpression'&&n.operator!=='??')return`(${C(n.left)}${n.operator}${C(n.right)})`;if(n.type==='UnaryExpression'&&n.operator==='!')return`!${C(n.argument)}`;const e=E(n);return e.t==='int'?`(${e.c})`:`yes(${e.c})`}
 const elem=n=>{/* a[i] -> {c, t, kind} */if(n.object.type!=='Identifier')bad(n);const b=find(n.object),i=E(n.property);if(b.list)return{c:`${b.c}[${int(i)}]`,t:LISTS[b.list][1],kind:b.list};if(b.fixed!==undefined)return{c:`${b.c}[${int(i)}]`,t:b.type,b};bad(n)}
 const load=q=>q.kind==='f32'?N(`(double)${q.c}`,'num'):q.kind==='u32'||q.kind==='u8'?N(`(int)${q.c}`,'int'):N(q.c,q.t)
 const store=(q,e)=>q.kind?`${q.c}=(${LISTS[q.kind][0]})(${LISTS[q.kind][1]==='int'?int(e):e.c})`:`${q.c}=${q.t==='int'?int(e):e.c}`
 const bin=(op,a,b,n)=>{switch(op){case'+':case'-':case'*':{const t=join(a.t,b.t);return N(`(${a.c}${op}${b.c[0]==='-'?`(${b.c})`:b.c})`,t)}case'/':return N(`(${num(a)}/${num(b)})`,'num');case'%':if(join(a.t,b.t)==='num')bad(n,'% of numbers that may have a fraction');return N(`(${a.c}%${b.c})`,'int');case'**':if(n.right.type==='Literal'&&n.right.value===2)return N(`({const double z=${num(a)};z*z;})`,'num');return N(`m_pow(${num(a)},${num(b)})`,'num')
  case'<':case'>':case'<=':case'>=':return N(`(${a.c}${op}${b.c})`,'int');case'===':case'==':return N(`(${a.c}==${b.c})`,'int');case'!==':case'!=':return N(`(${a.c}!=${b.c})`,'int');case'&':case'|':case'^':case'<<':return N(`(${int(a)}${op}${int(b)})`,'int');case'>>':return N(`(${int(a)}>>${int(b)})`,'int');case'>>>':return n.right.value>0?N(`(int)((unsigned)${int(a)}>>${int(b)})`,'int'):n.right.value===0?N(`(double)(unsigned)${int(a)}`,'num'):bad(n)}bad(n)}
 const E=n=>{switch(n.type){
  case'Literal':if(typeof n.value==='number')return Number.isInteger(n.value)&&Math.abs(n.value)<2147483648&&!/[.e]/i.test(n.raw.replace(/^0x[\da-f]+$/i,''))?N(String(n.value),'int'):N(/[.e]/i.test(String(n.value))?String(n.value):n.value+'.','num');if(typeof n.value==='boolean')return N(n.value?'1':'0','int');bad(n)
  case'Identifier':{const b=find(n);if(b.list||b.solid||b.fn)bad(n);return N(b.c,b.type)}
  case'ParenthesizedExpression':return E(n.expression)
  case'SequenceExpression':{const l=n.expressions.map(E);return N('('+l.map(e=>e.c).join(',')+')',l[l.length-1].t)}
  case'UnaryExpression':{if(n.operator==='!')return N(`!${C(n.argument)}`,'int');const e=E(n.argument);if(n.operator==='-')return N(`(-${e.c})`,e.t);if(n.operator==='+')return e;if(n.operator==='~')return N(`(~${int(e)})`,'int');bad(n)}
  case'BinaryExpression':return bin(n.operator,E(n.left),E(n.right),n)
  case'LogicalExpression':{const a=E(n.left),b=E(n.right),t=join(a.t,b.t),z='z'+(++count);if(n.operator==='??')bad(n);return N(`({const ${ct(t)} ${z}=${a.c};${a.t==='int'?z:`yes(${z})`}?${n.operator==='||'?z+':'+b.c:b.c+':'+z};})`,t)}
  case'ConditionalExpression':{const a=E(n.consequent),b=E(n.alternate);return N(`(${C(n.test)}?${a.c}:${b.c})`,join(a.t,b.t))}
  case'MemberExpression':{if(!n.computed){if(n.object.name==='Math'&&n.property.name==='PI')return N('3.141592653589793','num');if(n.property.name==='length'&&n.object.type==='Identifier'){const b=find(n.object);if(b.list)return N(b.c+'_n','int');if(b.fixed!==undefined)return N(String(b.fixed),'int')}bad(n)}return load(elem(n))}
  case'UpdateExpression':{const s=n.operator,p=n.prefix;if(n.argument.type==='Identifier'){const b=find(n.argument);return N(p?`(${s}${b.c})`:`(${b.c}${s})`,b.type)}const q=elem(n.argument);if(q.t==='int')return N(p?`(${s}${q.c})`:`(${q.c}${s})`,'int');bad(n)}
  case'AssignmentExpression':return assign(n,true)
  case'CallExpression':return call(n)}bad(n)}
 const assign=(n,used)=>{const op=n.operator.slice(0,-1);if(/[&|?]{2}/.test(op))bad(n);if(n.left.type==='Identifier'){const b=find(n.left);if(b.list||b.fixed!==undefined)bad(n);let e=E(n.right);if(op)e=bin(op,N(b.c,b.type),e,n);widen(b,e.t);return N(`(${b.c}=${b.type==='int'?int(e):e.c})`,b.type)}
  if(n.left.type!=='MemberExpression'||!n.left.computed)bad(n);const q=elem(n.left);let e=E(n.right);if(q.b){if(op)e=bin(op,N(q.c,q.t),e,n);widen(q.b,e.t);return N(`(${q.c}=${q.b.type==='int'?int(e):e.c})`,q.b.type)}
  if(op){const[T]=LISTS[q.kind],p='p'+(++count),r=bin(op,load({c:'*'+p,t:q.t,kind:q.kind}),e,n);if(used)bad(n,'a sum put into a list and used again');return N(`({${T}*${p}=&${q.c};${store({c:'*'+p,t:q.t,kind:q.kind},r)};})`,q.t)}
  if(!used)return N(store(q,e),q.t);const z='z'+(++count);return N(`({const ${ct(e.t)} ${z}=${e.c};${store(q,N(z,e.t))};${z};})`,e.t)}
 const MATHS={abs:'__builtin_fabs',sqrt:'__builtin_sqrt',floor:'__builtin_floor',ceil:'__builtin_ceil',round:'jround',sign:'sign',exp:'m_exp',log:'m_log',sin:'m_sin',cos:'m_cos',atan2:'m_atan2',pow:'m_pow'}
 const call=n=>{const c=n.callee,A=()=>n.arguments.map(E);if(c.type==='MemberExpression'&&c.object.name==='Math'){const f=c.property.name,a=A();if(f==='min'||f==='max'){const t=a.reduce((t,e)=>join(t,e.t),'int');return a.slice(1).reduce((s,e)=>t==='int'?(()=>{const y='y'+(++count),z='z'+count;return N(`({const int ${y}=${s.c},${z}=${e.c};${y}${f==='min'?'<':'>'}${z}?${y}:${z};})`,'int')})():N(`j${f}(${s.c},${e.c})`,'num'),a[0])}
    if(f==='imul')return N(`(${int(a[0])}*${int(a[1])})`,'int');if(f==='hypot'&&(a.length===2||a.length===3))return N(`hypot${a.length}(${a.map(e=>e.c).join(',')})`,'num');if(f==='abs'&&a[0].t==='int')return N(`__builtin_abs(${a[0].c})`,'int');if((f==='floor'||f==='ceil'||f==='round')&&a[0].t==='int')return a[0];if(MATHS[f])return N(`${MATHS[f]}(${a.map(e=>e.c).join(',')})`,'num');bad(n)}
  if(c.type==='MemberExpression'&&c.object.type==='Identifier'&&!c.computed&&c.property.name==='at'){const b=find(c.object);if(!b.solid)bad(n);return N(`at(${b.c},${A().map(e=>e.c).join(',')})`,'num')}
  if(c.type!=='Identifier')bad(n);if(c.name==='clamp'){const a=A();while(a.length<3)a.push(N(a.length===1?'0':'1','int'));const t=a.reduce((t,e)=>join(t,e.t),'int');if(t==='int'){const v='v'+(++count);return N(`({const int ${v}=${a[0].c};${v}<${a[1].c}?${a[1].c}:${v}>${a[2].c}?${a[2].c}:${v};})`,'int')}return N(`lim(${a.map(e=>e.c).join(',')})`,'num')}
  if(c.name==='mix'||c.name==='smooth')return N(`${c.name}(${A().map(e=>e.c).join(',')})`,'num');const b=find(c);if(b.noise){const a=A();return N(`noise${a.length}(${b.c},${a.map(e=>e.c).join(',')})`,'num')}if(!b.fn)bad(n)
  /* a small function is written out where it is called */
  const f=b.fn,a=A(),keep=scopes.splice(b.depth);scopes.push(new Map());try{let s='';f.params.forEach((p,i)=>{if(p.type!=='Identifier')bad(p);const q=put(p,{});widen(q,a[i].t);s+=`${ct(q.type)} ${q.c}=${a[i].c};`});if(f.body.type!=='BlockStatement'){const e=E(f.body);return N(`({${s}${e.c};})`,e.t)}
   const L=f.body.body,last=L[L.length-1];if(last?.type!=='ReturnStatement'){s+=L.map(S).join('');return N(`({${s}0;})`,'int')}s+=L.slice(0,-1).map(S).join('');const e=E(last.argument);return N(`({${s}${e.c};})`,e.t)}finally{scopes.length=b.depth;scopes.push(...keep)}}
 let depthOf=0
 const declare=d=>{const id=d.id,v=d.init;if(id.type==='Identifier'&&v&&(v.type==='ArrowFunctionExpression'||v.type==='FunctionExpression')){scopes[scopes.length-1].set(id.name,{fn:v,depth:scopes.length});return''}
  if(id.type==='Identifier'&&v?.type==='CallExpression'&&v.callee.type==='MemberExpression'&&v.callee.property.name==='out'){const S0=find(v.callee.object);if(!S0.solid)bad(d);const a=v.arguments.map(E),b=put(id,{fixed:3,type:'num'});return`double ${b.c}[3];out(${S0.c},${a.map(e=>e.c).join(',')},${b.c});`}
  if(id.type==='Identifier'&&v?.type==='ArrayExpression'){const a=v.elements.map(E),b=put(id,{fixed:a.length});a.forEach(e=>widen(b,e.t));return`${ct(b.type)} ${b.c}[${a.length}]={${a.map(e=>e.c).join(',')}};`}
  if(id.type!=='Identifier')bad(d);const e=v?E(v):null,b=put(id,{});if(e)widen(b,e.t);return`${ct(b.type)} ${b.c}${e?'='+(b.type==='int'?int(e):e.c):'=0'};`}
 const S=n=>{switch(n.type){
  case'VariableDeclaration':return n.declarations.map(declare).join('');case'ExpressionStatement':{const x=n.expression;if(x.type==='AssignmentExpression')return assign(x,false).c+';';if(x.type==='SequenceExpression')return x.expressions.map(q=>(q.type==='AssignmentExpression'?assign(q,false):E(q)).c+';').join('');return E(x).c+';'}
  case'BlockStatement':return inScope(()=>'{'+n.body.map(S).join('')+'}');case'EmptyStatement':return';';case'IfStatement':return`if(${C(n.test)})${sub(n.consequent)}${n.alternate?'else '+sub(n.alternate):''}`
  case'ForStatement':return inScope(()=>{const i=n.init?n.init.type==='VariableDeclaration'?S(n.init):E(n.init).c+';':'';const t=n.test?C(n.test):'1',u=n.update?(n.update.type==='AssignmentExpression'?assign(n.update,false):E(n.update)).c:'';return`{${i}for(;${t};${u})${sub(n.body)}}`});case'WhileStatement':return`while(${C(n.test)})${sub(n.body)}`
  case'BreakStatement':if(n.label)bad(n);return'break;';case'ContinueStatement':if(n.label)bad(n);return'continue;';case'ReturnStatement':return`return ${n.argument?num(E(n.argument)):'0'};`}bad(n)}
 const sub=n=>n.type==='BlockStatement'?S(n):inScope(()=>'{'+S(n)+'}')
 if(fn.type!=='ArrowFunctionExpression'||fn.body.type!=='BlockStatement')bad(fn)
 for(let round=0;changed;round++){changed=false;count=0;scopes.length=0;final=inScope(()=>{const P=[];let first='';for(const p of fn.params){const k=kinds[p.name];if(!k)bad(p,'what kind is it?');const[what]=k.split(' ');if(LISTS[what]){const b=put(p,{list:what,type:LISTS[what][1]}),ro=/out|room|raw/.test(k)?'':'const ';P.push(`${ro}${LISTS[what][0]}*restrict ${b.c}`,`const int ${b.c}_n`)}else if(what==='solid')P.push(`const Solid*${put(p,{solid:true,type:'num'}).c}`);else if(what==='noise')P.push(`const float*${put(p,{noise:true,type:'num'}).c}`);else if(what==='int'||what==='num')P.push(`${ct(what)} ${put(p,{type:what}).c}`);else bad(p,'an unknown kind '+k)}return`__attribute__((export_name("l_${name}"))) double l_${name}(${P.join(',')}){${first}${fn.body.body.map(S).join('\n ')}return 0;}`});if(round>40)bad(fn,'no end to its numbers')}
 return final}
/* The files of the engine with such loops in them. */
exports.engine=()=>reader.files(/SI\.loop\(/)
if(require.main===module){reader.again(__filename);const{code,names}=exports.inC(exports.engine()),want=process.argv[2];console.log(want?code.split('\n__attribute__').find(s=>s.includes(`l_${want}(`)):code);if(!want)console.error(names.length+' loops: '+names.join(' '))}

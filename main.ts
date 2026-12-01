import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const[V,D,R,NM,NA,NU,CI]=['#VALUE!','#DIV/0!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(c=>({e:c}));
const E=v=>v?.e,nn=v=>typeof v=='number',bb=v=>typeof v=='boolean',ss=v=>typeof v=='string';
const M=Math,fin=x=>isFinite(x)?x:NU;
const tok=s=>{const R=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;const o=[];let a=0;while(a<s.length){if(!s.slice(a).trim())break;R.lastIndex=a;const m=R.exec(s);if(!m)throw 0;a=R.lastIndex;if(m[1])o.push(['n',+m[1]]);else if(m[2])o.push(['s',m[2].slice(1,-1).replaceAll('""','"')]);else if(m[3])o.push(['r',m[3].replaceAll('$','')]);else if(m[4])o.push(['w',m[4].toUpperCase()]);else o.push(['o',m[5]])}return o};
function parse(src){
 const t=tok(src);let i=0;
 const BP={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
 const isOp=v=>t[i]?.[1]==v;
 const cell=s=>[s.charCodeAt(0)-64,+s.slice(1)];
 const nud=()=>{const k=t[i++];if(!k)throw 0;
  if(k[0]=='n'||k[0]=='s')return k;
  if(k[0]=='r'){const p=k[1].split(':');if(!p[1])return['r',...cell(p[0])];const a=cell(p[0]),b=cell(p[1]);return['g',M.min(a[0],b[0]),M.min(a[1],b[1]),M.max(a[0],b[0]),M.max(a[1],b[1])]}
  if(k[0]=='w'){if(isOp('(')){i++;const a=[];if(!isOp(')')){a.push(e(0));while(isOp(',')){i++;a.push(e(0))}}if(!isOp(')'))throw 0;i++;return['f',k[1],a]}return k[1]=='TRUE'||k[1]=='FALSE'?['b',k[1]=='TRUE']:['x',k[1]]}
  if(k[0]=='o'&&k[1]=='('){const x=e(0);if(!isOp(')'))throw 0;i++;return x}
  if(k[0]=='o'&&(k[1]=='-'||k[1]=='+'))return['u',k[1],e(6)];
  throw 0};
 const e=bp=>{let l=nud();for(;;){const k=t[i];if(!k||k[0]!='o')break;if(k[1]=='%'){i++;l=['p',l];continue}const b=BP[k[1]];if(b==null||b<bp)break;i++;l=['o',k[1],l,e(b+1)]}return l};
 const r=e(0);if(t[i])throw 0;return r}
const constOf=c=>c[0]=="'"?c.slice(1):c=='TRUE'?true:c=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(c)?+c:c;
const fmt=v=>E(v)?v.e:bb(v)?(v?'TRUE':'FALSE'):ss(v)?JSON.stringify(v):''+v;
function sheet(cells){
 const at={},Fs=[];
 for(const cl of cells){const c=cl.content,f=c[0]=='=',o={...cl,f,a:f?parse(c.slice(1)):null,v:f?undefined:constOf(c)};at[cl.r*32+cl.c]=o;if(f)Fs.push(o)}
 const ed=(n,o)=>{const k=n[0];
  if(k=='r'){const g=at[n[2]*32+n[1]];if(g&&g.f)o.add(g)}
  else if(k=='g'){for(const g of Fs)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])o.add(g)}
  else if(k=='o'){ed(n[2],o);ed(n[3],o)}
  else if(k=='u')ed(n[2],o);else if(k=='p')ed(n[1],o);
  else if(k=='f')for(const a of n[2])ed(a,o)};
 for(const f of Fs){const o=new Set();ed(f.a,o);f.d=o}
 const cyc=(f,s,o)=>{for(const w of f.d){if(w===o)return 1;if(!s.has(w)){s.add(w);if(cyc(w,s,o))return 1}}return 0};
 for(const f of Fs)if(cyc(f,new Set([f]),f))f.cc=1;
 const cv=(c,r)=>{const x=at[r*32+c];if(!x||!x.f)return x?x.v:null;if(x.cc)return CI;if(x.v===undefined)x.v=ev(x.a)??0;return x.v};
 const N=v=>{if(nn(v))return v;if(v===null)return 0;if(E(v))return v;if(bb(v))return +v;const m=/^([+-]?[0-9.]+(?:[eE][+-]?[0-9]+)?)\s*(%?)$/.exec(v.trim());return m&&+m[1]===+m[1]?m[2]?+m[1]/100:+m[1]:V};
 const T=v=>ss(v)?v:v===null?'':E(v)?v:bb(v)?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15);
 const B=v=>bb(v)?v:E(v)?v:v===null?false:nn(v)?v!==0:v.toUpperCase()=='TRUE'?true:v.toUpperCase()=='FALSE'?false:V;
 const rk=v=>nn(v)?0:ss(v)?1:2;
 const P=(a,b)=>{a=a??(nn(b)?0:ss(b)?'':false);b=b??(nn(a)?0:ss(a)?'':false);const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0}const m=+a,n=+b;return m<n?-1:m>n?1:0};
 const G=n=>n[0]=='g'?n:n[0]=='r'?['g',n[1],n[2],n[1],n[2]]:null;
 const C=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(cv(c,r));return o};
 const S=args=>{const o=[];for(const a of args){const q=G(a);if(q){for(const v of C(q)){if(E(v))return v;if(nn(v))o.push(v)}}else{const v=N(ev(a));if(E(v))return v;o.push(v)}}return o};
 const K=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||E(x)||rk(x)!==rk(v))continue;const o=P(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
 const J=a=>((x)=>E(x)?x:M.trunc(x))(N(ev(a)));
 const mm=(a,f)=>{const x=S(a);return E(x)?x:x.length?f(...x):0};
 const F={
  SUM:a=>{const x=S(a);return E(x)?x:fin(x.reduce((s,v)=>s+v,0))},
  AVERAGE:a=>{const x=S(a);return E(x)?x:x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):D},
  MIN:a=>mm(a,M.min),MAX:a=>mm(a,M.max),
  COUNT:a=>{let n=0;for(const g of a){const q=G(g);for(const v of q?C(q):[ev(g)])if(nn(v))n++;else if(!q&&(bb(v)||ss(v)&&!E(N(v))))n++}return n},
  IF:a=>{const c=B(ev(a[0]));return E(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false},
  VLOOKUP:a=>{const v=ev(a[0]);if(E(v))return v;if(v===null)return NA;const q=G(a[1]);if(!q)return V;const col=J(a[2]);if(E(col))return col;const ap=a.length===4?B(ev(a[3])):true;if(E(ap))return ap;if(col<1)return V;if(col>q[3]-q[1]+1)return R;const k=K(v,C(['g',q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?NA:cv(q[1]+col-1,q[2]+k)},
  INDEX:a=>{const q=G(a[0]);if(!q)return V;let row=J(a[1]);if(E(row))return row;let col=1;if(a.length===3){col=J(a[2]);if(E(col))return col}else if(q[2]===q[4]&&q[3]>q[1]){col=row;row=1}if(row<1||col<1)return V;if(row>q[4]-q[2]+1||col>q[3]-q[1]+1)return R;return cv(q[1]+col-1,q[2]+row-1)},
  MATCH:a=>{const v=ev(a[0]);if(E(v))return v;if(v===null)return NA;const q=G(a[1]);if(!q)return V;let t=1;if(a.length===3){t=J(a[2]);if(E(t))return t;t=M.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return NA;const k=K(v,C(q),t);return k<0?NA:k+1},
  CONCAT:a=>{let s='';for(const g of a){const q=G(g);for(const v of q?C(q):[ev(g)]){const t=T(v);if(E(t))return t;s+=t}}return s},
  LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
  LEN:a=>{const t=T(ev(a[0]));return E(t)?t:t.length},
  DATE:a=>{const p=[];for(const g of a){const x=J(g);if(E(x))return x;p.push(x)}if(p[0]<1900||p[0]>9999)return NU;const s=(Date.UTC(p[0],p[1]-1,p[2])+2209161600000)/864e5;return s>=61&&s<=2958465?s:NU},
  YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
 const AR='IF23VLOOKUP34INDEX23MATCH23LEFT12RIGHT12LEN11DATE33YEAR11MONTH11DAY11';
 function side(a,l){const t=T(ev(a[0]));if(E(t))return t;const n=a.length===2?J(a[1]):1;if(E(n))return n;if(n<0)return V;return l?t.slice(0,n):n===0?'':t.slice(-n)}
 function part(a,k){let n=N(ev(a[0]));if(E(n))return n;n|=0;if(n<61||n>2958465)return NU;const d=new Date(n*864e5-2209161600000);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
 function ev(n){switch(n[0]){
  case 'n':case 's':case 'b':return n[1];
  case 'r':return cv(n[1],n[2]);
  case 'g':return V;
  case 'x':return NM;
  case 'u':{const v=ev(n[2]);if(n[1]==='+')return v;const x=N(v);return E(x)?x:-x}
  case 'p':{const x=N(ev(n[1]));return E(x)?x:x/100}
  case 'f':{const f=F[n[1]];if(!f)return NM;const j=AR.indexOf(n[1]),L=n[1].length;if(j>=0){const a=n[2].length,l=+AR[j+L],h=+AR[j+L+1];if(a<l||a>h)return V}return f(n[2])}
  case 'o':{const op=n[1],a=ev(n[2]),b=ev(n[3]);
   if(op==='&'){const s=T(a);if(E(s))return s;const t=T(b);return E(t)?t:s+t}
   if('<=>'.includes(op[0])){if(E(a))return a;if(E(b))return b;const o=P(a,b);return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0}
   const x=N(a);if(E(x))return x;const y=N(b);if(E(y))return y;
   if(op==='/')return y===0?D:fin(x/y);
   if(op==='^'){if(x===0&&y===0)return NU;if(x===0&&y<0)return D;const p=x**y;return p!=p?NU:fin(p)}
   return fin(op=='+'?x+y:op=='-'?x-y:x*y)}}
  throw 0}
 return ref=>fmt(cv(ref.charCodeAt(0)-64,+ref.slice(1)))}
for(const id of fs.readdirSync(I)){
 const cells=[];
 for(const line of fs.readFileSync(`${I}/${id}/workbook.txt`,'utf8').split('\n')){if(!line)continue;const p=line.split('\t');cells.push({ref:p[0],c:p[0].charCodeAt(0)-64,r:+p[0].slice(1),content:p[1]})}
 const sh=sheet(cells);let out='';
 for(const x of cells)if(x.content[0]=='=')out+=x.ref+'\t'+sh(x.ref)+'\n';
 fs.mkdirSync(`${O}/${id}`,{recursive:true});
 fs.writeFileSync(`${O}/${id}/values.txt`,out)}

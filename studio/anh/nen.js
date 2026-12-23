// Nền dữ liệu của phần Ảnh: thay kho của claude.ai bằng bộ nhớ trình duyệt dùng chung với Studio (IndexedDB "nhip-studio").
// Tài liệu nằm trong kho "kv" với khoá xa/<bảng>/<id>; ảnh nằm trong kho "blobs".
const XA=(()=>{
const mo=()=>new Promise((ok,ko)=>{const r=indexedDB.open("nhip-studio",1);r.onupgradeneeded=()=>{const d=r.result;["projects","blobs","kv"].forEach(s=>d.objectStoreNames.contains(s)||d.createObjectStore(s,{keyPath:"id"}))};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
let p;const tx=async(s,m,f)=>{const d=await(p||(p=mo()));return new Promise((ok,ko)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>ko(t.error||new Error("bộ nhớ trình duyệt đầy"))})};
const nghe={},kenh="BroadcastChannel"in self?new BroadcastChannel("xuong-anh"):null;
const doc=async c=>(await tx("kv","readonly",s=>s.getAll(IDBKeyRange.bound("xa/"+c+"/","xa/"+c+"/\uffff")))).map(r=>r.v);
const bao=async(c,xa)=>{if(!xa)kenh?.postMessage(c);if(!nghe[c])return;const l=(await doc(c)).map(v=>({data:()=>v}));for(const f of nghe[c])f({docs:l})};
if(kenh)kenh.onmessage=e=>bao(e.data,1);
const db={doc(path){const id="xa/"+path,c=path.split("/")[0];return{
  async set(v){await tx("kv","readwrite",s=>s.put({id,v}));await bao(c)},
  async update(x){const r=await tx("kv","readonly",s=>s.get(id));if(!r)throw new Error("không còn mục này");await tx("kv","readwrite",s=>s.put({id,v:{...r.v,...x}}));await bao(c)},
  async delete(){await tx("kv","readwrite",s=>s.delete(id));await bao(c)}}},
 collection:c=>({onSnapshot(f){(nghe[c]=nghe[c]||[]).push(f);doc(c).then(l=>f({docs:l.map(v=>({data:()=>v}))}))}})};
const lay=async id=>{const r=await tx("blobs","readonly",s=>s.get(id));if(!r)throw new Error("ảnh không còn trong máy này");return r.blob};
const assets={async upload(b,id=rid()+rid()){await tx("blobs","readwrite",s=>s.put({id,blob:b}));return{id}}};
const u={};const url=id=>u[id]||(u[id]=lay(id).then(b=>URL.createObjectURL(b)).catch(()=>{delete u[id];return""}));
const luu=(data,filename)=>{const a=document.createElement("a");a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
/* Thư mục Drive trên máy (Chrome, Edge): ghi thẳng ảnh vào thư mục anh chọn */
const TM={co:"showDirectoryPicker"in window,lay:async()=>(await tx("kv","readonly",s=>s.get("thuMuc/"+S.shop)))?.v||null,
 dat:h=>tx("kv","readwrite",s=>h?s.put({id:"thuMuc/"+S.shop,v:h}):s.delete("thuMuc/"+S.shop)),
 async ghi(con,ten,b){const g=await TM.lay();if(!g)return false;const o={mode:"readwrite"};if(g.queryPermission&&await g.queryPermission(o)!=="granted"&&await g.requestPermission(o)!=="granted")return false;const d=await g.getDirectoryHandle(con,{create:true}),f=await(await d.getFileHandle(ten,{create:true})).createWritable();await f.write(b);await f.close();return true}};
const b64=b=>new Promise((ok,ko)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(b)});
return{db,assets,lay,url,luu,TM,b64,doc,downloads:{save:async o=>luu(o.data,o.filename)}}})();
const S={shop:"byn",ma:"",loc:"cho-duyet",lm:"nen"},SHOPS=[],db=XA.db,assets=XA.assets,downloads=XA.downloads;
let SP=[],MD=[],MU=[];
const rid=()=>Math.random().toString(36).slice(2,10);
const today=()=>{const d=new Date();return d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")};
const mine=a=>a.filter(x=>x.shop===S.shop);
// h(): dựng phần tử, tên lớp thêm "x-" để không đụng giao diện chung. H(): giữ nguyên tên lớp của Studio.
function taoEl(pre,t,a,k){const e=document.createElement(t);for(const[x,v]of Object.entries(a||{})){if(x==="class")e.className=pre?v.split(/\s+/).filter(Boolean).map(c=>pre+c).join(" "):v;else if(x.startsWith("on"))e.addEventListener(x.slice(2),v);else if(x==="src"&&String(v).startsWith("/_blob/"))XA.url(v.slice(7)).then(s=>{if(s)e.src=s});else if(v!==false&&v!=null)e.setAttribute(x,v===true?"":v)}for(const c of k.flat(9))if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e}
const h=(t,a={},...k)=>taoEl("x-",t,a,k),H=(t,a={},...k)=>taoEl("",t,a,k);
async function put(c,id,d){try{await db.doc(c+"/"+id).set(d);return true}catch(e){return false}}

/* Dựng Video — editor nhiều làn (Chữ, Phụ đề, Cảnh trám, Đồ hoạ, Zoom, Video, Âm thanh).
   Dùng chung IndexedDB "nhip-studio" với Studio ND94 (studio/). */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const IDB=(()=>{let dbp;const open=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('nhip-studio',1);r.onupgradeneeded=()=>{const d=r.result;['projects','blobs','kv'].forEach(s=>d.objectStoreNames.contains(s)||d.createObjectStore(s,{keyPath:'id'}))};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=async(s,m,f)=>{const d=await open();return new Promise((res,rej)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
 return{get:(s,k)=>tx(s,'readonly',st=>st.get(k)),put:(s,v)=>tx(s,'readwrite',st=>st.put(v)),del:(s,k)=>tx(s,'readwrite',st=>st.delete(k)),all:s=>tx(s,'readonly',st=>st.getAll())}})();
const KV={async get(k,d){const r=await IDB.get('kv',k).catch(()=>null);return r?r.v:d}};

/* ---------- icon ---------- */
const IC={text:'<path d="M5 7V4h14v3M12 4v16M9 20h6"/>',zoom:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8v6M8 11h6"/>',broll:'<rect x="3" y="5" width="18" height="6" rx="1.5"/><rect x="3" y="13" width="18" height="6" rx="1.5"/>',gfx:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><circle cx="16.5" cy="7.5" r="3.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M13 20l3.5-6 3.5 6z"/>',audio:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',filter:'<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r="1.2"/><circle cx="14" cy="9" r="1.2"/><circle cx="15.5" cy="13" r="1.2"/>',brand:'<path d="M12 3a9 9 0 100 18c1 0 1.5-.7 1.5-1.5 0-1.2-1-1.5-1-2.5s.8-1.5 2-1.5H17a4 4 0 004-4c0-4.4-4-8.5-9-8.5z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="11" cy="7.5" r="1.2"/><circle cx="15.5" cy="8" r="1.2"/>',mine:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',sub:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 14h4M13 14h4M7 10h10"/>',video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',split:'<path d="M12 3v18M7 8H4v8h3M17 8h3v8h-3"/>',trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',undo:'<path d="M9 7L4 12l5 5M4 12h11a5 5 0 010 10h-2" transform="translate(0 -3)"/>',redo:'<path d="M15 7l5 5-5 5M20 12H9a5 5 0 000 10h2" transform="translate(0 -3)"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',dl:'<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',side:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M10 5v14"/>',lib:'<rect x="4" y="4" width="6" height="16" rx="1.5"/><rect x="14" y="4" width="6" height="16" rx="1.5"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',back:'<path d="M15 5l-7 7 7 7"/>',face:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2M9 9.8v.4M15 9.8v.4"/>',cut:'<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 17M8 15.5L20 7"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]||''}</svg>`;
const paint=(r=document)=>r.querySelectorAll('[data-ic]').forEach(e=>{if(!e.dataset.d){e.insertAdjacentHTML('afterbegin',ic(e.dataset.ic));e.dataset.d=1}});

/* ---------- hằng số ---------- */
const RATIOS={'9:16':[9,16],'16:9':[16,9],'1:1':[1,1],'4:5':[4,5]};
const BT=window.Beauty,FILTERS=Object.fromEntries(Object.entries(BT.LOOKS).map(([k,f])=>[k,{n:f.n,g:f.g,css:BT.cssOf(k)}]));
const FONTS=['Be Vietnam Pro','Montserrat','Oswald','Playfair Display','Dancing Script'];
const COLORS=['#ffffff','#000000','#ffe14d','#d7ff3a','#ff4d6a','#19e3cf','#6d4cff','#ff8a1f','#ff8fb8'];
const BGS=['','rgba(0,0,0,.62)','#000000','#ffffff','#e11d48','#d7ff3a','#ffe14d','#6d4cff'];
const LANES=[['text','Chữ','text'],['sub','Phụ đề','sub'],['broll','Cảnh trám','broll'],['gfx','Đồ hoạ','gfx'],['zoom','Zoom','zoom'],['video','Video','video'],['audio','Âm thanh','audio']];
// mẫu chữ (Văn bản → Chữ)
const TXT=[
 {n:'Tiêu đề lớn',d:'Tiêu đề 2 dòng trên đầu, gradient, bật vào',o:{text:'Tiêu đề video',y:.2,size:78,stroke:true,anim:'pop',grad:1}},
 {n:'Số 3D',d:'Con số cực lớn giữa khung',o:{text:'20',y:.42,size:200,stroke:true,anim:'pop',grad:1,font:'Montserrat'}},
 {n:'Câu hỏi',d:'Hộp trắng chữ đen, hỏi người xem',o:{text:'Tại sao bạn chưa thử?',y:.5,size:50,stroke:false,bg:'#ffffff',color:'#111111',anim:'pop'}},
 {n:'Nhấn từ khoá',d:'Từ khoá vàng bật lớn đúng lúc nói',o:{text:'GIẢM 50%',y:.45,size:104,stroke:true,anim:'pop',grad:1}},
 {n:'Tiêu đề mục',d:'"Bước 1" nhỏ trên, chữ đậm dưới',o:{text:'Bước 1\nChọn đúng size',y:.24,size:60,stroke:true,anim:'pop'}},
 {n:'Danh sách',d:'Danh sách 3 dòng căn giữa',o:{text:'✓ Vải mát\n✓ Form chuẩn\n✓ Giá tốt',y:.55,size:52,stroke:false,bg:'rgba(0,0,0,.62)'}},
 {n:'Kêu gọi',d:'Nền màu nhấn, cuối video',o:{text:'Inbox để giữ size',y:.62,size:46,stroke:false,bg:'@acc',color:'#111111',anim:'pop'}},
 {n:'Chữ viết tay',d:'Chữ mềm cho vlog, mẹ & bé',o:{text:'Một ngày của nhà mình',y:.22,size:70,stroke:true,font:'Dancing Script'}},
];
const GFX=[
 {n:'🔥',o:{text:'🔥',size:120,stroke:false}},{n:'✨',o:{text:'✨',size:110,stroke:false}},{n:'👉',o:{text:'👉',size:110,stroke:false}},{n:'❤️',o:{text:'❤️',size:110,stroke:false}},{n:'✅',o:{text:'✅',size:100,stroke:false}},{n:'⭐',o:{text:'⭐',size:100,stroke:false}},
 {n:'Nhãn giá',o:{text:'-50%',size:70,stroke:false,bg:'#e11d48',color:'#ffffff',font:'Oswald',anim:'pop'}},
 {n:'Mũi tên xuống',o:{text:'⬇',size:120,stroke:true,color:'#ffe14d',anim:'pop'}},
 {n:'Khung viền',o:{text:'',shape:'frame',size:60,color:'#d7ff3a',w:.82,h:.5}},
 {n:'Thanh tên',o:{text:'Nghĩa Duyên · Founder',shape:'bar',size:40,stroke:false,color:'#111111',bg:'#d7ff3a',y:.82}},
];
const ZOOMS=[{n:'Zoom cắt 12%',s:1.12,m:'cut'},{n:'Zoom cắt 20%',s:1.2,m:'cut'},{n:'Zoom cắt 30%',s:1.3,m:'cut'},{n:'Zoom chậm vào',s:1.18,m:'slow'},{n:'Zoom ra',s:1.2,m:'out'}];
const SUBST={stroke:{n:'Viền đen',o:{stroke:true,bg:'',color:'#ffffff'}},box:{n:'Hộp đen mờ',o:{stroke:false,bg:'rgba(0,0,0,.62)',color:'#ffffff'}},accent:{n:'Nền màu nhấn',o:{stroke:false,bg:'@acc',color:'#111111'}},yellow:{n:'Chữ vàng',o:{stroke:true,bg:'',color:'#ffe14d'}}};

/* ---------- trạng thái ---------- */
const S={ratio:'9:16',q:720,lite:false,media:[],clips:[],items:[],zooms:[],music:[],t:0,playing:false,sel:null,Z:60,main:0,total:0,tab:'text',sub:'chu',fsub:'loc',bsub:'ai',cmp:'',split:.5,tool:'',toolR:.09,brand:null,fx:{trans:'none',tdur:.3}};
let uid=1;const nid=()=>uid++;
const M=i=>S.media.find(m=>m.id===i);
const cv=$('#cv'),ctx=cv.getContext('2d'),tl=$('#tl'),tlin=$('#tlin');
let exporting=false;
const supF=(()=>{try{ctx.filter='blur(1px)';const ok=ctx.filter==='blur(1px)';ctx.filter='none';return ok}catch(e){return false}})();
const ACC=()=>S.brand?S.brand.grad[S.brand.grad.length-1]:'#d7ff3a';
const GRAD=()=>S.brand?S.brand.grad:['#f4ff9a','#b6f01f'];
let toastT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)};

/* ---------- lịch sử ---------- */
const undoS=[],redoS=[];
const snap=()=>JSON.stringify({ratio:S.ratio,clips:S.clips,items:S.items.map(({bb,_r,...r})=>r),zooms:S.zooms.map(({_r,...r})=>r),music:S.music.map(({_r,...r})=>r),fx:S.fx});
function commit(){undoS.push(snap());if(undoS.length>80)undoS.shift();redoS.length=0;updUR()}
function restore(s){const o=JSON.parse(s);Object.assign(S,o);S.sel=null;sizeCanvas();refresh()}
const doUndo=()=>{if(!undoS.length)return;redoS.push(snap());restore(undoS.pop());updUR()};
const doRedo=()=>{if(!redoS.length)return;undoS.push(snap());restore(redoS.pop());updUR()};
const updUR=()=>{$('#bUndo').disabled=!undoS.length;$('#bRedo').disabled=!redoS.length};

/* ---------- mô hình ---------- */
const clen=c=>c.type==='image'?c.dur:(c.out-c.in)/c.speed;
const mlen=m=>m.out-m.in;
function layout(){let x=0;for(const c of S.clips){c.start=x;x+=clen(c)}S.main=x;
 S.total=Math.max(x,0,...S.items.map(t=>t.start+t.dur),...S.zooms.map(z=>z.start+z.dur));if(!x&&S.music.length)S.total=Math.max(S.total,...S.music.map(m=>m.start+mlen(m)));
 S.t=clamp(S.t,0,S.total)}
function clipAt(t){for(const c of S.clips)if(t>=c.start&&t<c.start+clen(c))return c;return S.clips.length&&t>=S.main?S.clips[S.clips.length-1]:null}
const fmt=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=t-m*60;return m+':'+s.toFixed(1).padStart(4,'0')};
const fmt2=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=t-m*60;return String(m).padStart(2,'0')+':'+s.toFixed(1).padStart(4,'0')};
const sz=()=>{const[a,b]=RATIOS[S.ratio],q=S.lite&&!exporting?480:S.q,e=n=>Math.round(n/2)*2;return a<=b?[e(q),e(q*b/a)]:[e(q*a/b),e(q)]};
const uiScale=()=>Math.min(cv.width,cv.height)/720;
const findAny=sel=>{if(!sel)return null;const a=sel.k==='video'?S.clips:sel.k==='zoom'?S.zooms:sel.k==='audio'?S.music:S.items;return a.find(x=>x.id===sel.id)||null};
const selObj=()=>findAny(S.sel);

/* ---------- âm thanh ---------- */
let AC=null,master,dest;
function initAudio(){if(AC){AC.state==='suspended'&&AC.resume();return}
 try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.connect(AC.destination);dest=AC.createMediaStreamDestination();S.media.forEach(ensureNode);AC.resume()}catch(e){AC=null}}
function ensureNode(m){if(!AC||m.type==='image'||m.node)return;try{const s=AC.createMediaElementSource(m.el),g=AC.createGain();s.connect(g);g.connect(master);g.connect(dest);m.node=g}catch(e){}}
const setGain=(m,v)=>{if(m.node)m.node.gain.value=v;else m.el.volume=clamp(v,0,1)};

/* ---------- media ---------- */
function thumb(m){const v=m.el;const go=()=>{v.removeEventListener('seeked',go);const c=document.createElement('canvas');c.height=72;c.width=Math.round(72*(v.videoWidth/v.videoHeight||1));try{c.getContext('2d').drawImage(v,0,0,c.width,c.height);m.thumb=c.toDataURL('image/jpeg',.6);renderTL()}catch(e){}syncMedia(true)};
 v.addEventListener('seeked',go);v.currentTime=Math.min(.3,(v.duration||1)/3)}
async function mkMedia(f,type,name,id){const url=URL.createObjectURL(f);let el;
 if(type==='image'){el=new Image();el.src=url;await el.decode().catch(()=>{})}
 else{el=document.createElement(type==='video'?'video':'audio');el.preload='auto';el.playsInline=true;el.src=url;await new Promise(r=>{el.onloadedmetadata=r;el.onerror=r});$('#stash').appendChild(el);el.addEventListener('seeked',()=>!S.playing&&draw())}
 let dur=type==='image'?3:el.duration;if(!isFinite(dur)||!dur)dur=10;
 const m={id:id||nid(),type,name,url,el,dur};S.media.push(m);ensureNode(m);if(type==='video')thumb(m);else if(type==='image')m.thumb=url;return m}
const ftype=f=>f.type.startsWith('video')?'video':f.type.startsWith('image')?'image':f.type.startsWith('audio')?'audio':/\.(mp4|mov|m4v|webm)$/i.test(f.name)?'video':null;
async function storeBlob(m,f){try{await ensureProject();m.blobId='b'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await IDB.put('blobs',{id:m.blobId,blob:f})}catch(e){}}
async function addFiles(files,as){const newImg=[];
 for(let f of [...files]){try{f=await heicJpg(f)}catch(e){continue}let type=ftype(f);if(!type)continue;if(as==='music')type=type==='video'?'video':'audio';
  const m=await mkMedia(f,as==='music'&&type==='video'?'video':type,f.name);await storeBlob(m,f);commit();
  if(as==='music'||type==='audio')S.music.push({id:nid(),mid:m.id,start:S.main?clamp(S.t,0,Math.max(0,S.main-.5)):0,in:0,out:m.dur,vol:1});
  else if(as==='broll'){const d=m.type==='image'?3:Math.min(4,m.dur);S.items.push({id:nid(),kind:'broll',mid:m.id,in:0,start:S.t,dur:d,fit:'cover',vol:0});S.sel={k:'broll',id:S.items[S.items.length-1].id}}
  else{S.clips.push({id:nid(),mid:m.id,type,in:0,out:m.dur,dur:3,speed:1,filter:'none',vol:1,fit:'cover'});if(type==='image')newImg.push(S.clips[S.clips.length-1])}}
 if(newImg.length){layout();newImg.forEach((c,i)=>S.zooms.push({id:nid(),start:c.start,dur:clen(c),scale:1.12,mode:i%2?'out':'slow',auto:1}))}
 refresh()}

/* ---------- phát ---------- */
let last=0,onEnd=null;
function activeAudio(){const act=new Map();const c=clipAt(Math.min(S.t,Math.max(S.main-.001,0)));
 if(c&&c.type==='video'&&S.t<S.main+.001)act.set(M(c.mid),{tg:c.in+(Math.min(S.t,S.main)-c.start)*c.speed,rate:c.speed,vol:c.vol});
 for(const b of S.items)if(b.kind==='broll'&&S.t>=b.start&&S.t<b.start+b.dur){const m=M(b.mid);if(m&&m.type==='video')act.set(m,{tg:(b.in||0)+S.t-b.start,rate:1,vol:b.vol||0})}
 for(const m of S.music){if(S.t>=m.start&&S.t<m.start+mlen(m))act.set(M(m.mid),{tg:m.in+S.t-m.start,rate:1,vol:m.vol})}return act}
function syncMedia(force){const act=activeAudio();
 for(const md of S.media){if(md.type==='image')continue;const a=act.get(md);setGain(md,a?a.vol:0);
  if(!a){if(!md.el.paused)md.el.pause();continue}
  md.el.playbackRate=clamp(a.rate,.0625,16);
  if(S.playing){if(md.el.paused){md.el.currentTime=a.tg;md.el.play().catch(()=>{})}else if(Math.abs(md.el.currentTime-a.tg)>.3)md.el.currentTime=a.tg}
  else{if(!md.el.paused)md.el.pause();if(force&&Math.abs(md.el.currentTime-a.tg)>.02)md.el.currentTime=a.tg}}}
function play(){if(S.playing||!S.total)return;initAudio();if(S.t>=S.total-.05)S.t=0;S.playing=true;last=performance.now();syncMedia();$('#bPlay').textContent='Dừng';requestAnimationFrame(loop)}
function pause(){S.playing=false;S.media.forEach(m=>m.type!=='image'&&!m.el.paused&&m.el.pause());$('#bPlay').textContent='Phát'}
function loop(){if(!S.playing)return;const n=performance.now();S.t+=(n-last)/1000;last=n;
 if(S.t>=S.total){S.t=S.total;pause();draw();updTime();const f=onEnd;onEnd=null;f&&f();return}
 syncMedia();draw();updTime();requestAnimationFrame(loop)}
function seek(t){S.t=clamp(t,0,S.total);if(S.playing)pause();syncMedia(true);draw();updTime()}

/* ---------- vẽ ---------- */
function sizeCanvas(){const[W,H]=sz();cv.width=W;cv.height=H;fitCanvas();$('#bRatio').textContent=S.ratio}
function fitCanvas(){const st=$('#stage'),aw=st.clientWidth-16,ah=st.clientHeight-12;if(aw<=0||ah<=0)return;const k=Math.min(aw/cv.width,ah/cv.height);cv.style.width=Math.floor(cv.width*k)+'px';cv.style.height=Math.floor(cv.height*k)+'px'}
function wrap(text,maxW){const out=[];for(const p of String(text).split('\n')){let l='';for(const w of p.split(/\s+/)){const t=l?l+' '+w:w;if(ctx.measureText(t).width>maxW&&l){out.push(l);l=w}else l=t}out.push(l)}return out}
function zoomAt(t){let z=1;for(const s of S.zooms){if(t<s.start||t>=s.start+s.dur)continue;const p=(t-s.start)/s.dur;z*=s.mode==='slow'?1+(s.scale-1)*p:s.mode==='out'?s.scale-(s.scale-1)*p:s.scale}return z}
function drawMedia(m,W,H,fit,c,z){const el=m.el,img=m.type==='image',sw=img?el.naturalWidth:el.videoWidth,sh=img?el.naturalHeight:el.videoHeight;if(!sw||!sh||(!img&&el.readyState<2))return null;
 const k=(fit==='contain'?Math.min:Math.max)(W/sw,H/sh),dw=sw*k*z,dh=sh*k*z,x=(W-dw)/2,y=(H-dh)/2,F=FILTERS[c.filter]||FILTERS.none;
 if(fit==='contain'){const k2=Math.max(W/sw,H/sh);if(supF)ctx.filter='blur(24px) brightness(.6)';ctx.drawImage(el,(W-sw*k2)/2,(H-sh*k2)/2,sw*k2,sh*k2);ctx.filter='none'}
 const orig=S.cmp==='orig'&&!exporting;let out=null;
 if(!orig&&BT.active(c))out=BT.render({el,image:img,sw,sh,mw:sw*k*(img?1.25:1),mh:sh*k*(img?1.25:1),c,smp:m.trk?BT.sample(m.trk,img?0:el.currentTime):null,fallback:m.trkErr,noShape:S.tool==='spot',t:img?0:el.currentTime});
 if(out)ctx.drawImage(out,x,y,dw,dh);
 else{if(!orig&&supF&&F.css!=='none')ctx.filter=F.css;ctx.drawImage(el,x,y,dw,dh);if(supF)ctx.filter='none'}
 return{x,y,dw,dh,sw,sh}}
function splitView(m,W,H,fit,z){const X=W*S.split,q=S.cmp;ctx.save();ctx.beginPath();ctx.rect(0,0,X,H);ctx.clip();S.cmp='orig';drawMedia(m,W,H,fit,{filter:'none'},z);S.cmp=q;ctx.restore();
 const u=uiScale();ctx.save();ctx.fillStyle='#fff';ctx.fillRect(X-1.5*u,0,3*u,H);ctx.font=`700 ${22*u}px "Be Vietnam Pro",system-ui`;ctx.textBaseline='top';ctx.shadowColor='#000';ctx.shadowBlur=6*u;ctx.textAlign='right';ctx.fillText('Trước',X-12*u,14*u);ctx.textAlign='left';ctx.fillText('Sau',X+12*u,14*u);ctx.restore()}
function col(v){return v==='@acc'?ACC():v}
function drawItem(t,W,H,sc){t.bb=null;if(S.t<t.start||S.t>t.start+t.dur)return;
 const ap=t.anim==='pop'?Math.min(1,(S.t-t.start)/.22):1,cx=t.x*W;let cy=t.y*H;ctx.save();
 const el=S.t-t.start;if(t.anim==='slide'&&el<.3){const q=1-Math.pow(1-el/.3,3);cy+=H*.08*(1-q);ctx.globalAlpha=q}
 if(t.anim==='bounce'&&el<.5){const q=el/.5,k=1+Math.sin(q*Math.PI*3)*.18*(1-q);ctx.translate(cx,cy);ctx.scale(k,k);ctx.translate(-cx,-cy)}
 if(ap<1){const k=.6+.4*(1-Math.pow(1-ap,3));ctx.globalAlpha=Math.min(1,ap*1.6);ctx.translate(cx,cy);ctx.scale(k,k);ctx.translate(-cx,-cy)}
 if(t.shape==='frame'){const w=(t.w||.8)*W,h=(t.h||.5)*H;ctx.lineWidth=Math.max(4,10*sc);ctx.strokeStyle=col(t.color);ctx.beginPath();ctx.roundRect?ctx.roundRect(cx-w/2,cy-h/2,w,h,24*sc):ctx.rect(cx-w/2,cy-h/2,w,h);ctx.stroke();t.bb=[cx-w/2,cy-h/2,w,h];ctx.restore();return}
 if(!String(t.text).trim()){ctx.restore();return}
 if(t.anim==='type'){const n=Math.floor(String(t.text).length*Math.min(1,el/Math.min(1.2,t.dur*.6)));if(n<1){ctx.restore();return}t={...t,text:String(t.text).slice(0,n)}}
 const fs=t.size*sc;ctx.font=`${t.font==='Be Vietnam Pro'?800:700} ${fs}px "${t.font}",system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
 const lines=wrap(t.text,W*.88),lh=fs*1.22,h=lines.length*lh,w=Math.max(...lines.map(l=>ctx.measureText(l).width)),pad=fs*.32;
 t.bb=t.shape==='bar'?[W*.06,cy-h/2-pad,W*.88,h+pad*2]:[cx-w/2-pad,cy-h/2-pad,w+pad*2,h+pad*2];
 if(t.bg){ctx.fillStyle=col(t.bg);ctx.beginPath();ctx.roundRect?ctx.roundRect(...t.bb,fs*.25):ctx.rect(...t.bb);ctx.fill()}
 let fill=col(t.color);if(t.grad){const g=Array.isArray(t.grad)?t.grad:GRAD();fill=ctx.createLinearGradient(0,cy-h/2,0,cy+h/2);g.forEach((c,i)=>fill.addColorStop(i/Math.max(1,g.length-1),c))}
 lines.forEach((l,i)=>{const y=cy-h/2+lh*(i+.5);if(t.stroke){ctx.lineWidth=fs*.16;ctx.strokeStyle='#000';ctx.lineJoin='round';ctx.strokeText(l,cx,y)}ctx.fillStyle=fill;ctx.fillText(l,cx,y)});
 ctx.restore()}
const TRANS={none:'Không',flash:'Loé sáng',dip:'Chớp đen',zoom:'Zoom giật',shake:'Rung',whip:'Lướt nhanh',spin:'Xoay nhẹ'};
function transAt(t){const fx=S.fx||{};if(!fx.trans||fx.trans==='none')return null;const td=fx.tdur||.3;let best=null;
 for(let i=1;i<S.clips.length;i++){const b=S.clips[i].start,d=Math.abs(t-b);if(d<td&&(!best||d<best.d))best={d,p:1-d/td,after:t>=b}}return best}
function draw(){const W=cv.width,H=cv.height;ctx.globalAlpha=1;if(supF)ctx.filter='none';ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
 const c=S.t<S.main+.001?clipAt(Math.min(S.t,Math.max(S.main-.001,0))):null,tr=c&&transAt(S.t),ty=tr&&S.fx.trans;
 if(c){const m=M(c.mid);let z=(c.zoom||1)*zoomAt(S.t);if(ty==='zoom')z*=1+.22*tr.p*tr.p;ctx.save();
  if(ty==='shake'){const a=tr.p;ctx.translate(Math.sin(S.t*97)*W*.03*a,Math.cos(S.t*71)*H*.02*a)}
  if(ty==='whip'){ctx.translate((tr.after?1:-1)*W*.45*tr.p*tr.p,0)}
  if(ty==='spin'){ctx.translate(W/2,H/2);ctx.rotate((tr.after?-1:1)*.12*tr.p*tr.p);ctx.scale(1+.15*tr.p,1+.15*tr.p);ctx.translate(-W/2,-H/2)}
  S.geo=m?drawMedia(m,W,H,c.fit,c,z):null;if(m&&S.cmp==='split'&&!exporting)splitView(m,W,H,c.fit,z);ctx.restore();
  if(ty==='flash'||ty==='dip'||ty==='whip'){ctx.save();ctx.globalAlpha=ty==='whip'?.35*tr.p:Math.min(1,tr.p*1.15);ctx.fillStyle=ty==='dip'?'#000':'#fff';ctx.fillRect(0,0,W,H);ctx.restore()}}
 for(const b of S.items)if(b.kind==='broll'&&S.t>=b.start&&S.t<b.start+b.dur){const m=M(b.mid);m&&drawMedia(m,W,H,b.fit||'cover',b,1)}
 const sc=uiScale();for(const k of['gfx','text','sub'])for(const t of S.items)if(t.kind===k)drawItem(t,W,H,sc);
 if(!exporting&&S.sel){const o=selObj();if(o&&o.bb){ctx.save();ctx.setLineDash([10,8]);ctx.lineWidth=3;ctx.strokeStyle='#d7ff3a';ctx.strokeRect(...o.bb);ctx.restore()}}}
function updTime(){$('#time').textContent=fmt(S.t)+' / '+fmt(S.total);$('#tbTime').innerHTML=`${fmt2(S.t)}<span style="color:var(--mut);font-weight:500"> / ${fmt2(S.total)}</span>`;placePH()}

/* ---------- timeline nhiều làn ---------- */
const PAD=10;
const laneOf=(k,o)=>k==='video'?S.clips:k==='zoom'?S.zooms:k==='audio'?S.music:S.items.filter(x=>x.kind===k);
const spanOf=(k,o)=>k==='video'?[o.start,clen(o)]:k==='audio'?[o.start,mlen(o)]:[o.start,o.dur];
function labelOf(k,o){if(k==='video')return(o.speed!==1?'x'+o.speed+' · ':'')+clen(o).toFixed(1)+'s';if(k==='zoom')return(o.mode==='slow'?'Zoom chậm ':o.mode==='out'?'Zoom ra ':'Zoom cắt ')+Math.round((o.scale-1)*100)+'%';if(k==='audio'){const m=M(o.mid);return'♪ '+(m?m.name:'')}if(k==='broll'){const m=M(o.mid);return m?m.name:'Cảnh trám'}return(o.shape==='frame'?'Khung viền':String(o.text||'').replace(/\n/g,' '))||'(trống)'}
const LH=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lh'))||20;
function renderTL(){const Z=S.Z,lh=LH(),W=Math.max(tl.clientWidth,S.total*Z+PAD*2+120);tlin.style.width=W+'px';
 const rl=$('#ruler');let h='';const step=Z>=120?1:Z>=50?2:Z>=22?5:10;for(let s=0;s<=S.total+step*2;s+=step)h+=`<i style="left:${PAD+s*Z}px">${fmt2(s).slice(0,5)}</i>`;rl.innerHTML=h;
 let lanesH='',labs='';const sk=S.sel&&S.sel.k;
 for(const[k,name,icn]of LANES){const arr=laneOf(k).slice().sort((a,b)=>spanOf(k,a)[0]-spanOf(k,b)[0]);const rows=[];
  if(k!=='video')for(const o of arr){const[s,d]=spanOf(k,o);let r=rows.findIndex(e=>e<=s+.001);if(r<0){r=rows.length;rows.push(0)}rows[r]=s+d;o._r=r}
  const n=Math.max(1,rows.length),hh=k==='video'?Math.max(40,lh*2):n*lh+4;
  labs+=`<div class="${sk===k?'on':''}" style="height:${hh+1}px">${ic(icn)}${name}</div>`;
  lanesH+=`<div class="lane" data-lane="${k}" style="height:${hh+1}px">`+arr.map(o=>{const[s,d]=spanOf(k,o),m=k==='video'?M(o.mid):null;
   const st=k==='video'?`top:2px;height:${hh-4}px;background-image:${m&&m.thumb?`url(${m.thumb})`:'none'}`:`top:${2+(o._r||0)*lh}px`;
   return`<div class="blk ${k} ${S.sel&&S.sel.k===k&&S.sel.id===o.id?'on':''}" data-k="${k}" data-id="${o.id}" style="left:${PAD+s*Z}px;width:${Math.max(d*Z,10)}px;${st}"><div class="h l"></div><span>${esc(labelOf(k,o))}</span><div class="h r"></div></div>`}).join('')+'</div>'}
 $('#lanes').innerHTML=lanesH;$('#labels').innerHTML=labs;placePH()}
function placePH(){$('#ph').style.left=(PAD+S.t*S.Z)+'px';if(S.playing){const x=PAD+S.t*S.Z;if(x>tl.scrollLeft+tl.clientWidth-40||x<tl.scrollLeft)tl.scrollLeft=x-40}}
function zoomTo(z,keep){S.Z=clamp(z,8,240);$('#zoomR').value=S.Z;renderTL();if(keep!==false)tl.scrollLeft=Math.max(0,PAD+S.t*S.Z-tl.clientWidth/2)}
function fitTL(){zoomTo((tl.clientWidth-PAD*2-20)/Math.max(1,S.total),false);tl.scrollLeft=0}
const xToT=x=>clamp((x+tl.scrollLeft-tl.getBoundingClientRect().left-PAD)/S.Z,0,S.total);
function select(k,id){S.sel=k?{k,id}:null;$$('.blk').forEach(b=>b.classList.toggle('on',!!S.sel&&b.dataset.k===k&&+b.dataset.id===id));$$('#labels div').forEach((d,i)=>d.classList.toggle('on',LANES[i][0]===k));renderPane();draw()}
function drag(e,onMove,onEnd){const x0=e.clientX;let moved=false;
 const mv=ev=>{const dx=ev.clientX-x0;if(!moved&&Math.abs(dx)<4)return;if(!moved){moved=true;commit()}onMove(dx)};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(moved){layout();renderTL();updTime();syncMedia(true);draw();renderPane()}onEnd&&onEnd(moved)};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
tlin.addEventListener('pointerdown',e=>{const b=e.target.closest('.blk');
 if(!b){if(e.target.closest('#ruler')||e.target.closest('.lane')){seek(xToT(e.clientX));if(!e.target.closest('#ruler'))select(null);
   if(e.pointerType==='mouse'){const mv=ev=>seek(xToT(ev.clientX)),up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)}}return}
 const k=b.dataset.k,id=+b.dataset.id,o=laneOf(k).find(x=>x.id===id);if(!o)return;select(k,id);
 const Z=S.Z,side=e.target.classList.contains('h')?(e.target.classList.contains('l')?'l':'r'):null;
 if(side){e.preventDefault();e.stopPropagation();const s0=o.start,d0=o.dur,i0=o.in,o0=o.out,md=o.mid?M(o.mid):null;
  drag(e,dx=>{const ds=dx/Z;
   if(k==='video'&&o.type==='video'){if(side==='l')o.in=clamp(i0+ds*o.speed,0,o0-.2*o.speed);else o.out=clamp(o0+ds*o.speed,i0+.2*o.speed,md.dur)}
   else if(k==='video')o.dur=Math.max(.3,side==='l'?d0-ds:d0+ds);
   else if(k==='audio'){if(side==='l'){const n=clamp(ds,-Math.min(s0,i0),o0-i0-.2);o.start=s0+n;o.in=i0+n}else o.out=clamp(o0+ds,i0+.2,md.dur)}
   else{if(side==='l'){const n=clamp(ds,-s0,d0-.2);o.start=s0+n;o.dur=d0-n;if(k==='broll'&&o.in!=null)o.in=Math.max(0,(i0||0)+n)}else o.dur=Math.max(.2,d0+ds)}
   layout();renderTL()});return}
 if(e.pointerType!=='mouse')return;e.preventDefault();
 if(k==='video'){const idx0=S.clips.indexOf(o);drag(e,dx=>{const tg=clamp(Math.round(idx0+dx/(clen(o)*Z)),0,S.clips.length-1),cur=S.clips.indexOf(o);if(tg!==cur){S.clips.splice(cur,1);S.clips.splice(tg,0,o);layout();renderTL()}})}
 else{const s0=o.start;drag(e,dx=>{o.start=Math.max(0,s0+dx/Z);layout();renderTL()})}});
tl.addEventListener('scroll',()=>{$('#labels').scrollTop=tl.scrollTop},{passive:true});
tl.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoomTo(S.Z*(e.deltaY<0?1.15:1/1.15))}},{passive:false});

/* ---------- thao tác ---------- */
function split(){let o=selObj(),k=S.sel&&S.sel.k;if(!o||k==='zoom'&&false){o=clipAt(S.t);k='video'}if(!o)return;const t=S.t;
 if(k==='video'){const off=t-o.start;if(off<.1||off>clen(o)-.1)return toast('Đưa kim tới giữa đoạn để tách');commit();const b={...o,id:nid()};
  if(o.type==='video'){const so=off*o.speed;b.in=o.in+so;o.out=o.in+so}else{b.dur=o.dur-off;o.dur=off}S.clips.splice(S.clips.indexOf(o)+1,0,b);S.sel={k,id:b.id}}
 else if(k==='audio'){const off=t-o.start;if(off<.1||off>mlen(o)-.1)return;commit();const b={...o,id:nid(),start:t,in:o.in+off};o.out=o.in+off;S.music.push(b);S.sel={k,id:b.id}}
 else{const off=t-o.start;if(off<.1||off>o.dur-.1)return;commit();const b={...o,id:nid(),start:t,dur:o.dur-off};if(k==='broll')b.in=(o.in||0)+off;o.dur=off;(k==='zoom'?S.zooms:S.items).push(b);S.sel={k,id:b.id}}
 refresh()}
function del(){const o=selObj();if(!o)return;commit();const k=S.sel.k,a=k==='video'?S.clips:k==='zoom'?S.zooms:k==='audio'?S.music:S.items;a.splice(a.indexOf(o),1);S.sel=null;refresh()}
function addItem(kind,o){commit();const base={id:nid(),kind,start:S.t,dur:kind==='sub'?2:3,x:.5,y:kind==='sub'?.76:kind==='gfx'?.4:.3,size:64,color:'#ffffff',bg:'',font:S.brand&&kind!=='sub'?S.brand.tFont:'Be Vietnam Pro',stroke:true};
 const it=Object.assign(base,o);if(it.grad===1)it.grad=GRAD().slice();if(it.grad)it.color=GRAD().slice(-1)[0];if(!S.total)S.total=it.dur;if(it.start+it.dur>S.total&&S.main)it.start=Math.max(0,S.total-it.dur);
 S.items.push(it);S.sel={k:kind,id:it.id};refresh();if(document.fonts)document.fonts.load(`800 40px "${it.font}"`).then(draw)}
function addZoom(p){commit();const z={id:nid(),start:S.t,dur:2,scale:p.s,mode:p.m};S.zooms.push(z);S.sel={k:'zoom',id:z.id};refresh()}

/* ---------- bảng bên trái ---------- */
const TABS=[['text','Văn bản','text'],['zoom','Zoom','zoom'],['broll','Cảnh trám','broll'],['gfx','Đồ hoạ','gfx'],['audio','Âm thanh','audio'],['filter','Bộ lọc','filter'],['beauty','Làm đẹp','face'],['brand','Thương hiệu','brand'],['mine','Kho của tôi','mine']];
function cnt(k){return k==='text'?S.items.filter(x=>x.kind==='text'||x.kind==='sub').length:k==='zoom'?S.zooms.length:k==='broll'?S.items.filter(x=>x.kind==='broll').length:k==='gfx'?S.items.filter(x=>x.kind==='gfx').length:k==='audio'?S.music.length:k==='mine'?S.media.length:0}
function renderTabs(){$('#tabs').innerHTML=TABS.map(([k,n,i])=>{const c=cnt(k);return`<button class="${S.tab===k?'on':''}" data-tab="${k}">${ic(i)}${n}${c?`<sup>${c}</sup>`:''}</button>`}).join('')}
const H=(s)=>{const d=document.createElement('div');d.innerHTML=s;return d};
function renderPane(){renderTabs();$('#cmpBar').hidden=true;const o=selObj();const P=$('#pane');
 if(o&&!(S.tab==='text'&&S.sub==='cat'&&S.sel.k==='video')&&!((S.tab==='filter'||S.tab==='beauty')&&(S.sel.k==='video'||S.sel.k==='broll'))){P.innerHTML=`<div class="pc" id="pc"></div>`;inspector(o,S.sel.k,$('#pc'));return}
 const f={text:pText,zoom:pZoom,broll:pBroll,gfx:pGfx,audio:pAudio,filter:pFilter,beauty:pBeauty,brand:pBrand,mine:pMine}[S.tab];P.innerHTML='';f(P)}
const itemsOf=k=>S.items.filter(x=>x.kind===k).sort((a,b)=>a.start-b.start);
function listHtml(arr,k,lab){return arr.length?`<div class="list">${arr.map(o=>`<div class="it ${S.sel&&S.sel.id===o.id&&S.sel.k===k?'on':''}" data-pick="${k}:${o.id}"><span class="tx">${esc(lab?lab(o):labelOf(k,o))}</span><small>${fmt(o.start)}</small></div>`).join('')}</div>`:'<div class="empty">Chưa có mục nào.</div>'}
function txtCard(p,kind){const o=p.o,g=GRAD(),font=o.font||(S.brand?S.brand.tFont:'Be Vietnam Pro'),bg=o.bg?col(o.bg):'';
 const st=`font-family:'${font}';font-size:${Math.min(28,(o.size||60)/3.2)}px;${o.grad?`background:linear-gradient(${g.join(',')});-webkit-background-clip:text;background-clip:text;color:transparent;`:`color:${col(o.color||'#fff')};`}${bg?`background-color:${bg};padding:3px 6px;border-radius:5px;`:''}${o.stroke&&!o.grad?'text-shadow:0 0 3px #000,0 0 3px #000;':''}white-space:pre-line`;
 return`<button class="pv" data-add="${kind}" data-i="${(kind==='gfx'?GFX:TXT).indexOf(p)}"><div class="im">${o.shape==='frame'?`<div style="width:70%;height:50%;border:3px solid ${col(o.color)};border-radius:8px"></div>`:`<span style="${st}">${esc(o.text||p.n)}</span>`}</div><b>${esc(p.n)}</b>${p.d?`<small>${esc(p.d)}</small>`:'<small></small>'}</button>`}
function pText(P){const subs=itemsOf('sub'),texts=itemsOf('text');
 P.innerHTML=`<div class="sub">${[['chu','Chữ',texts.length],['phude','Phụ đề',subs.length],['cat','Cắt',Math.max(0,S.clips.length-1)]].map(([k,n,c])=>`<button class="${S.sub===k?'on':''}" data-sub="${k}">${n}<i>${c||''}</i></button>`).join('')}</div><div class="pc" id="pc"></div>`;const pc=$('#pc');
 if(S.sub==='chu'){pc.innerHTML=`<div class="row" style="margin-top:0"><input class="in" id="tq" placeholder="Tìm..." style="flex:1"><button class="btn sm" data-addblank="text">Thêm chữ</button></div><div class="lbl">Mẫu có sẵn${S.brand?' · '+esc(S.brand.name):''}</div><div class="grid" id="tg">${TXT.map(p=>txtCard(p,'text')).join('')}</div><div class="lbl">Chữ trong video</div>${listHtml(texts,'text')}`;
  $('#tq').oninput=e=>{const q=e.target.value.toLowerCase();$('#tg').innerHTML=TXT.filter(p=>(p.n+p.d).toLowerCase().includes(q)).map(p=>txtCard(p,'text')).join('')}}
 else if(S.sub==='phude'){pc.innerHTML=`<div class="lbl">Tạo phụ đề từ lời thoại</div><textarea class="in" id="trs" rows="4" placeholder="Dán lời thoại (kịch bản) vào đây — app chia dòng và khớp thời gian theo các đoạn đang có trên timeline"></textarea>
  <div class="row"><button class="btn sm pri" id="mkSub">Tạo phụ đề</button><button class="btn sm" id="ldTxt">Chọn file .txt / .srt</button>${subs.length?'<button class="btn sm gh" id="clrSub" style="color:var(--red)">Xoá hết phụ đề</button>':''}</div>
  <div class="lbl">Kiểu phụ đề (áp dụng tất cả)</div><div class="row">${Object.entries(SUBST).map(([k,v])=>`<button class="chip" data-subst="${k}">${v.n}</button>`).join('')}</div>
  <div class="row"><span class="note" style="min-width:60px">Cỡ chữ</span><input type="range" min="28" max="80" value="${subs[0]?subs[0].size:50}" id="subSz"></div><div class="row"><span class="note" style="min-width:60px">Vị trí</span><input type="range" min=".5" max=".92" step=".01" value="${subs[0]?subs[0].y:.76}" id="subY"></div>
  <div class="lbl">${subs.length} dòng phụ đề — sửa chữ sai trực tiếp</div><div class="list">${subs.map(o=>`<div class="it ${S.sel&&S.sel.id===o.id?'on':''}"><small data-seek="${o.start}">${fmt(o.start)}</small><input data-subedit="${o.id}" value="${esc(o.text)}"></div>`).join('')||'<div class="empty">Chưa có phụ đề.</div>'}</div>`;
  $('#mkSub').onclick=()=>makeSubs($('#trs').value);$('#ldTxt').onclick=()=>$('#fTxt').click();if($('#clrSub'))$('#clrSub').onclick=()=>{commit();S.items=S.items.filter(x=>x.kind!=='sub');refresh()};
  $('#subSz').onpointerdown=commit;$('#subSz').oninput=e=>{S.items.forEach(x=>x.kind==='sub'&&(x.size=+e.target.value));draw()};
  $('#subY').onpointerdown=commit;$('#subY').oninput=e=>{S.items.forEach(x=>x.kind==='sub'&&(x.y=+e.target.value));draw()};
  pc.querySelectorAll('[data-subedit]').forEach(i=>{i.onfocus=()=>{commit();const o=S.items.find(x=>x.id===+i.dataset.subedit);seek(o.start+.05)};i.oninput=()=>{const o=S.items.find(x=>x.id===+i.dataset.subedit);o.text=i.value;draw();renderTLsoon()}})}
 else{const vids=S.media.filter(m=>m.type==='video');pc.innerHTML=`<div class="lbl">Tự cắt</div><div class="row"><button class="btn sm pri" id="autoCut" ${vids.length?'':'disabled'}>${ic('cut')} Cắt chỗ vấp & khoảng lặng</button><select class="in" id="cutLv" style="width:auto"><option value="vua">Vừa</option><option value="nhieu">Mạnh</option></select></div><div class="note">Nghe âm thanh từng video gốc, bỏ đoạn im lặng và ngắt quãng. Chữ, phụ đề giữ nguyên vị trí thời gian.</div>
  <div class="lbl">${S.clips.length} đoạn video</div><div class="list">${S.clips.map((c,i)=>`<div class="it ${S.sel&&S.sel.k==='video'&&S.sel.id===c.id?'on':''}" data-pick="video:${c.id}"><div class="th" style="background-image:url(${(M(c.mid)||{}).thumb||''})"></div><span class="tx">Đoạn ${i+1} · ${c.type==='video'?fmt(c.in)+'–'+fmt(c.out):'ảnh'}</span><small>${clen(c).toFixed(1)}s</small><button class="ib" data-delclip="${c.id}">${ic('trash')}</button></div>`).join('')}</div>`;
  if($('#autoCut'))$('#autoCut').onclick=()=>autoCut($('#cutLv').value)}}
function pZoom(P){P.innerHTML=`<div class="pc"><div class="lbl">Thêm zoom tại kim</div><div class="grid">${ZOOMS.map((z,i)=>`<button class="pv" data-zoom="${i}"><div class="im"><span style="font-size:${12+(z.s-1)*60}px;color:#a9c6ff">${z.m==='cut'?'⤢':z.m==='slow'?'⇗':'⇙'} ${Math.round((z.s-1)*100)}%</span></div><b>${z.n}</b><small>${z.m==='cut'?'Phóng to tức thì (jump cut)':z.m==='slow'?'Từ từ phóng to':'Từ từ thu nhỏ'}</small></button>`).join('')}</div>
 <div class="row"><button class="btn sm" id="zAlt">Zoom xen kẽ mỗi đoạn</button><span class="note">Đoạn chẵn zoom 12%, tạo nhịp cho talking head</span></div><div class="lbl">Zoom trong video</div>${listHtml(S.zooms.slice().sort((a,b)=>a.start-b.start),'zoom')}</div>`;
 $('#zAlt').onclick=()=>{commit();S.zooms=S.zooms.filter(z=>!z.auto);S.clips.forEach((c,i)=>{if(i%2)S.zooms.push({id:nid(),start:c.start,dur:clen(c),scale:1.12,mode:'cut',auto:1})});refresh()}}
function pBroll(P){const br=itemsOf('broll');P.innerHTML=`<div class="pc"><div class="lbl">Cảnh trám (B-roll)</div><div class="note">Ảnh/video minh hoạ phủ lên video chính tại kim, tiếng gốc vẫn chạy bên dưới.</div><div class="row"><button class="btn sm pri" id="addBr">+ Thêm ảnh / video cảnh trám</button></div>
 ${S.media.length?`<div class="lbl">Dùng lại từ Kho của tôi</div><div class="grid">${S.media.filter(m=>m.type!=='audio').map(m=>`<button class="pv" data-brm="${m.id}"><div class="im" style="background:#000 url(${m.thumb||''}) center/cover"></div><b>${esc(m.name)}</b><small>${m.type==='video'?fmt(m.dur):'ảnh'}</small></button>`).join('')}</div>`:''}
 <div class="lbl">Cảnh trám trong video</div>${listHtml(br,'broll')}</div>`;$('#addBr').onclick=()=>$('#fBroll').click()}
function pGfx(P){P.innerHTML=`<div class="pc"><div class="lbl">Đồ hoạ có sẵn</div><div class="grid">${GFX.map(p=>txtCard(p,'gfx')).join('')}</div><div class="lbl">Đồ hoạ trong video</div>${listHtml(itemsOf('gfx'),'gfx')}</div>`}
const MUSIC_LINKS=[['Nhạc thịnh hành TikTok','https://ads.tiktok.com/business/creativecenter/inspiration/popular/music/pc/vi'],['Nhạc thương mại miễn phí TikTok','https://ads.tiktok.com/business/creativecenter/music/pc/vi'],['Nhạc trend trên CapCut','https://www.capcut.com/explore/tiktok-trending-music'],['Pixabay Music','https://pixabay.com/music/']];
function pAudio(P){const ov=S.clips.length?S.clips[0].vol:1;P.innerHTML=`<div class="pc"><div class="lbl">Tiếng video gốc (tất cả đoạn)</div><div class="row"><input type="range" min="0" max="2" step=".05" value="${ov}" id="ovol"><b id="ovl">${Math.round(ov*100)}%</b></div>
 <div class="lbl">Nhạc nền</div><div class="row"><button class="btn sm pri" id="addMu">+ Thêm nhạc / âm thanh</button></div><div class="note">Nhạc nền nên để 15–25% khi có giọng nói.</div>${listHtml(S.music,'audio')}
 <div class="lbl">Kho nhạc của tôi</div><div id="mlib" class="note">Đang tải…</div>
 <div class="lbl">Nhạc thịnh hành TikTok / CapCut</div><div class="row">${MUSIC_LINKS.map(([n,u])=>`<a class="chip" href="${u}" target="_blank" rel="noopener">${n} ↗</a>`).join('')}</div>
 <div class="note">TikTok và CapCut không cho tải nhạc ra ngoài. Cách đúng: chọn bài thịnh hành ngay trong TikTok lúc đăng (giữ được đề xuất). Muốn nhạc nằm sẵn trong video thì dùng nhạc thương mại miễn phí (Commercial Music Library, Pixabay) rồi thêm vào Kho nhạc ở Studio.</div></div>`;
 $('#addMu').onclick=()=>$('#fMusic').click();
 KV.get('musicLib',[]).then(L=>{const e=$('#mlib');if(!e)return;e.innerHTML=L.length?L.map((x,i)=>`<button class="chip" data-ml="${i}">♪ ${esc(x.name)}${x.mood?' · '+esc(x.mood):''}</button>`).join(' '):'Chưa có. Thêm nhạc ở Studio, Kho mẫu, Nhạc.';
  e.querySelectorAll('[data-ml]').forEach(b=>b.onclick=async()=>{const x=L[+b.dataset.ml],r=await IDB.get('blobs',x.blobId);if(!r)return toast('Không thấy file nhạc');const m=await mkMedia(r.blob,'audio',x.name);m.blobId=x.blobId;commit();S.music.push({id:nid(),mid:m.id,start:0,in:0,out:Math.min(m.dur,Math.max(1,S.total)),vol:S.clips.length?.2:1});refresh();toast('Đã thêm nhạc "'+x.name+'"')})});$('#ovol').onpointerdown=commit;$('#ovol').oninput=e=>{S.clips.forEach(c=>c.vol=+e.target.value);$('#ovl').textContent=Math.round(e.target.value*100)+'%';syncMedia()}}
/* ---------- bộ lọc, chỉnh màu, làm đẹp ---------- */
const tgt=()=>(S.sel&&(S.sel.k==='video'||S.sel.k==='broll')&&selObj())||clipAt(S.t);
const ADJ=[['br','Độ sáng',1],['ct','Tương phản',1],['hl','Vùng sáng',1],['sd','Vùng tối',1],['sa','Bão hoà',1],['vib','Tươi màu',1],['tmp','Nhiệt độ',1],['tint','Tông hồng',1],['shp','Làm nét'],['fade','Phai màu'],['vg','Tối góc'],['gr','Hạt phim']];
const BSUB=[['ai','AI chỉnh'],['da','Da'],['mat','Khuôn mặt'],['dang','Dáng'],['mau','Môi & má'],['tay','Chỉnh tay']];
const BSL={da:[['sm','Mịn da'],['wh','Trắng da'],['ev','Đều màu da'],['bl','Mờ mụn, thâm'],['ub','Mờ quầng thâm'],['eb','Sáng mắt'],['tw','Trắng răng']],
 mat:[['slim','Thon mặt'],['vl','Cằm V-line'],['chin','Cằm ngắn / dài',1],['fore','Trán thấp / cao',1],['eye','Mắt to'],['nose','Mũi thon'],['mouth','Miệng nhỏ / to',1],['head','Đầu nhỏ']],
 dang:[['thin','Thon người'],['waist','Thon eo'],['hip','Hông nhỏ / nở',1],['shd','Vai hẹp / rộng',1],['arm','Thon tay'],['leg','Thon chân'],['legl','Kéo dài chân']],
 mau:[['lip','Son môi'],['bls','Má hồng']]};
const sldr=(k,n,v,bi)=>`<label class="sld"><span>${n}</span><input type="range" min="${bi?-100:0}" max="100" value="${v||0}" data-sl="${k}" aria-label="${n}"><b data-slv="${k}">${v||0}</b></label>`;
const subNav=(L,cur,at)=>`<div class="sub">${L.map(([k,n])=>`<button class="${cur===k?'on':''}" data-${at}="${k}">${n}</button>`).join('')}</div>`;
const scope=()=>`<div class="row"><button class="btn sm" id="allClips">Áp cho tất cả đoạn</button><button class="btn sm gh" id="rst">Đặt lại</button></div>`;
// gắn thanh trượt: f là 'adj' hoặc 'bt' (luôn tạo object mới vì các đoạn sau khi tách dùng chung object cũ)
function bindSl(P,c,f){P.querySelectorAll('[data-sl]').forEach(r=>{let on=false;const go=()=>{if(!on){commit();on=true}const k=r.dataset.sl,v=+r.value;c[f]={...c[f],[k]:v};if(!v)delete c[f][k];P.querySelector(`[data-slv="${k}"]`).textContent=v;draw();if(f==='bt')ensureSoon()};r.oninput=go;r.onchange=()=>{on=false;updMeta()}})}
const noClip=P=>{P.innerHTML='<div class="pc"><div class="empty">Thêm video hoặc ảnh trước, rồi quay lại đây.</div></div>'};
function markLook(c){$$('#pane [data-filter]').forEach(b=>b.classList.toggle('on',(c.filter||'none')===b.dataset.filter));const r=$('#fkR');if(r){r.disabled=!c.filter||c.filter==='none';r.value=Math.round((c.fk??1)*100);$('#fkV').textContent=r.value}updMeta()}
function pFilter(P){const c=tgt();showCmp();if(!c&&S.fsub!=='chuyen'){noClip(P);return}
 P.innerHTML=subNav([['loc','Bộ lọc'],['mau','Chỉnh màu'],['chuyen','Chuyển cảnh']],S.fsub,'fs')+'<div class="pc" id="pc"></div>';const pc=$('#pc');
 P.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{S.fsub=b.dataset.fs;renderPane()});
 if(S.fsub==='loc'){pc.innerHTML=`<label class="sld stick"><span>Độ đậm</span><input type="range" min="0" max="100" id="fkR" aria-label="Độ đậm bộ lọc"><b id="fkV"></b></label><div class="fgrid"><button class="fl" data-filter="none"><canvas></canvas><b>Gốc</b></button></div>
  ${BT.GROUPS.map(([g,n])=>`<div class="lbl">${n}</div><div class="fgrid">${Object.entries(FILTERS).filter(([,f])=>f.g===g).map(([k,f])=>`<button class="fl" data-filter="${k}"><canvas></canvas><b>${f.n}</b></button>`).join('')}</div>`).join('')}<div class="row"><button class="btn sm" id="allClips">Áp cho tất cả đoạn</button></div>`;
  markLook(c);let on=false;$('#fkR').oninput=e=>{if(!on){commit();on=true}c.fk=+e.target.value/100;$('#fkV').textContent=e.target.value;draw()};$('#fkR').onchange=()=>{on=false;updMeta()};
  $('#allClips').onclick=()=>{commit();S.clips.forEach(x=>{x.filter=c.filter;x.fk=c.fk});draw();toast('Đã áp cho tất cả đoạn')};lookThumbs(pc,c)}
 else if(S.fsub==='mau'){const a=c.adj||{};pc.innerHTML=ADJ.map(([k,n,b])=>sldr(k,n,a[k],b)).join('')+scope();bindSl(pc,c,'adj');
  $('#allClips').onclick=()=>{commit();S.clips.forEach(x=>x.adj=c.adj);draw();toast('Đã áp cho tất cả đoạn')};$('#rst').onclick=()=>{commit();c.adj={};draw();renderPane()}}
 else{pc.innerHTML=`<div class="lbl">Chuyển cảnh giữa các đoạn</div><div class="row">${Object.entries(TRANS).map(([k,l])=>`<button class="chip ${(S.fx.trans||'none')===k?'on':''}" data-tr="${k}">${l}</button>`).join('')}</div>
  <div class="row"><span class="note" style="margin:0">Độ dài</span>${[.2,.3,.45].map(v=>`<button class="chip ${S.fx.tdur===v?'on':''}" data-td="${v}">${v}s</button>`).join('')}</div>`;
  P.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{commit();S.fx.trans=b.dataset.tr;pFilter(P);if(S.clips.length>1){seek(Math.max(0,S.clips[1].start-.35));play();setTimeout(pause,800)}});
  P.querySelectorAll('[data-td]').forEach(b=>b.onclick=()=>{commit();S.fx.tdur=+b.dataset.td;pFilter(P)})}}
/* ảnh nhỏ của từng bộ lọc, lấy từ chính khung đang xem */
function lookThumbs(pc,c){const m=M(c.mid);if(!m)return;const el=m.el,sw=el.naturalWidth||el.videoWidth,sh=el.naturalHeight||el.videoHeight;if(!sw||m.type==='video'&&el.readyState<2)return;
 const w=128,h=128,b=document.createElement('canvas');b.width=w;b.height=h;const k=Math.max(w/sw,h/sh);b.getContext('2d').drawImage(el,(w-sw*k)/2,(h-sh*k)*.12,sw*k,sh*k);
 pc.querySelectorAll('[data-filter]').forEach(e=>{const v=e.querySelector('canvas');v.width=w;v.height=h;const f=e.dataset.filter,o=f==='none'?null:BT.render({el:b,sw:w,sh:h,mw:w,mh:h,c:{filter:f,fk:1}});v.getContext('2d').drawImage(o||b,0,0)});draw()}
function pBeauty(P){const c=tgt();showCmp();if(!c){noClip(P);return}const m=M(c.mid),img=m&&m.type==='image',b=c.bt||{},s=S.bsub;if(s!=='tay')S.tool='';
 P.innerHTML=subNav(BSUB,s,'bs')+'<div class="pc" id="pc"></div>';const pc=$('#pc');P.querySelectorAll('[data-bs]').forEach(x=>x.onclick=()=>{S.bsub=x.dataset.bs;S.tool='';draw();renderPane()});
 if(s==='ai'){const R=S.aiRep;pc.innerHTML=`<button class="btn pri aibig" id="aiGo">${ic('spark')}AI tự chỉnh ${S.clips.length>1?'cả video':img?'ảnh này':'video này'}</button>
  <div class="note">AI dò mặt, da và dáng rồi tự đặt mức nhẹ, tự nhiên. Xử lý ngay trên máy, không gửi ảnh đi đâu.</div>
  <div class="lbl">Người trong khung</div><div class="row">${[[undefined,'AI tự nhận'],[true,'Có trẻ em'],[false,'Chỉ người lớn']].map(([v,n],i)=>`<button class="chip ${S.kid===v?'on':''}" data-kid="${i}">${n}</button>`).join('')}</div><div class="note">Có trẻ em thì AI chỉ làm da rất nhẹ, không chỉnh mặt và dáng.</div>
  ${R?`${R.done.length?`<div class="ail"><b>AI đã làm</b>${R.done.map(x=>`<div>✓ ${esc(x)}</div>`).join('')}</div>`:''}${R.tips.length?`<div class="ail tip"><b>Chưa làm / nên xem lại</b>${R.tips.map(x=>`<div>• ${esc(x)}</div>`).join('')}</div>`:''}`:''}
  ${BT.active(c)?`<div class="lbl">Mức chung</div><div class="row">${[[.6,'Nhẹ hơn'],[1.35,'Đậm hơn']].map(([v,n])=>`<button class="btn sm" data-lv="${v}">${n}</button>`).join('')}<button class="btn sm gh" id="clr">Bỏ làm đẹp</button></div>`:''}
  ${img?'<div class="row"><button class="btn sm" id="saveImg">'+ic('dl')+'Lưu ảnh đã chỉnh</button></div>':''}
  <div class="note">Video chứng minh hiệu quả mỹ phẩm (trước / sau): nên để da thật, làm mịn da dễ bị xem là quảng cáo sai.</div>`;
  $('#aiGo').onclick=()=>aiBeauty(S.sel&&S.sel.k==='broll'?[c]:S.clips);pc.querySelectorAll('[data-kid]').forEach(x=>x.onclick=()=>{S.kid=[undefined,true,false][+x.dataset.kid];renderPane()});
  pc.querySelectorAll('[data-lv]').forEach(x=>x.onclick=()=>{commit();const v=+x.dataset.lv;for(const q of S.clips.includes(c)?S.clips:[c])if(q.bt){const o={};for(const k in q.bt)o[k]=typeof q.bt[k]==='number'?clamp(Math.round(q.bt[k]*v),-100,100):q.bt[k];q.bt=o}draw();toast(v<1?'Đã giảm nhẹ':'Đã tăng đậm')});
  if($('#clr'))$('#clr').onclick=()=>{commit();for(const q of S.clips.includes(c)?S.clips:[c]){q.bt={};delete q.lq;delete q.sp}S.aiRep=null;draw();renderPane()};
  if($('#saveImg'))$('#saveImg').onclick=()=>saveImage(c)}
 else if(s==='tay'){if(!img){pc.innerHTML='<div class="empty">Chỉnh tay dùng cho ảnh. Người trong video di chuyển nên hãy dùng các thanh ở mục Da, Khuôn mặt, Dáng: app tự bám theo người.</div>';return}
  pc.innerHTML=`<div class="row"><button class="chip ${S.tool==='push'?'on':''}" data-tool="push">Kéo đẩy</button><button class="chip ${S.tool==='spot'?'on':''}" data-tool="spot">Chấm mụn</button></div>
  <label class="sld"><span>Cỡ cọ</span><input type="range" min="2" max="100" id="tR" value="${Math.round(S.toolR*400)}" aria-label="Cỡ cọ"><b></b></label>
  <div class="note">${S.tool==='push'?'Kéo trên ảnh để nắn: kéo vào trong cho thon, kéo ra cho đầy.':S.tool==='spot'?'Chạm vào nốt mụn hoặc vết bẩn để xoá. Lúc này ảnh tạm hiện dáng gốc để chấm cho đúng chỗ.':'Chọn một công cụ rồi thao tác thẳng trên ảnh.'}</div>
  <div class="row"><button class="btn sm gh" id="undoT">Hoàn tác</button><button class="btn sm gh" id="clrT">Xoá hết chỉnh tay</button><button class="btn sm" id="saveImg">${ic('dl')}Lưu ảnh đã chỉnh</button></div>`;
  pc.querySelectorAll('[data-tool]').forEach(x=>x.onclick=()=>{S.tool=S.tool===x.dataset.tool?'':x.dataset.tool;S.cmp='';if(S.tool==='spot')S.toolR=Math.min(S.toolR,.03);if(S.tool==='push')S.toolR=Math.max(S.toolR,.07);draw();renderPane()});
  $('#tR').oninput=e=>S.toolR=+e.target.value/400;$('#undoT').onclick=doUndo;$('#clrT').onclick=()=>{commit();delete c.lq;delete c.sp;draw();renderPane()};$('#saveImg').onclick=()=>saveImage(c)}
 else{pc.innerHTML=BSL[s].map(([k,n,bi])=>sldr(k,n,b[k],bi)).join('')+(s==='mau'?`<div class="lbl">Màu son</div><div class="row">${BT.LIPS.map(([h,n],i)=>`<button class="sw ${(b.lipc||BT.LIPS[1][0])===h?'on':''}" data-lip="${h}" title="${n}" aria-label="${n}" style="background:${h}"></button>`).join('')}</div>`:'')+scope()+
   (s==='dang'||s==='mat'?`<div class="note">Áp cho người chính (to nhất trong khung). ${s==='dang'?'Sau lưng có vạch thẳng thì chỉnh vừa phải để nền không cong.':''}</div>`:'')+`<div class="note" id="aiSt"></div>`;
  bindSl(pc,c,'bt');pc.querySelectorAll('[data-lip]').forEach(x=>x.onclick=()=>{commit();c.bt={...c.bt,lipc:x.dataset.lip};if(!c.bt.lip)c.bt.lip=50;ensureSoon();draw();renderPane()});
  $('#allClips').onclick=()=>{commit();S.clips.forEach(x=>x.bt=c.bt);ensureSoon();draw();toast('Đã áp cho tất cả đoạn')};$('#rst').onclick=()=>{commit();const o={...c.bt};BSL[s].forEach(([k])=>delete o[k]);c.bt=o;draw();renderPane()};aiStatus(m,s)}}
function aiStatus(m,s){const e=$('#aiSt');if(!e||!m)return;if(m.trkErr){e.textContent='Không tải được bộ nhận diện (cần mạng ở lần đầu). Mịn và trắng da đang chạy theo màu da, chỉnh mặt và dáng tạm chưa có tác dụng.';return}
 if(!m.trk||!m.trk.faces)return;const hasB=m.trk.body&&m.trk.body.size,hasF=m.trk.faces.length;e.textContent=s==='dang'?(hasB?'':'Không thấy rõ thân người trong khung nên chỉnh dáng không có tác dụng.'):hasF?'':'Không thấy rõ khuôn mặt trong khung nên mục này không có tác dụng.'}

/* nhận diện người: ảnh dò 1 lần, video dò theo lưới thời gian rồi nội suy */
let aiRun=null,aiAgain=false,ensT;
const kvT=m=>'trk2:'+m.blobId;
const rangeOf=c=>c.type==='image'?[0,0]:c.kind==='broll'?[c.in||0,(c.in||0)+c.dur]:[c.in,c.out];
function missing(c){const m=M(c.mid);if(!m||m.type==='audio'||m.trkErr)return[];if(m.type==='image')return m.trk?[]:[0];const dt=m.trk?m.trk.dt:m.dur>90?.25:.125,[a,b]=rangeOf(c),out=[];for(let i=Math.floor(a/dt);i<=Math.min(Math.ceil(b/dt),Math.floor((m.dur-.02)/dt));i++)if(!m.trk||!m.trk.s[i])out.push(i);return out}
const busy=t=>{const e=$('#aiBusy');e.hidden=!t;e.textContent=t||''};
function ensureSoon(){clearTimeout(ensT);ensT=setTimeout(()=>{if(!exporting)ensureAI()},250)}
function ensureAI(force){if(aiRun){aiAgain=true;return aiRun}
 aiRun=(async()=>{do{aiAgain=false;const need=new Map();for(const c of[...S.clips,...S.items]){if(!c.mid||!(BT.needAI(c)||force&&force.includes(c)))continue;const m=M(c.mid);if(!m)continue;
   if(m.type!=='audio'&&!m.trk&&!m.trkL&&m.blobId){m.trkL=true;const r=await KV.get(kvT(m),null);if(r)m.trk=BT.build(r)}
   const l=missing(c);if(l.length)need.set(m,new Set([...(need.get(m)||[]),...l]))}
  for(const[m,set]of need){try{busy('AI đang tải bộ nhận diện…');await BT.loadAI();await analyse(m,[...set].sort((a,b)=>a-b))}catch(e){console.warn(e);m.trkErr=true;toast('Chưa nhận diện được người trong "'+m.name+'"')}
   draw();if(S.tab==='beauty'&&$('#aiSt'))aiStatus(m,S.bsub)}
 }while(aiAgain)})().finally(()=>{aiRun=null;busy('')});return aiRun}
async function analyse(m,ks){const T=m.trk||{dt:m.type==='image'?0:m.dur>90?.25:.125,s:{}};
 if(m.type==='image'){busy('AI đang tìm khuôn mặt và dáng…');await new Promise(r=>setTimeout(r,30));T.s[0]=await BT.detect(m.el,m.el.naturalWidth,m.el.naturalHeight)}
 else{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=m.url;$('#stash').appendChild(v);
  try{await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=()=>j(new Error('video'));v.load();setTimeout(r,8000)});
   for(let i=0;i<ks.length;i++){const t=Math.min(ks[i]*T.dt+.001,m.dur-.02);await new Promise(r=>{const to=setTimeout(r,2500);v.onseeked=()=>{clearTimeout(to);r()};v.currentTime=t});T.s[ks[i]]=await BT.detect(v,v.videoWidth,v.videoHeight);const pc=Math.round((i+1)/ks.length*100);busy(`AI đang bám theo người trong video ${pc}%`);const e=$('#aiPrep');if(e)e.textContent=`AI đang bám theo người trong video ${pc}%`}}
  finally{v.removeAttribute('src');v.load();v.remove()}}
 m.trk=BT.build(T);if(m.blobId)IDB.put('kv',{id:kvT(m),v:{dt:T.dt,s:T.s}}).catch(()=>{})}
/* AI tự chỉnh: mỗi file phân tích một lần, các đoạn cùng file nhận cùng mức */
async function aiBeauty(clips,quiet){clips=clips.filter(c=>c.mid);if(!clips.length)return toast('Thêm video hoặc ảnh trước');clips.forEach(c=>{const m=M(c.mid);if(m)m.trkErr=false});
 await ensureAI(clips);if(aiRun)await aiRun;commit();const by=new Map(),rep={done:[],tips:[]};
 for(const c of clips){const m=M(c.mid);if(!m)continue;let r=by.get(m);if(!r){const img=m.type==='image';r=m.trk&&m.trk.faces?BT.auto(m.trk,{sw:img?m.el.naturalWidth:m.el.videoWidth,sh:img?m.el.naturalHeight:m.el.videoHeight,kid:S.kid}):{bt:{sm:35,wh:15},adj:{},done:['Làm mịn, trắng da nhẹ theo màu da'],tips:['Chưa tải được bộ nhận diện nên chưa chỉnh mặt và dáng. Kiểm tra mạng rồi bấm lại.']};by.set(m,r)}
  const keep={};for(const k of[...BT.MAKE.slice(3),'lipc'])if(c.bt&&c.bt[k])keep[k]=c.bt[k];c.bt={...r.bt,...keep};if(r.adj&&Object.keys(r.adj).length)c.adj={...r.adj,...c.adj}}
 const many=by.size>1;for(const[m,r]of by){r.done.forEach(x=>rep.done.push(many?m.name+': '+x:x));r.tips.forEach(x=>{if(!rep.tips.includes(x))rep.tips.push(x)})}
 S.aiRep=rep;draw();updMeta();if(S.tab==='beauty')renderPane();if(!quiet)toast(rep.done.length?'AI đã chỉnh xong':'AI chưa thấy người để chỉnh')}
async function saveImage(c){const m=M(c.mid);await ensureAI();const o=BT.render({el:m.el,image:true,sw:m.el.naturalWidth,sh:m.el.naturalHeight,mw:m.el.naturalWidth,mh:m.el.naturalHeight,c,smp:m.trk?BT.sample(m.trk,0):null,fallback:m.trkErr,cap:4096});if(!o)return toast('Máy này chưa lưu được ảnh đã chỉnh');
 const k=document.createElement('canvas');k.width=o.width;k.height=o.height;k.getContext('2d').drawImage(o,0,0);draw();const b=await new Promise(r=>k.toBlob(r,'image/jpeg',.94));await giveFile(b,m.name.replace(/\.[^.]+$/,'')+'-da-chinh.jpg')}

/* so sánh trước/sau + công cụ tay trên khung */
function showCmp(){const on=S.tab==='beauty'||S.tab==='filter';$('#cmpBar').hidden=!on||!S.clips.length;$('#bSplitV').classList.toggle('pri',S.cmp==='split')}
{const h=$('#bOrig'),off=()=>{if(S.cmp==='orig'){S.cmp='';draw()}};h.addEventListener('pointerdown',e=>{e.preventDefault();S.cmp='orig';$('#bSplitV').classList.remove('pri');draw()});['pointerup','pointercancel','pointerleave'].forEach(k=>h.addEventListener(k,off));h.addEventListener('contextmenu',e=>e.preventDefault());
 $('#bSplitV').onclick=()=>{S.cmp=S.cmp==='split'?'':'split';if(S.cmp)S.tool='';showCmp();draw();if(S.tab==='beauty'&&S.bsub==='tay')renderPane()}}
function toolDown(e){const r=cv.getBoundingClientRect(),k=cv.width/r.width,pt=ev=>[(ev.clientX-r.left)*k,(ev.clientY-r.top)*k];
 const drag=(mv,end)=>{const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);end&&end()};addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)};
 if(S.cmp==='split'){const go=ev=>{S.split=clamp(pt(ev)[0]/cv.width,.02,.98);draw()};go(e);drag(go);return true}
 const c=tgt(),g=S.geo;if(!S.tool||!g||!c||c.type!=='image')return false;const mx=Math.max(g.sw,g.sh),A=ev=>{const[x,y]=pt(ev);return[(x-g.x)/g.dw*g.sw/mx,(y-g.y)/g.dh*g.sh/mx]},f=v=>+v.toFixed(4);
 const vis=Math.min(cv.width/g.dw*g.sw/mx,cv.height/g.dh*g.sh/mx),R=S.toolR*vis*1.4;let p=A(e);
 const ring=ev=>{const[x,y]=pt(ev);ctx.save();ctx.lineWidth=2*uiScale();ctx.strokeStyle='#fff';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.beginPath();ctx.arc(x,y,R*mx/g.sw*g.dw,0,7);ctx.stroke();ctx.restore()};
 if(S.tool==='spot'){commit();c.sp=[...(c.sp||[]),[f(p[0]),f(p[1]),f(R)]];draw();ring(e);setTimeout(draw,250);return true}
 commit();ring(e);drag(ev=>{let q=A(ev),d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<R*.04)return;const n=Math.ceil(d/(R*.3)),add=[];for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;add.push([f(p[0]+(q[0]-p[0])*a),f(p[1]+(q[1]-p[1])*a),f(p[0]+(q[0]-p[0])*b),f(p[1]+(q[1]-p[1])*b),f(R)])}c.lq=[...(c.lq||[]),...add];p=q;draw();ring(ev)},()=>{draw();updMeta()});return true}
async function pBrand(P){const brands=await KV.get('brands',[]);const b=S.brand;
 P.innerHTML=`<div class="pc"><div class="lbl">Bộ nhận diện</div>${b?`<div style="background:#000;border-radius:12px;padding:16px;text-align:center"><span style="border:1.5px solid #fff;border-radius:20px;padding:2px 10px;font:800 11px '${b.lFont}'">${esc(b.label||'NHÃN')}</span><div style="font:800 30px '${b.tFont}';background:linear-gradient(${b.grad.join(',')});-webkit-background-clip:text;background-clip:text;color:transparent;margin:8px 0 2px">TIÊU ĐỀ</div><i style="font:700 14px '${b.sFont}';color:${b.sColor}">Chữ phụ</i></div>
 <div class="row"><button class="btn sm pri" id="bApply">Áp dụng cho tất cả chữ</button></div>`:'<div class="empty">Chưa chọn bộ nhận diện.</div>'}
 <div class="lbl">Bộ đã lưu trong Studio</div><div class="list">${brands.map(x=>`<div class="it ${b&&b.name===x.name?'on':''}" data-brand="${esc(x.name)}"><div class="th" style="background:linear-gradient(${x.grad.join(',')})"></div><span class="tx">${esc(x.name)}</span><small>${esc(x.tFont)}</small></div>`).join('')||'<div class="empty">Chưa có.</div>'}</div><div class="row"><a class="btn sm" href="studio/#fx">Tạo / sửa ở Studio</a></div></div>`;
 if($('#bApply'))$('#bApply').onclick=()=>{commit();for(const t of S.items){if(t.kind==='text'||t.kind==='gfx'&&t.text&&!/\p{Extended_Pictographic}/u.test(t.text)){t.font=b.tFont;if(t.grad)t.grad=b.grad.slice()}if(t.kind==='sub'){t.font=b.sFont;if(!t.bg)t.color=b.sColor}}draw();toast('Đã áp dụng thương hiệu')};
 P.querySelectorAll('[data-brand]').forEach(e=>e.onclick=()=>{S.brand=brands.find(x=>x.name===e.dataset.brand);renderPane()})}
function pMine(P){P.innerHTML=`<div class="pc"><div class="row" style="margin-top:0"><button class="btn sm pri" id="addMe">+ Thêm video / ảnh</button></div><div class="lbl">${S.media.length} file trong dự án — bấm để thêm vào cuối video</div><div class="grid">${S.media.map(m=>`<button class="pv" data-mine="${m.id}"><div class="im" style="background:#000 url(${m.thumb||''}) center/cover">${m.type==='audio'?'<span>♪</span>':''}</div><b>${esc(m.name)}</b><small>${m.type==='image'?'ảnh':fmt(m.dur)}</small></button>`).join('')}</div></div>`;$('#addMe').onclick=()=>$('#fMedia').click()}
/* bảng chỉnh mục đang chọn */
function inspector(o,k,pc){const name={video:'Đoạn video',zoom:'Zoom',audio:'Âm thanh',broll:'Cảnh trám',gfx:'Đồ hoạ',text:'Chữ',sub:'Phụ đề'}[k];
 const hd=`<div class="hdr"><button class="ib" id="iBack">${ic('back')}</button><b>${name}</b><span class="sp"></span><button class="btn sm gh" id="iDel" style="color:var(--red)">${ic('trash')}Xoá</button></div>`;
 const rng=(lab,min,max,step,v,f,fmtv)=>{const id='r'+Math.random().toString(36).slice(2,7);setTimeout(()=>{const r=$('#'+id);if(!r)return;r.onpointerdown=commit;r.oninput=()=>{f(+r.value);$('#'+id+'v').textContent=fmtv?fmtv(+r.value):r.value;layout();draw();renderTLsoon()}});return`<div class="row"><span class="note" style="min-width:70px">${lab}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"><b id="${id}v" style="min-width:44px">${fmtv?fmtv(v):v}</b></div>`};
 let h=hd;
 if(k==='text'||k==='sub'||k==='gfx'){if(o.shape!=='frame')h+=`<textarea class="in" id="iTx" rows="3">${esc(o.text)}</textarea>`;
  h+=`<div class="lbl">Font</div><div class="row">${FONTS.map(f=>`<button class="chip ${o.font===f?'on':''}" data-font="${f}" style="font-family:'${f}'">${f.split(' ')[0]}</button>`).join('')}</div>`;
  h+=rng('Cỡ chữ',16,220,1,o.size,v=>o.size=v);
  h+=`<div class="lbl">Màu chữ</div><div class="row">${COLORS.map(c=>`<button class="sw ${!o.grad&&o.color===c?'on':''}" data-color="${c}" style="background:${c}"></button>`).join('')}<button class="chip ${o.grad?'on':''}" data-grad="1">Gradient thương hiệu</button></div>`;
  if(o.shape!=='frame')h+=`<div class="lbl">Nền chữ</div><div class="row">${BGS.map(c=>`<button class="sw ${o.bg===c?'on':''}" data-bg="${c}" style="background:${c||'repeating-conic-gradient(#555 0 25%,#222 0 50%) 0 0/10px 10px'}"></button>`).join('')}<button class="chip ${o.stroke?'on':''}" data-stroke="1">Viền đen</button></div>`;
  h+=`<div class="lbl">Hiệu ứng xuất hiện</div><div class="row"><button class="chip ${!o.anim?'on':''}" data-anim="">Không</button>${[['pop','Bật vào'],['slide','Trượt lên'],['bounce','Nảy'],['type','Đánh máy']].map(([k,l])=>`<button class="chip ${o.anim===k?'on':''}" data-anim="${k}">${l}</button>`).join('')}</div>`;
  h+=rng('Vị trí dọc',.05,.95,.01,o.y,v=>o.y=v,v=>Math.round(v*100)+'%')+rng('Bắt đầu',0,Math.max(1,S.total),.05,o.start,v=>o.start=v,fmt)+rng('Thời lượng',.2,Math.max(15,S.total),.05,o.dur,v=>o.dur=v,v=>v.toFixed(1)+'s');
  h+=`<div class="note">Kéo chữ trên khung xem trước để đổi vị trí. Kéo hai đầu khối trên timeline để đổi thời gian.</div>`}
 else if(k==='video'){h+=`<div class="lbl">Tốc độ</div><div class="row">${[.5,1,1.25,1.5,2].map(v=>`<button class="chip ${o.speed===v?'on':''}" data-speed="${v}">x${v}</button>`).join('')}</div>`+rng('Âm lượng',0,2,.05,o.vol,v=>{o.vol=v;syncMedia()},v=>Math.round(v*100)+'%')+
  `<div class="lbl">Khung hình</div><div class="row"><button class="chip ${o.fit==='cover'?'on':''}" data-fit="cover">Lấp đầy</button><button class="chip ${o.fit==='contain'?'on':''}" data-fit="contain">Vừa khung (nền mờ)</button></div><div class="lbl">Màu & làm đẹp</div><div class="row"><button class="btn sm" data-goto="filter">${ic('filter')}Bộ lọc</button><button class="btn sm" data-goto="beauty">${ic('face')}Làm đẹp</button></div>`}
 else if(k==='zoom'){h+=`<div class="lbl">Mức zoom</div><div class="row">${[1.08,1.12,1.2,1.3,1.5].map(v=>`<button class="chip ${Math.abs(o.scale-v)<.001?'on':''}" data-zs="${v}">${Math.round((v-1)*100)}%</button>`).join('')}</div><div class="lbl">Kiểu</div><div class="row">${[['cut','Cắt tức thì'],['slow','Chậm vào'],['out','Chậm ra']].map(([m,n])=>`<button class="chip ${o.mode===m?'on':''}" data-zm="${m}">${n}</button>`).join('')}</div>`+rng('Thời lượng',.3,15,.05,o.dur,v=>o.dur=v,v=>v.toFixed(1)+'s')}
 else if(k==='broll'){h+=`<div class="lbl">Khung hình</div><div class="row"><button class="chip ${o.fit!=='contain'?'on':''}" data-bfit="cover">Lấp đầy</button><button class="chip ${o.fit==='contain'?'on':''}" data-bfit="contain">Vừa khung</button></div>`+rng('Thời lượng',.3,30,.05,o.dur,v=>o.dur=v,v=>v.toFixed(1)+'s')+rng('Tiếng cảnh trám',0,1,.05,o.vol||0,v=>{o.vol=v;syncMedia()},v=>Math.round(v*100)+'%')+`<div class="lbl">Màu & làm đẹp</div><div class="row"><button class="btn sm" data-goto="filter">${ic('filter')}Bộ lọc</button><button class="btn sm" data-goto="beauty">${ic('face')}Làm đẹp</button></div>`}
 else if(k==='audio'){h+=rng('Âm lượng',0,2,.05,o.vol,v=>{o.vol=v;syncMedia()},v=>Math.round(v*100)+'%')+`<div class="row">${[[.2,'20% (nền)'],[.5,'50%'],[1,'100%']].map(([v,n])=>`<button class="chip" data-mv="${v}">${n}</button>`).join('')}</div>`}
 pc.innerHTML=h;
 $('#iBack').onclick=()=>select(null);$('#iDel').onclick=del;
 const tx=$('#iTx');if(tx){tx.onfocus=commit;tx.oninput=()=>{o.text=tx.value;draw();renderTLsoon()}}
 const on=(sel,f)=>pc.querySelectorAll(sel).forEach(b=>b.onclick=()=>{commit();f(b);refresh()});
 on('[data-font]',b=>{o.font=b.dataset.font;document.fonts&&document.fonts.load(`800 40px "${o.font}"`).then(draw)});on('[data-color]',b=>{o.color=b.dataset.color;o.grad=null});on('[data-grad]',()=>{o.grad=o.grad?null:GRAD().slice()});
 on('[data-bg]',b=>o.bg=b.dataset.bg);on('[data-stroke]',()=>o.stroke=!o.stroke);on('[data-anim]',b=>o.anim=b.dataset.anim);
 on('[data-speed]',b=>o.speed=+b.dataset.speed);on('[data-fit]',b=>o.fit=b.dataset.fit);pc.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.goto;renderPane()});
 on('[data-zs]',b=>o.scale=+b.dataset.zs);on('[data-zm]',b=>o.mode=b.dataset.zm);on('[data-bfit]',b=>o.fit=b.dataset.bfit);on('[data-mv]',b=>{o.vol=+b.dataset.mv;syncMedia()})}
let tlT;const renderTLsoon=()=>{clearTimeout(tlT);tlT=setTimeout(renderTL,120)};

/* bảng: sự kiện chung */
$('#left').addEventListener('click',e=>{const t=e.target.closest('[data-tab],[data-sub],[data-add],[data-addblank],[data-pick],[data-zoom],[data-brm],[data-mine],[data-filter],[data-subst],[data-delclip],[data-seek]');if(!t)return;const d=t.dataset;
 if(d.tab){S.tab=d.tab;S.tool='';S.cmp='';if(S.sel)S.sel=null;renderPane();draw();renderTL()}
 else if(d.sub){S.sub=d.sub;renderPane()}
 else if(d.add){const p=(d.add==='gfx'?GFX:TXT)[+d.i];addItem(d.add,JSON.parse(JSON.stringify(p.o)))}
 else if(d.addblank)addItem('text',{text:'Nhập chữ ở đây',y:.3});
 else if(d.pick){const[k,id]=d.pick.split(':');const o=findAny({k,id:+id});if(o){seek(o.start+.01);select(k,+id)}}
 else if(d.zoom)addZoom(ZOOMS[+d.zoom]);
 else if(d.brm){const m=M(+d.brm);commit();const it={id:nid(),kind:'broll',mid:m.id,in:0,start:S.t,dur:m.type==='image'?3:Math.min(4,m.dur),fit:'cover',vol:0};S.items.push(it);S.sel={k:'broll',id:it.id};refresh()}
 else if(d.mine){const m=M(+d.mine);if(m.type==='audio'){commit();S.music.push({id:nid(),mid:m.id,start:0,in:0,out:m.dur,vol:.25})}else{commit();S.clips.push({id:nid(),mid:m.id,type:m.type,in:0,out:m.dur,dur:3,speed:1,filter:'none',vol:1,fit:'cover'})}refresh()}
 else if(d.filter){const c=tgt();if(c){commit();c.filter=d.filter;if(d.filter!=='none'&&c.fk==null)c.fk=.8;draw();markLook(c)}}
 else if(d.subst){commit();const st=SUBST[d.subst].o;S.items.forEach(x=>{if(x.kind==='sub')Object.assign(x,st)});draw();toast('Đã đổi kiểu phụ đề')}
 else if(d.delclip){commit();S.clips=S.clips.filter(c=>c.id!==+d.delclip);refresh()}
 else if(d.seek)seek(+d.seek)});

/* phụ đề từ lời thoại */
function chunkWords(text){const w=text.replace(/\s+/g,' ').trim().split(' ').filter(Boolean),out=[];let cur=[];
 for(const x of w){cur.push(x);const s=cur.join(' ');if(cur.length>=7||s.length>=30||/[.!?…]$/.test(x)&&cur.length>=2||/[,;:]$/.test(x)&&cur.length>=3){out.push(s);cur=[]}}if(cur.length)out.push(cur.join(' '));return out}
function makeSubs(text){text=(text||'').trim();if(!text)return toast('Dán lời thoại trước');if(!S.total)return toast('Thêm video trước');commit();
 S.items=S.items.filter(x=>x.kind!=='sub');const ch=chunkWords(text),wt=ch.map(c=>c.length+4),W=wt.reduce((a,b)=>a+b,0),span=Math.max(.5,(S.main||S.total)-.3);let t=.15;
 const st=S.brand?{font:S.brand.sFont,color:S.brand.sColor}:{};
 ch.forEach((c,i)=>{const d=span*wt[i]/W;S.items.push({id:nid(),kind:'sub',text:c,start:t,dur:Math.max(.4,d-.02),x:.5,y:.76,size:50,color:'#ffffff',bg:'',font:'Be Vietnam Pro',stroke:true,...st});t+=d});
 S.sub='phude';refresh();toast(`Đã tạo ${ch.length} dòng phụ đề`)}
$('#fTxt').onchange=async e=>{const f=e.target.files[0];if(!f)return;let t=await f.text();if(/-->/.test(t))t=t.replace(/^\d+\s*$/gm,'').replace(/.*-->.*\n/g,'').replace(/\n{2,}/g,'\n');e.target.value='';makeSubs(t)};
/* tự cắt khoảng lặng */
async function speechSegments(blob,dur,level){const ab=await blob.arrayBuffer();const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;const oc=new OAC(1,16000,16000);
 const buf=await new Promise((res,rej)=>{try{const p=oc.decodeAudioData(ab,res,rej);p&&p.catch&&p.catch(rej)}catch(e){rej(e)}});
 const chs=[];for(let c=0;c<buf.numberOfChannels;c++)chs.push(buf.getChannelData(c));const R=buf.sampleRate,win=Math.round(R*.02),F=Math.floor(buf.length/win),rms=new Float32Array(F);
 for(let i=0;i<F;i++){let s=0;for(const d of chs)for(let j=i*win,e=j+win;j<e;j++)s+=d[j]*d[j];rms[i]=Math.sqrt(s/(win*chs.length))}
 const so=[...rms].sort((a,b)=>a-b),pq=q=>so[Math.floor(q*(so.length-1))]||0,noise=pq(.12),loud=pq(.92),thr=Math.max(.004,noise+(loud-noise)*(level==='nhieu'?.16:.11));
 const minGap=level==='nhieu'?.28:.42,segs=[];let st=-1;for(let i=0;i<=F;i++){const on=i<F&&rms[i]>thr;if(on&&st<0)st=i;if(!on&&st>=0){segs.push([st*.02,i*.02]);st=-1}}
 const m=[];for(const s of segs){const l=m[m.length-1];if(l&&s[0]-l[1]<minGap)l[1]=s[1];else m.push([...s])}
 return m.filter(s=>s[1]-s[0]>=.22).map(s=>[Math.max(0,s[0]-.1),Math.min(dur,s[1]+.1)]).reduce((a,s)=>{const l=a[a.length-1];if(l&&s[0]<=l[1])l[1]=s[1];else a.push(s);return a},[])}
async function autoCut(level){const srcs=[...new Set(S.clips.filter(c=>c.type==='video').map(c=>c.mid))];if(!srcs.length)return;toast('Đang nghe âm thanh…');const out=[];
 try{for(const mid of srcs){const m=M(mid);const b=m.blobId?await IDB.get('blobs',m.blobId):null;const blob=b?b.blob:await (await fetch(m.url)).blob();m._segs=await speechSegments(blob,m.dur,level)}}catch(e){return toast('Không tách được âm thanh của video này')}
 commit();const before=S.main;
 for(const c of S.clips){if(c.type!=='video'){out.push(c);continue}const segs=M(c.mid)._segs||[[c.in,c.out]];for(const s of segs){const a=Math.max(s[0],c.in),b=Math.min(s[1],c.out);if(b-a>.15)out.push({...c,id:nid(),in:a,out:b})}}
 S.clips=out;layout();refresh();toast(`Đã cắt bỏ ${(before-S.main).toFixed(1)}s khoảng lặng`)}

/* kéo chữ trên khung */
cv.addEventListener('pointerdown',e=>{if(toolDown(e))return;const r=cv.getBoundingClientRect(),k=cv.width/r.width,px=(e.clientX-r.left)*k,py=(e.clientY-r.top)*k;
 const hit=[...S.items].reverse().find(t=>t.bb&&px>=t.bb[0]&&px<=t.bb[0]+t.bb[2]&&py>=t.bb[1]&&py<=t.bb[1]+t.bb[3]);if(!hit)return;
 select(hit.kind,hit.id);const x0=e.clientX,y0=e.clientY,tx=hit.x,ty=hit.y;let moved=false;
 const mv=ev=>{if(!moved){moved=true;commit()}if(hit.shape!=='bar')hit.x=clamp(tx+(ev.clientX-x0)*k/cv.width,.05,.95);hit.y=clamp(ty+(ev.clientY-y0)*k/cv.height,.05,.95);draw()};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(moved)renderPane()};addEventListener('pointermove',mv);addEventListener('pointerup',up)});

/* ---------- sửa bằng lời ---------- */
function aiCmd(){openMd(`<h2>${ic('spark')} Sửa bằng lời</h2><textarea class="in" id="cmd" rows="3" placeholder="VD: tăng cỡ phụ đề, phụ đề nền đen, chữ màu vàng, thêm zoom 20%, zoom xen kẽ, tắt nhạc, nhạc nhỏ lại, bộ lọc ấm, làm đẹp, mịn da, thon mặt, thon eo, kéo dài chân, xoá phụ đề, cắt khoảng lặng"></textarea>
 <div class="note">App hiểu các lệnh ngắn về cỡ / màu / kiểu phụ đề, zoom, nhạc, bộ lọc, cắt khoảng lặng. Lệnh phức tạp hơn: nhờ Claude viết lại kịch bản rồi dán vào Phụ đề.</div><div class="row" style="justify-content:flex-end"><button class="btn" data-close>Đóng</button><button class="btn pri" id="cmdGo">Thực hiện</button></div>`);
 $('#cmdGo').onclick=()=>{const c=$('#cmd').value.toLowerCase();const done=[];commit();const subs=S.items.filter(x=>x.kind==='sub'),txt=S.items.filter(x=>x.kind==='text');
  if(/(tăng|to).*(phụ đề)|phụ đề.*(to|lớn)/.test(c)){subs.forEach(s=>s.size=Math.min(80,s.size+8));done.push('tăng cỡ phụ đề')}
  if(/(giảm|nhỏ).*(phụ đề)|phụ đề.*nhỏ/.test(c)){subs.forEach(s=>s.size=Math.max(28,s.size-8));done.push('giảm cỡ phụ đề')}
  if(/phụ đề.*(nền đen|hộp)/.test(c)){subs.forEach(s=>Object.assign(s,SUBST.box.o));done.push('phụ đề nền đen')}
  if(/phụ đề.*vàng/.test(c)){subs.forEach(s=>Object.assign(s,SUBST.yellow.o));done.push('phụ đề vàng')}
  if(/xoá phụ đề|xóa phụ đề/.test(c)){S.items=S.items.filter(x=>x.kind!=='sub');done.push('xoá phụ đề')}
  const cm=c.match(/chữ.*màu (vàng|trắng|đỏ|hồng|xanh)/);if(cm){const map={vàng:'#ffe14d',trắng:'#ffffff',đỏ:'#ff4d6a',hồng:'#ff8fb8',xanh:'#19e3cf'};txt.forEach(t=>{t.color=map[cm[1]];t.grad=null});done.push('chữ màu '+cm[1])}
  const zm=c.match(/zoom\s*(\d+)/);if(zm&&!/xen kẽ/.test(c)){S.zooms.push({id:nid(),start:S.t,dur:2,scale:1+(+zm[1])/100,mode:'cut'});done.push('zoom '+zm[1]+'% tại kim')}
  if(/xen kẽ/.test(c)){S.clips.forEach((cl,i)=>{if(i%2)S.zooms.push({id:nid(),start:cl.start,dur:clen(cl),scale:1.12,mode:'cut',auto:1})});done.push('zoom xen kẽ')}
  if(/tắt nhạc/.test(c)){S.music.forEach(m=>m.vol=0);done.push('tắt nhạc')}if(/nhạc.*nhỏ/.test(c)){S.music.forEach(m=>m.vol=.2);done.push('nhạc 20%')}
  const fm=c.match(/(bộ )?lọc (ấm|lạnh|đen trắng|tươi|sáng)/);if(fm){const map={ấm:'warm',lạnh:'cool','đen trắng':'bw',tươi:'vivid',sáng:'bright'};S.clips.forEach(x=>x.filter=map[fm[2]]);done.push('bộ lọc '+fm[2])}
  for(const[re,ks,v,n]of[[/mịn da|da mịn/,['sm','bl'],50,'mịn da'],[/trắng da|sáng da|da trắng/,['wh'],35,'trắng da'],[/thon mặt|mặt thon/,['slim','vl'],30,'thon mặt'],[/mắt to/,['eye'],25,'mắt to'],[/(thon|nhỏ) eo|eo (thon|nhỏ)/,['waist'],35,'thon eo'],[/(dài|kéo) chân/,['legl'],40,'kéo dài chân'],[/thon người/,['thin'],35,'thon người']])if(re.test(c)){S.clips.forEach(x=>{x.bt={...x.bt};ks.forEach(k=>x.bt[k]=v)});done.push(n)}
  closeMd();refresh();if(/làm đẹp|tự chỉnh/.test(c)){aiBeauty(S.clips);done.push('AI làm đẹp')}if(/cắt.*(lặng|vấp)/.test(c)){autoCut('vua');done.push('cắt khoảng lặng')}
  toast(done.length?'Đã: '+done.join(', '):'Chưa hiểu lệnh, thử: "tăng cỡ phụ đề", "zoom 20"')}}

/* ---------- modal ---------- */
function openMd(h){$('#mdc').innerHTML=h;$('#md').classList.add('on')}
const closeMd=()=>{$('#md').classList.remove('on')};
$('#md').addEventListener('click',e=>{if(e.target.id==='md'&&!exporting||e.target.closest('[data-close]'))closeMd()});

/* ---------- xuất video ---------- */
let rec=null,chunks=[],cancelled=false,wl=null,outBlob=null,outName='';
function pickMime(){const L=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];return window.MediaRecorder&&L.find(t=>MediaRecorder.isTypeSupported(t))||''}
function openExport(){if(!S.total)return toast('Thêm video trước');pause();const mime=pickMime();let q=S.q;
 openMd(`<h2>Xuất video</h2><div class="row" id="qs"></div><div class="note">${!mime?'Trình duyệt này chưa hỗ trợ xuất video. Dùng Safari (iOS 14.3+) hoặc Chrome/Edge mới.':`Xuất ngay trên máy theo thời gian thực (video ${fmt(S.total)} mất khoảng ${fmt(S.total)}). Định dạng ${mime.startsWith('video/mp4')?'MP4':'WebM'}. Giữ màn hình sáng.`}</div><div class="row" style="justify-content:flex-end"><button class="btn" data-close>Đóng</button><button class="btn pri" id="expGo" ${mime?'':'disabled'}>Bắt đầu xuất</button></div>`);
 const dq=()=>{$('#qs').innerHTML=[[720,'HD 720p'],[1080,'Full HD 1080p']].map(([v,l])=>`<button class="chip ${q===v?'on':''}" data-q="${v}">${l}</button>`).join('');$$('[data-q]').forEach(b=>b.onclick=()=>{q=+b.dataset.q;dq()})};dq();
 $('#expGo').onclick=()=>startExport(q)}
async function startExport(q){initAudio();pause();S.cmp='';S.tool='';
 if([...S.clips,...S.items].some(c=>c.mid&&BT.needAI(c)&&missing(c).length)){openMd('<h2>Chuẩn bị xuất…</h2><div class="note" id="aiPrep">AI đang dò mặt và dáng trong video.</div>');await ensureAI()}
 const keepSel=S.sel;S.sel=null;const mime=pickMime(),oq=S.q;S.q=q;exporting=true;sizeCanvas();cancelled=false;seek(0);
 openMd(`<h2>Đang xuất video…</h2><div class="bar"><i id="pb"></i></div><div class="note" id="pt">Giữ màn hình sáng, không chuyển app.</div><button class="btn" id="pc_">Huỷ</button>`);$('#pc_').onclick=()=>{cancelled=true;pause();onEnd&&onEnd()};
 const stream=cv.captureStream(30);if(dest){dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));master.gain.value=0}
 try{rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:q>=1080?10e6:6e6,audioBitsPerSecond:160e3})}catch(e){rec=new MediaRecorder(stream)}
 chunks=[];rec.ondataavailable=e=>e.data&&e.data.size&&chunks.push(e.data);const done=new Promise(r=>rec.onstop=r);
 try{wl=await navigator.wakeLock?.request('screen')}catch(e){}
 await new Promise(r=>setTimeout(r,350));draw();
 const tick=setInterval(()=>{$('#pb').style.width=(S.t/S.total*100)+'%';$('#pt').textContent=`Đã xuất ${fmt(S.t)} / ${fmt(S.total)}`},250);
 rec.start(500);await new Promise(r=>setTimeout(r,150));await new Promise(r=>{onEnd=r;play()});await new Promise(r=>setTimeout(r,400));if(rec.state!=='inactive')rec.stop();await done;
 clearInterval(tick);wl&&wl.release&&wl.release();wl=null;exporting=false;if(master)master.gain.value=1;stream.getTracks().forEach(t=>t.stop());S.q=oq;sizeCanvas();seek(0);S.sel=keepSel;
 if(cancelled){closeMd();return}
 const type=(rec.mimeType||mime||'video/webm').split(';')[0];outBlob=new Blob(chunks,{type});const ext=type.includes('mp4')?'mp4':'webm',d=new Date(),p2=n=>String(n).padStart(2,'0');
 outName=`${(PNAME||'video').replace(/[^\p{L}\d]+/gu,'-').slice(0,40)}-${d.getFullYear()}${p2(d.getMonth()+1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}.${ext}`;
 let saved='';if(PID){try{await saveProject(true);const p=await IDB.get('projects',PID);const bid='o'+PID;await IDB.put('blobs',{id:bid,blob:outBlob});Object.assign(p,{status:'done',duyet:'',outBlobId:bid,outName,outSize:outBlob.size,outDur:S.total,exported:Date.now()});await IDB.put('projects',p);saved=' Đã lưu vào Studio, chờ duyệt ở mục Duyệt.'}catch(e){}}
 openMd(`<h2>Xuất xong</h2><video controls playsinline src="${URL.createObjectURL(outBlob)}"></video><div class="note">${esc(outName)} · ${(outBlob.size/1048576).toFixed(1)} MB.${saved} Trên iPhone: bấm "Lưu / Chia sẻ" rồi chọn "Lưu video".</div><div class="row" style="justify-content:flex-end"><button class="btn" data-close>Đóng</button>${saved?`<a class="btn" href="studio/#duyet/video">Sang mục Duyệt</a>`:''}<button class="btn pri" id="sv">Lưu / Chia sẻ</button></div>`);$('#sv').onclick=saveOut}
const saveOut=()=>outBlob&&giveFile(outBlob,outName);
async function giveFile(blob,name){const f=new File([blob],name,{type:blob.type});
 if(navigator.canShare&&navigator.canShare({files:[f]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove()}
async function coverShot(){if(!S.total)return;const os=S.sel,oc=S.cmp;S.sel=null;S.cmp='';draw();S.sel=os;S.cmp=oc;const url=cv.toDataURL('image/jpeg',.9);draw();
 const a=document.createElement('a');a.href=url;a.download=(PNAME||'anh-bia')+'.jpg';a.click();
 if(PID){const c=document.createElement('canvas'),k=160/Math.max(cv.width,cv.height);c.width=cv.width*k;c.height=cv.height*k;c.getContext('2d').drawImage(cv,0,0,c.width,c.height);const p=await IDB.get('projects',PID);if(p){p.thumb=c.toDataURL('image/jpeg',.75);await IDB.put('projects',p)}}toast('Đã lưu ảnh bìa')}

/* ---------- liên kết Studio (IndexedDB) ---------- */
let PID=new URLSearchParams(location.search).get('p'),lastSaved='',PNAME='';
async function ensureProject(){if(PID)return;PID='p'+Date.now().toString(36);const d=new Date();PNAME='Dự án '+d.toLocaleDateString('vi-VN')+' '+d.toTimeString().slice(0,5);
 await IDB.put('projects',{id:PID,name:PNAME,created:Date.now(),updated:Date.now(),status:'editing',source:'editor',ratio:S.ratio,media:[],clips:[],items:[],zooms:[],texts:[],music:[]});history.replaceState(null,'','?p='+PID);$('#projName').textContent=PNAME}
async function saveProject(force){if(!PID)return;const cur=snap();if(cur===lastSaved&&!force)return;
 const p=await IDB.get('projects',PID)||{id:PID,name:PNAME||'Dự án',created:Date.now()};const o=JSON.parse(cur);const v=S.media.find(m=>m.type==='video'&&m.thumb);
 Object.assign(p,o,{name:PNAME||p.name,texts:o.items.filter(x=>x.kind==='text'||x.kind==='sub'),media:S.media.filter(m=>m.blobId).map(m=>({id:m.id,type:m.type,name:m.name,blobId:m.blobId,dur:m.dur})),updated:Date.now(),dur:S.total,status:p.status==='done'?'done':'editing'});
 if(S.abDone){delete p.autoBeauty;p.ai=S.aiP}if(v&&!p.thumb)p.thumb=v.thumb;await IDB.put('projects',p);lastSaved=cur;updMeta(true)}
function updMeta(saved){const nt=S.items.filter(x=>x.kind==='text').length,nb=S.items.filter(x=>x.kind==='broll').length;$('#meta').textContent=`${saved||lastSaved===snap()?'Đã lưu':'Đang sửa'} · ${fmt(S.total)} sau khi cắt · ${nt} chữ · ${nb} cảnh trám`}
async function loadProject(){S.brand=await KV.get('brand',null);if(!PID){renderPane();return}const p=await IDB.get('projects',PID);if(!p){PID=null;renderPane();return}
 PNAME=p.name;$('#projName').textContent=p.name;document.title=p.name+' · Dựng Video';
 for(const pm of p.media||[]){const b=await IDB.get('blobs',pm.blobId);if(!b)continue;const m=await mkMedia(b.blob,pm.type,pm.name,pm.id);m.blobId=pm.blobId}
 S.ratio=p.ratio||'9:16';S.fx=Object.assign({trans:'none',tdur:.3},p.fx||{});S.clips=p.clips||[];S.music=p.music||[];S.zooms=p.zooms||[];
 S.items=p.items||(p.texts||[]).map(t=>({...t,kind:t.kind||(t.y>.7&&t.size<=56?'sub':'text')}));
 uid=1+Math.max(0,...S.media.map(m=>m.id),...S.clips.map(c=>c.id),...S.items.map(t=>t.id),...S.music.map(m=>m.id),...S.zooms.map(z=>z.id));
 layout();for(const c of S.clips)if(c.zoom&&c.zoom!==1){S.zooms.push({id:nid(),start:c.start,dur:clen(c),scale:c.zoom,mode:'cut',auto:1});c.zoom=1}
 const fs=new Set(S.items.map(t=>t.font).filter(Boolean));if(document.fonts)await Promise.all([...fs].map(f=>document.fonts.load(`800 40px "${f}"`).catch(()=>{})));
 sizeCanvas();lastSaved=snap();refresh();setTimeout(fitTL,50);
 if(p.autoBeauty){await aiBeauty(S.clips,true);S.abDone=true;p.ai=p.ai||{};const R=S.aiRep||{done:[],tips:[]};p.ai.done=[...(p.ai.done||[]),...R.done];p.ai.tips=[...(p.ai.tips||[]),...R.tips];S.aiP=p.ai;await saveProject(true)}
 if(new URLSearchParams(location.search).get('export')){history.replaceState(null,'','?p='+PID);aiDoneMd(p)}}
function aiDoneMd(p){const a=p.ai||{},L=(t,arr,c)=>arr&&arr.length?`<div class="ail ${c||''}"><b>${t}</b>${arr.map(x=>`<div>${c?'• ':'✓ '}${esc(x)}</div>`).join('')}</div>`:'';
 openMd(`<h2>AI đã dựng xong</h2><div class="note">${esc(p.name)} · ${fmt(S.total)}. Bấm Xuất video là xong, hoặc xem lại trước.</div>${L('AI đã làm',a.done)}${L('Gợi ý cho anh',a.tips,'tip')}
 <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="adEdit">Chỉnh tay</button><button class="btn" id="adPlay">Xem lại</button><button class="btn pri" id="adExp">Xuất video</button></div>`);
 $('#adEdit').onclick=closeMd;$('#adPlay').onclick=()=>{closeMd();seek(0);play()};$('#adExp').onclick=()=>startExport(1080)}

/* ---------- khởi tạo ---------- */
function refresh(){layout();renderTL();renderPane();$('#empty').style.display=S.clips.length||S.items.length||S.music.length?'none':'grid';updTime();syncMedia(true);draw();updUR();updMeta();ensureSoon()}
paint();$('#bStudio').innerHTML=ic('side');$('#bUndo').innerHTML=ic('undo');$('#bRedo').innerHTML=ic('redo');$('#bFull').innerHTML=ic('full');$('#bMore').innerHTML=ic('more');$('#aiFab').innerHTML=ic('spark');
$('#bUndo').onclick=doUndo;$('#bRedo').onclick=doRedo;$('#bPlay').onclick=()=>S.playing?pause():play();$('#bBack').onclick=()=>seek(S.t-1);$('#bFwd').onclick=()=>seek(S.t+1);
$('#bLite').onclick=()=>{S.lite=!S.lite;$('#bLite').classList.toggle('on',S.lite);sizeCanvas();draw()};
$('#bigAdd').onclick=()=>$('#fMedia').click();$('#bExport').onclick=openExport;$('#bCover').onclick=coverShot;$('#aiFab').onclick=aiCmd;
$('#bFull').onclick=()=>{const st=$('#stage');(st.requestFullscreen||st.webkitRequestFullscreen||(()=>{})).call(st)};
const ratioMenu=()=>openMd(`<h2>Tỉ lệ khung hình</h2><div class="menu">${Object.keys(RATIOS).map(r=>`<button data-r="${r}">${r}${r==='9:16'?' — TikTok, Reels, Shorts':r==='16:9'?' — YouTube, Facebook':r==='4:5'?' — Facebook, Instagram':' — Vuông'}${S.ratio===r?' ✓':''}</button>`).join('')}</div>`);
$('#bRatio').onclick=ratioMenu;
$('#bMore').onclick=()=>{openMd(`<h2>Thêm</h2><div class="menu"><button id="m1">+ Thêm video / ảnh</button><button id="m2">Tỉ lệ khung hình (${S.ratio})</button><button id="m3">Ảnh bìa (lưu khung hiện tại)</button><button id="m4">Sửa bằng lời</button><a class="btn" href="studio/" style="justify-content:flex-start">Về Studio ND94</a><button data-close>Đóng</button></div><div class="note">Phím tắt: Space phát/dừng · S tách · Delete xoá · ←/→ tua · Ctrl+Z hoàn tác · Ctrl + cuộn để phóng timeline</div>`);
 $('#m1').onclick=()=>{closeMd();$('#fMedia').click()};$('#m2').onclick=ratioMenu;$('#m3').onclick=()=>{closeMd();coverShot()};$('#m4').onclick=()=>{closeMd();aiCmd()}};
$('#mdc').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b){commit();S.ratio=b.dataset.r;sizeCanvas();closeMd();refresh()}});
$('#projName').onclick=()=>{const n=prompt('Tên dự án',PNAME||'');if(n&&n.trim()){PNAME=n.trim();$('#projName').textContent=PNAME;ensureProject().then(()=>saveProject(true))}};
$('#bSplit').onclick=split;$('#bDel').onclick=del;$('#zIn').onclick=()=>zoomTo(S.Z*1.4);$('#zOut').onclick=()=>zoomTo(S.Z/1.4);$('#zoomR').oninput=e=>zoomTo(+e.target.value);$('#bFit').onclick=fitTL;
$('#fMedia').onchange=e=>{addFiles([...e.target.files]);e.target.value=''};$('#fBroll').onchange=e=>{addFiles([...e.target.files],'broll');e.target.value=''};$('#fMusic').onchange=e=>{addFiles([...e.target.files],'music');e.target.value=''};
$('#bStudio').addEventListener('click',async e=>{e.preventDefault();try{await saveProject()}catch(_){}location.href='studio/'});
addEventListener('resize',()=>{fitCanvas();renderTL()});new ResizeObserver(fitCanvas).observe($('#stage'));
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(e.code==='Space'){e.preventDefault();S.playing?pause():play()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?doRedo():doUndo()}
 else if(e.key==='s'||e.key==='S')split();else if(e.key==='Delete'||e.key==='Backspace')del();else if(e.key==='ArrowLeft')seek(S.t-(e.shiftKey?1:.1));else if(e.key==='ArrowRight')seek(S.t+(e.shiftKey?1:.1));else if(e.key==='Escape')select(null)});
setInterval(()=>{if(!exporting)saveProject().catch(()=>{})},2500);
addEventListener('pagehide',()=>{saveProject().catch(()=>{})});document.addEventListener('visibilitychange',()=>{document.hidden&&saveProject().catch(()=>{})});
sizeCanvas();refresh();loadProject().catch(e=>console.warn(e));
if('serviceWorker'in navigator&&/^https:|^http:\/\/localhost/.test(location.href))navigator.serviceWorker.register('sw.js').catch(()=>{});
window.__app={S,addFiles,refresh,play,pause,seek,split,saveProject,makeSubs,autoCut,draw,aiBeauty,ensureAI};
})();

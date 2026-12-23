/* Studio ND94 — dashboard điều phối: AI edit theo mẫu → app dựng video → lịch đăng mạng xã hội.
   Dữ liệu dùng chung với app dựng (../index.html) qua IndexedDB "nhip-studio" (cùng origin). */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const uidS=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const EDITOR='../';

/* ---------- IndexedDB (dùng chung với app dựng) ---------- */
const IDB=(()=>{let dbp;const open=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('nhip-studio',1);r.onupgradeneeded=()=>{const d=r.result;['projects','blobs','kv'].forEach(s=>d.objectStoreNames.contains(s)||d.createObjectStore(s,{keyPath:'id'}))};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=async(s,m,f)=>{const d=await open();return new Promise((res,rej)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
 return{get:(s,k)=>tx(s,'readonly',st=>st.get(k)),put:(s,v)=>tx(s,'readwrite',st=>st.put(v)),del:(s,k)=>tx(s,'readwrite',st=>st.delete(k)),all:s=>tx(s,'readonly',st=>st.getAll())}})();
const KV={async get(k,d){const r=await IDB.get('kv',k).catch(()=>null);return r?r.v:d},set:(k,v)=>IDB.put('kv',{id:k,v})};

/* ---------- icon ---------- */
const IC={img:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 16l5-5 4 4 2.5-2.5L20 17M15.5 9h.1"/>',check:'<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.7L16 9.5"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',branch:'<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 8.5v7M18 10.5c0 4-6 3-11 6"/>',home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',cube:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',share:'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',chart:'<path d="M5 20V10M10 20V5M15 20v-7M20 20V9"/>',plug:'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',side:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M10 5v14"/>',trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',cut:'<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 17M8 15.5L20 7"/>',tpl:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16M10 10v10"/>',cc:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M10 10.5a2 2 0 100 3M16 10.5a2 2 0 100 3"/>',brand:'<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r="1.2"/><circle cx="14" cy="9" r="1.2"/><circle cx="15.5" cy="13" r="1.2"/>',clip:'<path d="M15 7l-6.5 6.5a2 2 0 002.8 2.8L18 9.6a4 4 0 00-5.7-5.7L5.6 10.6a6 6 0 008.5 8.5L20 13"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/>',link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',head:'<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',bell:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',dl:'<path d="M12 5v14M6 13l6 6 6-6"/>'};
const ic=(n,s)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${s?` style="width:${s}px;height:${s}px"`:''}>${IC[n]||''}</svg>`;
const paintIcons=(root=document)=>root.querySelectorAll('[data-ic]').forEach(e=>{if(!e.dataset.icd){e.insertAdjacentHTML('afterbegin',ic(e.dataset.ic));e.dataset.icd=1}});

/* ---------- danh mục & mẫu edit ---------- */
const CATS=[['all','Tất cả'],['mine','Đã cài'],['capcut','✦ Kiểu CapCut'],['talking','Video talking head'],['thoitrang','Thời trang'],['mypham','Mỹ phẩm'],['lamdep','Làm đẹp – Spa'],['mebe','Mẹ & bé'],['banhang','Bán hàng online'],['review','Review'],['kienthuc','Chia sẻ kiến thức'],['canhan','Thương hiệu cá nhân'],['vlog','Vlog gia đình'],['fnb','F&B – Nhà hàng'],['bds','Bất động sản'],['noithat','Nội thất'],['podcast','Podcast'],['marketing','Marketing']];
// [id, tên, ngành, hạng, font, màu tiêu đề trên, dưới, màu nhấn, kiểu phụ đề, bộ lọc, mô tả, nền1, nền2, nhãn, kêu gọi, zoom]
const TPL_RAW=[
['talk-neon','Talking head Neon Chanh','talking,kienthuc,canhan','PRO','Be Vietnam Pro','#f4ff9a','#b6f01f','#d7ff3a','stroke','none','Tiêu đề chanh gradient, từ khoá bật lớn giữa khung, zoom xen kẽ theo nhịp nói.','#20240a','#050505','MẸO HAY','Theo dõi để xem phần tiếp',1.12],
['tt-vangkim','Thời Trang Vàng Kim','thoitrang,canhan','PRO','Playfair Display','#fff3c4','#e8b44a','#e8b44a','box','warm','Chữ serif vàng kim sang trọng, phụ đề hộp đen mờ, tông ấm cho ảnh mặc thử.','#2a1f0c','#0a0806','NEW ARRIVAL','Inbox shop để giữ size',1.08],
['tt-chuxep','Phối Đồ Chữ Xếp','thoitrang,banhang','BASIC','Oswald','#ffffff','#ffd23f','#ffd23f','stroke','vivid','Chữ đứng in hoa xếp tầng, hợp video phối đồ, outfit theo ngày.','#1b1b1b','#3a2f00','OUTFIT','Lưu lại để phối theo nhé',1.12],
['bh-order','Order Quảng Châu Đỏ','banhang,thoitrang','PRO','Montserrat','#ffe14d','#ff7a1a','#ff3b3b','accent','vivid','Nhãn đỏ, giá và con số bật lớn, nhịp nhanh cho video hàng order về.','#3a0a0a','#0d0303','HÀNG VỀ','Bấm giỏ hàng để đặt ngay',1.18],
['mp-hongngoc','Mỹ Phẩm Hồng Ngọc','mypham,lamdep','PREMIUM','Playfair Display','#ffd1e1','#ff5c9a','#ff5c9a','box','bright','Tông hồng sáng da, chữ serif mềm, hợp review serum, kem dưỡng.','#3a1024','#0c0508','SKINCARE','Comment "tư vấn" để được soi da',1.08],
['mp-dalieu','Bác Sĩ Da Liễu Xanh','mypham,lamdep,kienthuc','PRO','Be Vietnam Pro','#d9fff6','#19e3cf','#19e3cf','box','cool','Phong cách chuyên gia: nhãn xanh ngọc, phụ đề hộp, nhấn từng hoạt chất.','#062a28','#030a0a','CHUYÊN GIA','Lưu video để áp dụng',1.1],
['sp-kemsua','Spa Kem Sữa','lamdep','BASIC','Playfair Display','#ffffff','#f3d9b1','#f3d9b1','stroke','bright','Màu kem dịu, nhịp chậm, hợp video liệu trình spa và trước – sau.','#2b241a','#0b0906','LIỆU TRÌNH','Đặt lịch qua inbox',1.06],
['mb-pastel','Mẹ & Bé Pastel','mebe,vlog','BASIC','Montserrat','#ffffff','#a7d8ff','#7cc4ff','box','bright','Pastel xanh dễ thương, phụ đề bo tròn, hợp đồ bé 1–10 tuổi.','#10283d','#060b10','ĐỒ BÉ','Mẹ inbox để chọn size cho bé',1.08],
['mb-dodoi','Đồ Đôi Mẹ Con','mebe,thoitrang','PRO','Montserrat','#ffe0ec','#ff8fb8','#ff8fb8','accent','warm','Hồng đào ngọt, nhãn "mẹ & bé", hợp video đồ đôi mẹ con.','#3a1424','#0e0508','ĐỒ ĐÔI','Chọn set đôi trong giỏ hàng',1.1],
['kt-toigian','Chuyên Gia Tối Giản','kienthuc,canhan,podcast','BASIC','Be Vietnam Pro','#ffffff','#cfcfd6','#ffffff','stroke','none','Trắng – đen tối giản, chữ sạch, tập trung vào nội dung nói.','#1a1a1d','#060607','CHIA SẺ','Theo dõi để học thêm',1.08],
['rv-thecam','Review Thẻ Cam','review,banhang,fnb','BASIC','Oswald','#ffffff','#ffb347','#ff9a1f','accent','vivid','Thẻ cam nổi bật, chấm điểm từng ý, hợp review sản phẩm.','#3a2208','#0d0803','REVIEW','Link sản phẩm ở giỏ hàng',1.12],
['bh-sale','Săn Sale Poster Đỏ','banhang,marketing','PREMIUM','Oswald','#ffffff','#ffe14d','#ff2e4d','accent','vivid','Poster sale đỏ – vàng, con số giảm giá bật to, zoom mạnh.','#4a0610','#120204','SALE SỐC','Săn ngay kẻo hết',1.2],
['bh-live','Unbox Livestream Tím','banhang,review','PRO','Montserrat','#f0e1ff','#a46bff','#a46bff','box','cool','Tím neon kiểu livestream, nhãn "mở hộp", hợp video unbox hàng order.','#1f0f3a','#08040f','UNBOX','Xem live tối nay 8h',1.12],
['fnb-vangdem','F&B Vàng Đêm','fnb','BASIC','Oswald','#fff2b3','#ffc400','#ffc400','stroke','warm','Vàng đêm ấm, chữ đứng, hợp quán ăn, món mới.','#2e2300','#0a0800','MÓN MỚI','Ghé quán hoặc đặt giao',1.1],
['vl-nang','Vlog Gia Đình Nắng','vlog,mebe','BASIC','Dancing Script','#ffffff','#ffd88a','#ffd88a','stroke','warm','Chữ viết tay, tông nắng ấm cho vlog gia đình và các con.','#2e2210','#0b0804','NHÀ MÌNH','Theo dõi nhà mình nhé',1.06],
['ca-dentrang','Cá Nhân Đen Trắng','canhan,podcast','PRO','Playfair Display','#ffffff','#bdbdbd','#ffffff','stroke','bw','Đen trắng điện ảnh, chữ serif, hợp thương hiệu cá nhân.','#1d1d1d','#000000','GÓC NHÌN','Follow để nghe tiếp',1.08],
['pc-phongthu','Podcast Phòng Thu','podcast,kienthuc','BASIC','Be Vietnam Pro','#ffffff','#8ad0ff','#8ad0ff','box','none','Tông xanh phòng thu, phụ đề lớn dễ đọc, hợp đoạn trích podcast.','#0b2236','#04090e','PODCAST','Nghe bản đầy đủ ở kênh',1.06],
['bds-chulon','Bất Động Sản Chữ Lớn','bds','PRO','Montserrat','#ffffff','#7cf0c5','#2fd49a','accent','vivid','Con số diện tích, giá bật lớn, nhãn xanh, hợp video dẫn tour.','#06301f','#020c08','DỰ ÁN','Để lại SĐT nhận bảng giá',1.12],
['nt-kemcam','Nội Thất Kem Cam','noithat','BASIC','Playfair Display','#fff4e6','#ff9a52','#ff9a52','box','warm','Kem – cam ấm cúng, hợp video nội thất, decor.','#33200f','#0c0804','DECOR','Inbox để nhận báo giá',1.08],
['ld-truocsau','Trước – Sau Tím','lamdep,mypham','PRO','Montserrat','#ffffff','#c79bff','#b07cff','accent','bright','Nhãn TRƯỚC / SAU, nhấn kết quả, hợp video làm đẹp.','#22113a','#08050e','TRƯỚC – SAU','Đặt lịch trải nghiệm',1.12],
['mk-xephang','Bảng Xếp Hạng Chanh','marketing,kienthuc','PRO','Oswald','#ffffff','#d7ff3a','#d7ff3a','accent','none','Top 3 – top 5, số thứ tự bật to, hợp video danh sách.','#1d230a','#060702','TOP 5','Lưu lại danh sách này',1.15],
['kt-5buoc','Kiến Thức 5 Bước','kienthuc,marketing','PREMIUM','Be Vietnam Pro','#ffffff','#ff7a45','#ff7a45','box','none','Bước 1, 2, 3… hiện lần lượt, hợp video hướng dẫn.','#331407','#0d0502','HƯỚNG DẪN','Làm theo và kể mình nghe',1.1]];
const tplFrom=r=>({id:r[0],n:r[1],cats:r[2].split(','),tier:r[3],font:r[4],grad:[r[5],r[6]],acc:r[7],sub:r[8],filter:r[9],d:r[10],bg:[r[11],r[12]],label:r[13],cta:r[14],zoom:r[15]});
// mẫu kiểu CapCut: thêm chuyển cảnh + hiệu ứng chữ
const CC_RAW=[
['cc-beat','Beat Giật Zoom','capcut,thoitrang,banhang,mypham','PRO','Oswald','#ffffff','#ff4f9a','#ff4f9a','accent','vivid','Cắt theo nhịp nhanh, zoom giật ở mỗi lần chuyển cảnh, chữ nảy.','#2a0716','#09070a','NEW','Inbox shop ngay',1.16,'zoom','bounce'],
['cc-flash','Loé Sáng Lookbook','capcut,thoitrang,mebe','PREMIUM','Playfair Display','#ffffff','#ffd1e4','#ff8fbf','stroke','bright','Lookbook thời trang: loé sáng khi đổi outfit, chữ trượt lên.','#3a2030','#0b0709','OUTFIT','Lưu lại để phối theo nha',1.1,'flash','slide'],
['cc-velocity','Velocity Lướt Nhanh','capcut,thoitrang,review','PRO','Montserrat','#ffffff','#7ff0ff','#19e3cf','box','cool','Kiểu velocity: lướt ngang khi chuyển cảnh, nhịp nhanh.','#06222a','#050708','HOT','Theo dõi để xem tiếp',1.14,'whip','pop'],
['cc-shake','Rung Mạnh Sale','capcut,banhang,mypham','PRO','Oswald','#ffffff','#ffe14d','#ff2e4d','accent','vivid','Rung khung ở mỗi lần cắt, chữ giá bật lớn: hợp video xả kho, flash sale.','#2a0608','#0a0505','SALE','Chốt đơn ngay hôm nay',1.18,'shake','bounce'],
['cc-soft','Chớp Mềm Vlog','capcut,vlog,mebe,canhan','BASIC','Dancing Script','#ffffff','#ffd88a','#ffb3c7','stroke','warm','Vlog gia đình: chớp đen nhẹ giữa các cảnh, chữ đánh máy.','#2a1d12','#090807','','Theo dõi để xem cả nhà mình nha',1.06,'dip','type'],
['cc-spin','Xoay Nhẹ Try-on','capcut,thoitrang,mebe','PRO','Montserrat','#ffffff','#c79bff','#b07cff','box','vivid','Try-on / mặc thử: xoay nhẹ khi đổi đồ, chữ trượt lên.','#1d0a33','#08060a','TRY ON','Inbox để chọn size',1.1,'spin','slide']];
const BUILTIN=[...CC_RAW,...TPL_RAW].map(r=>({...tplFrom(r),trans:r[16]||'',anim:r[17]||''}));
const MINE={id:'mine',n:'Kho hiệu ứng của tôi',cats:['mine'],tier:'CỦA TÔI',font:'Be Vietnam Pro',grad:['#f4ff9a','#b6f01f'],acc:'#d7ff3a',sub:'stroke',filter:'none',d:'AI tự chọn chữ, hiệu ứng theo bộ nhận diện thương hiệu của bạn.',bg:['#1b1f08','#070707'],label:'',cta:'Theo dõi để xem thêm',zoom:1.12,mine:true};
const FONTS=['Be Vietnam Pro','Montserrat','Oswald','Playfair Display','Dancing Script'];
const PLAT={tiktok:['TikTok','#25f4ee','https://www.tiktok.com/tiktokstudio/upload'],facebook:['Facebook','#1877f2','https://www.facebook.com/'],instagram:['Instagram','#ff4f8b','https://www.instagram.com/'],youtube:['YouTube','#ff3b30','https://studio.youtube.com/'],shopee:['Shopee Video','#ff6a2b','https://banhang.shopee.vn/'],threads:['Threads','#ffffff','https://www.threads.net/'],linkedin:['LinkedIn','#2a7fff','https://www.linkedin.com/'],x:['X','#d0d0d0','https://x.com/']};

/* ---------- trạng thái ---------- */
const ST={view:'home',mode:'edit',files:[],ratio:'auto',prompt:'',tpl:'talk-neon',cat:'all',q:'',vq:'',
 set:{autoCut:true,level:'vua',subs:true,beauty:false,transcript:'',useBrand:true,shortLen:30,shortMax:5},
 projects:[],custom:[],styles:[],branches:[],branch:'',tplPicked:false,music:[],trend:[],plan:[],planF:'',media:[],refs:[],brand:null,brands:[],channels:[],posts:[],reports:[],jobs:{},fxTab:'capcut',soTab:'plan',week:0};
const allTpl=()=>[MINE,...ST.custom,...BUILTIN];
const T=id=>allTpl().find(t=>t.id===id)||BUILTIN[0];

/* ---------- tiện ích ---------- */
const fmtT=s=>{s=Math.max(0,s||0);const m=Math.floor(s/60);return m+':'+String(Math.floor(s%60)).padStart(2,'0')};
const ago=t=>{const d=(Date.now()-t)/1000;if(d<60)return'vừa xong';if(d<3600)return Math.floor(d/60)+' phút trước';if(d<86400)return Math.floor(d/3600)+' giờ trước';return Math.floor(d/86400)+' ngày trước'};
const fmtN=v=>{v=+v||0;if(v>=1e6)return(v/1e6).toFixed(1).replace('.',',')+' Tr';if(v>=1e3)return(v/1e3).toFixed(1).replace('.',',').replace(',0','')+' N';return String(Math.round(v))};
const pct=v=>(v*100).toFixed(2).replace('.',',')+'%';
let toastT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600)};
const copy=async t=>{try{await navigator.clipboard.writeText(t);toast('Đã copy')}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove();toast('Đã copy')}};
function modal(html,cls=''){const m=$('#modal');m.innerHTML=`<div class="md ${cls}">${html}</div>`;m.classList.add('on');paintIcons(m);return m.firstElementChild}
const closeModal=()=>{$('#modal').classList.remove('on');$('#modal').innerHTML=''};

/* ---------- đọc video ---------- */
function probeVideo(file){return new Promise(res=>{const v=document.createElement('video');v.preload='auto';v.muted=true;v.playsInline=true;const url=URL.createObjectURL(file);v.src=url;
 let done=false;const fin=(thumb)=>{if(done)return;done=true;const o={dur:isFinite(v.duration)?v.duration:0,w:v.videoWidth,h:v.videoHeight,thumb};URL.revokeObjectURL(url);v.removeAttribute('src');v.load();res(o)};
 v.onloadedmetadata=()=>{v.currentTime=Math.min(1,(v.duration||2)/3)};
 v.onseeked=()=>{try{const c=document.createElement('canvas'),k=160/Math.max(v.videoWidth,v.videoHeight||1);c.width=Math.round(v.videoWidth*k)||90;c.height=Math.round(v.videoHeight*k)||160;c.getContext('2d').drawImage(v,0,0,c.width,c.height);fin(c.toDataURL('image/jpeg',.7))}catch(e){fin('')}};
 v.onerror=()=>fin('');setTimeout(()=>fin(''),12000)})}
async function addVideos(files,replace){
 const isImg=f=>f.type.startsWith('image')||/\.(jpe?g|png|webp|hei[cf])$/i.test(f.name);
 files=[...files].filter(f=>f.type.startsWith('video')||/\.(mp4|mov|m4v|webm)$/i.test(f.name)||(!replace&&isImg(f)));if(!files.length)return toast(replace?'Cắt clip ngắn cần 1 video':'Chọn video hoặc ảnh');
 if(replace)ST.files=[];
 const hong=[];for(let f of files)try{f=await heicJpg(f);const info=isImg(f)?await probeImage(f):await probeVideo(f);ST.files.push({file:f,name:f.name,...info})}catch(e){hong.push(f.name)}
 render();if(hong.length)toast('Không đọc được: '+hong.join(', '))}

/* ---------- AI edit (xử lý ngay trên máy) ---------- */
async function speechSegments(blob,dur,level){
 const ab=await blob.arrayBuffer();const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OAC)throw new Error('no-audio');
 const sr=16000,oc=new OAC(1,sr,sr);
 const buf=await new Promise((res,rej)=>{try{const p=oc.decodeAudioData(ab,res,rej);p&&p.catch&&p.catch(rej)}catch(e){rej(e)}});
 const N=buf.length,chs=[];for(let c=0;c<buf.numberOfChannels;c++)chs.push(buf.getChannelData(c));
 const R=buf.sampleRate,win=Math.round(R*.02),F=Math.floor(N/win),rms=new Float32Array(F);
 for(let i=0;i<F;i++){let s=0;for(const d of chs)for(let j=i*win,e=j+win;j<e;j++)s+=d[j]*d[j];rms[i]=Math.sqrt(s/(win*chs.length))}
 const so=[...rms].sort((a,b)=>a-b),pq=q=>so[Math.floor(q*(so.length-1))]||0;
 const noise=pq(.12),loud=pq(.92);const thr=Math.max(.004,noise+(loud-noise)*(level==='nhieu'?.16:.11));
 const fd=.02,minGap=level==='nhieu'?.28:.42,pad=.1,minSeg=.22,segs=[];let st=-1;
 for(let i=0;i<=F;i++){const on=i<F&&rms[i]>thr;if(on&&st<0)st=i;if(!on&&st>=0){segs.push([st*fd,i*fd]);st=-1}}
 const m=[];for(const s of segs){const l=m[m.length-1];if(l&&s[0]-l[1]<minGap)l[1]=s[1];else m.push([...s])}
 const total=dur||N/R;return m.filter(s=>s[1]-s[0]>=minSeg).map(s=>[Math.max(0,s[0]-pad),Math.min(total,s[1]+pad)]).reduce((a,s)=>{const l=a[a.length-1];if(l&&s[0]<=l[1])l[1]=s[1];else a.push(s);return a},[])}
function parsePrompt(p){p=p||'';const g=re=>{const m=p.match(re);return m?m[1].trim():''};
 return{beauty:/(AI|tự)\s*(làm đẹp|chỉnh da|chỉnh dáng)/i.test(p.normalize('NFC')),title:g(/ti[êe]u\s*đ[ềe]\s*[:：]\s*([^\n;]+)/i),kws:g(/nh[ấa]n\s*m[ạa]nh\s*[:：]?\s*([^\n;]+)/i).split(/[,，]/).map(s=>s.trim()).filter(Boolean),
  cta:g(/(?:k[êe]u\s*g[ọo]i|cta)\s*[:：]\s*([^\n;]+)/i),keepIntro:/gi[ữu]\s*(đoạn\s*)?m[ởo]\s*đ[ầa]u/i.test(p),noSubs:/kh[ôo]ng\s*(c[ầa]n\s*)?ph[ụu]\s*đ[ềe]/i.test(p),
  filter:/đen\s*tr[ắa]ng/i.test(p)?'bw':/m[àa]u\s*[ấa]m|t[ôo]ng\s*[ấa]m/i.test(p)?'warm':/m[àa]u\s*l[ạa]nh|t[ôo]ng\s*l[ạa]nh/i.test(p)?'cool':/t[ưu][ơo]i/i.test(p)?'vivid':''}}
function chunkWords(text){const w=text.replace(/\s+/g,' ').trim().split(' ').filter(Boolean),out=[];let cur=[];
 for(const x of w){cur.push(x);const s=cur.join(' ');if(cur.length>=7||s.length>=30||/[.!?…]$/.test(x)&&cur.length>=2||/[,;:]$/.test(x)&&cur.length>=3){out.push(s);cur=[]}}if(cur.length)out.push(cur.join(' '));return out}
function buildTexts(tp,brand,total,opt,nid){
 const T_=[],font=brand?brand.tFont:tp.font,grad=brand?brand.grad:tp.grad,acc=brand?brand.grad[brand.grad.length-1]:tp.acc,subF=brand?brand.sFont:'Be Vietnam Pro',subC=brand?brand.sColor:'#ffffff',subSt=brand?brand.sStyle||tp.sub:tp.sub;
 const P=opt.pp,lvl=opt.level,AN=tp.anim||'pop';const tx=(o)=>T_.push({id:nid(),kind:'text',x:.5,stroke:true,bg:'',color:'#ffffff',font,...o});
 const hook=P.title||(opt.transcript?chunkWords(opt.transcript.split(/[.!?\n]/)[0]||'')[0]:'')||opt.name;
 const hd=Math.min(3,Math.max(1.2,total*.3));
 if(hook)tx({text:hook,start:0,dur:hd,y:.2,size:76,color:grad[grad.length-1],grad,anim:AN});
 const lab=brand&&brand.label?brand.label:tp.label;if(lab&&(lvl==='nhieu'||tp.tier!=='BASIC'))tx({text:lab,start:0,dur:hd,y:.085,size:28,stroke:false,bg:acc,color:'#111111',font:brand?brand.lFont:font});
 let subs=[];
 if(opt.subs&&opt.transcript.trim()){const ch=chunkWords(opt.transcript),wt=ch.map(c=>c.length+4),W=wt.reduce((a,b)=>a+b,0);let t=.15;const span=Math.max(.5,total-.3);
  ch.forEach((c,i)=>{const d=span*wt[i]/W;subs.push({c,t,d});t+=d});
  for(const s of subs){const st=subSt==='box'?{stroke:false,bg:'rgba(0,0,0,.62)',color:subC}:subSt==='accent'?{stroke:false,bg:acc,color:'#111111'}:{stroke:true,color:subC};
   tx({kind:'sub',text:s.c,start:s.t,dur:Math.max(.4,s.d-.02),y:.76,size:50,font:subF,...st})}}
 // từ khoá nhấn
 const maxK=lvl==='nhieu'?8:3;let kws=[];
 if(subs.length){for(const s of subs){if(kws.length>=maxK)break;if(s.t<hd)continue;let hit=P.kws.find(k=>s.c.toLowerCase().includes(k.toLowerCase()));
   if(!hit){const m=s.c.match(/\d+[\d.,]*\s*(%|k|tr|triệu|nghìn|ngàn|bước|cách|mẹo|lý do|món|size)?/i);if(m&&m[0].trim().length>=1)hit=m[0].trim()}
   if(hit&&!kws.some(k=>Math.abs(k.t-s.t)<2.2))kws.push({k:hit,t:s.t})}}
 else if(P.kws.length){const n=Math.min(P.kws.length,maxK);P.kws.slice(0,n).forEach((k,i)=>kws.push({k,t:hd+(total-hd-2.5)*(i+.5)/n}))}
 for(const k of kws)if(k.t+1.3<total)tx({text:k.k.toUpperCase(),start:k.t,dur:1.3,y:.46,size:104,grad,color:grad[grad.length-1],anim:'pop'});
 const cta=P.cta||tp.cta;if(cta&&total>6){const d=Math.min(2.6,total*.2);tx({text:cta,start:total-d,dur:d,y:.6,size:46,stroke:false,bg:acc,color:'#111111',anim:'pop'})}
 return T_}
async function aiEdit(job,onp){
 const P=job.pp=job.sb?job.sb.P:parsePrompt(job.prompt);let id=1;const nid=()=>id++;const media=[],clips=[];const tp=T(job.tpl);
 const brand=job.brandObj||(job.useBrand&&(tp.mine||ST.brand)?ST.brand:null);const filter=P.filter||tp.filter;
 const lvl=job.level,zs=lvl==='nhieu'?[1,tp.zoom+.06,1.06,tp.zoom+.12]:[1,tp.zoom];let zi=0;
 onp(5,'Đọc video quay thô');
 for(const f of job.files){if(job.cancel)throw new Error('cancel');const blobId=f.blobId||uidS('b');if(!f.blobId){await IDB.put('blobs',{id:blobId,blob:f.file});f.blobId=blobId}
  media.push({id:nid(),type:f.image?'image':'video',name:f.name,blobId,dur:f.dur})}
 onp(18,'Tách âm thanh, tìm chỗ vấp và khoảng lặng');
 const kb=[];for(let i=0;i<job.files.length;i++){const f=job.files[i],m=media[i];let segs=job.segs?job.segs[i]:null;
  if(f.image){const d=f.dur||3;clips.push({id:nid(),mid:m.id,type:'image',in:0,out:d,dur:d,speed:1,filter,vol:1,fit:'cover',zoom:1});kb.push(clips.length-1);continue}
  if(!segs&&job.autoCut&&!P.noCut){try{segs=await speechSegments(f.file,f.dur,lvl)}catch(e){segs=null;job.warn='Không tách được âm thanh của video này, AI giữ nguyên đoạn quay (không cắt).'}}
  if(!segs||!segs.length)segs=[[0,f.dur||10]];
  if(P.keepIntro&&segs[0][0]>0)segs[0][0]=0;
  // chia đoạn dài để có nhịp zoom
  const maxL=lvl==='nhieu'?3.2:5.5,out=[];for(const s of segs){let a=s[0];while(s[1]-a>maxL*1.4){out.push([a,a+maxL]);a+=maxL}out.push([a,s[1]])}
  for(const s of out)clips.push({id:nid(),mid:m.id,type:'video',in:+s[0].toFixed(3),out:+s[1].toFixed(3),dur:3,speed:1,filter,vol:1,fit:'cover',zoom:zs[zi++%zs.length]});
  onp(18+40*(i+1)/job.files.length,'Cắt chỗ vấp, nói lặp và khoảng lặng')}
 if(job.cancel)throw new Error('cancel');
 const total=clips.reduce((a,c)=>a+(c.out-c.in),0);
 const zooms=[];{let x=0;clips.forEach((c,i)=>{if(kb.includes(i))zooms.push({id:nid(),start:x,dur:c.out-c.in,scale:1.14,mode:zooms.length%2?'out':'slow',auto:1});x+=c.out-c.in})}
 const raw=job.files.reduce((a,f)=>a+(f.dur||0),0);
 onp(70,job.transcript&&job.subs?'Tạo phụ đề tiếng Việt khớp lời':'Áp dụng mẫu: chữ, nhãn, kêu gọi');
 await new Promise(r=>setTimeout(r,250));
 const texts=buildTexts(tp,brand,total,{pp:P,level:lvl,transcript:job.subs&&!P.noSubs?job.transcript:'',subs:job.subs&&!P.noSubs,name:job.hookName||job.name},nid);
 onp(88,'Thêm zoom cắt cảnh, bộ lọc màu theo mẫu');await new Promise(r=>setTimeout(r,250));
 const ratio=job.ratio==='auto'?((job.files[0].h||16)>(job.files[0].w||9)?'9:16':'16:9'):job.ratio;
 const p={id:job.pid,name:job.name,created:Date.now(),updated:Date.now(),status:'editing',source:'ai',tpl:tp.id,tplName:tp.n,ratio,thumb:job.files[0].thumb||'',media,clips,texts,zooms,music:[],dur:total,rawDur:raw,
  autoBeauty:!!(job.beauty||P.beauty),branch:job.branch||'',purpose:job.purpose||'',brief:job.prompt||'',fx:{trans:tp.trans||(lvl==='nhieu'?'zoom':'none'),tdur:tp.trans==='dip'?.4:.3},
  ai:{cut:+(raw-total).toFixed(1),clips:clips.length,texts:texts.length,level:lvl,brand:!!brand,warn:job.warn||''}};
 if(job.music){const mid=nid();p.media.push({id:mid,type:'audio',name:job.music.name,blobId:job.music.blobId,dur:job.music.dur});p.music.push({id:nid(),mid,start:0,in:0,out:Math.min(job.music.dur||total,total),vol:job.subs||job.transcript?.18:.3})}
 Object.assign(p.ai,aiReport(job,p,tp,brand,texts,total,raw));
 await IDB.put('projects',p);onp(100,'Xong');return p}

/* hàng đợi việc AI */
async function runJob(job){
 job.pid=job.pid||uidS('p');ST.jobs[job.pid]=job;job.pct=0;job.step='Chờ AI nhận việc';renderSide();showJobModal(job);
 try{const p=await aiEdit(job,(v,s)=>{job.pct=Math.round(v);job.step=s;updJob(job)});job.done=true;job.project=p;await loadAll();updJob(job)}
 catch(e){job.err=e.message==='cancel'?'Đã huỷ việc.':'Lỗi: '+e.message;delete ST.jobs[job.pid];if(e.message!=='cancel'){await IDB.del('projects',job.pid).catch(()=>{})}updJob(job);renderSide()}}
function showJobModal(job){if(job.hidden)return;
 modal(`<div style="text-align:center"><div class="spin" id="jSpin"></div><h2 id="jT">ĐANG DỰNG VIDEO</h2><div class="note" id="jS">Đã giao việc cho AI — đang xử lý ngay trên máy của bạn.</div></div>
 <div class="pbar"><i id="jB"></i></div><ul class="slist" id="jL"></ul><div class="note" id="jW"></div>
 <div class="row" style="margin-top:12px"><button class="btn ghost red" data-act="job-cancel">Huỷ việc</button><span class="sp"></span><button class="btn ghost" data-act="job-hide">Ẩn xuống</button><button class="btn ghost" id="jOpen" data-act="job-open" disabled>Chỉnh tay</button><button class="btn pri" id="jExp" data-act="job-export" disabled>Xuất video →</button></div>`);
 $('#modal').dataset.job=job.pid;updJob(job)}
const STEPS=['Đọc video quay thô','Tách âm thanh, tìm chỗ vấp và khoảng lặng','Cắt chỗ vấp, nói lặp và khoảng lặng','Tạo phụ đề / áp dụng mẫu chữ','Thêm zoom cắt cảnh, bộ lọc màu theo mẫu','Lưu dự án, mở app dựng'];
function updJob(job){renderSideJob(job);if($('#modal').dataset.job!==job.pid||!$('#jB'))return;
 $('#jB').style.width=job.pct+'%';const idx=job.done?6:job.pct<18?0:job.pct<30?1:job.pct<70?2:job.pct<88?3:job.pct<100?4:5;
 $('#jL').innerHTML=STEPS.map((s,i)=>`<li class="${i<idx?'ok':i===idx?'cur':''}">${s}</li>`).join('');
 if(job.err){$('#jT').textContent='CHƯA DỰNG ĐƯỢC';$('#jS').textContent=job.err;$('#jSpin').style.display='none'}
 else if(job.done){const a=job.project.ai;$('#jT').textContent='AI ĐÃ DỰNG XONG';$('#jSpin').style.display='none';
  $('#jS').innerHTML=`Cắt bỏ <b>${a.cut}s</b> vấp/khoảng lặng · <b>${a.clips}</b> đoạn · <b>${a.texts}</b> lớp chữ · mẫu <b>${esc(job.project.tplName)}</b>`;$('#jOpen').disabled=false;$('#jExp').disabled=false;$('#jW').innerHTML=(a.warn?esc(a.warn)+'<br>':'')+aiListHtml(a);$('#jL').style.display='none'}
 else $('#jS').textContent=job.step+'… '+job.pct+'%'}

/* ---------- tải dữ liệu ---------- */
async function loadAll(){
 ST.projects=(await IDB.all('projects').catch(()=>[])).sort((a,b)=>(b.updated||0)-(a.updated||0));
 ST.custom=await KV.get('customTpl',[]);ST.brands=await KV.get('brands',[]);ST.brand=await KV.get('brand',null);
 ST.channels=await KV.get('channels',[]);ST.styles=await KV.get('styles',[]);ST.posts=await KV.get('posts',[]);ST.reports=await KV.get('reports',[]);
 ST.branches=await KV.get('branches',null);if(!ST.branches){ST.branches=JSON.parse(JSON.stringify(DEF_BRANCH));await KV.set('branches',ST.branches)}ST.branch=await KV.get('branchSel',ST.branches[0]?ST.branches[0].id:'');
 ST.music=await KV.get('musicLib',[]);ST.trend=await KV.get('trendSongs',[]);ST.plan=await KV.get('plan',[]);ST.media=await KV.get('mediaLib',[]);ST.refs=await KV.get('refs',[]);
 ST.set=Object.assign(ST.set,await KV.get('setupPref',{}));ST.tpl=await KV.get('tplSel',ST.tpl);
 renderSide()}
const saveKV=k=>KV.set(k,ST[{customTpl:'custom'}[k]||k]);

/* ---------- sidebar ---------- */
function renderSide(){const box=$('#vList');if(!box)return;
 const q=ST.vq.toLowerCase(),L=HK.phim().filter(p=>!q||p.name.toLowerCase().includes(q));
 const jobsOnly=Object.values(ST.jobs).filter(j=>!j.done&&!ST.projects.some(p=>p.id===j.pid));
 $('#vCount').textContent=HK.phim().length;
 box.innerHTML=jobsOnly.map(j=>`<article class="vt" data-job="${j.pid}" data-act="job-show"><div class="im" style="background-image:url(${j.files[0].thumb||''})"></div><div class="vb"><b>${esc(j.name)}</b><span class="note" id="sj-${j.pid}">Đang dựng ${j.pct||0}%</span></div></article>`).join('');
 box.append(...L.map(HK.theVideo));if(!box.childNodes.length)box.innerHTML='<p class="note">Chưa có video nào.</p>'}
function renderSideJob(j){const e=document.getElementById('sj-'+j.pid);if(e)e.textContent=j.done?'Xong — bấm để mở':`AI đang dựng… ${j.pct}%`}
async function disk(){if(!$('#diskTxt'))return;try{const e=await navigator.storage.estimate();const free=(e.quota-e.usage)/1073741824;$('#diskTxt').textContent='còn '+free.toFixed(1).replace('.',',')+' GB';$('#diskBar').style.width=clamp(e.usage/e.quota*100,1,100)+'%'}catch(_){$('#diskTxt').textContent='—'}}

/* ---------- định tuyến ---------- */
function go(v){location.hash=v}
// Mỗi mục lớn gồm vài trang con; địa chỉ cũ (#fx, #social, #branch…) vẫn mở đúng chỗ
const SEC={home:[],anh:[['anh','Chỉnh ảnh'],['taoanh','Tạo ảnh AI']],video:[],duyet:[],
 dang:[['dang/plan','Kế hoạch'],['dang/cal','Lịch đăng'],['dang/hist','Đã đăng'],['analyze','Phân tích kênh']],
 kho:[['kho/sp','Sản phẩm'],['kho/phongcach','Phong cách'],['kho/anh','Ảnh cho AI'],['kho/mau','Mẫu video'],['kho/thuonghieu','Thương hiệu'],['kho/nhac','Nhạc']],
 caidat:[['branch','Hồ sơ nhánh'],['caidat/taikhoan','Tài khoản đăng'],['caidat','Ứng dụng, thư mục'],['integ','Kết nối, sao lưu']]};
const THUOC={taoanh:'anh',setup:'video',sched:'dang',report:'dang',analyze:'dang',social:'dang',mktpl:'kho',fx:'kho',branch:'caidat',integ:'caidat'};
const CU={fx:'kho/mau',social:'dang/plan',kho:'kho/sp',dang:'dang/plan'};
const V={video:vVideo,setup:vSetup,'dang/plan':()=>soPlan(),'dang/cal':()=>soCal(),'dang/hist':()=>soHist(),analyze:vAnalyze,report:vReport,integ:vInteg,mktpl:vMktpl,branch:vBranch,sched:vSched,
 'kho/mau':()=>fxMau(),'kho/thuonghieu':()=>fxBrand()+fxPresets(),'kho/nhac':()=>fxMusic(),'caidat/taikhoan':()=>soCh()};
const HK={dongBo(){},theVideo(){},phim:()=>ST.projects,hocMau(){},quenMau(){}};// luong.js gắn vào
function route(){let h=location.hash.slice(1)||'home';h=CU[h]||h;const[v,arg]=h.split('/');ST.view=v;ST.arg=arg;if(h==='kho/thuonghieu')BR=null;
 $('#app').classList.remove('open');render();$('#main').scrollTop=0}
function render(){HK.dongBo();const sec=SEC[ST.view]?ST.view:THUOC[ST.view]||'home',key=ST.view+(ST.arg?'/'+ST.arg:''),f=V[key]||V[ST.view]||V.home,o=f();
 $$('[data-go]').forEach(a=>{const on=a.dataset.go===sec;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 $('#app').className=($('#app').classList.contains('open')?'open ':'')+'v-'+ST.view;
 const tab=ST.view==='sched'?'dang/cal':ST.view==='report'?'analyze':ST.view==='mktpl'?'kho/mau':ST.view==='branch'?'branch':key;
 $('#sub').innerHTML=SEC[sec].map(([k,l])=>`<a href="#${k}" class="${k===tab?'on':''}"${k===tab?' aria-current="page"':''}>${l}</a>`).join('');$('#sub').hidden=!SEC[sec].length;
 const e=$('#view');if(o&&o.nodeType){if(e.firstChild!==o||e.childNodes.length>1)e.replaceChildren(o)}else e.innerHTML=o;paintIcons(e);afterRender()}
function afterRender(){
 const dz=$('#drop');if(dz){['dragenter','dragover'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.add('over')}));['dragleave','drop'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.remove('over')}));dz.addEventListener('drop',ev=>{const f=ev.dataTransfer.files;if(ST.view==='mktpl')mkFile(f[0]);else addVideos(f,ST.mode==='short')})}
 document.querySelectorAll('.sq').forEach(x=>{x.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();slotSave(x)}};x.onchange=()=>slotSave(x)});
 const pr=$('#prompt');if(pr)pr.oninput=()=>ST.prompt=pr.value;
 const tq=$('#tplQ');if(tq)tq.oninput=()=>{ST.q=tq.value;$('#tgrid').innerHTML=tplCards()};
 const trs=$('#trans');if(trs)trs.oninput=()=>ST.set.transcript=trs.value;
 if(ST.view==='kho'&&ST.arg==='thuonghieu')brandBind();
 const vs=$('#vSearch');if(vs){vs.oninput=e=>{ST.vq=e.target.value;renderSide()};renderSide()}
 const bg=$('#bgRun');if(bg)KV.get('bgRun',false).then(v=>bg.checked=v);disk();
 $$('[data-mood]').forEach(e=>e.onchange=()=>{ST.music[+e.dataset.mood].mood=e.value;KV.set('musicLib',ST.music)});$$('[data-mbr]').forEach(e=>e.onchange=()=>{ST.music[+e.dataset.mbr].branch=e.value;KV.set('musicLib',ST.music);render()});
}

/* ---------- Trang chủ ---------- */
function tplCards(){const q=ST.q.toLowerCase().trim();
 return allTpl().filter(t=>(ST.cat==='all'||t.cats.includes(ST.cat))&&(!q||(t.n+' '+t.d).toLowerCase().includes(q))).map(tplCard).join('')||'<div class="note">Không có mẫu phù hợp.</div>'}
const PERSON='<svg class="per" viewBox="0 0 100 80"><circle cx="50" cy="26" r="17" fill="#fff"/><path d="M14 80c3-22 18-32 36-32s33 10 36 32z" fill="#fff"/></svg>';
function tplCard(t){const b=ST.brand&&t.mine?ST.brand:null,g=b?b.grad:t.grad,f=b?b.tFont:t.font;
 const sub=t.sub==='box'?'background:#000a;color:#fff':t.sub==='accent'?`background:${t.acc};color:#111`:'color:#fff;text-shadow:0 0 3px #000,0 0 3px #000';
 const inner=t.mine?`<div style="width:46px;height:46px;border-radius:12px;border:2px solid var(--acc);display:grid;place-items:center;color:var(--acc)">${ic('cube',26)}</div>`:
 `${PERSON}${t.label?`<span class="lb" style="background:${t.acc};color:#111">${esc(t.label)}</span>`:''}<div class="tt" style="background-image:linear-gradient(${g.join(',')});font-family:'${f}'">${esc(t.n.split(' ').slice(0,2).join(' '))}</div><span class="st" style="${sub}">phụ đề mẫu</span>`;
 return`<div class="tc ${ST.tplPicked&&ST.tpl===t.id?'on':''}" data-act="tpl" data-id="${t.id}"><span class="bd ${t.mine||t.custom?'mine':''}">${t.custom?'CỦA TÔI':t.tier}</span><span class="ck">✓</span>
 <div class="pv" style="background:linear-gradient(160deg,${t.bg[0]},${t.bg[1]})">${inner}</div><div class="mt"><b>${esc(t.n)}</b><span>${esc(t.d)}</span></div></div>`}
function vVideo(){const s=ST.set,short=ST.mode==='short';
 const files=ST.files.length?`<div class="files" style="margin-bottom:10px">${ST.files.map((f,i)=>`<div class="fi"><div class="th" style="background-image:url(${f.thumb})"></div><div><b>${esc(f.name)}</b><span>${f.image?'Ảnh · '+f.dur+'s':fmtT(f.dur)} · ${f.w}×${f.h}</span></div><button class="ib" data-act="file-del" data-i="${i}">✕</button></div>`).join('')}<button class="chip" data-act="pick">+ Thêm</button></div>`:'';
 return`<div class="hrow"><h1 class="t">Dựng video</h1>
 <div class="seg"><button class="${short?'':'on'}" data-act="mode" data-m="edit">Dựng từ video quay</button><button class="${short?'on':''}" data-act="mode" data-m="short">Cắt clip ngắn</button></div></div>
 <div class="card">${files}
  ${ST.files.length?'':`<div class="drop" id="drop" data-act="pick"><div><div class="pl">+</div><b>${short?'Thả một video dài vào đây':'Thả video, ảnh vào đây'}</b><small>${short?'AI tìm đoạn nói liền mạch rồi cắt thành nhiều clip.':'Hoặc bấm để chọn. AI cắt khoảng lặng, thêm chữ, nhạc và lời kêu gọi.'}</small></div></div>`}
  <div class="row" style="margin:12px 2px 4px"><span class="lbl">Khung edit</span><div class="chips">${[['auto','Tự nhận theo video'],['9:16','▯ 9:16 dọc'],['16:9','▭ 16:9 ngang']].map(([k,l])=>`<button class="chip ${ST.ratio===k?'on':''}" data-act="ratio" data-r="${k}">${l}</button>`).join('')}</div></div>
  ${short?`<div class="row" style="margin:10px 2px"><span class="lbl">Mỗi clip</span><div class="chips">${[15,30,45,60].map(v=>`<button class="chip ${s.shortLen===v?'on':''}" data-act="slen" data-v="${v}">${v}s</button>`).join('')}</div><span class="lbl" style="margin-left:8px">Tối đa</span><div class="chips">${[3,5,8].map(v=>`<button class="chip ${s.shortMax===v?'on':''}" data-act="smax" data-v="${v}">${v} clip</button>`).join('')}</div></div>`:
  `<textarea class="ta" id="prompt" placeholder="Video này để làm gì? Viết tự nhiên, AI tự hiểu. Ví dụ: Giới thiệu mẫu sơ mi lụa mới về, giảm 30% cho 50 đơn đầu, kêu gọi inbox chọn size">${esc(ST.prompt)}</textarea>
  <details class="trd" ${s.transcript?'open':''}><summary>Lời thoại để AI làm phụ đề (không bắt buộc)</summary><textarea class="in" id="trans" rows="3" placeholder="Dán lời thoại / kịch bản, hoặc bấm 📎 chọn file .txt / .srt">${esc(s.transcript)}</textarea></details>`}
  <div class="row"><button class="ib" data-act="pick-txt" title="Đính kèm lời thoại (.txt)" style="background:var(--p2)">${ic('clip')}</button>
  <span class="sp"></span>
  ${short?'':'<button class="btn ghost" data-act="ai-setup">Tuỳ chỉnh</button>'}<button class="btn pri" data-act="${short?'short-go':'ai-auto'}">${short?'Cắt clip →':'✦ AI dựng ngay'}</button></div>
 </div>
 <details class="card mau2" ${ST.moMau||ST.tplPicked?'open':''}><summary><b>Mẫu dựng:</b> ${ST.tplPicked?esc(T(ST.tpl).n):'AI tự chọn theo nhánh và mục đích'}</summary>${ST.tplPicked?'<button class="btn sm ghost" data-act="tpl-auto">Để AI tự chọn</button>':''}
 <div class="chips cats" style="margin:12px 0 10px">${CATS.map(([k,l])=>`<button class="chip ${ST.cat===k?'w':''}" data-act="cat" data-c="${k}">${l}</button>`).join('')}</div>
 <input class="in" id="tplQ" placeholder="Tìm mẫu" aria-label="Tìm mẫu" value="${esc(ST.q)}"><div class="tgrid" id="tgrid">${tplCards()}</div></details>
 <div class="row dau"><h2 class="h2">Video của nhánh (<span id="vCount">0</span>)</h2><span class="sp"></span><input class="in tim" id="vSearch" placeholder="Tìm video" aria-label="Tìm video" value="${esc(ST.vq)}"><a class="btn sm ghost" href="${EDITOR}">Dựng tay từ đầu</a></div><div class="vgrid" id="vList"></div>`}

/* ---------- Thiết lập trước khi AI edit ---------- */
function vSetup(){if(!ST.files.length){setTimeout(()=>go('video'));return''}
 const s=ST.set,f=ST.files,tp=T(ST.tpl),tot=f.reduce((a,x)=>a+x.dur,0),r=ST.ratio==='auto'?((f[0].h||16)>(f[0].w||9)?'9:16':'16:9'):ST.ratio;
 const step=(icn,t,body)=>`<div class="st-i"><div class="st-ic">${ic(icn,16)}</div><div class="st-b"><h3>${t}</h3>${body}</div></div>`;
 return`<h1 class="t" style="text-align:center;margin-bottom:22px">Thiết lập trước khi AI edit</h1><div class="steps">
 ${step('video','Video',`<div class="box"><div class="r"><div class="vth" style="background-image:url(${f[0].thumb})"></div><div><div class="lbl">${f.length} video</div><div class="big">${fmtT(tot)}</div><div class="note">${f.length>1?'Ghép nối theo thứ tự':'Video quay thô'}</div></div></div>
  <div class="r"><div style="flex:1"><div class="lbl">Khung edit</div><div class="big" style="font-size:14px">${r==='9:16'?'9:16 dọc — TikTok, Reels, Shorts':'16:9 ngang — YouTube, Facebook'}</div><div class="note">Chữ, hiệu ứng, phụ đề được dựng theo khung này.</div></div><div class="chips"><button class="chip ${r==='9:16'?'on':''}" data-act="ratio" data-r="9:16">▯ 9:16 dọc</button><button class="chip ${r==='16:9'?'on':''}" data-act="ratio" data-r="16:9">▭ 16:9 ngang</button></div></div></div>`)}
 ${step('cut','Cắt video',`<div class="box"><div class="r"><div style="flex:1"><div class="lbl">Tự cắt</div><div class="big" style="font-size:15px">Cắt chỗ vấp, nói lặp và khoảng lặng</div><div class="note">AI nghe âm thanh, bỏ đoạn im lặng và ngắt quãng để video gọn, có nhịp.</div></div><label class="bgrun"><input type="checkbox" data-act="set" data-k="autoCut" ${s.autoCut?'checked':''}><span class="tg"></span></label></div></div>`)}
 ${step('cc','Phụ đề',`<div class="box"><div class="r"><div style="flex:1"><div class="lbl">Phụ đề tiếng Việt</div><div class="big" style="font-size:15px">Dán lời thoại để AI chia dòng, khớp thời gian</div></div><label class="bgrun"><input type="checkbox" data-act="set" data-k="subs" ${s.subs?'checked':''}><span class="tg"></span></label></div>
  <div class="r" style="display:block"><textarea class="in" id="trans" rows="4" placeholder="Dán lời thoại (kịch bản) của video vào đây… hoặc bấm 📎 để chọn file .txt">${esc(s.transcript)}</textarea><div class="row" style="margin-top:6px"><button class="chip" data-act="pick-txt">${ic('clip',14)} Chọn file lời thoại</button><span class="note">Chưa có lời thoại thì AI vẫn dựng tiêu đề, từ khoá, zoom, kêu gọi.</span></div></div></div>`)}
 ${step('spark','Làm đẹp người trong video',`<div class="box"><div class="r"><div style="flex:1"><div class="big" style="font-size:15px">AI làm da, nét mặt và dáng nhẹ, tự nhiên</div><div class="note">Chỉnh lại được trong app dựng, tab Làm đẹp. Video chứng minh hiệu quả mỹ phẩm thì nên tắt.</div></div><label class="bgrun"><input type="checkbox" data-act="set" data-k="beauty" ${s.beauty?'checked':''}><span class="tg"></span></label></div></div>`)}
 ${step('tpl','Áp dụng mẫu edit',`<div class="box"><div class="r"><div class="vth" style="background:linear-gradient(160deg,${tp.bg[0]},${tp.bg[1]});display:grid;place-items:center;font:800 11px '${tp.font}';color:${tp.grad[1]};text-align:center;padding:4px">${esc(tp.label||'MẪU')}</div><div style="flex:1;min-width:0"><div class="big" style="font-size:15px">${esc(tp.n)}</div><div class="note">${esc(tp.d)}</div></div><button class="ib" data-act="go" data-v="video" title="Đổi mẫu">${ic('edit')}</button></div>
  <div class="r"><div style="flex:1"><div class="lbl">Mức độ hiệu ứng</div><div class="big" style="font-size:15px">${s.level==='nhieu'?'Nhiều — chữ nhấn, zoom dày hơn':'Vừa — đúng theo mẫu'}</div><div class="note">${s.level==='nhieu'?'Tối đa 8 từ khoá bật lớn, zoom 4 cấp, nhịp cắt nhanh.':'Số chữ nhấn / hiệu ứng như video mẫu.'}</div></div><div class="seg"><button class="${s.level==='vua'?'on':''}" data-act="lvl" data-v="vua">Vừa</button><button class="${s.level==='nhieu'?'on':''}" data-act="lvl" data-v="nhieu">Nhiều</button></div></div></div>`)}
 ${step('brand','Thương hiệu',`<div class="box"><div class="r"><div style="flex:1"><div class="big" style="font-size:15px">${ST.brand?'Dùng bộ nhận diện "'+esc(ST.brand.name)+'"':'Chưa có bộ nhận diện'}</div><div class="note">${ST.brand?'Font, màu tiêu đề, kiểu phụ đề theo thương hiệu thay cho màu của mẫu.':'Tạo ở Kho mẫu, Thương hiệu.'}</div></div>${ST.brand?`<label class="bgrun"><input type="checkbox" data-act="set" data-k="useBrand" ${s.useBrand?'checked':''}><span class="tg"></span></label>`:`<button class="chip" data-act="go" data-v="kho/thuonghieu">Tạo</button>`}</div></div>`)}
 ${ST.prompt?step('spark','Yêu cầu của bạn',`<div class="hint">${esc(ST.prompt)}</div>`):''}
 </div><div class="bottom steps"><button class="btn ghost" data-act="skip">Bỏ qua — tự chỉnh tay</button><button class="btn pri" data-act="ai-go">AI edit →</button></div>`}
const aiListHtml=a=>(a.done?`<div class="ail"><b>AI đã làm</b>${a.done.map(x=>`<div>✓ ${esc(x)}</div>`).join('')}</div>`:'')+(a.tips&&a.tips.length?`<div class="ail tip"><b>Gợi ý cho anh</b>${a.tips.map(x=>`<div>• ${esc(x)}</div>`).join('')}</div>`:'');
async function startAuto(){if(!ST.files.length){toast('Thêm video trước');$('#fVid').click();return}
 const br=curBranch(),brief=(($('#prompt')||{}).value??ST.prompt).trim(),tr=(($('#trans')||{}).value??ST.set.transcript).trim();
 const sb=smartBrief(brief,br),tpl=ST.tplPicked?ST.tpl:pickTpl(sb,br),brandObj=br&&br.brandName?ST.brands.find(x=>x.name===br.brandName)||null:null;
 const name=sb.P.title||ST.files[0].name.replace(/\.[^.]+$/,'');
 const job={files:ST.files,ratio:ST.ratio,tpl,autoCut:true,level:sb.purpose==='sale'||sb.P.kws.length>2?'nhieu':'vua',subs:!!tr,transcript:tr,useBrand:!!brandObj,brandObj,prompt:brief,sb,branch:br?br.id:'',branchName:br?br.name:'',purpose:sb.purposeName,name,music:pickMusic(sb.purpose,br)};
 ST.files=[];ST.prompt='';ST.set.transcript='';ST.tplPicked=false;render();runJob(job)}
function vSched(){setTimeout(()=>{const pr=P_(ST.arg);if(pr&&pr.outBlobId)schedForm(ST.arg);else toast('Chưa thấy video đã xuất')},60);return soCal()}
async function startAI(){const name=ST.files[0].name.replace(/\.[^.]+$/,'');KV.set('setupPref',{autoCut:ST.set.autoCut,level:ST.set.level,subs:ST.set.subs,useBrand:ST.set.useBrand,beauty:ST.set.beauty,shortLen:ST.set.shortLen,shortMax:ST.set.shortMax});
 const br=curBranch(),sb=smartBrief(ST.prompt,br);const job={files:ST.files,ratio:ST.ratio,tpl:ST.tpl,autoCut:ST.set.autoCut,level:ST.set.level,subs:ST.set.subs,transcript:ST.set.transcript,useBrand:ST.set.useBrand,beauty:ST.set.beauty,prompt:ST.prompt,sb,branch:br?br.id:'',branchName:br?br.name:'',purpose:sb.purposeName,name:sb.P.title||name};
 ST.files=[];ST.prompt='';ST.set.transcript='';go('video');runJob(job)}
async function skipAI(){const f=ST.files;let id=1;const media=[],clips=[];
 for(const x of f){const blobId=uidS('b');await IDB.put('blobs',{id:blobId,blob:x.file});const m={id:id++,type:'video',name:x.name,blobId,dur:x.dur};media.push(m);clips.push({id:id++,mid:m.id,type:'video',in:0,out:x.dur,dur:3,speed:1,filter:'none',vol:1,fit:'cover'})}
 const ratio=ST.ratio==='auto'?((f[0].h||16)>(f[0].w||9)?'9:16':'16:9'):ST.ratio,pid=uidS('p');
 await IDB.put('projects',{id:pid,name:f[0].name.replace(/\.[^.]+$/,''),created:Date.now(),updated:Date.now(),status:'editing',source:'manual',ratio,thumb:f[0].thumb,media,clips,texts:[],music:[],dur:f.reduce((a,x)=>a+x.dur,0)});
 ST.files=[];location.href=EDITOR+'?p='+pid}
async function startShort(){const f=ST.files[0];if(!f)return toast('Thêm 1 video dài trước');const L=ST.set.shortLen,N=ST.set.shortMax,base=f.name.replace(/\.[^.]+$/,'');
 modal(`<div style="text-align:center"><div class="spin"></div><h2>ĐANG TÌM ĐOẠN HAY</h2><div class="note">AI nghe toàn bộ video, tìm các đoạn nói liền mạch để cắt thành clip ${L}s.</div></div>`);
 let segs;try{const blobId=uidS('b');await IDB.put('blobs',{id:blobId,blob:f.file});f.blobId=blobId;segs=await speechSegments(f.file,f.dur,'vua')}catch(e){segs=null}
 if(!segs||!segs.length){segs=[];for(let a=0;a<f.dur;a+=L)segs.push([a,Math.min(f.dur,a+L)])}
 const groups=[];let cur=[],acc=0;for(const s of segs){cur.push(s);acc+=s[1]-s[0];if(acc>=L*.9){groups.push(cur);cur=[];acc=0;if(groups.length>=N)break}}if(cur.length&&acc>=L*.5&&groups.length<N)groups.push(cur);
 closeModal();if(!groups.length)return toast('Video quá ngắn để cắt clip');
 ST.files=[];go('video');
 for(let i=0;i<groups.length;i++){await runJob({files:[f],segs:[groups[i]],ratio:ST.ratio,tpl:ST.tpl,autoCut:true,level:ST.set.level,subs:false,transcript:'',useBrand:ST.set.useBrand,prompt:'',name:`${base} · Clip ${i+1}`,hookName:`Phần ${i+1}`,hidden:i>0})}
 toast(`Đã cắt ${groups.length} clip, xem ở mục Video`)}

/* ---------- AI hiểu mục đích video (dựng tự động) ---------- */
const PURPOSE=[
 ['sale','Bán hàng / khuyến mãi',/sale|giảm|khuyến mãi|ưu đãi|flash|xả kho|freeship|deal|voucher|mã giảm|đồng giá/i,['cc-shake','bh-sale']],
 ['guide','Hướng dẫn / mẹo',/cách|mẹo|hướng dẫn|bí quyết|phối|tips?\b|bước|chọn size/i,['tt-chuxep','kt-5buoc']],
 ['review','Review / unbox',/review|đánh giá|unbox|đập hộp|trải nghiệm/i,['cc-velocity','rv-thecam']],
 ['vlog','Vlog gia đình',/vlog|gia đình|các con|cuối tuần|đi chơi|du lịch|một ngày/i,['cc-soft','vl-nang']],
 ['product','Giới thiệu sản phẩm',/giới thiệu|mẫu mới|hàng mới|về hàng|new|sản phẩm|bst|bộ sưu tập|lên đồ|try ?on|mặc thử|lookbook|outfit/i,['cc-flash','cc-spin','cc-beat']],
 ['talk','Chia sẻ / nói chuyện',/chia sẻ|kinh nghiệm|câu chuyện|tâm sự|quan điểm|podcast/i,['talk-neon','kt-toigian']]];
function smartBrief(text,br){const t=String(text||'').trim(),P=parsePrompt(t),low=t.toLowerCase();
 const pu=PURPOSE.find(p=>p[2].test(t))||(br&&br.industry==='vlog'?PURPOSE[3]:PURPOSE[4]);
 if(!P.title&&t){let s=t.split(/[.\n;!?,]/)[0].replace(/^(làm|dựng|edit|tạo|quay)\s+(cho anh\s+|giúp\s+)?(1|một)?\s*(video|clip)\s*/i,'').replace(/^(về|để|nói về|giới thiệu|review)\s+/i,'').trim();
  const w=s.split(/\s+/);if(w.length>8)s=w.slice(0,8).join(' ');if(s.length>3)P.title=s[0].toUpperCase()+s.slice(1)}
 const k=new Set(P.kws);(t.match(/(giảm|sale|off)\s*\d+\s*%|\d+\s*%|freeship|mua\s*\d+\s*tặng\s*\d+|đồng giá\s*\d+\s*k?/gi)||[]).forEach(x=>k.add(x.trim()));
 if(br)for(const p of br.products||[])if(p&&low.includes(p.toLowerCase()))k.add(p);
 P.kws=[...k].slice(0,6);
 if(!P.cta){const c=/inbox|nhắn/i.test(t)?'Inbox shop để được tư vấn':/chốt đơn|chốt ngay/i.test(t)?'Chốt đơn ngay hôm nay':/giỏ|đặt hàng|mua ngay/i.test(t)?'Đặt hàng ở giỏ hàng nha':/follow|theo dõi/i.test(t)?'Theo dõi để xem phần tiếp':'';P.cta=c||(br&&br.ctas&&br.ctas[0])||''}
 return{P,purpose:pu[0],purposeName:pu[1],tplHint:pu[3]}}
function pickTpl(sb,br){if(br&&br.tpl&&allTpl().some(t=>t.id===br.tpl))return br.tpl;
 const rf=ST.refs.filter(r=>r.tplId&&(!r.branch||!br||r.branch===br.id)&&allTpl().some(t=>t.id===r.tplId)).sort((a,b)=>(b.branch?1:0)-(a.branch?1:0)||b.at-a.at)[0];if(rf)return rf.tplId;
 const ind=br&&br.industry,pool=allTpl().filter(t=>!t.mine);
 if(sb.tplHint){const h=sb.tplHint.find(id=>{const tp=pool.find(t=>t.id===id);return tp&&(!ind||tp.cats.includes(ind)||sb.purpose==='sale'||sb.purpose==='vlog')});if(h)return h}
 const byInd=pool.find(t=>ind&&t.cats.includes(ind));return byInd?byInd.id:'talk-neon'}
function aiReport(job,p,tp,brand,texts,total,raw){const done=[],tips=[],subs=texts.filter(t=>t.kind==='sub').length,kw=texts.filter(t=>t.size>=100).length,cut=raw-total;
 const ni=p.clips.filter(c=>c.type==='image').length;if(ni)done.push(`Dựng ${ni} ảnh thành cảnh ${(p.clips.find(c=>c.type==='image').dur)}s, zoom chậm vào/ra kiểu Ken Burns`);
 done.push(cut>.3?`Cắt bỏ ${cut.toFixed(1).replace('.',',')}s khoảng lặng, chỗ vấp → còn ${fmtT(total)}`:'Kiểm tra khoảng lặng: video gọn sẵn, giữ nguyên');
 done.push(`Chọn mẫu "${tp.n}"${job.purpose?' theo mục đích '+job.purpose.toLowerCase():''}${job.branchName?' · nhánh '+job.branchName:''}`);
 const hook=texts.find(t=>t.kind==='text'&&t.y<.25&&t.size>60);if(hook)done.push(`Tiêu đề mở đầu: "${hook.text}"`);
 if(kw)done.push(`${kw} từ khoá bật lớn đúng lúc nói`);if(subs)done.push(`${subs} dòng phụ đề khớp lời thoại`);
 const zc=p.clips.filter(c=>c.zoom&&c.zoom!==1).length;if(zc)done.push(`${zc} lần zoom cắt cảnh tạo nhịp`);
 if(p.clips[0]&&p.clips[0].filter&&p.clips[0].filter!=='none')done.push('Lọc màu theo mẫu');if(brand)done.push(`Màu, font theo bộ nhận diện "${brand.name}"`);
 const cta=texts.find(t=>t.y>.55&&t.y<.65&&t.bg);if(cta)done.push(`Kêu gọi cuối video: "${cta.text}"`);
 if(p.fx&&p.fx.trans&&p.fx.trans!=='none')done.push(`Chuyển cảnh kiểu CapCut: ${({flash:'loé sáng',dip:'chớp đen',zoom:'zoom giật',shake:'rung',whip:'lướt nhanh',spin:'xoay nhẹ'})[p.fx.trans]||p.fx.trans}${tp.anim&&tp.anim!=='pop'?', chữ '+({slide:'trượt lên',bounce:'nảy',type:'đánh máy'})[tp.anim]:''}`);
 if(job.music)done.push(`Chèn nhạc nền "${job.music.name}" (${job.music.mood||''}), để nhỏ dưới giọng nói`);
 if(!subs)tips.push('Chưa có phụ đề vì chưa có lời thoại. Dán lời thoại hoặc file .srt (xuất từ CapCut) ở ô "Lời thoại" là AI tự thêm.');
 if(total>60)tips.push('Video dài hơn 60 giây: nên dùng "Cắt clip ngắn" để ra nhiều clip cho TikTok/Reels.');
 if(p.clips.some(c=>c.out-c.in>7))tips.push('Có đoạn quay liền khá dài: có thể chèn cảnh trám (ảnh/clip sản phẩm) ở tab Cảnh trám.');
 if(!job.music)tips.push('Chưa có nhạc nền: thêm file nhạc vào Kho mẫu, Nhạc để lần sau AI tự chèn, hoặc chọn nhạc trend ngay trong TikTok khi đăng.');
 const tr=ST.trend.find(t=>(MOOD_OF[job.sb&&job.sb.purpose]||[]).includes(t.mood))||ST.trend[0];if(tr)tips.push(`Nhạc trend gợi ý khi đăng TikTok: "${tr.name}".`);
 return{done,tips}}

/* ---------- Nhánh dữ liệu ---------- */
const DEF_BRANCH=[
 {id:'byn',name:'Brand BYN',desc:'BYN Storie: thời trang nữ hàng order và Việt Nam xuất khẩu',industry:'thoitrang',pron:'nàng',audience:'Nữ 22–35, công sở, mua online',products:[],ctas:['Inbox shop để được tư vấn size'],tags:['#bynstorie','#thoitrangnu','#phoido'],banned:[],tpl:'',brandName:'',channelIds:[],styleIds:[],knowledge:[]},
 {id:'socca',name:'Socca tivi',desc:'SocCa Baby: thời trang trẻ em 1–10 tuổi, đồ đôi mẹ và bé',industry:'mebe',pron:'ba mẹ',audience:'Mẹ có con 1–10 tuổi',products:[],ctas:['Ba mẹ inbox shop để chọn size cho bé nha'],tags:['#soccababy','#dotreem','#dodoimevabe'],banned:[],tpl:'',brandName:'',channelIds:[],styleIds:[],knowledge:[]},
 {id:'vo',name:'Trợ lý của vợ',desc:'Thời trang nữ: ảnh, video sản phẩm và tối ưu sàn TMĐT',industry:'thoitrang',pron:'chị em',audience:'Nữ mua trên Shopee, TikTok Shop',products:[],ctas:['Đặt hàng ở giỏ hàng nha'],tags:['#thoitrangnu','#outfit'],banned:[],tpl:'',brandName:'',channelIds:[],styleIds:[],knowledge:[]}];
const curBranch=()=>ST.branches.find(b=>b.id===ST.branch)||null;
const saveBranches=()=>KV.set('branches',ST.branches);
const IND=CATS.filter(c=>!['all','mine'].includes(c[0]));
const lines=s=>String(s||'').split(/\n/).map(x=>x.trim()).filter(Boolean);
function brCard(b){const on=ST.branch===b.id;return`<div class="brc ${on?'on':''}"><div class="row" style="gap:8px"><b style="font-size:16px">${esc(b.name)}</b>${on?'<span class="tag">Đang dùng</span>':''}<span class="sp"></span></div>
 <div class="note" style="margin:4px 0 10px">${esc(b.desc||'')}</div>
 <div class="brs"><span><b>${b.knowledge.length}</b> tài liệu</span><span><b>${b.products.length}</b> sản phẩm</span><span><b>${b.tags.length}</b> hashtag</span><span><b>${b.styleIds.length}</b> kênh mẫu</span><span><b>${b.channelIds.length}</b> tài khoản</span></div>
 <div class="row" style="margin-top:12px"><button class="btn sm ghost" data-act="go" data-v="branch/${b.id}">Mở dữ liệu</button><span class="sp"></span>${on?'':`<button class="btn sm pri" data-act="br-use" data-id="${b.id}">Dùng nhánh này</button>`}</div></div>`}
function vBranch(){const b=ST.branches.find(x=>x.id===ST.arg);if(b)return vBranchOne(b);
 return`<h1 class="t">Nhánh dữ liệu</h1><p class="s">Mỗi nhánh là một mảng kinh doanh. AI dùng dữ liệu của nhánh để tự chọn mẫu, viết chữ trên video, caption, hashtag và tránh từ cấm. Nạp thêm dữ liệu cũ (caption đã đăng, mô tả sản phẩm, quy định thương hiệu) để AI dựng sát hơn.</p>
 <div class="row" style="margin-bottom:14px"><button class="btn ghost" data-act="br-import">Nạp gói nhánh (.json)</button><button class="btn ghost" data-act="br-prompt">Lệnh lấy dữ liệu từ Claude</button><span class="sp"></span><button class="btn pri" data-act="br-new">+ Thêm nhánh</button></div>
 <div class="bgrid">${ST.branches.map(brCard).join('')}</div>`}
function vBranchOne(b){const f=(k,l,ph,rows)=>`<label class="fl"><span>${l}</span>${rows?`<textarea class="in" rows="${rows}" data-bf="${k}" placeholder="${ph||''}">${esc(Array.isArray(b[k])?b[k].join(k==='tags'?' ':'\n'):b[k]||'')}</textarea>`:`<input class="in" data-bf="${k}" value="${esc(b[k]||'')}" placeholder="${ph||''}">`}</label>`;
 return`<div class="row" style="margin-bottom:6px"><button class="btn sm ghost" data-act="go" data-v="branch">← Tất cả nhánh</button><span class="sp"></span>${ST.branch===b.id?'<span class="tag">Đang dùng</span>':`<button class="btn sm pri" data-act="br-use" data-id="${b.id}">Dùng nhánh này</button>`}</div>
 <h1 class="t">${esc(b.name)}</h1><p class="s">${esc(b.desc||'')}</p>
 <div class="card"><h3 class="h3">Hồ sơ nhánh</h3><div class="fgrid">
  ${f('name','Tên nhánh')}${f('desc','Mô tả ngắn')}
  <label class="fl"><span>Ngành (AI chọn mẫu theo ngành)</span><select class="in" data-bf="industry">${IND.map(([k,l])=>`<option value="${k}" ${b.industry===k?'selected':''}>${l}</option>`).join('')}</select></label>
  <label class="fl"><span>Mẫu edit mặc định</span><select class="in" data-bf="tpl"><option value="">✦ AI tự chọn theo mục đích</option>${allTpl().filter(t=>!t.mine).map(t=>`<option value="${t.id}" ${b.tpl===t.id?'selected':''}>${esc(t.n)}</option>`).join('')}</select></label>
  ${f('pron','Xưng hô với khách','nàng / chị em / ba mẹ')}${f('audience','Khách hàng mục tiêu')}
  <label class="fl"><span>Bộ nhận diện</span><select class="in" data-bf="brandName"><option value="">Theo màu của mẫu</option>${ST.brands.map(x=>`<option ${b.brandName===x.name?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
  ${f('tags','Hashtag của nhánh','#bynstorie #phoido',2)}
  ${f('products','Sản phẩm chủ lực (mỗi dòng 1 món)','Sơ mi lụa\nChân váy bút chì',4)}${f('ctas','Câu kêu gọi hay dùng (mỗi dòng 1 câu)','',4)}
  ${f('banned','Từ/ý không được dùng (mỗi dòng 1 cụm)','fake\nrẻ nhất',3)}
 </div>
 <div class="lbl" style="margin:14px 0 6px">Học phong cách từ kênh mẫu</div><div class="ckl">${ST.styles.map(s=>`<label><input type="checkbox" data-bs="${s.id}" ${b.styleIds.includes(s.id)?'checked':''}>${esc(s.name)}</label>`).join('')||'<span class="note">Chưa có kênh mẫu. Thêm ở Kho mẫu, Phong cách, hoặc nạp caption bên dưới.</span>'}</div>
 <div class="lbl" style="margin:14px 0 6px">Tài khoản đăng của nhánh</div><div class="ckl">${ST.channels.map(c=>`<label><input type="checkbox" data-bc="${c.id}" ${b.channelIds.includes(c.id)?'checked':''}>${esc(c.name)} · ${PLAT[c.platform][0]}</label>`).join('')||'<span class="note">Chưa liên kết tài khoản nào (Cài đặt, Tài khoản đăng).</span>'}</div>
 <div class="row" style="margin-top:14px"><button class="btn ghost red" data-act="br-del" data-id="${b.id}">Xoá nhánh</button><span class="sp"></span><button class="btn ghost" data-act="br-export" data-id="${b.id}">Xuất gói nhánh</button><button class="btn pri" data-act="br-save" data-id="${b.id}">Lưu hồ sơ</button></div></div>
 <div class="card" style="margin-top:14px"><div class="row"><h3 class="h3" style="margin:0">Dữ liệu đã nạp</h3><span class="sp"></span><button class="btn sm ghost" data-act="kn-paste" data-id="${b.id}">Dán dữ liệu</button><button class="btn sm ghost" data-act="kn-file" data-id="${b.id}">Tải file</button><button class="btn sm pri" data-act="kn-learn" data-id="${b.id}">✦ AI học từ dữ liệu</button></div>
 <p class="note">Nạp caption đã đăng, mô tả sản phẩm, bảng giá, quy định thương hiệu, kịch bản cũ (.txt .md .csv .json hoặc dán). AI rút ra sản phẩm, câu kêu gọi, hashtag, cách xưng hô và học phong cách viết.</p>
 <div class="list">${b.knowledge.map(k=>`<div class="li"><div class="tx"><b>${esc(k.title)}</b><span>${new Date(k.at).toLocaleDateString('vi-VN')} · ${k.text.length.toLocaleString('vi-VN')} ký tự</span><div class="note">${esc(k.text.slice(0,140))}…</div></div><button class="btn sm ghost" data-act="kn-del" data-id="${b.id}" data-k="${k.id}">Xoá</button></div>`).join('')||'<div class="note">Chưa có dữ liệu.</div>'}</div></div>`}
function readBranchForm(b){$$('[data-bf]').forEach(e=>{const k=e.dataset.bf,v=e.value;b[k]=['products','ctas','banned'].includes(k)?lines(v):k==='tags'?(v.match(/#[\p{L}\d_]+/gu)||[]).map(x=>x.toLowerCase()):v.trim()});
 b.styleIds=$$('[data-bs]').filter(e=>e.checked).map(e=>e.dataset.bs);b.channelIds=$$('[data-bc]').filter(e=>e.checked).map(e=>e.dataset.bc);b.updated=Date.now()}
const PRODRE=/(?<![\p{L}])((?:áo|quần|váy|đầm|chân váy|sơ mi|set|bộ đồ|jumpsuit|yếm|giày|dép|sandal|túi|mũ|nón|khăn|kem|serum|son|sữa rửa mặt|toner|mặt nạ|nước hoa)(?![\p{L}])[^\n,.;:|!?#\p{Extended_Pictographic}]{2,32})/iu;
function learnBranch(b){const all=b.knowledge.map(k=>k.text).join('\n\n');if(!all.trim())return toast('Nạp dữ liệu trước');let n=0;
 const add=(k,v)=>{v=v.trim();if(v&&!b[k].some(x=>x.toLowerCase()===v.toLowerCase())){b[k].push(v);n++}};
 const tc={};(all.match(/#[\p{L}\d_]+/gu)||[]).map(x=>x.toLowerCase()).filter(x=>!BAD_TAGS.has(x)).forEach(x=>tc[x]=(tc[x]||0)+1);
 Object.entries(tc).sort((a,c)=>c[1]-a[1]).slice(0,8).forEach(([t])=>{if(b.tags.length<12)add('tags',t)});
 for(const l of lines(all)){const m=l.match(PRODRE);if(m&&b.products.length<30){let v=m[1].replace(/\s+(về rồi|nè|nha|ạ|đi biển|đi làm|tôn dáng|mới về|siêu xinh|cực xinh)\b.*$/i,'').trim();if(v.split(' ').length>=2)add('products',v[0].toUpperCase()+v.slice(1))}}
 const cts=all.match(/[^.!?\n]*(inbox|nhắn tin|ib\b|giỏ hàng|đặt hàng|comment|bình luận|theo dõi|follow)[^.!?\n]*/gi)||[];
 cts.map(s=>s.replace(/#[\p{L}\d_]+/gu,'').replace(EMO,'').trim()).filter(s=>s.length>8&&s.length<70&&!safety(s,'facebook').some(i=>i.sev!=='low')).slice(0,6).forEach(s=>{if(b.ctas.length<8)add('ctas',s[0].toUpperCase()+s.slice(1))});
 const ban=all.match(/(?:từ cấm|không (?:được )?dùng|tránh dùng|cấm dùng)\s*[:：]\s*([^\n]+)/gi)||[];ban.forEach(l=>l.split(/[:：]/)[1].split(/[,;]/).forEach(w=>add('banned',w)));
 const pr={nàng:/\bnàng\b/gi,'chị em':/chị em/gi,'ba mẹ':/ba mẹ|bố mẹ/gi,mẹ:/\bmẹ\b/gi,'các bạn':/các bạn/gi,'anh chị':/anh chị/gi};
 const best=Object.entries(pr).map(([k,re])=>[k,(all.match(re)||[]).length]).sort((a,c)=>c[1]-a[1])[0];if(best&&best[1]>=3&&!b.pron){b.pron=best[0];n++}
 const caps=all.split(/\n\s*(?:-{3,}|={3,})\s*\n|\n{2,}/).filter(s=>s.trim().length>30&&/#|[\p{Extended_Pictographic}]/u.test(s));
 if(caps.length>=3){const st=learnStyle(b.name+' (dữ liệu nhánh)','',caps.join('\n\n'));const old=ST.styles.findIndex(s=>s.name===st.name);if(old>=0){st.id=ST.styles[old].id;ST.styles[old]=st}else ST.styles.push(st);if(!b.styleIds.includes(st.id))b.styleIds.push(st.id);KV.set('styles',ST.styles);n++}
 b.updated=Date.now();saveBranches();render();toast(n?`AI đã học thêm ${n} mục từ dữ liệu của nhánh`:'Không thấy thông tin mới trong dữ liệu')}
function knPaste(b){const m=modal(`<h2>Dán dữ liệu vào nhánh ${esc(b.name)}</h2><input class="in" id="kT" placeholder="Tên tài liệu, VD: Caption đã đăng tháng 11" style="margin-bottom:8px"><textarea class="in" id="kX" rows="10" placeholder="Dán caption (cách nhau 1 dòng trống), mô tả sản phẩm, quy định thương hiệu…"></textarea><div class="row" style="margin-top:10px"><button class="btn ghost" data-act="close">Huỷ</button><span class="sp"></span><button class="btn pri" id="kOk">Lưu vào nhánh</button></div>`,'wide');
 $('#kOk').onclick=()=>{const t=$('#kX').value.trim();if(!t)return toast('Chưa có nội dung');addKnow(b,$('#kT').value.trim()||'Dữ liệu dán '+new Date().toLocaleDateString('vi-VN'),t);closeModal()}}
async function addKnow(b,title,text){const safe=text.replace(/(access_token|token|password|mật khẩu)\s*[:=]\s*\S+/gi,'$1: [đã ẩn]');b.knowledge.push({id:uidS('k'),title,text:safe.slice(0,200000),at:Date.now()});b.updated=Date.now();await saveBranches();render();toast('Đã nạp "'+title+'"')}
const PACK='studio-nd94-branch';
function packOf(b){const st=ST.styles.filter(s=>b.styleIds.includes(s.id));return{type:PACK,version:1,exported:new Date().toISOString(),branch:{name:b.name,desc:b.desc,industry:b.industry,pron:b.pron,audience:b.audience,products:b.products,ctas:b.ctas,tags:b.tags,banned:b.banned,tpl:b.tpl,knowledge:b.knowledge.map(k=>({title:k.title,text:k.text})),captions:st.flatMap(s=>s.samples||[])}}}
async function importPack(o,fname){const src=o&&o.type===PACK?o.branch:o&&o.branch?o.branch:o;if(!src||!src.name)throw new Error('bad');
 let b=ST.branches.find(x=>x.name.toLowerCase()===String(src.name).toLowerCase());if(!b){b={id:uidS('br'),name:src.name,desc:'',industry:'thoitrang',pron:'',audience:'',products:[],ctas:[],tags:[],banned:[],tpl:'',brandName:'',channelIds:[],styleIds:[],knowledge:[]};ST.branches.push(b)}
 for(const k of['desc','industry','pron','audience','tpl'])if(src[k])b[k]=src[k];
 for(const k of['products','ctas','tags','banned'])for(const v of src[k]||[])if(v&&!b[k].includes(v))b[k].push(v);
 for(const k of src.knowledge||[])if(k&&k.text&&!b.knowledge.some(x=>x.title===k.title&&x.text===k.text))b.knowledge.push({id:uidS('k'),title:k.title||fname,text:String(k.text),at:Date.now()});
 if((src.captions||[]).length)b.knowledge.push({id:uidS('k'),title:'Caption đã đăng (từ gói '+fname+')',text:src.captions.join('\n\n'),at:Date.now()});
 await saveBranches();learnBranch(b);return b}
const CLAUDE_PACK=`Tổng hợp dữ liệu đã làm trong dự án này thành 1 file JSON để nạp vào Studio ND94 (đặt tên file: goi-nhanh.json). Đúng cấu trúc:
{"type":"${PACK}","version":1,"branch":{
 "name":"<tên nhánh, VD Brand BYN>",
 "desc":"<mô tả 1 câu>",
 "industry":"<một trong: thoitrang, mebe, mypham, lamdep, banhang, review, kienthuc, vlog, canhan>",
 "pron":"<cách xưng hô với khách>",
 "audience":"<khách hàng mục tiêu>",
 "products":["<tên sản phẩm chủ lực>"],
 "ctas":["<câu kêu gọi hay dùng>"],
 "tags":["#hashtag thương hiệu và ngách"],
 "banned":["<từ/ý không được dùng>"],
 "knowledge":[{"title":"<tên>","text":"<quy định thương hiệu, mô tả sản phẩm, bảng size, kịch bản mẫu...>"}],
 "captions":["<10–30 caption đã đăng hiệu quả nhất, nguyên văn>"]}}
Chỉ dùng thông tin có thật trong dự án. Không đưa mật khẩu, token, số điện thoại hay thông tin khách hàng.`;

/* ---------- Kho nhạc ---------- */
const MOODS=['Sôi động','Vui tươi','Nhẹ nhàng','Sang trọng','Cảm xúc'];
const MOOD_OF={sale:['Sôi động','Vui tươi'],product:['Sang trọng','Vui tươi','Sôi động'],guide:['Nhẹ nhàng','Vui tươi'],review:['Sôi động','Vui tươi'],vlog:['Vui tươi','Cảm xúc','Nhẹ nhàng'],talk:['Nhẹ nhàng','Cảm xúc']};
const MUSIC_SRC=[['Nhạc thịnh hành TikTok (Creative Center)','https://ads.tiktok.com/business/creativecenter/inspiration/popular/music/pc/vi','Bảng xếp hạng bài đang lên ở Việt Nam. Chọn bài trong app TikTok khi đăng để được đề xuất.'],
 ['Nhạc thương mại miễn phí của TikTok','https://ads.tiktok.com/business/creativecenter/music/pc/vi','Commercial Music Library: dùng được cho tài khoản doanh nghiệp, không lo bị tắt tiếng.'],
 ['Nhạc trend trên CapCut','https://www.capcut.com/explore/tiktok-trending-music','Danh sách nhạc trend CapCut tổng hợp.'],
 ['Pixabay Music (miễn phí bản quyền)','https://pixabay.com/music/','Tải file MP3 về rồi thêm vào Kho nhạc bên dưới để AI tự chèn.']];
function pickMusic(purpose,br){const L=ST.music;if(!L.length)return null;const want=MOOD_OF[purpose]||[];
 const pool=L.filter(m=>(!m.branch||!br||m.branch===br.id));const by=w=>pool.filter(m=>m.mood===w);
 for(const w of want){const c=by(w);if(c.length)return c[Math.floor(Math.random()*c.length)]}return pool[0]||null}
function fxMusic(){return`<div class="card"><h3 class="h3">Nguồn nhạc</h3><div class="msrc">${MUSIC_SRC.map(([n,u,d])=>`<a class="ms" href="${u}" target="_blank" rel="noopener"><b>${n} ↗</b><span>${d}</span></a>`).join('')}</div>
 <p class="note">TikTok và CapCut không cho tải nhạc ra ứng dụng khác. Bài đang trend thì chọn ngay trong app TikTok lúc đăng (Studio ghi chú tên bài vào lịch đăng). Nhạc muốn nằm sẵn trong video thì dùng nhạc miễn phí bản quyền và thêm vào Kho nhạc.</p></div>
 <div class="card" style="margin-top:14px"><div class="row"><h3 class="h3" style="margin:0">Nhạc thịnh hành anh đang theo dõi</h3><span class="sp"></span><button class="btn sm ghost" data-act="tr-add">+ Thêm bài trend</button></div>
 <div class="list" style="margin-top:10px">${ST.trend.map((t,i)=>`<div class="li"><div class="tx"><b>♪ ${esc(t.name)}</b><span>${esc(t.mood||'')} ${t.note?'· '+esc(t.note):''}</span></div>${t.link?`<a class="btn sm ghost" href="${esc(t.link)}" target="_blank" rel="noopener">Mở trên TikTok</a>`:''}<button class="btn sm ghost" data-act="tr-del" data-i="${i}">Xoá</button></div>`).join('')||'<div class="note">Chưa có. Mở "Nhạc thịnh hành TikTok", chọn bài hợp video, bấm "+ Thêm bài trend" dán tên và link.</div>'}</div></div>
 <div class="card" style="margin-top:14px"><div class="row"><h3 class="h3" style="margin:0">Kho nhạc của tôi (AI tự chèn)</h3><span class="sp"></span><button class="btn sm pri" data-act="mu-add">+ Thêm file nhạc</button></div>
 <p class="note">AI chọn bài theo mục đích video: bán hàng → sôi động, giới thiệu sản phẩm → sang trọng/vui tươi, vlog → vui tươi/cảm xúc, hướng dẫn → nhẹ nhàng. Nhạc để nhỏ (18%) khi có giọng nói.</p>
 <div class="list">${ST.music.map((m,i)=>`<div class="li"><div class="tx"><b>♪ ${esc(m.name)}</b><span>${fmtT(m.dur)} · ${m.branch?esc((ST.branches.find(b=>b.id===m.branch)||{}).name||''):'Mọi nhánh'}</span></div>
  <select class="in sm" data-mood="${i}">${MOODS.map(x=>`<option ${m.mood===x?'selected':''}>${x}</option>`).join('')}</select>
  <select class="in sm" data-mbr="${i}"><option value="">Mọi nhánh</option>${ST.branches.map(b=>`<option value="${b.id}" ${m.branch===b.id?'selected':''}>${esc(b.name)}</option>`).join('')}</select>
  <button class="btn sm ghost" data-act="mu-play" data-i="${i}">▶</button><button class="btn sm ghost" data-act="mu-del" data-i="${i}">Xoá</button></div>`).join('')||'<div class="note">Chưa có nhạc. Thêm file MP3/M4A (nhạc miễn phí bản quyền) để AI tự chèn khi dựng.</div>'}</div></div>`}
async function addMusicFiles(files){for(const f of files){const url=URL.createObjectURL(f);const dur=await new Promise(r=>{const a=new Audio();a.preload='metadata';a.onloadedmetadata=()=>r(a.duration||0);a.onerror=()=>r(0);a.src=url});
  const blobId=uidS('mu');await IDB.put('blobs',{id:blobId,blob:f});ST.music.push({id:blobId,blobId,name:f.name.replace(/\.[^.]+$/,''),dur,mood:/chill|lofi|piano|soft|calm/i.test(f.name)?'Nhẹ nhàng':'Vui tươi',branch:''})}
 await KV.set('musicLib',ST.music);render();toast('Đã thêm nhạc vào kho')}
let mAudio=null;
async function playMusic(m){if(mAudio){mAudio.pause();const same=mAudio.dataset.id===m.id;mAudio=null;if(same)return}const r=await IDB.get('blobs',m.blobId);if(!r)return toast('Không thấy file');mAudio=new Audio(URL.createObjectURL(r.blob));mAudio.dataset.id=m.id;mAudio.play()}

/* ---------- Mẫu CapCut ---------- */
function fxCapcut(){const cc=BUILTIN.filter(t=>t.cats.includes('capcut'));return`<div class="card"><h3 class="h3">Mẫu kiểu CapCut có sẵn trong Studio</h3><p class="note">Mỗi mẫu gồm nhịp cắt, chuyển cảnh, zoom, kiểu chữ động và màu. AI dùng khi dựng, anh đổi chuyển cảnh ở app dựng → tab Bộ lọc.</p>
 <div class="tgrid">${cc.map(tplCard).join('')}</div></div>
 <div class="card" style="margin-top:14px"><h3 class="h3">Lấy phong cách từ CapCut</h3>
 <div class="steps2"><div><b>1.</b> Mở kho mẫu CapCut, chọn mẫu anh thích.</div><div><b>2.</b> Tải video mẫu đó về máy (hoặc quay màn hình).</div><div><b>3.</b> Bấm "Tạo mẫu từ video": Studio đo màu, độ sáng, nhịp chuyển cảnh và tự chọn chuyển cảnh, kiểu chữ giống mẫu.</div></div>
 <div class="row" style="margin-top:12px"><a class="btn ghost" href="https://www.capcut.com/templates" target="_blank" rel="noopener">Mở kho mẫu CapCut ↗</a><span class="sp"></span><button class="btn pri" data-act="go" data-v="mktpl">Tạo mẫu từ video CapCut →</button></div>
 <p class="note">CapCut không mở kết nối (API) cho ứng dụng khác, nên Studio không đồng bộ trực tiếp kho mẫu CapCut. Muốn dùng đúng mẫu CapCut 100% thì xuất video từ Studio (đã cắt, có chữ), rồi mở CapCut áp mẫu.</p></div>`}

/* ---------- Kế hoạch nội dung (duyệt trước khi đăng) ---------- */
const PST={draft:['Nháp','var(--mut)'],review:['Chờ duyệt','var(--org)'],ok:['Đã duyệt','var(--grn)'],posted:['Đã đăng','var(--blu)'],skip:['Bỏ','var(--red)']};
const PLAN_MIX=[['product','Giới thiệu {p} mới về'],['guide','3 cách phối {p} đi làm'],['sale','{p} ưu đãi cuối tuần'],['review','Review thật {p} sau 1 tuần mặc'],['product','Lên đồ cùng {p}'],['guide','Chọn size {p} chuẩn dáng'],['sale','Chốt đơn {p} trước 20h']];
const PLAN_MIX_VLOG=[['vlog','Một ngày cuối tuần của nhà mình'],['vlog','Cả nhà đi chơi Noel'],['talk','Chuyện bán hàng online của ba']];
function planCaption(r,br){const pron=br&&br.pron||'mọi người',P=pron[0].toUpperCase()+pron.slice(1),topic=r.topic,lc=topic[0].toLowerCase()+topic.slice(1);
 const open={sale:`${P} ơi, ${lc} ✨`,product:`${topic} 💕`,guide:`${topic} nè ${pron} 👇`,review:`${topic}: nói thật hết nha`,vlog:`${topic} 🎄`,talk:`${topic}`}[r.purpose]||topic;
 const body={sale:'Số lượng có hạn, ưu đãi áp dụng trong hôm nay.',product:'Chất vải mềm, form chuẩn, lên dáng gọn.',guide:'Lưu lại để dùng khi cần nha.',review:'Ưu điểm, nhược điểm đều có trong video.',vlog:'Những khoảnh khắc nhỏ mà vui.',talk:'Chia sẻ thật từ kinh nghiệm của mình.'}[r.purpose]||'';
 const cta=br&&br.ctas.length?br.ctas[r.seed%br.ctas.length]:'Theo dõi để xem video tiếp theo';
 const tags=[...new Set([...(br?br.tags:[]),...(HT[br&&br.industry]||[])])].filter(x=>!BAD_TAGS.has(x)).slice(0,4);
 const sp=mergeStyles(stylesFor(br,null));const cta2=sp&&sp.ctaText||cta,tg2=sp&&sp.tagMax!=null?tags.slice(0,sp.tagMax):tags;
 let t=`${open}\n${body}\n${cta2}\n${tg2.join(' ')}`;if(sp&&sp.emoji===0)t=t.replace(EMO,'');if(sp&&sp.tone==='Sang trọng')t=t.replace(/!+/g,'.');for(const w of[...(br?br.banned:[]),...(sp&&sp.avoid||[])])if(w)t=t.split(w).join('');return autoFix(t,'facebook')}
function aiPlan(days=7){const br=curBranch();const base=new Date();base.setHours(0,0,0,0);base.setDate(base.getDate()+1);
 const prods=br&&br.products.length?br.products:[br&&br.industry==='mebe'?'đồ bé':'áo sơ mi','chân váy','đầm'];const mix=br&&['vlog','canhan'].includes(br.industry)?PLAN_MIX_VLOG:PLAN_MIX;const hours=['11:30','20:00','19:30','12:00','20:30','09:00','21:00'];
 const rows=[];for(let i=0;i<days;i++){const d=new Date(base);d.setDate(base.getDate()+i);const[pu,tp]=mix[i%mix.length],p=prods[i%prods.length];
  const r={id:uidS('pl'),date:d.toISOString().slice(0,10),time:hours[i%hours.length],branch:br?br.id:'',ch:br?br.channelIds.slice():[],purpose:pu,topic:tp.replace('{p}',p.toLowerCase()).replace(/^./,c=>c.toUpperCase()),status:'review',seed:i,music:'',pid:''};
  const tr=ST.trend.find(t=>!t.mood||(MOOD_OF[pu]||[]).includes(t.mood));if(tr)r.music=tr.name;r.caption=planCaption(r,br);rows.push(r)}
 ST.plan.push(...rows);KV.set('plan',ST.plan);go('duyet/bai');render();toast(`AI đã soạn ${days} bài cho nhánh ${br?br.name:''}, chờ anh duyệt`)}
function mediaOf(r){return(r.media||[]).map(x=>x.kind==='project'?(p=>p&&{...x,name:p.name,thumb:p.thumb,type:'video',ready:!!p.outBlobId,pid:p.id})(P_(x.id)):(m=>m&&{...x,name:m.name,thumb:m.thumb,type:m.type,ready:true,blobId:m.blobId})(ST.media.find(m=>m.id===x.id))).filter(Boolean)}
const planN=()=>ST.plan.filter(r=>!r.branch||r.branch===ST.branch);
function soPlan(chi){const L=planN().filter(r=>chi?r.status===chi:!ST.planF||r.status===ST.planF).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 return`<div class="row" style="margin-bottom:12px;flex-wrap:wrap"><div class="chips" ${chi?'hidden':''}>${[['','Tất cả'],...Object.entries(PST).map(([k,v])=>[k,v[0]])].map(([k,l])=>`<button class="chip ${(ST.planF||'')===k?'on':''}" data-act="pl-f" data-v="${k}">${l} ${k?'('+planN().filter(r=>r.status===k).length+')':''}</button>`).join('')}</div><span class="sp"></span>
 ${chi?'<button class="btn ghost" data-act="pl-okall">Duyệt tất cả</button>':'<button class="btn ghost" data-act="pl-csv">Xuất Excel (CSV)</button><button class="btn ghost" data-act="pl-tuan">AI soạn 7 bài</button>'}<button class="btn pri" data-act="pl-new">Soạn bài</button></div>
 <div class="plt"><div class="plh"><span>Ngày đăng</span><span>Nội dung</span><span>Trạng thái</span><span></span></div>
 ${L.map(r=>{const b=ST.branches.find(x=>x.id===r.branch),iss=safety(r.caption,'facebook',{banned:b?b.banned:[]}),hi=iss.filter(i=>i.sev==='high').length,md=mediaOf(r);
  return`<div class="plr"><div><b>${new Date(r.date+'T00:00').toLocaleDateString('vi-VN',{weekday:'short',day:'2-digit',month:'2-digit'})}</b><span>${esc(r.time)}</span>${b?`<em>${esc(b.name)}</em>`:''}</div>
  <div class="plc"><b>${esc(r.topic)}</b><span class="note">${esc(PURPOSE.find(p=>p[0]===r.purpose)?.[1]||'')}${r.music?' · ♪ '+esc(r.music):''}</span>
  ${md.length?`<div class="pmd">${md.map(m=>`<span class="pm" title="${esc(m.name)}" style="background-image:url(${m.thumb||''})">${m.type==='video'?'▶':''}${m.kind==='project'&&!m.ready?'<i>chưa xuất</i>':''}</span>`).join('')}</div>`:'<span class="note" style="color:var(--org)">Chưa gắn ảnh/video</span>'}
  <pre>${esc(r.caption)}</pre>${iss.length?`<span style="color:${hi?'var(--red)':'var(--org)'};font-size:12px">${hi?'⛔':'⚠'} ${esc(iss[0].msg)}</span>`:'<span style="color:var(--grn);font-size:12px">✓ An toàn</span>'}</div>
  <div><span class="pst" style="--c:${PST[r.status][1]}">${PST[r.status][0]}</span>${r.postId?'<div class="note">Đã hẹn giờ</div>':''}</div>
  <div class="pla"><button class="btn sm ghost" data-act="pl-edit" data-id="${r.id}">Sửa</button><button class="btn sm ghost red" data-act="pl-del" data-id="${r.id}">Xoá</button>${r.status!=='ok'&&r.status!=='posted'?`<button class="btn sm pri" data-act="pl-ok" data-id="${r.id}" ${hi?'disabled title="Còn lỗi nghiêm trọng"':''}>Duyệt</button>`:''}${r.status==='ok'?`<button class="btn sm pri" data-act="pl-sched" data-id="${r.id}">${md.some(m=>m.kind==='project')?'Hẹn giờ đăng':'Đăng'}</button>`:''}</div></div>`}).join('')||'<div class="note" style="padding:14px">Chưa có bài nào ở đây. Bấm Soạn bài: chọn ngày, chủ đề, ảnh hoặc video, AI viết caption và hashtag.</div>'}</div>`}
function planCompose(r0,fresh){const br=curBranch(),isNew=!r0||!!fresh;const d=new Date(Date.now()+864e5);
 const r=r0?JSON.parse(JSON.stringify(r0)):{id:uidS('pl'),date:d.toISOString().slice(0,10),time:'20:00',branch:br?br.id:'',ch:br?br.channelIds.slice():[],purpose:'product',topic:'',caption:'',status:'review',seed:0,music:'',media:[]};
 r.media=r.media||[];
 const vids=HK.phim(),lib=ST.media.filter(x=>!x.branch||x.branch===ST.branch);
 const m=modal(`<h2>${isNew?'✦ AI hỗ trợ soạn bài':'Sửa bài'}</h2>
 <div class="fgrid"><label class="fl"><span>Ngày đăng</span><input class="in" type="date" id="pD" value="${r.date}"></label><label class="fl"><span>Giờ đăng</span><input class="in" type="time" id="pT" value="${r.time}"></label>
 <label class="fl"><span>Chủ đề</span><input class="in" id="pTp" value="${esc(r.topic)}" placeholder="VD: Sơ mi lụa trắng mới về, giảm 30% cuối tuần"></label>
 <label class="fl"><span>Mục đích</span><select class="in" id="pPu">${PURPOSE.map(p=>`<option value="${p[0]}" ${r.purpose===p[0]?'selected':''}>${p[1]}</option>`).join('')}</select></label>
 <label class="fl"><span>Nhánh</span><select class="in" id="pBr">${ST.branches.map(b=>`<option value="${b.id}" ${r.branch===b.id?'selected':''}>${esc(b.name)}</option>`).join('')}</select></label>
 <label class="fl"><span>Nhạc trend (chọn khi đăng TikTok)</span><input class="in" id="pM" value="${esc(r.music||'')}" list="trendL"><datalist id="trendL">${ST.trend.map(t=>`<option value="${esc(t.name)}">`).join('')}</datalist></label></div>
 ${ST.channels.length?`<div class="lbl" style="margin:12px 0 6px">Đăng lên</div><div class="ckl">${ST.channels.map(c=>`<label><input type="checkbox" data-pc="${c.id}" ${r.ch.includes(c.id)?'checked':''}>${esc(c.name)} · ${PLAT[c.platform][0]}</label>`).join('')}</div>`:''}
 <div class="row" style="margin:14px 0 6px"><span class="lbl" style="margin:0">Ảnh / video đính kèm</span><span class="sp"></span><button class="btn sm ghost" id="pUp">+ Tải ảnh/video vào kho media</button></div>
 <div class="mpk"><div class="note" style="width:100%;margin:0">Video đã dựng</div>${vids.map(p=>`<button class="mpi ${r.media.some(x=>x.kind==='project'&&x.id===p.id)?'on':''}" data-mk="project" data-mi="${p.id}" style="background-image:url(${p.thumb||''})"><span>▶ ${p.outBlobId?'':'(chưa xuất) '}${esc(p.name)}</span></button>`).join('')||'<span class="note">Chưa có video đã dựng.</span>'}
 <div class="note" style="width:100%;margin:6px 0 0">Kho media</div>${lib.map(x=>`<button class="mpi ${r.media.some(y=>y.kind==='lib'&&y.id===x.id)?'on':''}" data-mk="lib" data-mi="${x.id}" style="background-image:url(${x.thumb||''})"><span>${x.type==='video'?'▶ ':''}${esc(x.name)}</span></button>`).join('')||'<span class="note">Trống. Tải ảnh sản phẩm, ảnh đã chỉnh hoặc video lên kho.</span>'}</div>
 <div class="row" style="margin:14px 0 6px"><span class="lbl" style="margin:0">Caption + hashtag</span><span class="sp"></span><button class="btn sm pri" id="pGen">✦ AI soạn</button><button class="btn sm ghost" id="pFix">Sửa tự động</button></div>
 <textarea class="in" id="pC" rows="7" placeholder="Bấm ✦ AI soạn để AI viết theo chủ đề, mục đích và phong cách của nhánh">${esc(r.caption)}</textarea><div id="pS"></div>
 <div class="row" style="margin-top:12px">${isNew?'<button class="btn ghost" data-act="close">Huỷ</button>':'<button class="btn ghost red" id="pDel">Xoá bài</button>'}<span class="sp"></span><button class="btn pri" id="pOk">Lưu bài</button></div>`,'wide');
 const bOf=()=>ST.branches.find(x=>x.id===$('#pBr').value),chk=()=>{const b=bOf();$('#pS').innerHTML=$('#pC').value.trim()?issuesHtml(safety($('#pC').value,'facebook',{banned:b?b.banned:[]})):''};
 const read=()=>Object.assign(r,{date:$('#pD').value,time:$('#pT').value,topic:$('#pTp').value.trim(),purpose:$('#pPu').value,branch:$('#pBr').value,music:$('#pM').value.trim(),caption:$('#pC').value,ch:[...m.querySelectorAll('[data-pc]')].filter(e=>e.checked).map(e=>e.dataset.pc)});
 $('#pC').oninput=chk;chk();
 m.querySelectorAll('[data-mk]').forEach(e=>e.onclick=()=>{const k=e.dataset.mk,id=e.dataset.mi,i=r.media.findIndex(x=>x.kind===k&&x.id===id);if(i>=0)r.media.splice(i,1);else r.media.push({kind:k,id});e.classList.toggle('on',i<0)});
 $('#pUp').onclick=()=>{read();PC={r,isNew};$('#fLib').click()};
 $('#pGen').onclick=()=>{read();if(!r.topic)return toast('Nhập chủ đề trước');r.seed=(r.seed||0)+(r.caption?1:0);$('#pC').value=planCaption(r,bOf());chk()};
 $('#pFix').onclick=()=>{$('#pC').value=autoFix($('#pC').value,'facebook');chk()};
 if($('#pDel'))$('#pDel').onclick=async()=>{ST.plan=ST.plan.filter(x=>x.id!==r.id);await KV.set('plan',ST.plan);closeModal();render();toast('Đã xoá bài')};
 $('#pOk').onclick=async()=>{read();if(!r.topic)return toast('Nhập chủ đề');if(!r.caption.trim()){r.caption=planCaption(r,bOf())}
  const i=ST.plan.findIndex(x=>x.id===r.id);if(i>=0)ST.plan[i]=r;else ST.plan.push(r);await KV.set('plan',ST.plan);closeModal();render();toast(isNew?'Đã lưu bài, duyệt ở mục Duyệt':'Đã lưu')}}
let PC=null;
async function addLibFiles(files){for(let f of files){f=await heicJpg(f);const isV=f.type.startsWith('video'),info=isV?await probeVideo(f):await probeImage(f);const blobId=uidS('ml');await IDB.put('blobs',{id:blobId,blob:f});
  ST.media.unshift({id:blobId,blobId,name:f.name.replace(/\.[^.]+$/,''),type:isV?'video':'image',thumb:info.thumb,at:Date.now()});if(PC)PC.r.media.push({kind:'lib',id:blobId})}
 await KV.set('mediaLib',ST.media);if(PC){const o=PC;PC=null;planCompose(o.r,o.isNew)}else render();toast('Đã thêm vào kho media')}
async function planPost(r){const md=mediaOf(r),pj=md.find(m=>m.kind==='project');
 if(pj){if(!pj.ready)return toast('Video "'+pj.name+'" chưa xuất. Mở app dựng và bấm Xuất video trước');return schedForm(pj.pid,null,{cap:r.caption,at:new Date(r.date+'T'+(r.time||'20:00')).getTime(),ch:r.ch,plan:r.id})}
 if(!md.length)return toast('Gắn ảnh hoặc video vào bài trước (bấm Sửa)');
 await copy(r.caption+(r.music?`\n\n(Nhạc: ${r.music})`:''));for(const m of md){const b=await IDB.get('blobs',m.blobId);if(!b)continue;const a=document.createElement('a');a.href=URL.createObjectURL(b.blob);a.download=m.name+(b.blob.type.includes('png')?'.png':b.blob.type.startsWith('image')?'.jpg':'.mp4');a.click()}
 const plats=[...new Set(r.ch.map(i=>(ST.channels.find(c=>c.id===i)||{}).platform).filter(Boolean))];for(const p of plats.length?plats:['facebook'])window.open(PLAT[p][2],'_blank','noopener');
 r.status='posted';r.at=Date.now();await KV.set('plan',ST.plan);render();toast('Đã copy caption, tải ảnh/video và mở trang đăng. Dán caption, chọn file rồi bấm Đăng')}
function probeImage(file){return new Promise(res=>{const url=URL.createObjectURL(file),im=new Image();im.onload=()=>{const c=document.createElement('canvas'),k=160/Math.max(im.naturalWidth,im.naturalHeight||1);c.width=Math.round(im.naturalWidth*k)||90;c.height=Math.round(im.naturalHeight*k)||160;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res({w:im.naturalWidth,h:im.naturalHeight,dur:3,thumb:c.toDataURL('image/jpeg',.75),image:true});URL.revokeObjectURL(url)};im.onerror=()=>res({w:9,h:16,dur:3,thumb:'',image:true});im.src=url})}
function planCsv(){const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const rows=[['Ngày','Giờ','Nhánh','Chủ đề','Mục đích','Nhạc','Caption','Trạng thái'],...ST.plan.map(r=>[r.date,r.time,(ST.branches.find(b=>b.id===r.branch)||{}).name,r.topic,(PURPOSE.find(p=>p[0]===r.purpose)||[])[1],r.music,r.caption,PST[r.status][0]])];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}));a.download='ke-hoach-noi-dung.csv';a.click()}

/* ---------- Kho hiệu ứng của tôi ---------- */
const defBrand=()=>({name:'Thương hiệu của tôi',label:'NHÃN',tFont:'Be Vietnam Pro',sFont:'Be Vietnam Pro',lFont:'Be Vietnam Pro',grad:['#d7ff3a','#8fd61f','#5cb82a'],sColor:'#ffffff',sStyle:'stroke'});
let BR=null;
function fxBrand(){BR=BR||JSON.parse(JSON.stringify(ST.brand||defBrand()));const b=BR,sel=(k)=>`<select class="in" data-bk="${k}">${FONTS.map(f=>`<option ${b[k]===f?'selected':''}>${f}</option>`).join('')}</select>`;
 return`<div style="max-width:720px"><div class="bpv" id="bpv"></div>
 <div class="g3" style="margin-top:16px"><div><div class="lbl" style="margin-bottom:6px">Font tiêu đề</div>${sel('tFont')}</div><div><div class="lbl" style="margin-bottom:6px">Font chữ phụ</div>${sel('sFont')}</div><div><div class="lbl" style="margin-bottom:6px">Font nhãn</div>${sel('lFont')}</div></div>
 <div class="row" style="margin-top:16px;align-items:flex-start;gap:28px"><div><div class="lbl" style="margin-bottom:6px">Màu tiêu đề (gradient trên → dưới)</div><div class="cl">${b.grad.map((c,i)=>`<input type="color" value="${c}" data-bg="${i}">`).join('')}</div></div>
 <div><div class="lbl" style="margin-bottom:6px">Màu chữ phụ</div><div class="cl"><input type="color" value="${b.sColor}" data-bk="sColor"></div></div>
 <div><div class="lbl" style="margin-bottom:6px">Chữ nhãn</div><input class="in" data-bk="label" value="${esc(b.label)}" style="width:150px"></div></div>
 <div style="margin-top:16px"><div class="lbl" style="margin-bottom:6px">Kiểu phụ đề</div><div class="chips">${[['stroke','Viền đen'],['box','Hộp đen mờ'],['accent','Nền màu nhấn']].map(([k,l])=>`<button class="chip ${b.sStyle===k?'on':''}" data-act="bstyle" data-v="${k}">${l}</button>`).join('')}</div></div>
 <p class="note" style="margin:14px 0">Chỉ các font có đủ dấu tiếng Việt. Màu áp dụng cho tiêu đề, chữ nhấn, nhãn và kêu gọi.</p>
 <div style="border-top:1px solid var(--ln);padding-top:14px"><div class="lbl" style="margin-bottom:6px">Lưu bộ này để dùng lại cho video khác</div><div class="row"><input class="in" id="bName" value="${esc(b.name)}" style="flex:1"><button class="btn pri" data-act="brand-save">Lưu preset</button></div></div></div>`}
function brandPv(){const b=BR,e=$('#bpv');if(!e)return;e.innerHTML=`<span class="lb" style="font-family:'${b.lFont}'">${esc(b.label||'NHÃN')}</span><div class="tt" style="font-family:'${b.tFont}';background-image:linear-gradient(${b.grad.join(',')})">TIÊU ĐỀ MẪU</div><div class="sb" style="font-family:'${b.sFont}';color:${b.sColor};${b.sStyle==='box'?'background:#000a;display:inline-block;padding:3px 10px;border-radius:6px':b.sStyle==='accent'?`background:${b.grad[2]};color:#111;display:inline-block;padding:3px 10px;border-radius:6px`:''}">Chữ phụ nghiêng</div>`}
function brandBind(){brandPv();$$('[data-bk]').forEach(el=>el.oninput=()=>{BR[el.dataset.bk]=el.value;brandPv()});$$('[data-bg]').forEach(el=>el.oninput=()=>{BR.grad[+el.dataset.bg]=el.value;brandPv()});const n=$('#bName');n.oninput=()=>{BR.name=n.value;brandPv()}}
function fxMau(){return fxMine()+fxCapcut()}
function fxMine(){const L=ST.custom;return`<div class="row" style="margin-bottom:12px"><span class="note">${L.length} mẫu riêng — chỉ có trên máy này.</span><span class="sp"></span><button class="btn pri" data-act="go" data-v="mktpl">${ic('spark',15)} Tạo mẫu từ video</button></div><div class="tgrid">${L.map(t=>tplCard(t).replace('</div></div>',`</div><div class="row" style="padding:0 11px 11px"><button class="lnk red" data-act="tpl-del" data-id="${t.id}">Xoá</button></div></div>`)).join('')||'<div class="note">Chưa có mẫu riêng.</div>'}</div>`}
function fxPresets(){return`<div class="list">${ST.brands.map(b=>`<div class="li"><div class="th" style="background:linear-gradient(${b.grad.join(',')})"></div><div class="tx"><b>${esc(b.name)}</b><span>${esc(b.tFont)} · ${esc(b.sFont)} · phụ đề ${({stroke:'viền đen',box:'hộp đen',accent:'nền nhấn'})[b.sStyle]||''}</span></div>${ST.brand&&ST.brand.name===b.name?'<span class="badge">Đang dùng</span>':`<button class="btn sm" data-act="brand-use" data-n="${esc(b.name)}">Dùng</button>`}<button class="btn sm ghost" data-act="brand-del" data-n="${esc(b.name)}">Xoá</button></div>`).join('')||'<div class="note">Chưa lưu bộ nào.</div>'}</div>`}

/* ---------- Tạo mẫu từ video ---------- */
let MK=null;
function vMktpl(){return`<h1 class="t">Tạo mẫu từ video</h1><p class="s">Gửi 1 video mẫu bạn thích — AI đo từng khung (màu chủ đạo, độ sáng, nhịp chuyển cảnh), dựng lại thành mẫu edit của bạn để dùng cho video sau.</p>
 <div class="card" style="max-width:760px">${MK&&MK.file?`<div class="fi" style="margin-bottom:10px"><div class="th" style="background-image:url(${MK.thumb})"></div><div><b>${esc(MK.file.name)}</b><span>${fmtT(MK.dur)}</span></div><button class="ib" data-act="mk-clear">✕</button></div>`:`<div class="drop" id="drop" data-act="mk-pick"><div><div class="pl">${ic('up',20)}</div><b>Thả video mẫu vào đây hoặc bấm để chọn</b><small>MP4 / MOV — video có kiểu edit bạn muốn làm theo</small></div></div>`}
 <div class="row" style="margin-top:12px"><input class="in" id="mkName" placeholder="Đặt tên mẫu, VD: Chữ neon xếp tầng" style="flex:1" value="${esc(MK&&MK.name||'')}"><button class="btn pri" data-act="mk-go">Tạo mẫu</button></div>
 <div id="mkRes" style="margin-top:14px">${MK&&MK.res?mkResHtml(MK.res):''}</div></div>`}
async function mkFile(f){if(!f)return;const info=await probeVideo(f);MK={file:f,...info,name:($('#mkName')||{}).value||''};render()}
async function mkAnalyze(){if(!MK||!MK.file)return toast('Chọn video mẫu trước');MK.name=$('#mkName').value.trim()||'Mẫu '+(ST.custom.length+1);
 $('#mkRes').innerHTML='<div class="spin"></div><div class="note" style="text-align:center">AI đang đo màu, độ sáng, nhịp chuyển cảnh…</div>';
 const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=URL.createObjectURL(MK.file);await new Promise(r=>{v.onloadeddata=r;v.onerror=r});
 const c=document.createElement('canvas');c.width=48;c.height=64;const x=c.getContext('2d',{willReadFrequently:true});const n=24,D=v.duration||1;let prev=null,cuts=0,bright=0;const hues=new Array(12).fill(0),hs=new Array(12).fill(0);
 for(let i=0;i<n;i++){v.currentTime=D*(i+.5)/n;await new Promise(r=>{v.onseeked=r;setTimeout(r,1500)});x.drawImage(v,0,0,48,64);const d=x.getImageData(0,0,48,64).data;let diff=0;
  for(let j=0;j<d.length;j+=4){const r=d[j]/255,g=d[j+1]/255,b=d[j+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=mx===mn?0:(mx-mn)/(1-Math.abs(2*l-1));bright+=l;
   if(s>.45&&l>.25&&l<.85){let h=mx===r?((g-b)/(mx-mn))%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;h=(h*60+360)%360;const k=Math.floor(h/30);hues[k]+=s;hs[k]++}
   if(prev)diff+=Math.abs(d[j]-prev[j])+Math.abs(d[j+1]-prev[j+1])+Math.abs(d[j+2]-prev[j+2])}
  if(prev&&diff/(48*64*3)>38)cuts++;prev=d.slice()}
 URL.revokeObjectURL(v.src);
 const k=hues.indexOf(Math.max(...hues)),hue=k*30+15,hasCol=hs[k]>200,acc=hasCol?`hsl(${hue},92%,58%)`:'#ffffff',top=hasCol?`hsl(${hue},100%,86%)`:'#ffffff';
 const br=bright/(n*48*64),pace=cuts/Math.max(1,D)*10;const toHex=hsl=>{const e=document.createElement('div');e.style.color=hsl;document.body.append(e);const m=getComputedStyle(e).color.match(/\d+/g).map(Number);e.remove();return'#'+m.slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join('')};
 const res={acc:toHex(acc),top:toHex(top),bright:br,pace,font:pace>3?'Oswald':br>.55?'Playfair Display':'Montserrat',filter:br>.6?'bright':br<.3?'none':hasCol&&hue<60?'warm':hasCol&&hue>180&&hue<260?'cool':'vivid',zoom:pace>3?1.2:pace>1.5?1.14:1.08};
 MK.res=res;$('#mkRes').innerHTML=mkResHtml(res)}
function mkResHtml(r){return`<div class="res"><div><span>Màu chủ đạo</span><b><i class="sw" style="background:${r.acc}"></i>${r.acc}</b></div><div><span>Độ sáng khung</span><b>${Math.round(r.bright*100)}%</b></div><div><span>Nhịp chuyển cảnh</span><b>${r.pace.toFixed(1).replace('.',',')} cảnh/10s</b></div><div><span>Font gợi ý</span><b>${r.font}</b></div></div>
 <div class="row" style="margin-top:12px"><span class="note">Mẫu sẽ dùng: tiêu đề gradient ${r.top} → ${r.acc}, zoom ${Math.round(r.zoom*100)}%, bộ lọc "${r.filter}".</span><span class="sp"></span><button class="btn pri" data-act="mk-save">Lưu thành mẫu của tôi</button></div>`}
async function mkSave(){const r=MK.res,id=uidS('c');const t={id,n:MK.name,cats:['mine'],tier:'CỦA TÔI',custom:true,font:r.font,grad:[r.top,r.acc],acc:r.acc,sub:r.pace>3?'accent':'stroke',filter:r.filter,d:`Dựng lại từ "${MK.file.name}"`,bg:[r.acc+'55','#070707'],label:'',cta:'Theo dõi để xem thêm',zoom:r.zoom,trans:r.pace>3?'zoom':r.pace>2?'flash':r.pace>1.2?'whip':'dip',anim:r.pace>3?'bounce':r.pace>1.5?'slide':'type'};
 ST.custom.unshift(t);await KV.set('customTpl',ST.custom);ST.tpl=id;KV.set('tplSel',id);MK=null;toast('Đã lưu mẫu, đang chọn mẫu này');go('home')}

/* ---------- Mạng xã hội ---------- */
const detectPlat=u=>{u=(u||'').toLowerCase();return u.includes('tiktok')?'tiktok':u.includes('facebook')||u.includes('fb.')?'facebook':u.includes('instagram')?'instagram':u.includes('youtu')?'youtube':u.includes('shopee')?'shopee':u.includes('threads')?'threads':u.includes('linkedin')?'linkedin':u.includes('x.com')||u.includes('twitter')?'x':''};
function weekStart(off){const d=new Date();d.setHours(0,0,0,0);const w=(d.getDay()+6)%7;d.setDate(d.getDate()-w+off*7);return d}
const dd=d=>String(d.getDate()).padStart(2,'0')+'-'+String(d.getMonth()+1).padStart(2,'0');
const GV='https://graph.facebook.com/v21.0/',GVV='https://graph-video.facebook.com/v21.0/';
const isApi=c=>c&&c.platform==='facebook'&&c.mode==='api'&&c.pageId&&c.token;
const connTxt=c=>isApi(c)?(c.ok?'✓ Đã kết nối API — đăng tự động':'Chưa kiểm tra kết nối'):c.loggedIn?'✓ Đã đăng nhập trên trình duyệt — Studio mở sẵn để đăng':'Chưa đăng nhập';
const P_=id=>ST.projects.find(p=>p.id===id);
const chDots=ids=>`<span class="dots">${ids.map(i=>{const c=ST.channels.find(x=>x.id===i);return c?`<i style="background:${PLAT[c.platform][1]}"></i>`:''}).join('')}</span>`;
function soCal(){const ws=weekStart(ST.week),wait=ST.posts.filter(p=>p.status==='wait');const today=new Date();today.setHours(0,0,0,0);
 const days=[...Array(7)].map((_,i)=>{const d=new Date(ws);d.setDate(ws.getDate()+i);return d});
 return`<h2 style="margin:0 0 4px">Lịch đăng bài</h2><p class="note" style="margin:0 0 14px"><b style="color:var(--ink)">${wait.length} bài chờ đăng.</b> Tới giờ: kênh Facebook đã kết nối API được <b style="color:var(--ink)">đăng tự động</b>; kênh khác Studio báo và mở sẵn video + nội dung (hoặc giao cho Claude đăng hộ). Cần để Studio mở, hoặc bật "Luôn chạy nền".</p>
 <div class="row" style="margin-bottom:12px"><button class="btn sm ghost" data-act="wk" data-v="-1">‹</button><button class="btn sm out" data-act="wk" data-v="0">Tuần này</button><button class="btn sm ghost" data-act="wk" data-v="1">›</button><span class="note">${dd(days[0])} – ${dd(days[6])}</span></div>
 <div class="week">${days.map((d,i)=>{const ps=ST.posts.filter(p=>{const t=new Date(p.at);t.setHours(0,0,0,0);return+t===+d}).sort((a,b)=>a.at-b.at);
  return`<div class="day ${+d===+today?'today':''}"><h4>${i<6?'Thứ '+(i+2):'CN'} <b>${d.getDate()}</b></h4>${ps.map(p=>{const pr=P_(p.pid)||{};const t=new Date(p.at);
   return`<div class="post" data-act="post-open" data-id="${p.id}" style="border-left-color:${p.status==='posted'?'var(--grn)':p.status==='miss'||p.status==='err'?'var(--red)':'var(--acc)'}"><div class="im" style="background-image:url(${pr.thumb||''})"></div><div class="pb"><b>${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}</b><div>${esc(pr.name||'(đã xoá)')}</div><div class="pf">${chDots(p.ch)}<span class="stt ${p.status==='posted'?'ok':p.status==='miss'||p.status==='err'?'miss':''}">${{posted:'Đã đăng',miss:'Quá giờ',err:'Lỗi đăng',part:'Đăng 1 phần'}[p.status]||'Chờ đăng'}</span></div></div></div>`}).join('')||'<div class="empty">—</div>'}</div>`}).join('')}</div>`}
function soCh(){return`<div class="row" style="margin-bottom:12px"><span class="note">Studio không lưu mật khẩu. Facebook Page đăng tự động qua API chính thức (mã truy cập Trang). TikTok, Instagram, YouTube, Shopee: đăng nhập trên trình duyệt của anh, Studio mở sẵn trang đăng hoặc giao Claude đăng hộ.</span><span class="sp"></span><button class="btn pri" data-act="ch-add">+ Liên kết tài khoản</button></div>
 <div class="chs">${ST.channels.map(c=>{const sp=ST.styles.find(s=>s.id===c.styleId);return`<div class="chc"><div class="pf"><i style="width:9px;height:9px;border-radius:50%;background:${PLAT[c.platform][1]};display:block"></i>${PLAT[c.platform][0]}${isApi(c)?' · API':''}</div><b>${esc(c.pageName||c.name)}</b>${c.link?`<a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.link)}</a>`:''}
  <div class="tn" style="color:${isApi(c)&&c.ok||c.loggedIn?'var(--grn)':'var(--org)'}">${connTxt(c)}</div><div class="tn">✦ Phong cách: ${sp?esc(sp.name):'tự nhiên (mặc định)'}${c.tone?' · '+esc(c.tone):''}</div>
  <button class="lnk" data-act="ch-edit" data-id="${c.id}">Sửa</button>${isApi(c)?`<button class="lnk" data-act="ch-test" data-id="${c.id}">Kiểm tra kết nối</button>`:`<button class="lnk" data-act="ch-login" data-id="${c.id}">Đăng nhập</button>`}<button class="lnk red" data-act="ch-del" data-id="${c.id}">Xoá</button></div>`}).join('')||'<div class="note">Chưa có tài khoản. Bấm "+ Liên kết tài khoản".</div>'}</div>`}
function chForm(c){c=c||{platform:'tiktok',name:'',link:'',tone:'',mode:'browser'};const sty=ST.styles;
 const m=modal(`<h2>${c.id?'Sửa tài khoản':'Liên kết tài khoản'}</h2><div class="chips" style="margin:10px 0">${['tiktok','facebook','instagram','youtube','shopee'].map(k=>`<button class="chip ${c.platform===k?'on':''}" data-pf="${k}">${PLAT[k][0]}</button>`).join('')}</div>
 <input class="in" id="cN" placeholder="Tên tài khoản, VD: BYN Storie" value="${esc(c.name)}" style="margin-bottom:8px"><input class="in" id="cL" placeholder="Link trang cá nhân / Trang" value="${esc(c.link)}" style="margin-bottom:8px">
 <div id="fbBox"></div>
 <div class="lbl" style="margin:12px 0 6px">Phong cách viết nội dung</div><select class="in" id="cS2"><option value="">Tự nhiên (mặc định)</option>${sty.map(s=>`<option value="${s.id}" ${c.styleId===s.id?'selected':''}>Học từ: ${esc(s.name)}</option>`).join('')}</select>
 <textarea class="in" id="cT" rows="2" placeholder="Ghi chú giọng văn thêm (không bắt buộc), VD: xưng shop – nàng" style="margin-top:8px">${esc(c.tone||'')}</textarea>
 <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn ghost" data-act="close">Huỷ</button><button class="btn pri" id="cSv">Lưu</button></div>`,'wide');
 let pf=c.platform,mode=c.mode||'browser';
 const fb=()=>{$('#fbBox').innerHTML=pf==='facebook'?`<div class="chips" style="margin:4px 0 8px"><button class="chip ${mode==='api'?'on':''}" data-md="api">Đăng tự động qua API (Trang)</button><button class="chip ${mode!=='api'?'on':''}" data-md="browser">Đăng qua trình duyệt</button></div>${mode==='api'?`<input class="in" id="cPid" placeholder="ID Trang (Page ID)" value="${esc(c.pageId||'')}" style="margin-bottom:8px"><input class="in" id="cTok" placeholder="Mã truy cập Trang (Page access token)" value="${esc(c.token||'')}" type="password">
  <div class="hint" style="margin-top:8px">Lấy mã: vào <b>developers.facebook.com/tools/explorer</b> → chọn app của anh → quyền <b>pages_show_list, pages_read_engagement, pages_manage_posts</b> → Generate → ở mục "User or Page" chọn Trang → copy mã. Bấm "i" → "Open in Access Token Tool" → <b>Extend</b> để mã dùng lâu dài. Mã chỉ lưu trên máy này.</div>`:''}`:`<div class="hint">${PLAT[pf][0]} chỉ cho đăng tự động qua API khi có máy chủ và ứng dụng được nền tảng duyệt (${pf==='tiktok'?'TikTok Content Posting API':pf==='instagram'?'Instagram Graph API cần video ở link công khai':pf==='youtube'?'YouTube API: app chưa được Google xác minh thì video bị khoá ở chế độ riêng tư':'Shopee chưa mở API đăng video'}). Studio dùng cách an toàn: anh đăng nhập trên trình duyệt, tới giờ Studio mở sẵn trang đăng + copy nội dung, hoặc giao Claude đăng hộ.</div>`;
  m.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{mode=b.dataset.md;fb()})};fb();
 m.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{pf=b.dataset.pf;m.querySelectorAll('[data-pf]').forEach(x=>x.classList.toggle('on',x===b));fb()});
 $('#cL').onchange=()=>{const d=detectPlat($('#cL').value);if(d&&PLAT[d]){pf=d;m.querySelectorAll('[data-pf]').forEach(x=>x.classList.toggle('on',x.dataset.pf===d));fb()}};
 $('#cSv').onclick=async()=>{const n=$('#cN').value.trim();if(!n)return toast('Nhập tên tài khoản');const o={...c,id:c.id||uidS('ch'),platform:pf,name:n,link:$('#cL').value.trim(),tone:$('#cT').value.trim(),styleId:$('#cS2').value,mode:pf==='facebook'?mode:'browser'};
  if(o.mode==='api'){o.pageId=($('#cPid')||{}).value?.trim()||'';o.token=($('#cTok')||{}).value?.trim()||'';o.ok=false}
  const i=ST.channels.findIndex(x=>x.id===o.id);i>=0?ST.channels[i]=o:ST.channels.push(o);await KV.set('channels',ST.channels);closeModal();render();if(isApi(o))fbTest(o)}}
async function fbTest(c){toast('Đang kiểm tra kết nối Facebook…');try{const r=await fetch(`${GV}${encodeURIComponent(c.pageId)}?fields=name,link&access_token=${encodeURIComponent(c.token)}`);const j=await r.json();if(j.error)throw new Error(j.error.message);c.ok=true;c.pageName=j.name;if(j.link&&!c.link)c.link=j.link;toast('Đã kết nối Trang "'+j.name+'"')}catch(e){c.ok=false;toast('Chưa kết nối được: '+e.message.slice(0,90))}await KV.set('channels',ST.channels);if(ST.view==='social')render()}
async function fbPost(c,blob,name,caption){const fd=new FormData();fd.append('access_token',c.token);fd.append('description',caption);fd.append('source',new File([blob],name||'video.mp4',{type:blob.type||'video/mp4'}));
 const r=await fetch(`${GVV}${encodeURIComponent(c.pageId)}/videos`,{method:'POST',body:fd});const j=await r.json();if(j.error)throw new Error(j.error.message);return`https://www.facebook.com/${c.pageId}/videos/${j.id}`}
const LOGIN={tiktok:'https://www.tiktok.com/login',facebook:'https://www.facebook.com/login',instagram:'https://www.instagram.com/accounts/login/',youtube:'https://accounts.google.com/ServiceLogin?service=youtube',shopee:'https://banhang.shopee.vn/'};
function chLogin(c){window.open(LOGIN[c.platform]||PLAT[c.platform][2],'_blank','noopener');
 const m=modal(`<h2>Đăng nhập ${PLAT[c.platform][0]}</h2><p class="note">Đã mở trang đăng nhập ${PLAT[c.platform][0]} ở tab mới. Anh đăng nhập tài khoản <b style="color:var(--ink)">${esc(c.name)}</b> ngay trên trình duyệt này (Studio không thấy và không lưu mật khẩu), rồi quay lại bấm xác nhận.</p><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" data-act="close">Để sau</button><button class="btn pri" id="lgOk">Tôi đã đăng nhập</button></div>`);
 $('#lgOk').onclick=async()=>{c.loggedIn=Date.now();await KV.set('channels',ST.channels);closeModal();render()}}

/* ---------- học phong cách từ kênh mẫu ---------- */
const EMO=/\p{Extended_Pictographic}/gu;
function learnStyle(name,link,text){const posts=text.split(/\n\s*(?:-{3,}|={3,}|\*{3,})\s*\n|\n{2,}/).map(s=>s.trim()).filter(s=>s.length>8);
 const n=posts.length||1,tags={},opens={},emos={},ctas={},pron={};let len=0,lines=0,emo=0,ht=0,ex=0,caps=0;
 const CTA=['inbox','ib','nhắn tin','comment','bình luận','đặt hàng','giỏ hàng','link','follow','theo dõi','lưu lại','ghé','order','chốt đơn','để lại'];const PR=['shop','mình','em','chị','anh','nàng','bạn','mẹ','tụi mình','chúng mình','nhà'];
 for(const p of posts){const body=p.replace(/#[\p{L}\d_]+/gu,'').trim();len+=body.length;lines+=body.split('\n').filter(Boolean).length;
  (p.match(/#[\p{L}\d_]+/gu)||[]).forEach(t=>{t=t.toLowerCase();tags[t]=(tags[t]||0)+1;ht++});(p.match(EMO)||[]).forEach(e=>{emos[e]=(emos[e]||0)+1;emo++});
  ex+=(p.match(/!/g)||[]).length;const lw=body.toLowerCase();CTA.forEach(c=>{if(lw.includes(c))ctas[c]=(ctas[c]||0)+1});PR.forEach(w=>{if(new RegExp('(^|\\s)'+w+'(\\s|$|,)','i').test(lw))pron[w]=(pron[w]||0)+1});
  const o=body.split(/\s+/).slice(0,2).join(' ').toLowerCase();if(o)opens[o]=(opens[o]||0)+1;const L=body.replace(/[^\p{L}]/gu,'');caps+=L?L.replace(/[^\p{Lu}]/gu,'').length/L.length:0}
 const top=(o,k)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,k).map(x=>x[0]);
 return{id:uidS('st'),name,link,n:posts.length,avgLen:Math.round(len/n),avgLines:+(lines/n).toFixed(1),emoji:+(emo/n).toFixed(1),topEmo:top(emos,6),hashtags:+(ht/n).toFixed(1),topTags:top(tags,12).filter(t=>!BAD_TAGS.has(t)),opens:top(opens,5),ctas:top(ctas,4),pron:top(pron,2),excl:+(ex/n).toFixed(1),caps:+(caps/n).toFixed(2),samples:posts.slice(0,3)}}
/* ---------- học phong cách: kênh mẫu (lựa chọn + ghi chú) và ảnh/video mẫu dựng ---------- */
const CTYPES=['Review','Lookbook / phối đồ','Hướng dẫn / mẹo','Bán hàng / sale','Unbox','Vlog','Kể chuyện','Trước – sau','Cắt từ livestream'];
const TONES=['Thân mật','Năng động','Sang trọng','Hài hước','Chuyên gia','Nhẹ nhàng'];
const LENS={'Ngắn':90,'Vừa':180,'Dài':380},EMOS={'Không':0,'Ít':1,'Vừa':2,'Nhiều':4},TAGNS={'0–2':2,'3–5':5,'6+':8};
const EDIT_TAGS=['Chữ tiêu đề to','Phụ đề lớn','Zoom nhanh','Chuyển cảnh nhanh','Lookbook / outfit','Trước – sau','Cận cảnh sản phẩm','Vlog nhẹ nhàng','Nhãn giá / sale','Nhạc trend'];
const PACES={'Chậm':.8,'Vừa':2,'Nhanh':3.6};
const chipSel=(name,list,cur,multi)=>`<div class="chips" data-cs="${name}" data-multi="${multi?1:''}">${list.map(x=>`<button type="button" class="chip ${(multi?(cur||[]).includes(x):cur===x)?'on':''}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
function bindChips(root){root.querySelectorAll('[data-cs]').forEach(g=>g.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{if(!g.dataset.multi)g.querySelectorAll('.chip').forEach(x=>x!==b&&x.classList.remove('on'));b.classList.toggle('on')}))}
const chipVal=(root,name)=>{const g=root.querySelector(`[data-cs="${name}"]`),v=[...g.querySelectorAll('.chip.on')].map(b=>b.dataset.v);return g.dataset.multi?v:v[0]||''};
// đọc ghi chú tự do thành quy tắc đơn giản
function notesRules(note){const n=String(note||'').toLowerCase(),r={};if(!n)return r;
 if(/không\s*(dùng|có|để)?\s*emoji|bỏ emoji/.test(n))r.emoji=0;else if(/ít emoji/.test(n))r.emoji=1;else if(/nhiều emoji/.test(n))r.emoji=4;
 if(/không\s*(dùng|có|để)?\s*hashtag|bỏ hashtag/.test(n))r.tagMax=0;
 if(/ngắn gọn|viết ngắn|caption ngắn/.test(n))r.avgLen=90;else if(/viết dài|caption dài/.test(n))r.avgLen=380;
 const x=n.match(/xưng\s+(?:là\s+)?["“]?([\p{L} ]{2,12}?)["”]?(?:[,.;\n]|\s+(?:và|gọi|với)|$)/u);if(x)r.pron=x[1].trim();
 const g=n.match(/gọi\s+(?:khách\s+(?:là\s+)?)?["“]?([\p{L} ]{2,12}?)["”]?(?:[,.;\n]|$)/u);if(g)r.call=g[1].trim();
 const c=String(note).match(/kêu gọi\s*[:：]\s*([^\n]+)/i);if(c)r.cta=c[1].trim();
 const a=String(note).match(/(?:tránh|không dùng từ|cấm)\s*[:：]\s*([^\n]+)/i);if(a)r.avoid=a[1].split(/[,;]/).map(s=>s.trim()).filter(Boolean);
 return r}
function buildStyle(o,old){const base=o.text&&o.text.trim().length>=30?learnStyle(o.name,o.link,o.text):{id:uidS('st'),name:o.name,link:o.link,n:0,avgLen:LENS[o.len]||180,avgLines:3,emoji:EMOS[o.emo]??2,topEmo:[],hashtags:TAGNS[o.tagn]||4,topTags:[],opens:[],ctas:[],pron:[],excl:1,caps:0,samples:[]};
 if(old)base.id=old.id;const s=Object.assign(base,{name:o.name,link:o.link,opt:o,note:o.note,platform:o.platform,tone:o.tone,ctypes:o.ctypes,branch:o.branch,at:Date.now()});
 if(o.len)s.avgLen=LENS[o.len];if(o.emo)s.emoji=EMOS[o.emo];if(o.tagn)s.tagMax=TAGNS[o.tagn];
 if(o.pron)s.pron=[o.pron,...s.pron.filter(p=>p!==o.pron)];
 const tg=(o.tags.match(/#[\p{L}\d_]+/gu)||[]).map(t=>t.toLowerCase()).filter(t=>!BAD_TAGS.has(t));s.topTags=[...new Set([...tg,...s.topTags])];
 if(o.cta)s.ctaText=o.cta;
 const nr=notesRules(o.note);if(nr.emoji!==undefined)s.emoji=nr.emoji;if(nr.tagMax!==undefined)s.tagMax=nr.tagMax;if(nr.avgLen)s.avgLen=nr.avgLen;if(nr.pron)s.pron=[nr.pron,...s.pron];if(nr.cta)s.ctaText=nr.cta;s.avoid=nr.avoid||[];s.rules=nr;
 if(o.tone==='Năng động'&&s.emoji<2&&!o.emo)s.emoji=2;if(o.tone==='Sang trọng'&&!o.emo)s.emoji=Math.min(s.emoji,1);
 return s}
/* ---------- 30+ ô kênh mẫu, dán danh sách, tổng hợp phong cách chung ---------- */
const SLOT_MIN=30;
function platOf(v){v=String(v||'').toLowerCase();return /tiktok\.com/.test(v)?'tiktok':/facebook\.com|fb\.com|fb\.watch/.test(v)?'facebook':/instagram\.com/.test(v)?'instagram':/youtube\.com|youtu\.be/.test(v)?'youtube':/shopee\./.test(v)?'shopee':''}
function chName(v){v=String(v||'').trim();if(!/^https?:\/\//i.test(v)&&!/\.(com|vn|be)\//i.test(v))return v;
 try{const u=new URL(/^https?:/i.test(v)?v:'https://'+v),seg=u.pathname.split('/').filter(Boolean);const at=seg.find(s=>s.startsWith('@'));
  if(at)return at;const s=seg.filter(x=>!['profile.php','channel','c','user','shop','reel','reels','p','watch'].includes(x))[0];return s?'@'+decodeURIComponent(s):u.searchParams.get('id')||u.hostname}catch(e){return v}}
function quickStyle(v,pl,branch){v=String(v||'').trim();if(!v)return null;const isL=/^https?:\/\/|\.(com|vn|be)\//i.test(v);
 const o={name:chName(v),link:isL?(/^https?:/i.test(v)?v:'https://'+v):'',platform:pl||platOf(v)||'tiktok',industry:'thoitrang',branch:branch||'',pron:'',ctypes:[],tone:'',len:'',emo:'',tagn:'',tags:'',cta:'',note:'',text:''};return buildStyle(o)}
function isQuick(s){const o=s.opt;if(!o)return false;return!(s.n||o.len||o.emo||o.tagn||o.tone||o.note||o.cta||String(o.tags||'').trim()||o.pron||(o.ctypes||[]).length)}
function stylesFor(br,pl){let L=ST.styles.filter(s=>br?(br.styleIds.includes(s.id)||s.branch===br.id||!s.branch):true);
 if(br&&!L.length)L=ST.styles.slice();const P=pl?L.filter(s=>!s.platform||s.platform===pl):L;return P.length?P:L}
function mergeStyles(list){list=(list||[]).filter(Boolean);if(!list.length)return null;
 const full=list.filter(s=>!isQuick(s));if(!full.length)return null;if(full.length===1)return Object.assign({mixed:list.length,learned:1},full[0]);
 const med=a=>{a=a.filter(x=>x!=null&&!isNaN(x)).sort((x,y)=>x-y);return a.length?a[Math.floor((a.length-1)/2)]:null};
 const cnt=arr=>{const o={};arr.forEach(x=>{if(x)o[x]=(o[x]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1]).map(x=>x[0])};
 const L=full,tm=med(L.filter(s=>s.tagMax!=null).map(s=>s.tagMax));
 return{id:'mix',name:`Phong cách chung (${L.length} kênh)`,mixed:list.length,learned:L.length,n:L.reduce((a,s)=>a+(s.n||0),0),
  avgLen:Math.round(med(L.map(s=>s.avgLen))||180),emoji:med(L.map(s=>s.emoji))??2,tagMax:tm==null?undefined:tm,hashtags:med(L.map(s=>s.hashtags))||4,
  topEmo:cnt(L.flatMap(s=>s.topEmo||[])).slice(0,6),topTags:cnt(L.flatMap(s=>s.topTags||[])).filter(t=>!BAD_TAGS.has(t)).slice(0,12),
  opens:cnt(L.flatMap(s=>s.opens||[])).slice(0,6),ctas:cnt(L.flatMap(s=>s.ctas||[])).slice(0,4),pron:cnt(L.map(s=>(s.pron||[])[0])),
  ctaText:cnt(L.map(s=>s.ctaText))[0]||'',tone:cnt(L.map(s=>s.tone))[0]||'',ctypes:cnt(L.flatMap(s=>s.ctypes||[])).slice(0,4),
  avoid:[...new Set(L.flatMap(s=>s.avoid||[]))],platform:cnt(L.map(s=>s.platform))[0]||''}}
function mixCard(){const br=curBranch(),all=stylesFor(br,null),m=mergeStyles(all);const q=all.filter(isQuick).length;
 return`<div class="card mixc"><div class="row" style="margin-bottom:6px"><h3 class="h3" style="margin:0">✦ Phong cách chung AI tổng hợp</h3><span class="sp"></span><span class="note">${br?'Nhánh '+esc(br.name):'Mọi nhánh'}</span></div>
 ${m?`<div class="tgs">${[m.learned+' kênh đã học',m.pron[0]?'Xưng "'+m.pron[0]+'"':'',m.tone,'Caption ~'+m.avgLen+' ký tự',m.emoji===0?'Không emoji':Math.round(m.emoji)+' emoji/bài',m.tagMax===0?'Không hashtag':'Tối đa '+(m.tagMax??Math.round(m.hashtags))+' hashtag',...m.ctypes].filter(Boolean).map(x=>`<i>${esc(x)}</i>`).join('')}</div>
 ${m.ctaText?`<div class="note">Câu kêu gọi: ${esc(m.ctaText)}</div>`:''}${m.topTags.length?`<div class="note">Hashtag chung: ${esc(m.topTags.slice(0,8).join(' '))}</div>`:''}${m.avoid.length?`<div class="note">Tránh: ${esc(m.avoid.join(', '))}</div>`:''}
 <p class="note" style="margin-bottom:0">AI dùng phong cách này khi soạn caption và bài trong Kế hoạch nội dung. Kênh nào có nền tảng trùng với kênh đăng sẽ được ưu tiên.</p>`
 :`<p class="note" style="margin:0">Chưa đủ dữ liệu. Thêm tên/link kênh vào bảng rồi bấm "Chi tiết" để chọn giọng văn, độ dài, emoji… hoặc dán caption mẫu.</p>`}
 ${q?`<p class="note" style="margin-bottom:0;color:#c2266f">${q} kênh mới chỉ có tên/link nên AI chưa học được gì từ các kênh này (em không mở được trang TikTok/Facebook để đọc). Bấm "Chi tiết" ở từng kênh để chọn mục hoặc dán caption.</p>`:''}</div>`}
function slotRows(){const n=Math.max(SLOT_MIN,ST.styles.length+(ST.slotExtra||0)+(ST.styles.length>=SLOT_MIN?3:0));const rows=[];
 const brOpt=cur=>`<option value="">Mọi nhánh</option>${ST.branches.map(b=>`<option value="${b.id}" ${cur===b.id?'selected':''}>${esc(b.name)}</option>`).join('')}`;
 for(let i=0;i<n;i++){const s=ST.styles[i];
  if(s){const o=s.opt||{},q=isQuick(s),b=ST.branches.find(x=>x.id===s.branch);rows.push(`<div class="srow ${q?'q':'ok'}"><span class="sn">${i+1}</span><div class="stx"><b>${esc(s.name)}</b>${s.link?`<a href="${esc(s.link)}" target="_blank" rel="noopener" class="note">${esc(s.link.replace(/^https?:\/\/(www\.)?/,'').slice(0,38))}</a>`:''}
   <div class="tgs">${[PLAT[s.platform]?PLAT[s.platform][0]:'',b?b.name:'Mọi nhánh',o.tone,...(o.ctypes||[]).slice(0,2),s.n?s.n+' caption':''].filter(Boolean).map(x=>`<i>${esc(x)}</i>`).join('')}${q?'<i class="warn">Chưa học</i>':'<i class="okk">Đã học</i>'}</div></div>
   <div class="sbt"><button class="btn sm ${q?'pri':'ghost'}" data-act="st-edit" data-id="${s.id}">Chi tiết</button><button class="btn sm ghost red" data-act="st-del" data-id="${s.id}" title="Xoá">✕</button></div></div>`)}
  else rows.push(`<div class="srow empty"><span class="sn">${i+1}</span><input class="in sq" data-slot="${i}" placeholder="@tên kênh hoặc dán link kênh" enterkeyhint="next"><select class="in sqp" data-slot="${i}"><option value="">Tự nhận</option>${Object.entries(PLAT).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select><select class="in sqb" data-slot="${i}">${brOpt(ST.branch||'')}</select></div>`)}
 return rows.join('')}
function soStyleList(){const done=ST.styles.filter(s=>!isQuick(s)).length;
 return`<div class="card"><div class="row" style="margin-bottom:8px;flex-wrap:wrap;gap:8px"><h3 class="h3" style="margin:0">Kênh mẫu để học cách viết</h3><span class="pill">${ST.styles.length} kênh · ${done} đã học</span><span class="sp"></span>
  <button class="btn ghost" data-act="st-paste">Dán danh sách kênh</button><button class="btn ghost" data-act="st-more">+ Thêm 10 ô</button><button class="btn pri" data-act="st-add">+ Thêm kênh (đầy đủ)</button></div>
 <p class="note" style="margin-top:0">Có sẵn ${SLOT_MIN} ô, thêm bao nhiêu kênh cũng được. Gõ tên hoặc dán link rồi bấm Enter là lưu. Bấm "Chi tiết" để chọn nền tảng, kiểu nội dung, giọng văn, độ dài, emoji, hashtag, ghi chú. Caption mẫu không bắt buộc.</p>
 <div class="slots">${slotRows()}</div></div>`}
function pasteForm(){const m=modal(`<h2>Dán danh sách kênh mẫu</h2><p class="note">Mỗi dòng một kênh: link hoặc @tên. Em tự nhận nền tảng theo link, bỏ qua kênh trùng.</p>
 <textarea class="in" id="pL" rows="10" placeholder="https://www.tiktok.com/@kenh1&#10;https://www.facebook.com/kenh2&#10;@kenh3"></textarea>
 <div class="fgrid"><label class="fl"><span>Nền tảng (khi link không rõ)</span><select class="in" id="pP">${Object.entries(PLAT).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select></label>
 <label class="fl"><span>Dùng cho nhánh</span><select class="in" id="pB"><option value="">Mọi nhánh</option>${ST.branches.map(b=>`<option value="${b.id}" ${ST.branch===b.id?'selected':''}>${esc(b.name)}</option>`).join('')}</select></label></div>
 <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn ghost" data-act="close">Huỷ</button><button class="btn pri" id="pGo">Thêm vào bảng</button></div>`,'wide');
 $('#pGo').onclick=async()=>{const lines=$('#pL').value.split(/[\n,;]+/).map(s=>s.trim()).filter(Boolean);let added=0,dup=0;
  for(const l of lines){const pl=platOf(l)||$('#pP').value,s=quickStyle(l,pl,$('#pB').value);if(!s)continue;
   if(ST.styles.some(x=>(s.link&&x.link===s.link)||x.name.toLowerCase()===s.name.toLowerCase())){dup++;continue}ST.styles.push(s);added++;await linkStyleBranch(s)}
  await KV.set('styles',ST.styles);closeModal();render();toast(`Đã thêm ${added} kênh${dup?', bỏ '+dup+' kênh trùng':''}. Bấm "Chi tiết" để AI học từng kênh.`)}}
async function linkStyleBranch(s){if(!s.branch)return;const b=ST.branches.find(x=>x.id===s.branch);if(b&&!b.styleIds.includes(s.id)){b.styleIds.push(s.id);await saveBranches()}}
async function slotSave(inp){const i=inp.dataset.slot,v=inp.value.trim();if(!v)return;const pl=$(`.sqp[data-slot="${i}"]`).value,br=$(`.sqb[data-slot="${i}"]`).value;const s=quickStyle(v,pl,br);
 if(ST.styles.some(x=>(s.link&&x.link===s.link)||x.name.toLowerCase()===s.name.toLowerCase())){inp.value='';return toast('Kênh này đã có trong bảng')}
 ST.styles.push(s);await linkStyleBranch(s);await KV.set('styles',ST.styles);const y=window.scrollY;render();window.scrollTo(0,y);const nx=$('.sq');if(nx)nx.focus({preventScroll:true})}
function soStyle(){return`${mixCard()}${soStyleList()}
 <div class="card" style="margin-top:14px"><div class="row" style="margin-bottom:8px"><h3 class="h3" style="margin:0">Ảnh và video mẫu</h3><span class="sp"></span><button class="btn pri" data-act="ref-add">+ Thêm ảnh / video mẫu</button></div>
 <p class="note" style="margin-top:0">Nạp một lần. Video học nhịp cắt và màu thành mẫu dựng riêng; phần Ảnh có thêm filter cùng tên trong nhóm Nhanh, Filter, Đã học.</p>
 <div class="rgrid">${ST.refs.map(r=>{const t=allTpl().find(x=>x.id===r.tplId),b=ST.branches.find(x=>x.id===r.branch);return`<div class="rc"><div class="rth">${r.files.slice(0,3).map(f=>`<span style="background-image:url(${f.thumb||''})">${f.type==='video'?'▶':''}</span>`).join('')}${r.files.length>3?`<span class="more">+${r.files.length-3}</span>`:''}</div>
  <b>${esc(r.name)}</b><div class="tgs">${(r.tags||[]).map(x=>`<i>${esc(x)}</i>`).join('')}${r.paceSel?`<i>Nhịp ${esc(r.paceSel.toLowerCase())}</i>`:''}${b?`<i>${esc(b.name)}</i>`:''}</div>
  ${r.res?`<div class="note"><i class="sw" style="background:${r.res.acc}"></i>Màu ${r.res.acc} · sáng ${Math.round(r.res.bright*100)}% · ${r.res.pace.toFixed(1).replace('.',',')} cảnh/10s</div>`:''}
  ${r.note?`<div class="note">📝 ${esc(r.note)}</div>`:''}${t?`<div class="note" style="color:#c2266f;font-weight:700">✦ Mẫu dựng: ${esc(t.n)}</div>`:''}
  <div class="row" style="margin-top:8px"><button class="btn sm ghost" data-act="ref-edit" data-id="${r.id}">Sửa</button><button class="btn sm ghost red" data-act="ref-del" data-id="${r.id}">Xoá</button></div></div>`}).join('')||'<div class="hint">Chưa có. Bấm "+ Thêm ảnh / video mẫu" và chọn ảnh chụp màn hình hoặc video.</div>'}</div></div>`}
function styleForm(old){const o=old&&old.opt||{platform:'tiktok',industry:'thoitrang',ctypes:[],tone:'',pron:'',len:'',emo:'',tagn:'',tags:'',cta:'',note:'',text:'',branch:ST.branch||''};
 const m=modal(`<h2>${old?'Sửa':'Thêm'} kênh mẫu để học</h2><div class="fgrid">
 <label class="fl"><span>Tên kênh</span><input class="in" id="sN" value="${esc(old?old.name:'')}" placeholder="@kenhmau"></label><label class="fl"><span>Link kênh</span><input class="in" id="sL" value="${esc(old?old.link||'':'')}" placeholder="https://"></label>
 <label class="fl"><span>Nền tảng</span><select class="in" id="sP">${Object.entries(PLAT).map(([k,v])=>`<option value="${k}" ${o.platform===k?'selected':''}>${v[0]}</option>`).join('')}</select></label>
 <label class="fl"><span>Ngành</span><select class="in" id="sI">${IND.map(([k,l])=>`<option value="${k}" ${o.industry===k?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="fl"><span>Dùng cho nhánh</span><select class="in" id="sB"><option value="">Mọi nhánh</option>${ST.branches.map(b=>`<option value="${b.id}" ${o.branch===b.id?'selected':''}>${esc(b.name)}</option>`).join('')}</select></label>
 <label class="fl"><span>Xưng hô với khách</span><input class="in" id="sX" value="${esc(o.pron)}" list="prL" placeholder="nàng / shop / mẹ / mình"><datalist id="prL">${['nàng','shop','mình','em','chị em','ba mẹ','mẹ','các bạn'].map(x=>`<option value="${x}">`).join('')}</datalist></label></div>
 <div class="lbl">Kiểu nội dung (chọn nhiều)</div>${chipSel('ct',CTYPES,o.ctypes,1)}
 <div class="lbl">Giọng văn</div>${chipSel('tone',TONES,o.tone)}
 <div class="fgrid3"><div><div class="lbl">Độ dài caption</div>${chipSel('len',Object.keys(LENS),o.len)}</div><div><div class="lbl">Emoji</div>${chipSel('emo',Object.keys(EMOS),o.emo)}</div><div><div class="lbl">Số hashtag</div>${chipSel('tagn',Object.keys(TAGNS),o.tagn)}</div></div>
 <div class="fgrid"><label class="fl"><span>Hashtag hay dùng</span><input class="in" id="sTg" value="${esc(o.tags)}" placeholder="#phoido #thoitrangnu"></label><label class="fl"><span>Câu kêu gọi hay dùng</span><input class="in" id="sC" value="${esc(o.cta)}" placeholder="Inbox shop để được tư vấn size nha"></label></div>
 <label class="fl" style="margin-top:10px"><span>Ghi chú cho AI học theo</span><textarea class="in" id="sNt" rows="3" placeholder="VD: Viết ngắn gọn, ít emoji, xưng shop gọi khách là nàng. Mở đầu bằng câu hỏi. Tránh: rẻ nhất, hàng fake">${esc(o.note)}</textarea></label>
 <details class="trd" ${o.text?'open':''}><summary>Caption mẫu (không bắt buộc)</summary><div class="row"><span class="note">Dán vài caption, mỗi caption cách 1 dòng trống.</span><span class="sp"></span><button class="btn sm ghost" id="sCl">Copy lệnh cho Claude lấy caption</button></div><textarea class="in" id="sT" rows="6" placeholder="Caption 1…&#10;&#10;Caption 2…">${esc(o.text||'')}</textarea></details>
 <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn ghost" data-act="close">Huỷ</button><button class="btn pri" id="sGo">${old?'Lưu':'Học phong cách'}</button></div>`,'wide');
 bindChips(m);
 $('#sCl').onclick=()=>copy(`Mở kênh ${$('#sL').value.trim()||'(dán link kênh)'} và copy nguyên văn caption (gồm emoji, hashtag) của 15 video/bài gần nhất. Mỗi caption cách nhau một dòng trống, không thêm bình luận.`);
 $('#sGo').onclick=async()=>{const nm=$('#sN').value.trim()||$('#sL').value.trim();if(!nm)return toast('Nhập tên hoặc link kênh');
  const opt={name:nm,link:$('#sL').value.trim(),platform:$('#sP').value,industry:$('#sI').value,branch:$('#sB').value,pron:$('#sX').value.trim(),ctypes:chipVal(m,'ct'),tone:chipVal(m,'tone'),len:chipVal(m,'len'),emo:chipVal(m,'emo'),tagn:chipVal(m,'tagn'),tags:$('#sTg').value,cta:$('#sC').value.trim(),note:$('#sNt').value.trim(),text:$('#sT').value};
  const s=buildStyle(opt,old);const i=ST.styles.findIndex(x=>x.id===s.id);if(i>=0)ST.styles[i]=s;else ST.styles.push(s);
  if(s.branch){const b=ST.branches.find(x=>x.id===s.branch);if(b&&!b.styleIds.includes(s.id)){b.styleIds.push(s.id);await saveBranches()}}
  await KV.set('styles',ST.styles);closeModal();render();toast(old?'Đã lưu kênh mẫu':`Đã học phong cách ${nm}${s.n?' từ '+s.n+' caption':''}`)}}
async function analyzeFile(f,isImg){const c=document.createElement('canvas');c.width=48;c.height=64;const x=c.getContext('2d',{willReadFrequently:true});let bright=0,frames=0,prev=null,cuts=0,D=1;const hues=new Array(12).fill(0),hs=new Array(12).fill(0);
 const take=()=>{const d=x.getImageData(0,0,48,64).data;let diff=0;frames++;
  for(let j=0;j<d.length;j+=4){const r=d[j]/255,g=d[j+1]/255,b=d[j+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=mx===mn?0:(mx-mn)/(1-Math.abs(2*l-1));bright+=l;
   if(s>.45&&l>.25&&l<.85){let h=mx===r?((g-b)/(mx-mn))%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;h=(h*60+360)%360;const k=Math.floor(h/30);hues[k]+=s;hs[k]++}
   if(prev)diff+=Math.abs(d[j]-prev[j])+Math.abs(d[j+1]-prev[j+1])+Math.abs(d[j+2]-prev[j+2])}
  if(prev&&diff/(48*64*3)>38)cuts++;prev=d.slice()};
 const url=URL.createObjectURL(f);
 if(isImg){const im=new Image();im.src=url;await im.decode().catch(()=>{});x.drawImage(im,0,0,48,64);take()}
 else{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;await new Promise(r=>{v.onloadeddata=r;v.onerror=r;setTimeout(r,8000)});D=v.duration||1;const n=Math.min(24,Math.max(6,Math.round(D*2)));
  for(let i=0;i<n;i++){v.currentTime=D*(i+.5)/n;await new Promise(r=>{v.onseeked=r;setTimeout(r,1500)});x.drawImage(v,0,0,48,64);take()}}
 URL.revokeObjectURL(url);return{hues,hs,bright,frames,cuts,D,video:!isImg}}
function mergeAnalysis(list,paceSel){const hues=new Array(12).fill(0),hs=new Array(12).fill(0);let bright=0,frames=0,cuts=0,D=0,vids=0;
 for(const a of list){a.hues.forEach((v,i)=>{hues[i]+=v;hs[i]+=a.hs[i]});bright+=a.bright;frames+=a.frames;if(a.video){cuts+=a.cuts;D+=a.D;vids++}}
 const k=hues.indexOf(Math.max(...hues)),hue=k*30+15,hasCol=hs[k]>120,toHex=hsl=>{const e=document.createElement('div');e.style.color=hsl;document.body.append(e);const m=getComputedStyle(e).color.match(/\d+/g).map(Number);e.remove();return'#'+m.slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join('')};
 const br=bright/Math.max(1,frames*48*64),pace=paceSel?PACES[paceSel]:vids?cuts/Math.max(1,D)*10:2;
 return{acc:toHex(hasCol?`hsl(${hue},92%,58%)`:'#ffffff'),top:toHex(hasCol?`hsl(${hue},100%,86%)`:'#ffffff'),bright:br,pace,hue,hasCol,font:pace>3?'Oswald':br>.55?'Playfair Display':'Montserrat',filter:br>.6?'bright':br<.3?'none':hasCol&&hue<60?'warm':hasCol&&hue>180&&hue<260?'cool':'vivid',zoom:pace>3?1.2:pace>1.5?1.14:1.08}}
function refTemplate(r){const R=r.res,T_=r.tags||[],has=x=>T_.includes(x);
 const trans=has('Chuyển cảnh nhanh')?'flash':has('Trước – sau')?'whip':has('Zoom nhanh')?'zoom':has('Vlog nhẹ nhàng')?'dip':has('Lookbook / outfit')?'flash':R.pace>3?'zoom':R.pace>2?'flash':R.pace>1.2?'whip':'dip';
 const anim=has('Vlog nhẹ nhàng')?'type':R.pace>3||has('Nhãn giá / sale')?'bounce':R.pace>1.5?'slide':'type';
 return{id:r.tplId||('rf'+r.id),n:'Mẫu học: '+r.name,cats:['mine','capcut'],tier:'HỌC',custom:true,fromRef:r.id,font:r.font||R.font,grad:[R.top,R.acc],acc:R.acc,sub:has('Phụ đề lớn')?'box':R.pace>3?'accent':'stroke',filter:R.filter,
  d:(r.note||'Học từ '+r.files.length+' ảnh/video mẫu').slice(0,120),bg:[R.acc+'55','#070707'],label:has('Nhãn giá / sale')?'SALE':has('Lookbook / outfit')?'OUTFIT':'',cta:'Theo dõi để xem thêm',zoom:has('Zoom nhanh')?Math.max(R.zoom,1.18):R.zoom,trans,anim}}
let RF=null;
function refForm(old){RF=old?{...old,files:old.files.slice(),newFiles:[]}:{id:uidS('rf'),name:'',files:[],newFiles:[],tags:[],paceSel:'',note:'',branch:ST.branch||'',font:''};
 const m=modal(`<h2>${old?'Sửa':'Thêm'} ảnh / video mẫu để học dựng</h2>
 <div class="row"><button class="btn ghost" id="rPick">+ Chọn ảnh chụp màn hình / video</button><span class="note" id="rCnt"></span></div><div class="mpk" id="rFiles" style="margin:8px 0"></div>
 <div class="fgrid"><label class="fl"><span>Tên mẫu</span><input class="in" id="rN" value="${esc(RF.name)}" placeholder="VD: Lookbook kênh A"></label>
 <label class="fl"><span>Dùng cho nhánh</span><select class="in" id="rB"><option value="">Mọi nhánh</option>${ST.branches.map(b=>`<option value="${b.id}" ${RF.branch===b.id?'selected':''}>${esc(b.name)}</option>`).join('')}</select></label>
 <label class="fl"><span>Font chữ (để trống: AI chọn)</span><select class="in" id="rF"><option value="">✦ AI chọn</option>${FONTS.map(f=>`<option ${RF.font===f?'selected':''}>${f}</option>`).join('')}</select></label></div>
 <div class="lbl">Kiểu dựng anh muốn học (chọn nhiều)</div>${chipSel('et',EDIT_TAGS,RF.tags,1)}
 <div class="lbl">Nhịp dựng</div>${chipSel('pace',Object.keys(PACES),RF.paceSel)}<div class="note">Để trống thì AI tự đo nhịp từ video mẫu.</div>
 <label class="fl" style="margin-top:10px"><span>Ghi chú cho AI</span><textarea class="in" id="rNt" rows="3" placeholder="VD: Thích kiểu chữ trắng viền đen ở giữa, cắt nhanh theo nhạc, màu hồng pastel">${esc(RF.note)}</textarea></label>
 <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn ghost" data-act="close">Huỷ</button><button class="btn pri" id="rGo">${old?'Lưu & học lại':'Học phong cách dựng'}</button></div>`,'wide');
 bindChips(m);const drawF=()=>{$('#rFiles').innerHTML=[...RF.files.map((f,i)=>['o',i,f]),...RF.newFiles.map((f,i)=>['n',i,f])].map(([k,i,f])=>`<span class="mpi on" style="background-image:url(${f.thumb||''})"><span>${f.type==='video'?'▶ ':''}${esc(f.name||'')}</span><button class="rx" data-rx="${k}${i}">✕</button></span>`).join('');$('#rCnt').textContent=(RF.files.length+RF.newFiles.length)+' file';
  m.querySelectorAll('[data-rx]').forEach(b=>b.onclick=()=>{const k=b.dataset.rx[0],i=+b.dataset.rx.slice(1);(k==='o'?RF.files:RF.newFiles).splice(i,1);drawF()})};drawF();RF.draw=drawF;
 $('#rPick').onclick=()=>$('#fRef').click();
 $('#rGo').onclick=async()=>{if(!RF.files.length&&!RF.newFiles.length)return toast('Chọn ít nhất 1 ảnh hoặc video');$('#rGo').disabled=true;$('#rGo').textContent='AI đang học…';
  const r={id:RF.id,name:$('#rN').value.trim()||'Mẫu '+(ST.refs.length+1),branch:$('#rB').value,font:$('#rF').value,tags:chipVal(m,'et'),paceSel:chipVal(m,'pace'),note:$('#rNt').value.trim(),files:RF.files.slice(),at:Date.now(),tplId:old&&old.tplId};
  for(const f of RF.newFiles){const blobId=uidS('rb');await IDB.put('blobs',{id:blobId,blob:f.file});r.files.push({blobId,type:f.type,thumb:f.thumb,name:f.name})}
  const an=[];for(const f of r.files){const b=await IDB.get('blobs',f.blobId);if(b)an.push(await analyzeFile(b.blob,f.type!=='video'))}
  r.res=mergeAnalysis(an,r.paceSel);const t=refTemplate(r);r.tplId=t.id;ST.custom=ST.custom.filter(x=>x.id!==t.id);ST.custom.unshift(t);await KV.set('customTpl',ST.custom);
  const i=ST.refs.findIndex(x=>x.id===r.id);if(i>=0)ST.refs[i]=r;else ST.refs.unshift(r);await KV.set('refs',ST.refs);RF=null;await HK.quenMau(r.id);await Promise.resolve(HK.hocMau(r)).catch(()=>{});closeModal();render();toast(`Đã học phong cách dựng "${r.name}" → tạo ${t.n}`)}}

/* ---------- kiểm tra an toàn (quy tắc cộng đồng & yếu tố giảm tương tác) ---------- */
const BAD_TAGS=new Set(['#fyp','#foryou','#foryoupage','#fypシ','#xuhuong','#trending','#viral','#tiktok','#capcut','#xh','#xuhướng','#trend','#follow','#like','#likeforlike','#followforfollow','#f4f','#l4l','#tiktokvietnam']);
const TAGMAX={tiktok:5,instagram:8,facebook:3,youtube:3,shopee:5};
const RULES=[
 [/(chữa|trị)\s*(khỏi|dứt điểm|tận gốc)|đặc trị|khỏi hẳn|thần dược|thần kỳ|điều trị/i,'high','Tuyên bố công dụng chữa bệnh — vi phạm quảng cáo mỹ phẩm/TPCN, dễ bị gỡ bài','hỗ trợ cải thiện'],
 [/\btrị\s*(mụn|nám|thâm|tàn nhang|sẹo|rụng tóc|hôi nách|rạn da)/i,'med','"Trị mụn/nám…" là công dụng điều trị — mỹ phẩm chỉ được nói "hỗ trợ cải thiện"','hỗ trợ cải thiện $1'],
 [/cam kết\s*100\s*%|(cam kết|hiệu quả|an toàn|khỏi|hết|sạch|trắng|nám|mụn)\s*100\s*%|cam kết\s*(trắng|giảm|hết|khỏi|mờ)|hiệu quả\s*100\s*%|an toàn tuyệt đối|không (có )?tác dụng phụ|bảo đảm hiệu quả/i,'high','Cam kết tuyệt đối về hiệu quả — nội dung gây hiểu lầm','(bỏ)'],
 [/trắng bật tông|trắng cấp tốc|giảm cân cấp tốc|giảm\s*\d+\s*kg\s*trong\s*\d+\s*ngày|tăng chiều cao|nở ngực|(trắng|hết mụn|hết nám|mờ nám|giảm \d+\s*kg)\s*(da\s*)?(chỉ\s*)?(sau|trong)\s*\d+\s*(ngày|tuần|giờ)/i,'high','Hứa hẹn thay đổi cơ thể nhanh — thuộc nhóm nội dung bị hạn chế','(bỏ)'],
 [/super\s*fake|siêu cấp|hàng fake|replica|rep\s*1\s*[:-]\s*1|like\s*auth|hàng nhái|f1\b/i,'high','Gợi ý hàng giả/nhái thương hiệu — vi phạm sở hữu trí tuệ, kênh có thể bị khoá','(bỏ)'],
 [/(số|top)\s*1\b|tốt nhất|rẻ nhất|đỉnh nhất|duy nhất/i,'med','So sánh tuyệt đối ("số 1", "tốt nhất") — vi phạm luật quảng cáo nếu không có chứng nhận','được yêu thích'],
 [/(like|thả tim|tim)\s*(và|\+|&)?\s*share|share\s*(để|ngay)|tag\s*\d*\s*(người|đứa|bạn)|comment\s*["“']?\s*(1|ok|có|\.)\b|bình luận\s*["“']?\s*(1|ok|có)\b|thả tim nếu|cho\s*xin\s*1\s*(like|follow)/i,'med','Câu kêu gọi tương tác kiểu "câu like" — Facebook/TikTok giảm phân phối','(bỏ)'],
 [/\b(bit\.ly|tinyurl|cutt\.ly|shorturl|t\.ly|rb\.gy|is\.gd|s\.id)\/?\S*/i,'high','Link rút gọn — bị coi là đáng ngờ/spam','(bỏ)'],
 [/cá cược|nhà cái|cờ bạc|lô đề|kiếm tiền (nhanh|online dễ)|vay (tiền )?nhanh|lãi suất (cao|khủng)/i,'high','Cờ bạc / tài chính rủi ro — nội dung bị cấm','(bỏ)']];
function safety(text,plat,ctx={}){const issues=[];let t=String(text||'');
 for(const w of ctx.banned||[]){if(w&&t.toLowerCase().includes(w.toLowerCase()))issues.push({sev:'high',msg:'Từ/ý nhánh này không được dùng',hit:w})}
 for(const[re,sev,msg]of RULES){const m=t.match(re);if(m)issues.push({sev,msg,hit:m[0]})}
 if(plat==='tiktok'||plat==='shopee'){const m=t.match(/(zalo|shopee|lazada|0\d{9}\b|\+84\s?\d{9}|https?:\/\/\S+)/i);if(m&&!(plat==='shopee'&&/shopee/i.test(m[0])))issues.push({sev:'med',msg:'Dẫn ra ngoài nền tảng (link, số điện thoại, Zalo, sàn khác) — TikTok giảm đề xuất',hit:m[0]})}
 const tags=t.match(/#[\p{L}\d_]+/gu)||[];const bad=tags.filter(x=>BAD_TAGS.has(x.toLowerCase()));if(bad.length)issues.push({sev:'med',msg:'Hashtag chung chung/spam ('+bad.join(' ')+') — không giúp đề xuất, dễ bị coi là spam',hit:bad.join(' ')});
 const mx=TAGMAX[plat]||5;if(tags.length-bad.length>mx)issues.push({sev:'med',msg:`Quá nhiều hashtag (${tags.length}) — ${PLAT[plat]?PLAT[plat][0]:''} nên ≤ ${mx}`});
 const L=t.replace(/[^\p{L}]/gu,''),U=L.replace(/[^\p{Lu}]/gu,'');if(L.length>20&&U.length/L.length>.45)issues.push({sev:'low',msg:'Viết hoa quá nhiều — trông như spam'});
 if((t.match(EMO)||[]).length>8)issues.push({sev:'low',msg:'Quá nhiều emoji'});if(/[!?]{3,}/.test(t))issues.push({sev:'low',msg:'Dấu "!!!" / "???" lặp — trông như spam'});
 if(ctx.prev){const w=s=>new Set(String(s).toLowerCase().replace(/#[\p{L}\d_]+/gu,'').split(/[^\p{L}\d]+/u).filter(x=>x.length>1));const a=w(t);for(const p of ctx.prev){const b=w(p);const inter=[...a].filter(x=>b.has(x)).length,uni=new Set([...a,...b]).size||1;if(inter/uni>.8){issues.push({sev:'high',msg:'Nội dung gần trùng bài đã đăng trên kênh này — nền tảng hạn chế nội dung lặp'});break}}}
 return issues}
function autoFix(text,plat){let t=String(text||'');
 for(const[re,sev,,rep]of RULES){const g=new RegExp(re.source,re.flags.includes('g')?re.flags:re.flags+'g');t=t.replace(g,rep==='(bỏ)'?'\u0000':rep)}
 t=t.replace(/[^.,;!?\n]*\u0000[^.,;!?\n]*[.,;!?]?/g,'').replace(/\u0000/g,'');
 if(plat==='tiktok')t=t.replace(/(zalo|lazada|0\d{9}\b|\+84\s?\d{9}|https?:\/\/\S+)/gi,'');
 const mx=TAGMAX[plat]||5;let k=0;t=t.replace(/#[\p{L}\d_]+/gu,x=>BAD_TAGS.has(x.toLowerCase())?'':(++k>mx?'':x));
 t=t.replace(/([!?])\1{2,}/g,'$1').replace(EMO,(e=>{let n=0;return m=>++n>8?'':m})());
 const L=t.replace(/[^\p{L}]/gu,''),U=L.replace(/[^\p{Lu}]/gu,'');if(L.length>20&&U.length/L.length>.45)t=t.split('\n').map((l,i)=>i===0?l:l.toLowerCase().replace(/(^|[.!?]\s+)(\p{L})/gu,(a,b,c)=>b+c.toUpperCase())).join('\n');
 return t.replace(/[ \t]{2,}/g,' ').replace(/ +\n/g,'\n').replace(/\n{3,}/g,'\n\n').replace(/^\s*[,.;:]\s*/gm,'').replace(/\s+([,.;!?])/g,'$1').replace(/([,;])\s*([.!?\n]|$)/g,'$2').replace(/,\s+(?=\p{Lu}\p{Ll})/gu,'. ').trim()}
const SEVC={high:'var(--red)',med:'var(--org)',low:'var(--mut)'};
const issuesHtml=is=>is.length?`<div class="sf">${is.map(i=>`<div style="color:${SEVC[i.sev]}">${i.sev==='high'?'⛔':i.sev==='med'?'⚠':'•'} ${esc(i.msg)}${i.hit?` <span class="note">("${esc(i.hit.slice(0,40))}")</span>`:''}</div>`).join('')}</div>`:'<div class="sf" style="color:var(--grn)">✓ An toàn — không phát hiện yếu tố vi phạm hay giảm tương tác</div>';
function freqIssues(ch,at,pid,skip){const out=[];const same=ST.posts.filter(p=>p!==skip&&p.ch.includes(ch.id)&&p.status!=='err');
 if(same.some(p=>p.pid===pid))out.push({sev:'high',msg:'Video này đã đăng/hẹn trên kênh này — đăng lại cùng video bị coi là nội dung trùng lặp'});
 if(same.some(p=>Math.abs(p.at-at)<2*3600e3))out.push({sev:'med',msg:'Cách bài khác trên kênh này dưới 2 giờ — đăng dồn dập làm giảm phân phối'});
 const day=new Date(at).toDateString();if(same.filter(p=>new Date(p.at).toDateString()===day).length>=3)out.push({sev:'med',msg:'Đã có 3 bài trong ngày trên kênh này'});return out}

/* ---------- AI viết nội dung từng kênh ---------- */
const HT={talking:['#chiasekinhnghiem','#kienthuc'],thoitrang:['#thoitrangnu','#phoido','#outfit'],mypham:['#skincare','#reviewmypham','#lamdep'],lamdep:['#lamdep','#chamsocda'],mebe:['#dotreem','#dobe','#domebe'],banhang:['#hangorder','#muasamonline'],review:['#review','#danhgia'],kienthuc:['#kienthuc','#meohay'],canhan:['#thuonghieucanhan'],vlog:['#vlog','#giadinh','#cuocsong'],fnb:['#anuong','#monngon'],bds:['#batdongsan'],noithat:['#noithat','#decor'],podcast:['#podcast'],marketing:['#marketing','#kinhdoanh']};
const pick=(a,seed)=>a.length?a[Math.abs(seed)%a.length]:'';
function genCaption(pr,ch,seed=0){const tp=T(pr.tpl||'talk-neon'),items=pr.items||pr.texts||[];
 const hook=(items.find(t=>(t.kind==='text'||!t.kind)&&t.y<.25&&t.size>60)||{}).text||pr.name;
 const subs=items.filter(t=>t.kind==='sub'||(!t.kind&&t.y>.7)).map(t=>t.text).join(' ');
 const sents=subs.split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(s=>s.length>12&&!s.toLowerCase().startsWith(String(hook).toLowerCase())).slice(0,3);
 const cta=(items.find(t=>t.y>.55&&t.y<.65&&t.bg)||{}).text||tp.cta;
 const br=ST.branches.find(b=>b.id===pr.branch)||null;const sp=ST.styles.find(s=>s.id===ch.styleId&&!isQuick(s))||mergeStyles(stylesFor(br,ch.platform)),pl=ch.platform,mx=Math.min(TAGMAX[pl]||4,sp&&sp.tagMax!=null?sp.tagMax:99);
 const emoN=sp?Math.round(sp.emoji):pl==='facebook'?2:1,emos=sp&&sp.topEmo.length?sp.topEmo:['✨','👉','💛','🌿'];const E=i=>emoN>i?' '+pick(emos,seed+i):'';
 const pron=sp&&sp.pron[0]||br&&br.pron||'';const open=sp&&sp.opens.length&&seed%3!==2?sp.opens[seed%sp.opens.length]:'';
 let ctaT=br&&br.ctas.length&&!(items.find(t=>t.y>.55&&t.y<.65&&t.bg))?br.ctas[seed%br.ctas.length]:cta;if(sp&&sp.ctas.length&&!(br&&br.ctas.length)){const c=sp.ctas[seed%sp.ctas.length];ctaT=/inbox|ib|nhắn/.test(c)?(pron?pron[0].toUpperCase()+pron.slice(1)+' ':'')+'inbox để được tư vấn size nhé':/giỏ|đặt|order|chốt/.test(c)?'Đặt hàng ở giỏ hàng nha':/follow|theo dõi/.test(c)?'Theo dõi để xem video tiếp theo':/lưu/.test(c)?'Lưu lại để dùng khi cần':cta}
 let tags=[...(br?br.tags.slice(0,2):[]),...(sp?sp.topTags:[]),...(br?br.tags.slice(2):[]),...(HT[tp.cats.find(c=>HT[c])]||[])].filter((x,i,a)=>a.indexOf(x)===i&&!BAD_TAGS.has(x));if(pl==='youtube')tags=['#shorts',...tags];tags=tags.slice(0,mx);
 const body=sents.length?sents:[`${pron?pron[0].toUpperCase()+pron.slice(1)+' chia sẻ':'Chia sẻ'} nhanh trong video này`];
 let out;const h=(open&&!hook.toLowerCase().startsWith(open)?open[0].toUpperCase()+open.slice(1)+' — ':'')+hook;
 if(sp&&sp.ctaText)ctaT=sp.ctaText;
 if(pl==='tiktok')out=`${h}${E(0)}\n${body[0]}\n${ctaT}${E(1)}\n${tags.join(' ')}`;
 else if(pl==='facebook')out=`${h}${E(0)}\n\n${body.map(s=>'• '+s).join('\n')}\n\n${ctaT}${E(1)}\n${tags.join(' ')}`;
 else if(pl==='instagram')out=`${h}${E(0)}\n\n${body.slice(0,2).join(' ')}\n\n${ctaT}\n.\n${tags.join(' ')}`;
 else if(pl==='youtube')out=`${hook.slice(0,90)}\n\n${body.join(' ')}\n${ctaT}\n${tags.join(' ')}`;
 else if(pl==='shopee')out=`${h}${E(0)}\n${ctaT.includes('giỏ')?ctaT:'Đặt hàng ở giỏ hàng nha'}\n${tags.join(' ')}`;
 else out=`${h}\n${body.join(' ')}\n${ctaT}`;
 if(sp&&sp.avgLen&&out.length>sp.avgLen*1.8)out=[h+E(0),body[0],ctaT+E(1),tags.join(' ')].join(pl==='facebook'?'\n\n':'\n');
 if(sp&&sp.tone==='Sang trọng')out=out.replace(/!+/g,'.');for(const w of sp&&sp.avoid||[])out=out.split(w).join('');if(sp&&sp.emoji===0)out=out.replace(EMO,'');if(mx===0)out=out.replace(/#[\p{L}\d_]+/gu,'');
 return autoFix(out,pl)}
function prevCaps(chId){return ST.posts.filter(p=>p.ch.includes(chId)&&p.caps&&p.caps[chId]).map(p=>p.caps[chId])}
function schedForm(pid,post,pre){pre=pre||{};const pr=P_(pid);if(!pr)return;if(!ST.channels.length){closeModal();go('caidat/taikhoan');return toast('Liên kết tài khoản trước khi hẹn giờ')}
 const d=new Date(post?post.at:pre.at&&pre.at>Date.now()?pre.at:Date.now()+3600e3);d.setMinutes(Math.ceil(d.getMinutes()/15)*15,0,0);const loc=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
 const brP=ST.branches.find(b=>b.id===pr.branch)||null,brCh=brP?brP.channelIds.filter(i=>ST.channels.some(c=>c.id===i)):[];
 const preCh=(pre.ch||[]).filter(i=>ST.channels.some(c=>c.id===i));const sel=new Set(post?post.ch:preCh.length?preCh:brCh.length?brCh:ST.channels.map(c=>c.id)),caps=Object.assign({},post&&post.caps),seeds={};
 if(pre.cap)for(const c of ST.channels)caps[c.id]=autoFix(pre.cap,c.platform);
 const m=modal(`<h2>Hẹn giờ đăng · ${esc(pr.name)}</h2><p class="note">AI viết nội dung + hashtag riêng từng nền tảng theo phong cách đã học, rồi tự kiểm tra quy tắc cộng đồng và các yếu tố làm giảm tương tác.</p>
 <div class="lbl" style="margin:12px 0 6px">Chọn tài khoản</div><div class="ckl">${ST.channels.map(c=>`<label><input type="checkbox" data-c="${c.id}" ${sel.has(c.id)?'checked':''}><i style="width:8px;height:8px;border-radius:50%;background:${PLAT[c.platform][1]};display:block"></i>${esc(c.name)} · ${PLAT[c.platform][0]}${isApi(c)?' · tự động':''}</label>`).join('')}</div>
 <div class="lbl" style="margin:14px 0 6px">Thời gian đăng</div><input class="in" type="datetime-local" id="sAt" value="${loc}" style="max-width:260px">
 <div id="caps"></div><div class="row" style="margin-top:14px"><button class="btn ghost" data-act="close">Huỷ</button><span class="sp"></span><button class="btn ghost" id="sNow">Đăng ngay</button><button class="btn pri" id="sSave">${post?'Lưu thay đổi':'Lưu lịch'}</button></div>`,'wide');
 const at=()=>new Date($('#sAt').value).getTime()||Date.now();
 const issuesFor=id=>{const c=ST.channels.find(x=>x.id===id);return[...safety(caps[id],c.platform,{banned:brP?brP.banned:[],prev:prevCaps(id).filter(x=>!post||x!==post.caps[id])}),...freqIssues(c,at(),pid,post)]};
 const drawOne=id=>{const e=m.querySelector(`[data-sf="${id}"]`);if(e)e.innerHTML=issuesHtml(issuesFor(id))};
 const drawCaps=()=>{$('#caps').innerHTML=[...sel].map(id=>{const c=ST.channels.find(x=>x.id===id);if(!c)return'';caps[id]=caps[id]||genCaption(pr,c,seeds[id]||0);const sp=ST.styles.find(s=>s.id===c.styleId);
  return`<div class="cap"><div class="hd"><i style="width:8px;height:8px;border-radius:50%;background:${PLAT[c.platform][1]};display:block"></i>${esc(c.name)} · ${PLAT[c.platform][0]}<span class="note" style="margin:0 6px">${sp?'phong cách '+esc(sp.name):'tự nhiên'}</span><span class="sp"></span><button class="lnk" data-fx="${id}">Sửa tự động</button><button class="lnk" data-re="${id}">✦ Viết lại</button></div><textarea class="in" rows="5" data-cap="${id}">${esc(caps[id])}</textarea><div data-sf="${id}"></div></div>`}).join('');
  [...sel].forEach(drawOne);
  m.querySelectorAll('[data-cap]').forEach(t=>t.oninput=()=>{caps[t.dataset.cap]=t.value;drawOne(t.dataset.cap)});
  m.querySelectorAll('[data-re]').forEach(b=>b.onclick=()=>{const c=ST.channels.find(x=>x.id===b.dataset.re);seeds[c.id]=(seeds[c.id]||0)+1;caps[c.id]=genCaption(pr,c,seeds[c.id]);drawCaps()});
  m.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{const c=ST.channels.find(x=>x.id===b.dataset.fx);let t=autoFix(caps[c.id],c.platform);for(const w of brP?brP.banned:[])if(w)t=t.split(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi')).join('');caps[c.id]=t.replace(/[ \t]{2,}/g,' ');drawCaps()})};
 m.querySelectorAll('[data-c]').forEach(b=>b.onchange=()=>{b.checked?sel.add(b.dataset.c):sel.delete(b.dataset.c);drawCaps()});$('#sAt').onchange=()=>[...sel].forEach(drawOne);drawCaps();
 const save=async(now)=>{if(!sel.size)return toast('Chọn ít nhất 1 tài khoản');const t=now?Date.now():at();
  const high=[...sel].filter(id=>issuesFor(id).some(i=>i.sev==='high'));if(high.length)return toast('Còn lỗi ⛔ nghiêm trọng — bấm "Sửa tự động" hoặc sửa tay trước khi lưu');
  const o=Object.assign(post||{id:uidS('po'),pid,links:{},status:'wait'},{ch:[...sel],at:t,caps:{...caps},notified:false,done:post&&post.done||{}});if(o.status==='miss'||o.status==='err')o.status='wait';
  if(!post)ST.posts.push(o);await KV.set('posts',ST.posts);if(pre.plan){const r=ST.plan.find(x=>x.id===pre.plan);if(r){r.postId=o.id;await KV.set('plan',ST.plan)}}closeModal();if(now)runPost(o,true);else{ST.soTab='cal';toast('Đã hẹn giờ đăng');render()}};
 $('#sSave').onclick=()=>save(false);$('#sNow').onclick=()=>save(true)}
/* đăng: API tự động hoặc mở sẵn trình duyệt */
async function runPost(p,interactive){const pr=P_(p.pid);if(!pr||!pr.outBlobId){toast('Video chưa xuất');return}const b=await IDB.get('blobs',pr.outBlobId);if(!b){toast('Không thấy file video');return}
 p.done=p.done||{};p.errs={};let manual=[];
 for(const cid of p.ch){if(p.done[cid])continue;const c=ST.channels.find(x=>x.id===cid);if(!c)continue;
  if(isApi(c)){try{toast('Đang đăng lên '+(c.pageName||c.name)+'…');p.links[cid]=await fbPost(c,b.blob,pr.outName,p.caps[cid]||'');p.done[cid]=Date.now()}catch(e){p.errs[cid]=e.message}}else manual.push(cid)}
 const all=p.ch.every(c=>p.done[c]);p.status=all?'posted':Object.keys(p.errs).length&&!manual.length?'err':Object.keys(p.done).length?'part':'wait';
 await KV.set('posts',ST.posts);if(ST.view==='social')render();
 if(Object.keys(p.errs).length)toast('Lỗi đăng: '+Object.values(p.errs)[0].slice(0,80));else if(all)toast('Đã đăng tự động xong');
 if(manual.length&&(interactive||!$('#modal').classList.contains('on')))postOpen(p.id)}
async function postOpen(id){const p=ST.posts.find(x=>x.id===id);if(!p)return;const pr=P_(p.pid)||{};p.done=p.done||{};
 const m=modal(`<h2>${esc(pr.name||'Bài đăng')}</h2><p class="note">${new Date(p.at).toLocaleString('vi-VN')} · ${{posted:'Đã đăng',miss:'Quá giờ chưa đăng',err:'Lỗi đăng',part:'Đăng 1 phần'}[p.status]||'Chờ đăng'}</p>
 <div class="hint" style="margin:10px 0">Kênh có <b>API</b>: bấm Đăng là Studio đăng thẳng. Kênh đăng qua trình duyệt: Studio copy nội dung, tải video và mở trang đăng (iPhone: mở bảng chia sẻ), hoặc bấm <b>Giao Claude đăng</b> để copy lệnh cho Claude (Chrome) đăng hộ trên tài khoản anh đã đăng nhập.</div>
 ${p.ch.map(cid=>{const c=ST.channels.find(x=>x.id===cid);if(!c)return'';const dn=p.done[cid];return`<div class="cap"><div class="hd"><i style="width:8px;height:8px;border-radius:50%;background:${PLAT[c.platform][1]};display:block"></i>${esc(c.name)} · ${PLAT[c.platform][0]}${isApi(c)?' · API':''}<span class="sp"></span>${dn?'<span class="badge">Đã đăng</span>':`${isApi(c)?'':`<button class="btn sm ghost" data-cl="${cid}">Giao Claude đăng</button>`}<button class="btn sm pri" data-pub="${cid}">Đăng</button>`}</div>
  <textarea class="in" rows="3" readonly>${esc(p.caps[cid]||'')}</textarea>${p.errs&&p.errs[cid]?`<div class="note" style="color:var(--red)">Lỗi: ${esc(p.errs[cid])}</div>`:''}<input class="in" data-lk="${cid}" placeholder="Link bài đã đăng" value="${esc(p.links[cid]||'')}" style="margin-top:6px"></div>`}).join('')}
 <div class="row" style="margin-top:14px"><button class="btn ghost red" id="pDel">Huỷ lịch</button><button class="btn ghost" id="pEd">Đổi giờ / nội dung</button><span class="sp"></span><button class="btn pri" id="pDone">Lưu</button></div>`,'wide');
 m.querySelectorAll('[data-pub]').forEach(b=>b.onclick=async()=>{const c=ST.channels.find(x=>x.id===b.dataset.pub);if(isApi(c)){closeModal();const only={...p};await runPost(p,true)}else publish(p,b.dataset.pub)});
 m.querySelectorAll('[data-cl]').forEach(b=>b.onclick=()=>{const c=ST.channels.find(x=>x.id===b.dataset.cl);dlOut(p.pid);copy(`Trên Chrome (tài khoản ${PLAT[c.platform][0]} "${c.name}" đã đăng nhập), mở ${PLAT[c.platform][2]} và đăng video vừa tải về thư mục Downloads tên "${pr.outName}". Dán nguyên văn nội dung sau vào ô mô tả, không sửa, không thêm hashtag:\n\n${p.caps[c.id]||''}\n\nĐăng xong gửi lại link bài.`);toast('Đã tải video + copy lệnh, dán vào Claude')});
 $('#pDel').onclick=async()=>{ST.posts=ST.posts.filter(x=>x!==p);await KV.set('posts',ST.posts);closeModal();render()};
 $('#pEd').onclick=()=>schedForm(p.pid,p);
 $('#pDone').onclick=async()=>{m.querySelectorAll('[data-lk]').forEach(i=>{if(i.value.trim()){p.links[i.dataset.lk]=i.value.trim();p.done[i.dataset.lk]=p.done[i.dataset.lk]||Date.now()}});p.status=p.ch.every(c=>p.done[c])?'posted':Object.keys(p.done).length?'part':p.status;await KV.set('posts',ST.posts);closeModal();render();toast('Đã lưu')}}
async function publish(p,cid){const c=ST.channels.find(x=>x.id===cid),pr=P_(p.pid);if(!pr||!pr.outBlobId)return toast('Video chưa xuất');const b=await IDB.get('blobs',pr.outBlobId);if(!b)return toast('Không tìm thấy file video');
 const cap=p.caps[cid]||'';try{await navigator.clipboard.writeText(cap)}catch(e){}
 const f=new File([b.blob],pr.outName||'video.mp4',{type:b.blob.type||'video/mp4'});
 if(/iPhone|iPad|Android/i.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:cap});toast('Nội dung đã copy, dán vào ô mô tả');return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();
 window.open(PLAT[c.platform][2],'_blank','noopener');toast('Đã tải video + copy nội dung — dán vào trang đăng vừa mở')}
async function dlOut(pid){const pr=P_(pid);const b=pr&&await IDB.get('blobs',pr.outBlobId);if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b.blob);a.download=pr.outName||'video.mp4';document.body.append(a);a.click();a.remove()}
function soOut(){const L=ST.projects.filter(p=>p.status==='done');return`<div class="list">${L.map(p=>{const n=ST.posts.filter(x=>x.pid===p.id).length;return`<div class="li"><div class="th" style="background-image:url(${p.thumb||''})"></div><div class="tx"><b>${esc(p.name)}</b><span>${fmtT(p.outDur||p.dur)} · ${((p.outSize||0)/1048576).toFixed(1)} MB · xuất ${ago(p.exported||p.updated)}${n?' · '+n+' lịch đăng':''}</span></div><button class="btn sm ghost" data-act="dl" data-pid="${p.id}">${ic('dl',14)} Tải</button><button class="btn sm pri" data-act="sched" data-pid="${p.id}">Hẹn giờ đăng</button></div>`}).join('')||`<div class="hint">Chưa có video đã xuất. Mở một dự án trong app dựng, bấm <b>Xuất video</b> — video sẽ tự lưu về đây để hẹn giờ đăng.</div>`}</div>`}
function soHist(){const L=ST.posts.filter(p=>p.status==='posted'||p.status==='part').sort((a,b)=>b.at-a.at);return`<div class="list">${L.map(p=>{const pr=P_(p.pid)||{};return`<div class="li"><div class="th" style="background-image:url(${pr.thumb||''})"></div><div class="tx"><b>${esc(pr.name||'(đã xoá)')}</b><span>${new Date(p.at).toLocaleString('vi-VN')}</span><div style="margin-top:4px">${p.ch.map(i=>{const c=ST.channels.find(x=>x.id===i);const l=p.links&&p.links[i];return c?`<span class="note" style="margin-right:10px">${PLAT[c.platform][0]}: ${l?`<a href="${esc(l)}" target="_blank" rel="noopener" style="color:var(--acc)">link bài</a>`:p.done&&p.done[i]?'đã đăng':'<span style="color:var(--red)">chưa đăng</span>'}</span>`:''}).join('')}</div></div><button class="btn sm ghost" data-act="post-open" data-id="${p.id}">Chi tiết</button></div>`}).join('')||'<div class="note">Chưa có bài nào đã đăng.</div>'}</div>`}
/* tới giờ đăng */
function checkDue(){const now=Date.now();let ch=false;for(const p of ST.posts){if(p.status!=='wait'&&p.status!=='part')continue;
 if(p.at<=now&&!p.notified){p.notified=true;ch=true;const pr=P_(p.pid)||{};toast('Tới giờ đăng: '+(pr.name||''));
  if($('#bgRun').checked&&'Notification'in window&&Notification.permission==='granted'){try{new Notification('Tới giờ đăng bài',{body:pr.name||'',icon:'icon-192.png'})}catch(e){}}
  runPost(p,false)}
 if(p.status==='wait'&&p.at<now-6*3600e3){p.status='miss';ch=true}}
 if(ch){KV.set('posts',ST.posts);if(ST.view==='social')render()}}

/* ---------- Phân tích kênh ---------- */
const LINES=[['Mẹo & hướng dẫn','#d7ff3a',/mẹo|cách|bước|hướng dẫn|bí quyết|tips?|lưu ý|phối|chọn size/i,'Bài ngắn, có danh sách hoặc các bước làm theo được.'],['Feedback khách','#ff6fb1',/feedback|khách (khen|nói|review)|cảm nhận|đánh giá của khách|unbox của khách/i,'Video khách mặc thử, khách khen, tin nhắn phản hồi.'],['Review & giới thiệu SP','#4aa3ff',/review|đánh giá|trên tay|unbox|mở hộp|giới thiệu|sản phẩm|mẫu mới|hàng về|new/i,'Giới thiệu, thử sản phẩm, so sánh chất liệu – form dáng.'],['Khuyến mãi & chốt đơn','#ffad33',/sale|giảm|khuyến mãi|freeship|giá|deal|voucher|săn|flash|xả/i,'Ưu đãi, giá, kêu gọi mua ngay.'],['Hậu trường & đời sống','#3ee08f',/hậu trường|một ngày|vlog|gia đình|con|đời sống|behind|đóng hàng|kho/i,'Hậu trường shop, đóng hàng, đời sống người làm nghề.'],['Kiến thức chuyên môn','#b07cff',/vì sao|tại sao|sự thật|kiến thức|giải mã|phân biệt|nên hay không/i,'Giải thích, phân biệt, kiến thức ngành.'],['Khác','#8d8d96',/.^/,'Bài không thuộc tuyến rõ ràng.']];
const STOP=new Set('không cách những được này của cho với như thế nào trong một các và là có để khi đã sẽ thì mà rất cùng bạn mình shop hay về sau trước từ đến vì nên bị'.split(' '));
const guessLine=t=>{for(const l of LINES)if(l[2].test(t||''))return l[0];return'Khác'};
const LC=n=>(LINES.find(l=>l[0]===n)||LINES[6])[1];
function vAnalyze(){return`<h1 class="t">Phân tích kênh</h1><p class="s">Dán link kênh đối thủ (hoặc kênh của bạn) — AI xem từng video, lấy tương tác rồi viết báo cáo: định vị, tuyến nội dung, kiểu hook, cách dẫn dắt, điểm mạnh để học hỏi, điểm yếu để khai thác.</p>
 <div class="card"><div class="urlrow">${ic('link')}<input id="aUrl" placeholder="https://www.tiktok.com/@tenkenh"><select id="aN">${[5,10,20,30].map(n=>`<option value="${n}" ${n===10?'selected':''}>${n} bài gần nhất</option>`).join('')}</select><button class="btn pri" data-act="an-go">Phân tích</button></div>
 <div class="row" style="margin:10px 2px"><label class="bgrun" style="color:var(--ink);font-weight:600"><input type="checkbox" id="aDeep" checked><span class="tg"></span>${ic('head',15)} Nghe chi tiết lời thoại từng video</label><span class="sp"></span><span class="note">Ước tính ~2 phút nhập liệu cho 10 bài</span></div>
 <textarea class="in" id="aGoal" rows="2" placeholder="Mục đích (không bắt buộc): VD đối thủ bán đồ order, mình muốn học cách làm hook và livestream"></textarea>
 <div class="plats" style="margin-top:10px">${['tiktok','facebook','instagram','youtube','threads','linkedin','x'].map(k=>`<span><i style="background:${PLAT[k][1]}"></i>${PLAT[k][0]}</span>`).join('')}</div></div>
 <h3 style="margin:24px 0 10px">Lịch sử báo cáo</h3><div class="list">${ST.reports.map(r=>`<div class="li"><div class="av">${esc((r.name||'?').replace('@','')[0].toUpperCase())}</div><div class="tx"><b>${esc(r.name)}</b><span>${PLAT[r.platform]?PLAT[r.platform][0]:'Kênh'} · ${r.rows.length} bài · ${esc(r.link)}</span></div><span class="badge">Hoàn thành</span><span class="note" style="white-space:nowrap">${new Date(r.created).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'})}</span><a class="btn sm pri" href="#report/${r.id}">Xem báo cáo</a><button class="btn sm ghost" data-act="rp-del" data-id="${r.id}">Xoá</button></div>`).join('')||'<div class="note">Chưa có báo cáo.</div>'}</div>`}
const SAMPLE=[['3 cách phối sơ mi trắng đi làm không bị nhàm','82000','5100','160','920'],['Hàng order Quảng Châu về kho, mở hộp cùng shop','14500','410','38','40'],['Khách mặc thử đầm linen, feedback sau 1 tuần','9600','380','52','61'],['Sale 50% cuối tuần, freeship toàn quốc','6200','120','15','9'],['Mẹo chọn size quần jean chuẩn không cần thử','45800','2900','210','1300'],['Một ngày đóng hàng của shop thời trang','11200','690','44','35'],['Review chất vải: linen, đũi, tơ khác nhau thế nào','23900','1400','95','520'],['Vì sao áo trắng hay bị ố vàng và cách xử lý','31200','2200','130','880'],['Mẫu mới về: chân váy xếp ly 4 màu','7800','260','21','18'],['Feedback chị khách văn phòng mặc set vest','12800','760','64','70']];
function anForm(){const url=$('#aUrl').value.trim(),n=+$('#aN').value,deep=$('#aDeep').checked,goal=$('#aGoal').value.trim();const pf=detectPlat(url);
 const name=(url.match(/@([\w.\-]+)/)||url.match(/\.com\/([\w.\-]+)/)||[])[1]||'Kênh của tôi';
 const rows=[...Array(n)].map(()=>['','','','','']);
 const m=modal(`<h2>Dữ liệu ${n} bài gần nhất · ${esc(name.startsWith('@')?name:'@'+name)}</h2>
 <div class="hint" style="margin:8px 0 12px">Trình duyệt không tự đọc được dữ liệu kênh của nền tảng (cần máy chủ / AI duyệt web). Cách nhanh: mở <b>TikTok Studio / Meta Business Suite</b>, copy bảng số liệu dán vào ô dưới; hoặc bấm <b>Copy lệnh cho Claude</b> để Claude mở kênh và trả về bảng, rồi dán vào đây.</div>
 <div class="row" style="margin-bottom:8px"><button class="btn sm ghost" id="aPrompt">Copy lệnh cho Claude</button><button class="btn sm ghost" id="aSample">Dùng dữ liệu mẫu</button><span class="sp"></span><span class="note">Mỗi dòng: Mô tả ⇥ Lượt xem ⇥ Thích ⇥ Bình luận ⇥ Lưu+chia sẻ</span></div>
 <textarea class="in" id="aPaste" rows="3" placeholder="Dán bảng từ Excel / Google Sheets / Claude vào đây (mỗi bài 1 dòng, các cột cách nhau bằng Tab hoặc |)"></textarea>
 <div style="overflow:auto;margin-top:10px"><table class="dt"><thead><tr><th>#</th><th style="min-width:240px">Mô tả / câu mở đầu${deep?' / lời thoại':''}</th><th>Lượt xem</th><th>Thích</th><th>B.luận</th><th>Lưu+Share</th><th>Tuyến</th></tr></thead><tbody id="aRows"></tbody></table></div>
 <div class="row" style="margin-top:14px"><button class="btn ghost" data-act="close">Huỷ</button><span class="sp"></span><button class="btn pri" id="aMake">Tạo báo cáo</button></div>`,'wide');
 const draw=()=>{$('#aRows').innerHTML=rows.map((r,i)=>`<tr><td class="note">${i+1}</td>${r.map((v,j)=>`<td><input data-r="${i}" data-c="${j}" value="${esc(v)}" ${j?'inputmode="numeric"':''}></td>`).join('')}<td><select data-l="${i}">${LINES.map(l=>`<option ${(r.line||guessLine(r[0]))===l[0]?'selected':''}>${l[0]}</option>`).join('')}</select></td></tr>`).join('');
  m.querySelectorAll('[data-r]').forEach(e=>e.oninput=()=>{rows[e.dataset.r][e.dataset.c]=e.value});m.querySelectorAll('[data-l]').forEach(e=>e.onchange=()=>rows[e.dataset.l].line=e.value)};draw();
 $('#aPaste').oninput=()=>{const L=$('#aPaste').value.split(/\n/).map(l=>l.split(/\t|\|/).map(s=>s.trim())).filter(a=>a.length>=2&&a.join('').length);L.slice(0,rows.length).forEach((a,i)=>{const num=a.slice(1).map(x=>x.replace(/[^\d.,kKmM]/g,''));rows[i]=[a[0],...num.slice(0,4)];while(rows[i].length<5)rows[i].push('')});draw()};
 $('#aSample').onclick=()=>{SAMPLE.slice(0,rows.length).forEach((s,i)=>rows[i]=[...s]);draw()};
 $('#aPrompt').onclick=()=>copy(`Mở kênh ${url||'(dán link kênh)'} và xem ${n} video gần nhất. Trả về bảng ${n} dòng, mỗi dòng: Mô tả/câu mở đầu${deep?' (kèm 1–2 câu lời thoại đầu video)':''} | Lượt xem | Thích | Bình luận | Lưu+Chia sẻ. Chỉ trả bảng, số viết liền không dấu chấm.${goal?' Mục đích: '+goal:''}`);
 $('#aMake').onclick=async()=>{const num=v=>{v=String(v||'').toLowerCase().replace(/,/g,'.');const k=/k|n/.test(v)?1e3:/m|tr/.test(v)?1e6:1;return Math.round(parseFloat(v.replace(/[^\d.]/g,''))*k)||0};
  const data=rows.filter(r=>r[0]||num(r[1])).map(r=>({cap:r[0],view:num(r[1]),like:num(r[2]),cmt:num(r[3]),share:num(r[4]),line:r.line||guessLine(r[0])}));
  if(data.length<2)return toast('Cần ít nhất 2 bài có lượt xem');
  const rp={id:uidS('r'),link:url||'(nhập tay)',platform:pf||'tiktok',name:name.startsWith('@')?name:'@'+name,goal,created:Date.now(),rows:data};
  ST.reports.unshift(rp);await KV.set('reports',ST.reports);closeModal();go('report/'+rp.id)}}
function vReport(){const r=ST.reports.find(x=>x.id===ST.arg);if(!r)return'<div class="note">Không tìm thấy báo cáo.</div>';const R=r.rows,n=R.length;
 const avg=R.reduce((a,x)=>a+x.view,0)/n,max=Math.max(...R.map(x=>x.view)),eng=x=>x.view?(x.like+x.cmt+x.share)/x.view:0;
 const lines={};R.forEach((x,i)=>{(lines[x.line]=lines[x.line]||[]).push({...x,i:n-i})});
 const LS=Object.entries(lines).map(([k,a])=>({k,a,n:a.length,avg:a.reduce((s,x)=>s+x.view,0)/a.length,eng:a.reduce((s,x)=>s+eng(x),0)/a.length})).sort((a,b)=>b.avg-a.avg);LS.forEach(l=>l.x=l.avg/avg);
 const order=[...R].reverse();// cũ → mới
 let deg=0;const cone=LS.map(l=>{const a=deg,b=deg+l.n/n*360;deg=b;return`${LC(l.k)} ${a}deg ${b}deg`}).join(',');
 const top=[...R].map((x,i)=>({...x,i:n-i})).sort((a,b)=>b.view-a.view).slice(0,3);const maxL=LS[0].avg;
 const hookType=c=>/\d/.test(c)?'Hook có con số cụ thể':/\?|vì sao|tại sao|có nên/i.test(c)?'Hook dạng câu hỏi':/sale|giảm|freeship/i.test(c)?'Hook ưu đãi':/feedback|khách/i.test(c)?'Hook bằng bằng chứng khách hàng':'Hook kể chuyện / giới thiệu';
 const ht={};R.forEach(x=>{const t=hookType(x.cap);ht[t]=ht[t]||{n:0,v:0};ht[t].n++;ht[t].v+=x.view});const HT_=Object.entries(ht).map(([k,o])=>({k,n:o.n,avg:o.v/o.n})).sort((a,b)=>b.avg-a.avg);
 const words={};R.forEach(x=>(x.cap||'').toLowerCase().split(/[^\p{L}\d]+/u).filter(w=>w.length>2&&!STOP.has(w)).forEach(w=>words[w]=(words[w]||0)+x.view));const kw=Object.entries(words).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);
 const engAll=R.reduce((a,x)=>a+eng(x),0)/n,best=LS[0],worst=LS[LS.length-1];
 const pcard=(x,big)=>`<div class="pc" style="border-color:${LC(x.line)}"><b style="background:${LC(x.line)}">${x.i}</b><br>${esc((x.cap||'').split(' ').slice(0,big?14:7).join(' '))}${big?'':'…'}</div>`;
 const sec=(no,t,b)=>`<div class="rsec"><h2><small>${String(no).padStart(2,'0')}</small>${t}</h2>${b}</div>`;
 return`<div class="row" style="margin-bottom:14px"><a class="btn sm ghost" href="#analyze">‹ Lịch sử báo cáo</a><span class="sp"></span><button class="btn sm ghost" data-act="rp-claude" data-id="${r.id}">Copy dữ liệu cho Claude phân tích sâu</button><button class="btn sm ghost" onclick="print()">In / PDF</button></div>
 <h1 class="t">${esc(r.name)}</h1><p class="s">${PLAT[r.platform]?PLAT[r.platform][0]:''} · ${n} bài gần nhất · lượt xem TB <b style="color:var(--ink)">${fmtN(avg)}</b> · tương tác TB <b style="color:var(--ink)">${pct(engAll)}</b>${r.goal?' · Mục đích: '+esc(r.goal):''}</p>
 ${sec(1,'Tổng quan số liệu',`<div class="bars">${order.map((x,j)=>`<div class="b"><span>${fmtN(x.view)}</span><i style="height:${Math.max(3,x.view/max*100)}%;background:${LC(x.line)}"></i></div>`).join('')}<div class="avg" style="bottom:${avg/max*(100-12)}%"><span>TB ${fmtN(avg)}</span></div></div>
  <div class="pcs">${order.map((x,j)=>pcard({...x,i:j+1})).join('')}</div><div class="cap2">Lượt xem từng bài theo thời gian đăng (cũ → mới) · màu = tuyến nội dung · vạch đứt = trung bình kênh</div>
  <div class="donut"><div class="dn" style="background:conic-gradient(${cone})"><div><b>${n}</b><span>bài</span></div></div><div><div class="lg">${LS.map(l=>`<i style="background:${LC(l.k)}"></i><span>${esc(l.k)}</span><span class="n">${l.n} bài</span><span class="tr"><u style="width:${l.avg/maxL*100}%;background:${LC(l.k)}"></u></span><span class="v">${fmtN(l.avg)} <small>×${l.x.toFixed(2).replace('.',',')}</small></span>`).join('')}</div><div class="cap2">Số bài mỗi tuyến · thanh = lượt xem TB · ×n = so với TB kênh</div></div></div>`)}
 ${sec(2,'Định vị và khách hàng',`<div class="adv"><div><h4>Kênh đang nói gì</h4><ul><li>Tuyến chủ lực: <b>${esc(LS.slice().sort((a,b)=>b.n-a.n)[0].k)}</b> (${LS.slice().sort((a,b)=>b.n-a.n)[0].n}/${n} bài).</li><li>Từ khoá kéo view: ${kw.map(w=>`<span class="tag" style="background:var(--p3);margin:2px">${esc(w)}</span>`).join(' ')}</li></ul></div><div><h4>Tone & khách hàng</h4><ul><li>Tương tác TB ${pct(engAll)} — ${engAll>.06?'khách hàng gắn bó, hay lưu/chia sẻ':engAll>.03?'mức tương tác khá':'người xem lướt nhiều, ít tương tác'}.</li><li>${R.filter(x=>x.share>x.cmt*3).length>=n/3?'Nhiều bài được lưu/chia sẻ hơn bình luận → nội dung hữu ích, người xem để dành.':'Bình luận nhiều hơn lưu → nội dung gây tò mò / hỏi giá.'}</li></ul></div></div>`)}
 ${sec(3,'Hook, dẫn dắt, kêu gọi',`<div class="lg" style="grid-template-columns:1fr auto auto">${HT_.map(h=>`<span>${esc(h.k)}</span><span class="n">${h.n} bài</span><span class="v">${fmtN(h.avg)} <small>×${(h.avg/avg).toFixed(2).replace('.',',')}</small></span>`).join('')}</div><div class="cap2">Kiểu mở đầu được nhận diện từ câu mô tả / lời thoại đầu video.</div>`)}
 ${sec(4,'Tuyến nội dung',LS.map(l=>`<div class="ln" style="border-left-color:${LC(l.k)}"><h3><i style="background:${LC(l.k)}"></i>${esc(l.k)}</h3><div class="kp"><div><span>Số bài</span><b>${l.n}</b></div><div><span>Lượt xem TB</span><b>${fmtN(l.avg)}</b></div><div><span>Tỉ lệ tương tác</span><b>${pct(l.eng)}</b></div><div><span>So với TB kênh</span><b style="color:${l.x>=1?'var(--grn)':'var(--red)'}">×${l.x.toFixed(2).replace('.',',')}</b></div></div>
  <div class="tr"><u style="width:${l.avg/maxL*100}%;background:${LC(l.k)}"></u></div><h5>MÔ TẢ</h5><p>${(LINES.find(x=>x[0]===l.k)||LINES[6])[3]}</p><h5>HIỆU QUẢ</h5><p>${l===best?'Tuyến mạnh nhất, kéo cả lượt xem lẫn lượt lưu — nên tăng tần suất.':l.x>=1.1?'Trên trung bình kênh, giữ nhịp đăng đều.':l.x>=.8?'Ổn định quanh trung bình.':'Dưới trung bình kênh — đổi kiểu hook hoặc giảm tần suất.'}</p>
  <div class="pcs" style="max-width:${l.a.length*80}px">${l.a.map(x=>pcard(x)).join('')}</div></div>`).join(''))}
 ${sec(5,'Top nội dung',top.map((x,k)=>`<div class="top">${pcard(x,1)}<div><h3>#${k+1}</h3><div class="kp"><div><span>Lượt xem</span><b>${fmtN(x.view)}</b></div><div><span>Thích</span><b>${fmtN(x.like)}</b></div><div><span>Bình luận</span><b>${fmtN(x.cmt)}</b></div><div><span>Tương tác</span><b>${pct(eng(x))}</b></div></div>
  <span class="tag" style="background:${LC(x.line)}22;color:${LC(x.line)}">${esc(x.line)}</span><div class="note">${hookType(x.cap)} · gấp ${(x.view/avg).toFixed(1).replace('.',',')} lần TB kênh.</div><h5 style="margin:10px 0 0;font-size:11px;color:var(--mut)">MỞ ĐẦU</h5><q>"${esc(x.cap)}"</q></div></div>`).join(''))}
 ${sec(6,'Hướng đi cho bạn',`<div class="adv"><div><h4 style="color:var(--grn)">Nên học</h4><ul><li>Làm nhiều hơn tuyến <b>${esc(best.k)}</b> (×${best.x.toFixed(2).replace('.',',')} TB kênh).</li><li>Mở đầu kiểu <b>${esc(HT_[0].k.toLowerCase())}</b> — hiệu quả nhất trên kênh này.</li><li>Lặp lại chủ đề của bài #1: "${esc((top[0].cap||'').slice(0,60))}".</li>${kw[0]?`<li>Đưa từ khoá <b>${esc(kw.slice(0,3).join(', '))}</b> vào tiêu đề và 3 giây đầu.</li>`:''}</ul></div>
  <div><h4 style="color:var(--red)">Nên tránh / cơ hội khai thác</h4><ul><li>Tuyến <b>${esc(worst.k)}</b> chỉ đạt ×${worst.x.toFixed(2).replace('.',',')} — đối thủ yếu ở đây, bạn có thể làm tốt hơn hoặc tránh.</li>${HT_.length>1?`<li>Hạn chế kiểu mở đầu <b>${esc(HT_[HT_.length-1].k.toLowerCase())}</b>.</li>`:''}<li>${R.filter(x=>x.view<avg*.5).length} bài dưới 50% TB — xem lại 3 giây đầu của các bài này.</li><li>Gợi ý lịch: ${Math.max(3,Math.round(n/2))} video/tuần, xen kẽ ${esc(best.k)} và ${esc(LS[1]?LS[1].k:best.k)}.</li></ul></div></div>`)}`}

/* ---------- Tích hợp ---------- */
function vInteg(){const perm='Notification'in window?Notification.permission:'unsupported';
 return`<h1 class="t">Tích hợp</h1><p class="s">Kết nối Studio với app dựng video, Claude và thông báo trên máy.</p><div class="icard">
 <div><h3>${ic('video')} App dựng video <span class="badge">Đã kết nối</span></h3><p class="note">Dùng chung bộ nhớ trên máy (IndexedDB cùng địa chỉ web). Dự án AI dựng mở thẳng trong app; app tự lưu khi chỉnh; video xuất xong tự về mục Duyệt.</p><div class="row"><a class="btn sm pri" href="${EDITOR}">Mở app dựng</a><span class="note">${ST.projects.length} dự án · ${ST.projects.filter(p=>p.status==='done').length} đã xuất</span></div></div>
 <div><h3>${ic('spark')} Claude</h3><p class="note">Studio có sẵn lệnh để Claude làm phần cần duyệt web hoặc AI mạnh: đọc số liệu kênh đối thủ, viết caption sâu hơn, gợi ý kịch bản.</p><div class="row"><button class="btn sm ghost" data-act="cl-script">Copy lệnh viết kịch bản 30s</button><button class="btn sm ghost" data-act="cl-cap">Copy lệnh viết caption</button></div></div>
 <div><h3>${ic('bell')} Thông báo giờ đăng</h3><p class="note">Bật "Luôn chạy nền" để nhận thông báo khi tới giờ đăng (cần để Studio mở trong một tab hoặc app trên màn hình chính).</p><label class="bgrun"><input type="checkbox" id="bgRun"><span class="tg"></span>Luôn chạy nền</label><div class="row"><span class="badge ${perm==='granted'?'':'y'}">${perm==='granted'?'Đã cho phép':perm==='denied'?'Đã chặn trong trình duyệt':perm==='unsupported'?'Trình duyệt không hỗ trợ':'Chưa cho phép'}</span>${perm==='default'?'<button class="btn sm pri" data-act="notif">Cho phép thông báo</button>':''}</div></div>
 <div><h3>${ic('dl')} Sao lưu dữ liệu</h3><p class="note">Xuất kênh, lịch đăng, báo cáo, thương hiệu, mẫu riêng ra file .json (không gồm video) để chuyển sang máy khác.</p><div class="row"><button class="btn sm ghost" data-act="bk-out">Xuất file sao lưu</button><button class="btn sm ghost" data-act="bk-in">Nhập file sao lưu</button></div></div>
 <div><h3>Bộ nhớ trên máy</h3><div class="disk"><div><span>Ổ đĩa</span><b id="diskTxt">…</b></div><i><u id="diskBar"></u></i></div></div></div>`}

/* ---------- sự kiện ---------- */
document.addEventListener('click',async e=>{const a=e.target.closest('[data-act],[data-go]');
 if(!a){if(e.target.id==='modal'&&!$('#modal').dataset.job)closeModal();return}
 if(a.dataset.go)return;
 const d=a.dataset,act=d.act;
 switch(act){
 case'side-open':$('#app').classList.add('open');break;case'side-close':$('#app').classList.remove('open');break;
 case'go':go(d.v);break;case'close':closeModal();break;
 case'pick':$('#fVid').multiple=ST.mode!=='short';$('#fVid').click();break;case'pick-txt':$('#fTxt').click();break;
 case'file-del':ST.files.splice(+d.i,1);render();break;
 case'mode':ST.mode=d.m;if(ST.mode==='short'&&ST.files.length>1)ST.files=ST.files.slice(0,1);render();break;
 case'ratio':ST.ratio=d.r;render();break;case'slen':ST.set.shortLen=+d.v;render();break;case'smax':ST.set.shortMax=+d.v;render();break;
 case'cat':ST.cat=d.c;ST.moMau=1;render();break;
 case'tpl':ST.tpl=d.id;ST.tplPicked=true;KV.set('tplSel',d.id);$$('.tc').forEach(t=>t.classList.toggle('on',t.dataset.id===d.id));break;
 case'ai-setup':if(!ST.files.length){toast('Thêm video quay thô trước');$('#fVid').click();break}go('setup');break;
 case'set':ST.set[d.k]=a.checked;render();break;case'lvl':ST.set.level=d.v;render();break;
 case'ai-auto':startAuto();break;
 case'mu-add':$('#fMus').click();break;case'mu-play':playMusic(ST.music[+d.i]);break;
 case'mu-del':{const m=ST.music[+d.i];if(m&&confirm('Xoá "'+m.name+'" khỏi kho nhạc?')){await IDB.del('blobs',m.blobId).catch(()=>{});ST.music.splice(+d.i,1);await KV.set('musicLib',ST.music);render()}break}
 case'tr-add':{const n=prompt('Tên bài nhạc trend (VD: Thiệp hồng – Trường Lê)');if(n&&n.trim()){const l=prompt('Link bài trên TikTok (không bắt buộc)')||'';const md=prompt('Hợp với: Sôi động / Vui tươi / Nhẹ nhàng / Sang trọng / Cảm xúc','Vui tươi')||'';ST.trend.unshift({name:n.trim(),link:/^https?:\/\//.test(l.trim())?l.trim():'',mood:MOODS.find(x=>x.toLowerCase()===md.trim().toLowerCase())||'',at:Date.now()});await KV.set('trendSongs',ST.trend);render()}break}
 case'tr-del':ST.trend.splice(+d.i,1);await KV.set('trendSongs',ST.trend);render();break;
 case'pl-f':ST.planF=d.v;render();break;case'pl-new':planCompose();break;case'pl-tuan':aiPlan();break;
 case'pl-del':ST.plan=ST.plan.filter(x=>x.id!==d.id);await KV.set('plan',ST.plan);render();toast('Đã xoá bài');break;case'pl-csv':planCsv();break;
 case'pl-ok':{const r=ST.plan.find(x=>x.id===d.id);if(r){r.status='ok';await KV.set('plan',ST.plan);render()}break}
 case'pl-okall':{let n=0;for(const r of planN())if(r.status==='review'||r.status==='draft'){const b=ST.branches.find(x=>x.id===r.branch);if(!safety(r.caption,'facebook',{banned:b?b.banned:[]}).some(i=>i.sev==='high')){r.status='ok';n++}}await KV.set('plan',ST.plan);render();toast(`Đã duyệt ${n} bài`);break}
 case'pl-edit':planCompose(ST.plan.find(x=>x.id===d.id));break;case'pl-sched':planPost(ST.plan.find(x=>x.id===d.id));break;case'tpl-auto':ST.tplPicked=false;render();break;
 case'br-pick':case'br-use':ST.branch=d.id;await KV.set('branchSel',d.id);render();toast('Đang dùng nhánh '+(curBranch()||{}).name);break;
 case'br-new':{const n=prompt('Tên nhánh mới');if(n&&n.trim()){const b={id:uidS('br'),name:n.trim(),desc:'',industry:'thoitrang',pron:'',audience:'',products:[],ctas:[],tags:[],banned:[],tpl:'',brandName:'',channelIds:[],styleIds:[],knowledge:[]};ST.branches.push(b);await saveBranches();go('branch/'+b.id)}break}
 case'br-save':{const b=ST.branches.find(x=>x.id===d.id);readBranchForm(b);await saveBranches();toast('Đã lưu hồ sơ nhánh');render();break}
 case'br-del':{const b=ST.branches.find(x=>x.id===d.id);if(b&&confirm(`Xoá nhánh "${b.name}" và dữ liệu đã nạp của nhánh?`)){ST.branches=ST.branches.filter(x=>x!==b);if(ST.branch===b.id){ST.branch=ST.branches[0]?ST.branches[0].id:'';await KV.set('branchSel',ST.branch)}await saveBranches();go('branch')}break}
 case'br-export':{const b=ST.branches.find(x=>x.id===d.id);readBranchForm(b);await saveBranches();const a2=document.createElement('a');a2.href=URL.createObjectURL(new Blob([JSON.stringify(packOf(b),null,1)],{type:'application/json'}));a2.download='goi-nhanh-'+b.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').replace(/[^\w]+/g,'-').toLowerCase()+'.json';a2.click();break}
 case'br-import':$('#fPack').click();break;case'br-prompt':copy(CLAUDE_PACK);toast('Đã copy lệnh. Dán vào dự án Claude của nhánh, tải file JSON về rồi bấm "Nạp gói nhánh"');break;
 case'kn-paste':knPaste(ST.branches.find(x=>x.id===d.id));break;case'kn-file':$('#fKnow').dataset.b=d.id;$('#fKnow').click();break;
 case'kn-learn':{const b=ST.branches.find(x=>x.id===d.id);readBranchForm(b);learnBranch(b);break}
 case'kn-del':{const b=ST.branches.find(x=>x.id===d.id);b.knowledge=b.knowledge.filter(k=>k.id!==d.k);await saveBranches();render();break}
 case'job-export':{const id=$('#modal').dataset.job;delete ST.jobs[id];location.href=EDITOR+'?p='+id+'&export=1';break}
 case'skip':skipAI();break;case'ai-go':startAI();break;case'short-go':startShort();break;
 case'job-cancel':{const j=ST.jobs[$('#modal').dataset.job];if(j&&!j.done)j.cancel=true;else{closeModal();delete $('#modal').dataset.job}break}
 case'job-hide':{const j=ST.jobs[$('#modal').dataset.job];if(j)j.hidden=true;delete $('#modal').dataset.job;closeModal();break}
 case'job-open':{const id=$('#modal').dataset.job;delete ST.jobs[id];location.href=EDITOR+'?p='+id;break}
 case'job-show':{const j=ST.jobs[a.dataset.job];if(j){j.hidden=false;showJobModal(j)}break}
 case'proj-del':{const id=d.pid,p=P_(id);if(!p||!confirm(`Xoá "${p.name}"? Video gốc và bản xuất trong Studio sẽ bị xoá khỏi máy.`))break;for(const m of p.media||[])await IDB.del('blobs',m.blobId).catch(()=>{});if(p.outBlobId)await IDB.del('blobs',p.outBlobId).catch(()=>{});await IDB.del('projects',id);ST.posts=ST.posts.filter(x=>x.pid!==id);await KV.set('posts',ST.posts);await loadAll();render();break}
 case'fxtab':ST.fxTab=d.v;render();break;case'bstyle':BR.sStyle=d.v;$$('[data-act=bstyle]').forEach(b=>b.classList.toggle('on',b===a));brandPv();break;
 case'brand-save':{BR.name=$('#bName').value.trim()||'Thương hiệu';const b=JSON.parse(JSON.stringify(BR));ST.brands=ST.brands.filter(x=>x.name!==b.name);ST.brands.unshift(b);ST.brand=b;await KV.set('brands',ST.brands);await KV.set('brand',b);toast('Đã lưu và đang dùng "'+b.name+'"');break}
 case'brand-use':{const b=ST.brands.find(x=>x.name===d.n);ST.brand=b;BR=JSON.parse(JSON.stringify(b));await KV.set('brand',b);render();break}
 case'brand-del':ST.brands=ST.brands.filter(x=>x.name!==d.n);if(ST.brand&&ST.brand.name===d.n){ST.brand=null;await KV.set('brand',null)}await KV.set('brands',ST.brands);render();break;
 case'tpl-del':ST.custom=ST.custom.filter(t=>t.id!==d.id);await KV.set('customTpl',ST.custom);render();break;
 case'mk-pick':$('#fVid').multiple=false;$('#fVid').dataset.mk=1;$('#fVid').click();break;case'mk-clear':MK=null;render();break;case'mk-go':mkAnalyze();break;case'mk-save':mkSave();break;
 case'sotab':ST.soTab=d.v;render();break;case'wk':ST.week=d.v==='0'?0:ST.week+ +d.v;render();break;
 case'ch-add':chForm();break;case'ch-edit':chForm(ST.channels.find(c=>c.id===d.id));break;
 case'ch-test':fbTest(ST.channels.find(c=>c.id===d.id));break;case'ch-login':chLogin(ST.channels.find(c=>c.id===d.id));break;
 case'st-add':styleForm();break;case'st-paste':pasteForm();break;case'st-more':ST.slotExtra=(ST.slotExtra||0)+10;render();break;case'st-edit':styleForm(ST.styles.find(x=>x.id===d.id));break;
 case'ref-add':refForm();break;case'ref-edit':refForm(ST.refs.find(x=>x.id===d.id));break;
 case'ref-del':{const r=ST.refs.find(x=>x.id===d.id);if(r&&confirm('Xoá mẫu "'+r.name+'" và mẫu dựng đã học từ nó?')){for(const f of r.files)await IDB.del('blobs',f.blobId).catch(()=>{});ST.refs=ST.refs.filter(x=>x!==r);await HK.quenMau(r.id);ST.custom=ST.custom.filter(t=>t.id!==r.tplId);await KV.set('refs',ST.refs);await KV.set('customTpl',ST.custom);render()}break}case'st-del':ST.styles=ST.styles.filter(s=>s.id!==d.id);await KV.set('styles',ST.styles);render();break;
 case'ch-del':if(confirm('Xoá kênh này?')){ST.channels=ST.channels.filter(c=>c.id!==d.id);await KV.set('channels',ST.channels);render()}break;
 case'sched':schedForm(d.pid);break;case'post-open':postOpen(d.id);break;case'dl':dlOut(d.pid);break;
 case'an-go':anForm();break;case'rp-del':ST.reports=ST.reports.filter(r=>r.id!==d.id);await KV.set('reports',ST.reports);render();break;
 case'rp-claude':{const r=ST.reports.find(x=>x.id===d.id);copy(`Phân tích kênh ${r.name} (${r.link}) dựa trên ${r.rows.length} bài sau. Viết báo cáo: định vị & tone, khách hàng mục tiêu, tuyến nội dung hiệu quả, kiểu hook – dẫn dắt – kêu gọi, phễu/quảng cáo đoán được, điểm mạnh nên học, điểm yếu để khai thác, 10 ý tưởng video cho shop của tôi.${r.goal?' Mục đích: '+r.goal:''}\n\nMô tả | Lượt xem | Thích | Bình luận | Lưu+Share | Tuyến\n`+r.rows.map(x=>[x.cap,x.view,x.like,x.cmt,x.share,x.line].join(' | ')).join('\n'));break}
 case'cl-script':copy('Viết kịch bản video TikTok 30 giây cho shop thời trang nữ: hook 3 giây đầu có con số, 3 ý chính ngắn, câu kêu gọi inbox. Trả về: TIÊU ĐỀ (≤8 chữ), LỜI THOẠI (để dán vào ô phụ đề của Studio ND94), TỪ KHOÁ NHẤN (3 từ).');break;
 case'cl-cap':copy('Viết caption cho video sau, riêng cho TikTok, Facebook, Instagram, YouTube Shorts, Shopee Video. Mỗi nền tảng: tiêu đề, mô tả, hashtag theo đúng cách của nền tảng đó. Nội dung video: ');break;
 case'notif':if('Notification'in window){await Notification.requestPermission();render()}break;
 case'bk-out':{const o={v:1,at:Date.now(),styles:ST.styles,channels:ST.channels.map(({token,...c})=>c),posts:ST.posts,reports:ST.reports,brands:ST.brands,brand:ST.brand,customTpl:ST.custom,branches:ST.branches,trendSongs:ST.trend,plan:ST.plan,refsMeta:ST.refs.map(({files,...r})=>r)};const a2=document.createElement('a');a2.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a2.download='studio-nd94-sao-luu.json';a2.click();break}
 case'bk-in':$('#fJson').click();break;
 }});
$('#fVid').onchange=e=>{const f=[...e.target.files];if($('#fVid').dataset.mk){delete $('#fVid').dataset.mk;mkFile(f[0])}else addVideos(f,ST.mode==='short');e.target.value=''};
$('#fTxt').onchange=async e=>{const f=e.target.files[0];if(!f)return;let t=await f.text();if(/\d\d:\d\d:\d\d,\d+\s*-->/.test(t))t=t.replace(/^\d+\s*$/gm,'').replace(/.*-->.*\n/g,'').replace(/\n{2,}/g,'\n');ST.set.transcript=t.trim();toast('Đã thêm lời thoại cho phụ đề');e.target.value='';if(['setup','video'].includes(ST.view))render()};
$('#fJson').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());for(const k of['channels','posts','reports','brands','brand','customTpl','styles','branches','trendSongs','plan'])if(o[k]!==undefined)await KV.set(k,o[k]);await loadAll();render();toast('Đã nhập dữ liệu sao lưu')}catch(_){toast('File không hợp lệ')}e.target.value=''};
$('#fLib').onchange=async e=>{await addLibFiles([...e.target.files]);e.target.value=''};
$('#fRef').onchange=async e=>{if(!RF)return;for(let f of [...e.target.files]){f=await heicJpg(f);const v=f.type.startsWith('video');const info=v?await probeVideo(f):await probeImage(f);RF.newFiles.push({file:f,type:v?'video':'image',thumb:info.thumb,name:f.name.replace(/\.[^.]+$/,'')})}e.target.value='';RF.draw&&RF.draw()};
$('#fMus').onchange=async e=>{await addMusicFiles([...e.target.files]);e.target.value=''};
$('#fPack').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const b=await importPack(JSON.parse(await f.text()),f.name);go('branch/'+b.id)}catch(_){toast('File gói nhánh không hợp lệ')}e.target.value=''};
$('#fKnow').onchange=async e=>{const b=ST.branches.find(x=>x.id===$('#fKnow').dataset.b);if(!b)return;for(const f of e.target.files){let t=await f.text();if(/\.json$/i.test(f.name)){try{const o=JSON.parse(t);if(o&&(o.type===PACK||o.branch)){await importPack(o,f.name);continue}t=JSON.stringify(o,null,1)}catch(_){}}await addKnow(b,f.name,t)}e.target.value=''};
document.addEventListener('change',async e=>{if(e.target.id!=='bgRun')return;await KV.set('bgRun',e.target.checked);if(e.target.checked&&'Notification'in window&&Notification.permission==='default')await Notification.requestPermission();try{e.target.checked&&navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}});
addEventListener('hashchange',route);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadAll().then(()=>{if(['home','dang','integ','duyet'].includes(ST.view)&&!document.querySelector('#modal.on')&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))render()})});

/* ---------- khởi động ---------- */
paintIcons();
addEventListener('DOMContentLoaded',async()=>{await loadAll();$('#brSel').onchange=async e=>{ST.branch=e.target.value;ST.vq='';await KV.set('branchSel',ST.branch);render()};route();checkDue();setInterval(checkDue,30000)});
if('serviceWorker'in navigator&&/^https:|^http:\/\/localhost/.test(location.href))navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(()=>{});
window.__studio={V,HK,go,toast,esc,copy,modal,closeModal,addVideos,planCompose,probeImage,saveBranches,soPlan,soStyle,aiPlan,pickMusic,addMusicFiles,smartBrief,pickTpl,learnBranch,importPack,startAuto,ST,IDB,KV,aiEdit,speechSegments,buildTexts,T,render,learnStyle,safety,autoFix,genCaption,schedForm,runPost};
})();

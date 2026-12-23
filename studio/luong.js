/* Luồng làm việc của Studio ND94: Hôm nay → Ảnh / Video → Duyệt → Đăng.
   Dùng ST, render… của studio.js (qua window.__studio) và phần Ảnh trong thư mục anh/. */
(()=>{
'use strict';
const Z=window.__studio,{ST,KV,IDB,toast,esc,go,modal,closeModal}=Z;
const $=s=>document.querySelector(s);
const TT={'cho-duyet':'Chờ duyệt','can-sua':'Cần sửa','da-duyet':'Đã duyệt','loai':'Loại'};
const cur=()=>ST.branches.find(b=>b.id===ST.branch);
const cuaNhanh=x=>!x.branch||x.branch===ST.branch;
const phim=()=>ST.projects.filter(cuaNhanh);
const ngay=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const nut=(t,f,c='btn',a={})=>H('button',{type:'button',class:c,onclick:f,...a},t);
const dem=()=>{const a=mine(MD),v=phim().filter(p=>p.status==='done'),b=ST.plan.filter(cuaNhanh);return{anh:a.filter(m=>m.trangThai==='cho-duyet').length,sua:a.filter(m=>m.trangThai==='can-sua').length,video:v.filter(p=>!p.duyet).length,vsua:v.filter(p=>p.duyet==='can-sua').length,bai:b.filter(r=>r.status==='review').length,dang:b.filter(r=>r.status==='ok').length,dung:phim().filter(p=>p.status!=='done').length}};

/* ---------- đồng bộ nhánh, thanh bên ---------- */
function dongBo(){SHOPS.splice(0,99,...ST.branches.map(b=>[b.id,b.name]));if(ST.branch&&S.shop!==ST.branch){S.shop=ST.branch;S.ma='';hien=''}
 const s=$('#brSel');if(s){s.replaceChildren(...ST.branches.map(b=>H('option',{value:b.id},b.name)));s.value=ST.branch}
 const n=dem(),t=n.anh+n.video+n.bai;document.querySelectorAll('[data-dem]').forEach(e=>{e.textContent=t||'';e.hidden=!t})}

/* ---------- Hôm nay ---------- */
async function nhanFile(fs){fs=[...fs];if(!fs.length)return;const isA=f=>f.type.startsWith('image/')||/\.(jpe?g|png|webp|hei[cf])$/i.test(f.name);
 if(fs.every(isA)){go('anh');await BT.themFiles(fs)}else{go('video');await Z.addVideos(fs)}}
function vHome(){const n=dem(),b=cur(),td=ngay(Date.now());
 const inp=H('input',{type:'file',accept:'image/*,.heic,.heif,video/*',multiple:true,onchange:e=>{const f=[...e.target.files];e.target.value='';nhanFile(f)}});
 const tha=H('label',{class:'tha'},inp,H('b',{},'Thả ảnh hoặc video vào đây'),H('span',{},'Ảnh mở ở mục Ảnh, video mở ở mục Video. Bấm để chọn file.'));
 tha.addEventListener('dragover',e=>{e.preventDefault();tha.classList.add('over')});tha.addEventListener('dragleave',()=>tha.classList.remove('over'));tha.addEventListener('drop',e=>{e.preventDefault();nhanFile(e.dataTransfer.files)});
 const viec=[[n.anh,'ảnh chờ duyệt','duyet/anh','Duyệt ảnh'],[n.video,'video chờ duyệt','duyet/video','Duyệt video'],[n.bai,'bài viết chờ duyệt','duyet/bai','Duyệt bài'],[n.sua,'ảnh anh ghi cần sửa','anh','Sửa ảnh'],[n.vsua,'video anh ghi cần sửa','duyet/video','Xem'],[n.dang,'bài đã duyệt, chưa đăng','dang/plan','Đăng bài']].filter(v=>v[0]);
 const bai=ST.plan.filter(r=>cuaNhanh(r)&&r.date===td&&r.status!=='skip');
 const gan=phim().slice(0,4);
 return H('div',{},H('h1',{class:'t'},'Hôm nay'),H('p',{class:'s'},b?b.name+'. '+(b.desc||''):''),tha,
  H('div',{class:'cot2'},
   H('section',{},H('h2',{class:'h2'},'Cần anh xử lý'),viec.length?H('div',{class:'viecs'},viec.map(v=>H('div',{class:'viec'},H('strong',{},v[0]),H('span',{},v[1]),nut(v[3],()=>go(v[2]),'btn sm')))):H('p',{class:'note'},'Không còn việc nào chờ. Thả ảnh hoặc video để bắt đầu.')),
   H('section',{},H('h2',{class:'h2'},'Bài đăng hôm nay'),bai.length?H('div',{class:'viecs'},bai.map(r=>H('div',{class:'viec'},H('strong',{},r.time||''),H('span',{},r.topic),nut('Mở',()=>Z.planCompose(r),'btn sm')))):H('p',{class:'note'},'Chưa có bài cho hôm nay. ',nut('Soạn bài',()=>Z.planCompose(),'lnk')))),
  gan.length?H('section',{},H('h2',{class:'h2'},'Video gần đây'),H('div',{class:'vgrid'},gan.map(theVideo))):null)}

/* ---------- Video ---------- */
function theVideo(p){return H('article',{class:'vt'},H('a',{class:'im',href:'../?p='+p.id,style:`background-image:url(${p.thumb||''})`,'aria-label':'Mở '+p.name}),H('div',{class:'vb'},H('b',{},p.name),H('span',{class:'note'},p.status==='done'?(p.duyet?TT[p.duyet]:'Đã xuất, chờ duyệt'):'Đang dựng'),H('div',{class:'row'},H('a',{class:'btn sm',href:'../?p='+p.id},'Mở để dựng'),H('button',{class:'btn sm ghost','data-act':'proj-del','data-pid':p.id},'Xoá'))))}

/* ---------- Duyệt ---------- */
let loc='cho-duyet',hien='';const nhap={};
async function datAnh(m,t,ghi){if(t==='can-sua'&&!ghi){toast('Ghi điểm cần sửa trước');$('#d-ghi')?.focus();return}
 const ds=mine(MD).filter(x=>x.trangThai===loc).sort(sx),i=ds.findIndex(x=>x.id===m.id),ke=ds[i+1]||ds[i-1];
 try{await db.doc('media/'+m.id).update({trangThai:t,ghi})}catch(e){return toast('Chưa lưu được: '+e.message)}
 delete nhap[m.id];hien=ke&&ke.id!==m.id?ke.id:'';
 if(t==='da-duyet'){await vaoKho(m);let g=false;try{g=await XA.TM.ghi('Ảnh duyệt',m.ten+'.jpg',await XA.lay(m.assetId))}catch(e){}toast('Đã duyệt '+m.ten+(g?', đã lưu vào thư mục Drive':''))}else{if(ST.media.some(x=>x.tu===m.id)){ST.media=ST.media.filter(x=>x.tu!==m.id);await KV.set('mediaLib',ST.media)}toast(t==='can-sua'?'Đã ghi điểm cần sửa':'Đã chuyển sang '+TT[t])}
 Z.render()}
// Ảnh đã duyệt tự có trong kho media để gắn vào bài đăng
async function vaoKho(m){const b=await XA.lay(m.assetId),i=await Z.probeImage(b);ST.media=ST.media.filter(x=>x.tu!==m.id);ST.media.unshift({id:'xa'+m.id,blobId:m.assetId,tu:m.id,branch:m.shop,name:m.ten,type:'image',thumb:i.thumb,at:Date.now()});await KV.set('mediaLib',ST.media)}
const sx=(a,b)=>(a.ma||'').localeCompare(b.ma||'')||a.ten.localeCompare(b.ten);
async function soanVoi(media,topic){Z.planCompose({id:'pl'+rid(),date:ngay(Date.now()+864e5),time:'20:00',branch:ST.branch,ch:(cur()?.channelIds||[]).slice(),purpose:'product',topic,caption:'',status:'review',seed:0,music:'',media},true)}
function dAnh(){const all=mine(MD),ds=all.filter(m=>m.trangThai===loc).sort(sx),m=ds.find(x=>x.id===hien)||ds[0];if(m)hien=m.id;
 const bar=H('div',{class:'chips'},Object.entries(TT).map(([k,n])=>nut(n+' ('+all.filter(x=>x.trangThai===k).length+')',()=>{loc=k;hien='';Z.render()},'chip'+(loc===k?' on':''),{'aria-pressed':String(loc===k)})),H('span',{class:'sp'}),napGoi());
 if(!m)return[bar,H('div',{class:'trong'},loc==='cho-duyet'?'Không còn ảnh chờ duyệt. Chỉnh xong ở mục Ảnh rồi bấm Xuất, ảnh sẽ vào đây.':'Chưa có ảnh nào ở mục này.')];
 const g=H('textarea',{class:'in',id:'d-ghi',rows:3,placeholder:'Ví dụ: màu áo tối hơn hàng thật, bỏ bóng bên trái',oninput:()=>nhap[m.id]=g.value});g.value=nhap[m.id]??(m.ghi||'');
 const to=H('img',{src:'/_blob/'+m.assetId,alt:m.ten}),goc=m.gocId?nut('Giữ xem ảnh gốc',()=>{},'btn ghost'):null;
 if(goc){const doi=id=>XA.url(id).then(u=>{if(u)to.src=u});goc.addEventListener('pointerdown',()=>doi(m.gocId));for(const e of['pointerup','pointerleave','keyup'])goc.addEventListener(e,()=>doi(m.assetId));goc.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')doi(m.gocId)})}
 return[bar,H('div',{class:'dv'},H('div',{class:'ds','aria-label':'Danh sách ảnh'},ds.map(x=>H('button',{type:'button',class:x.id===m.id?'on':'','aria-label':x.ten,onclick:()=>{hien=x.id;Z.render()}},H('img',{src:'/_blob/'+x.assetId,alt:'',loading:'lazy'})))),H('div',{class:'to'},to),
  H('div',{class:'tt'},H('h2',{class:'h2'},m.ten),H('p',{class:'note'},m.mo||''),H('label',{class:'fl'},H('span',{},'Điểm cần sửa'),g),
   H('div',{class:'quyet'},loc!=='da-duyet'?nut('Duyệt',()=>datAnh(m,'da-duyet',g.value.trim()),'btn pri'):nut('Soạn bài với ảnh này',async()=>{if(!ST.media.some(x=>x.tu===m.id))await vaoKho(m);soanVoi([{kind:'lib',id:'xa'+m.id}],SP.find(p=>p.shop===m.shop&&p.ma===m.ma)?.ten||'')},'btn pri'),nut('Cần sửa',()=>datAnh(m,'can-sua',g.value.trim()),'btn ghost'),loc!=='loai'?nut('Loại',()=>datAnh(m,'loai',g.value.trim()),'btn ghost red'):null),
   H('div',{class:'row'},goc,nut('Mở để chỉnh',()=>BT.moMedia(m),'btn ghost'),nut('Tải về',async()=>XA.luu(await XA.lay(m.assetId),m.ten+'.jpg'),'btn ghost')),H('p',{class:'note'},'Phím tắt: D duyệt, S cần sửa, ← → chuyển ảnh.')))]}
function dVideo(){const ds=phim().filter(p=>p.status==='done').sort((a,b)=>!!a.duyet-!!b.duyet);if(!ds.length)return H('div',{class:'trong'},'Chưa có video đã xuất. Dựng xong bấm Xuất video, video sẽ vào đây.');
 const dat=async(p,t,g)=>{if(t==='can-sua'&&!g)return toast('Ghi điểm cần sửa trước');const q=await IDB.get('projects',p.id);q.duyet=t;q.ghiDuyet=g;await IDB.put('projects',q);Object.assign(p,{duyet:t,ghiDuyet:g});if(t==='da-duyet'){try{const b=await IDB.get('blobs',p.outBlobId);if(b)await XA.TM.ghi('Video duyệt',p.name.replace(/[\\/:*?"<>|]/g,'-')+(b.blob.type.includes('mp4')?'.mp4':'.webm'),b.blob)}catch(e){}}toast(t==='da-duyet'?'Đã duyệt video':'Đã ghi điểm cần sửa');Z.render()};
 return H('div',{class:'vds'},ds.map(p=>{const g=H('textarea',{class:'in',rows:2,placeholder:'Điểm cần sửa','aria-label':'Điểm cần sửa của '+p.name});g.value=p.ghiDuyet||'';const v=H('video',{controls:true,playsinline:true,preload:'none',poster:p.thumb||''});v.addEventListener('play',async()=>{if(v.src)return;const b=await IDB.get('blobs',p.outBlobId);if(b){v.src=URL.createObjectURL(b.blob);v.play()}else toast('Không thấy bản xuất trong máy này')},{once:true});
  return H('article',{class:'card vd'},v,H('div',{class:'tt'},H('h2',{class:'h2'},p.name),H('span',{class:'note'},TT[p.duyet]||'Chờ duyệt'),g,H('div',{class:'quyet'},p.duyet==='da-duyet'?H('button',{class:'btn pri','data-act':'sched','data-pid':p.id},'Lên lịch đăng'):nut('Duyệt',()=>dat(p,'da-duyet',g.value.trim()),'btn pri'),nut('Cần sửa',()=>dat(p,'can-sua',g.value.trim()),'btn ghost'),H('a',{class:'btn ghost',href:'../?p='+p.id},'Mở để dựng')),H('div',{class:'row'},H('button',{class:'btn sm ghost','data-act':'dl','data-pid':p.id},'Tải về'))))}))}
function dBai(){const d=H('div',{});d.innerHTML=Z.soPlan('review');return d}
function vDuyet(){const n=dem(),k=['anh','video','bai'].includes(ST.arg)?ST.arg:n.anh||!(n.video||n.bai)?'anh':n.video?'video':'bai';ST.arg=k;
 return H('div',{},H('div',{class:'tabs'},[['anh','Ảnh',n.anh],['video','Video',n.video],['bai','Bài viết',n.bai]].map(([a,t,c])=>nut(t+(c?' ('+c+')':''),()=>go('duyet/'+a),k===a?'on':''))),{anh:dAnh,video:dVideo,bai:dBai}[k]())}
addEventListener('keydown',e=>{if(ST.view!=='duyet'||ST.arg!=='anh'||e.ctrlKey||e.metaKey||e.altKey||$('#modal').classList.contains('on')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const ds=mine(MD).filter(m=>m.trangThai===loc).sort(sx),i=ds.findIndex(m=>m.id===hien),m=ds[i];if(!m)return;const k=e.key.toLowerCase();
 if(k==='arrowright'||k==='arrowleft'){const x=ds[i+(k==='arrowright'?1:-1)];if(x){e.preventDefault();hien=x.id;Z.render()}}else if(k==='d'&&loc!=='da-duyet')datAnh(m,'da-duyet',$('#d-ghi').value.trim());else if(k==='s'){e.preventDefault();if($('#d-ghi').value.trim())datAnh(m,'can-sua',$('#d-ghi').value.trim());else $('#d-ghi').focus()}});

/* ---------- gói ảnh: chuyển máy, nhận ảnh Claude gửi ---------- */
const GOI='studio-nd94-anh';
async function xuatGoi(){toast('Đang gom ảnh…');const o={type:GOI,v:1,at:Date.now(),bang:{},anh:{}};for(const c of['sp','media','mau','pc','ct'])o.bang[c]=await XA.doc(c);
 const ids=new Set;for(const m of o.bang.media){ids.add(m.assetId);if(m.gocId)ids.add(m.gocId)}for(const m of o.bang.mau)if(m.assetId)ids.add(m.assetId);for(const p of o.bang.pc)(p.anh||[]).forEach(a=>ids.add(a));
 for(const i of ids)try{o.anh[i]=await XA.b64(await XA.lay(i))}catch(e){}XA.luu(new Blob([JSON.stringify(o)],{type:'application/json'}),'studio-nd94-anh-'+today()+'.json')}
async function docGoi(f){const o=JSON.parse(await f.text());if(o.type!==GOI||!o.bang)throw new Error('không phải gói ảnh của Studio');for(const[i,d]of Object.entries(o.anh||{}))if(/^data:image\/(jpeg|png|webp);base64,/.test(d))await assets.upload(await(await fetch(d)).blob(),i);
 let n=0,bo=0;for(const c of['sp','media','mau','pc','ct'])for(const v of o.bang[c]||[]){if(!v||!/^[\w-]+$/.test(v.id))continue;const co=(await XA.doc(c)).some(x=>x.id===v.id);if(co){bo++;continue}await put(c,v.id,v);if(c==='media')n++}return[n,bo]}
const napGoi=()=>H('label',{class:'btn sm ghost'},'Nạp gói ảnh',H('input',{type:'file',accept:'.json,application/json',hidden:true,onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const[n,b]=await docGoi(f);toast('Đã nạp '+n+' ảnh'+(b?', bỏ qua '+b+' mục đã có':''));setTimeout(Z.render,200)}catch(x){toast('Chưa nạp được: '+x.message)}}}));

/* ---------- Tạo ảnh AI: anh đưa ảnh có đánh số và vai trò, bấm nút, ảnh và yêu cầu chuyển sang ứng dụng Gemini. Không dùng khoá API ---------- */
const NHOM=['Chung','Chân váy','Áo sơ mi','Áo thun, áo kiểu','Áo khoác, blazer','Đầm','Quần','Set','Đồ ngủ, đồ mặc nhà','Túi, phụ kiện','Giày, dép','Đồ trẻ em, đồ đôi mẹ và bé'];
const VAI={do:['Lấy đồ trong ảnh này','Đây là món đồ cần làm. Chỉ lấy món đồ; bỏ người, mặt, tóc, dáng, nền, chữ và tên shop trong ảnh.'],
 chitiet:['Chi tiết của món đồ','Ảnh bổ sung cho món đồ chính: dùng để giữ đúng chất vải, đường may, hoạ tiết, nút, khoá.'],
 mau:['Ma nơ canh, người mẫu','Mặc món đồ lên mẫu này. Giữ mẫu này, thay bộ đồ đang mặc.'],
 nen:['Nền, bối cảnh','Dùng nơi này làm nền. Không lấy người hay đồ trong ảnh.'],
 dang:['Dáng, góc chụp','Chỉ học dáng đứng, góc máy, bố cục. Không lấy người, đồ hay nền.'],
 phoi:['Món phối cùng','Phối món này cùng món đồ chính, giữ đúng kiểu và màu.']};
const VIEC={
 manocanh:['Mặc lên ma nơ canh','Ảnh chụp sản phẩm: món đồ được mặc trên ma nơ canh, đứng thẳng, thấy trọn món đồ, vải rũ tự nhiên theo người.',1],
 trai:['Chụp trải phẳng','Ảnh chụp trải phẳng từ trên xuống: món đồ được vuốt phẳng gọn trên mặt nền, đúng phom, thấy trọn món đồ. Không có người, không có ma nơ canh.'],
 treo:['Chụp treo móc','Ảnh chụp món đồ treo ngay ngắn trên móc, nhìn chính diện, thấy trọn món đồ, vải rũ tự nhiên. Không có người.'],
 nguoi:['Người mẫu AI mặc','Ảnh thời trang: một người mẫu trưởng thành hư cấu mặc món đồ, dáng tự nhiên, thấy trọn món đồ. Mặt không giống bất kỳ ai trong ảnh đầu vào hay người nổi tiếng.',1],
 can:['Cận chất vải','Ảnh cận cảnh chất vải và đường may của món đồ, nét, ánh sáng xiên nhẹ để thấy bề mặt vải.'],
 rieng:['Yêu cầu riêng','Làm theo yêu cầu bên dưới.']};
const AI={viec:'manocanh',anh:[],ghi:'',ma:'',nh:'',as:'',tk:'',kh:'3:4'};
try{localStorage.removeItem('gemini-khoa')}catch(e){}// bản cũ từng lưu khoá, xoá khỏi máy
const veTao=()=>{if(ST.view==='taoanh')Z.render()};
async function thuNho(b,m){b=await heicJpg(b);const i=await createImageBitmap(b,{imageOrientation:'from-image'}),k=Math.min(1,m/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);i.close();return new Promise((ok,ko)=>c.toBlob(r=>r?ok(r):ko(new Error('không đọc được ảnh')),'image/jpeg',.92))}
let dangDoc=0;
async function themAnhAI(fs,vai,ghi=''){const hong=[];let day=0;dangDoc+=fs.length;veTao();for(const f of fs){if(AI.anh.length>=10){day++;dangDoc--;continue}try{const b=await thuNho(f,1600).finally(()=>dangDoc--);AI.anh.push({id:rid(),b,url:URL.createObjectURL(b),vai:vai||(!AI.anh.some(a=>a.vai==='do')?'do':'chitiet'),ghi});if(dangDoc)veTao()}catch(e){hong.push(f.name||'ảnh')}}
 veTao();if(hong.length)toast('Không đọc được: '+hong.join(', ')+'.');else if(day)toast('Tối đa 10 ảnh mỗi lần, đã bỏ '+day+' ảnh')}
function cauLenh(){const v=VIEC[AI.viec],p=mine(SP).find(x=>x.ma===AI.ma),tk=BT.ds().PC.find(x=>x.id===AI.tk),loi=mine(MU).filter(m=>m.loai==='loi'&&m.ghi&&(m.nhom===AI.nh||m.nhom==='Chung')).map(m=>m.ghi);
 return[AI.anh.map((a,i)=>`Ảnh ${i+1}: ${VAI[a.vai][1]}${a.ghi.trim()?' Ghi chú: '+a.ghi.trim():''}`),
 ['Tạo một ảnh chụp thật, khung '+AI.kh+', không phải tranh vẽ. '+v[1],AI.ghi.trim()&&'Yêu cầu của shop (ưu tiên cao nhất, "ảnh 1", "ảnh 2" là số ảnh ở trên): '+AI.ghi.trim(),p&&'Sản phẩm: '+(p.ten||p.ma)+'.',AI.nh&&'Loại hàng: '+AI.nh.toLowerCase()+'.',AI.as&&'Ánh sáng: '+AI.as.toLowerCase()+'.',tk&&(tk.ghi||'').trim()&&'Phong cách của shop: '+tk.ghi.trim(),
 'Giữ đúng màu, kiểu, độ dài, chất vải, hoạ tiết, số nút và đường may của món đồ. Phần bị che trong ảnh thì làm đơn giản, không bịa thêm chi tiết.','Không thêm chữ, logo, watermark, phụ kiện không có trong ảnh đầu vào; không thừa hoặc thiếu ngón tay.',loi.length&&'Lỗi cần tránh: '+loi.join('; ')+'.'].filter(Boolean).join('\n')]}
// Ghép các ảnh thành một tấm có đánh số, để chép một lần trên máy tính
async function tamGhep(){const bs=await Promise.all(AI.anh.map(a=>createImageBitmap(a.b))),h=900,g=16,ws=bs.map(b=>Math.round(b.width*h/b.height)),c=document.createElement('canvas');c.width=ws.reduce((a,w)=>a+w+g,g);c.height=h+g*2;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);let l=g;bs.forEach((b,i)=>{x.drawImage(b,l,g,ws[i],h);if(bs.length>1){x.fillStyle='#111';x.fillRect(l,g,150,54);x.fillStyle='#fff';x.font='700 34px sans-serif';x.fillText('Ảnh '+(i+1),l+16,g+39)}l+=ws[i]+g;b.close()});return new Promise(r=>c.toBlob(r,'image/png'))}
async function sangGemini(){if(dangDoc)return toast('Đang đọc ảnh, chờ vài giây');if(!AI.anh.length)return toast('Thêm ít nhất một ảnh món đồ');if(!AI.anh.some(a=>a.vai==='do')&&AI.viec!=='rieng')return toast('Chọn một ảnh là “Lấy đồ trong ảnh này”');if(AI.viec==='rieng'&&!AI.ghi.trim())return toast('Viết yêu cầu trước');
 const text=cauLenh().flat().join('\n\n'),files=AI.anh.map((a,i)=>new File([a.b],'anh-'+(i+1)+'.jpg',{type:'image/jpeg'}));
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files,text})){navigator.clipboard?.writeText(text).catch(()=>{});try{await navigator.share({files,text})}catch(e){if(e.name!=='AbortError')hopGemini(text)}return}
 hopGemini(text)}
function hopGemini(text){modal('<h2>Gửi sang Gemini</h2><p>Mở Gemini, dán ảnh rồi dán yêu cầu vào ô chat.</p><div class="row" id="gNut"></div><p class="note" id="gBao" role="status"></p>');const bao=t=>$('#gBao').textContent=t;
 $('#gNut').append(nut('Chép ảnh',async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':tamGhep()})]);bao('Đã chép ảnh. Dán vào Gemini, rồi quay lại chép yêu cầu.')}catch(e){bao('Trình duyệt không cho chép ảnh. Thả ảnh gốc vào Gemini giúp em.')}},'btn'),nut('Chép yêu cầu',async()=>{try{await navigator.clipboard.writeText(text);bao('Đã chép yêu cầu.')}catch(e){bao('Trình duyệt không cho chép. Mở “Xem câu lệnh” để chép tay.')}},'btn'),H('a',{class:'btn pri',href:'https://gemini.google.com/app',target:'_blank',rel:'noopener'},'Mở Gemini'),nut('Đóng',()=>closeModal(),'btn ghost'))}
function vTaoAnh(){const ps=mine(SP).sort((a,b)=>a.ma.localeCompare(b.ma)),pc=BT.ds().PC.filter(p=>p.shop===S.shop&&(p.ghi||'').trim()),kho=mine(MU).filter(m=>m.loai!=='loi'&&m.assetId);
 const o=(k,l,ls)=>H('label',{class:'fl'},H('span',{},l),H('select',{class:'in',onchange:e=>{AI[k]=e.target.value;Z.render()}},ls.map(x=>{const[v,t]=Array.isArray(x)?x:[x,x];return H('option',{value:v,selected:v===AI[k]},t)})));
 const inp=H('input',{type:'file',id:'ai-them',accept:'image/*,.heic,.heif',multiple:true,onchange:e=>{const f=[...e.target.files];e.target.value='';themAnhAI(f)}}),tha=H('label',{class:'tha nho'},inp,H('b',{},dangDoc?'Đang đọc ảnh, chờ em vài giây…':AI.anh.length?'Thêm ảnh':'Thả ảnh vào đây hoặc bấm để chọn'),H('span',{},'Chọn được nhiều ảnh, tối đa 10. Có thể dán ảnh vừa chép.'));
 tha.addEventListener('dragover',e=>{e.preventDefault();tha.classList.add('over')});tha.addEventListener('dragleave',()=>tha.classList.remove('over'));tha.addEventListener('drop',e=>{e.preventDefault();themAnhAI([...e.dataTransfer.files])});
 const yc=H('textarea',{class:'in',id:'ai-ghi',rows:4,placeholder:'Ví dụ: lấy áo ở ảnh 1 mặc lên ma nơ canh ở ảnh 2, nền như ảnh 3, bỏ khăn choàng',oninput:e=>AI.ghi=e.target.value});yc.value=AI.ghi;
 const chen=n=>{const a=yc.selectionStart??yc.value.length,t='ảnh '+n+' ';yc.setRangeText(t,a,yc.selectionEnd??a,'end');AI.ghi=yc.value;yc.focus()};
 const the=(a,i)=>{const g=H('input',{class:'in',placeholder:'Ghi chú cho ảnh '+(i+1),'aria-label':'Ghi chú cho ảnh '+(i+1),oninput:e=>a.ghi=e.target.value});g.value=a.ghi;
  return H('div',{class:'avao'},H('div',{class:'ah'},H('img',{src:a.url,alt:'Ảnh '+(i+1)}),H('strong',{},'Ảnh '+(i+1))),H('div',{class:'ab'},H('select',{class:'in','aria-label':'Ảnh '+(i+1)+' dùng để làm gì',onchange:e=>{a.vai=e.target.value;Z.render()}},Object.entries(VAI).map(([k,v])=>H('option',{value:k,selected:k===a.vai},v[0]))),g,H('div',{class:'row'},i?nut('Đưa lên trước',()=>{AI.anh.splice(i-1,0,AI.anh.splice(i,1)[0]);Z.render()},'btn sm ghost'):null,nut('Bỏ ảnh',()=>{URL.revokeObjectURL(a.url);AI.anh.splice(i,1);Z.render()},'btn sm ghost'))))};
 const khoVai={thatma:'do',nen:'nen',dang:'dang',mat:'mau',phoi:'phoi'};
 return H('div',{},H('div',{class:'tao'},H('section',{},H('h2',{class:'h2'},'Anh muốn ra ảnh gì?'),H('div',{class:'chips'},Object.entries(VIEC).map(([k,v])=>nut(v[0],()=>{AI.viec=k;Z.render()},'chip'+(AI.viec===k?' on':''),{'aria-pressed':String(AI.viec===k)}))),
   H('h2',{class:'h2'},'Ảnh đưa vào'),AI.anh.length?H('div',{class:'avs'},AI.anh.map(the)):null,tha,
   kho.length?H('details',{class:'tkho'},H('summary',{},'Lấy từ Kho mẫu ('+kho.length+')'),H('div',{class:'mpk'},kho.slice(0,40).map(m=>H('button',{type:'button',class:'tk1','aria-label':'Thêm '+(m.ghi||m.nhom),onclick:async()=>{try{themAnhAI([await XA.lay(m.assetId)],khoVai[m.loai],m.ghi||'')}catch(e){toast('Không mở được ảnh này')}}},H('img',{src:'/_blob/'+m.assetId,alt:'',loading:'lazy'}))))):null,
   H('h2',{class:'h2'},'Yêu cầu của anh'),AI.anh.length?H('div',{class:'chips',style:'margin-bottom:8px'},H('span',{class:'note'},'Chèn nhanh:'),AI.anh.map((a,i)=>nut('Ảnh '+(i+1),()=>chen(i+1),'btn sm ghost'))):null,yc,
   H('details',{class:'tkho'},H('summary',{},'Tuỳ chọn thêm'),H('div',{class:'fgrid',style:'margin-top:12px'},o('ma','Gắn mã sản phẩm',[['','Không gắn mã'],...ps.map(x=>[x.ma,x.ma+' '+x.ten])]),o('nh','Loại hàng',[['','Gemini tự nhận'],...NHOM.slice(1)]),o('as','Ánh sáng',[['','Theo ảnh, theo yêu cầu'],'Cửa sổ ban ngày','Nắng chiều ấm','Đèn studio đều','Đèn phòng buổi tối']),o('tk','Phong cách đã dạy',[['','Không dùng'],...pc.map(x=>[x.id,x.ten])]))),
   H('details',{class:'tkho'},H('summary',{},'Xem câu lệnh gửi Gemini'),H('pre',{},cauLenh().flat().join('\n\n')))),
  H('aside',{class:'card san'},H('div',{class:'fgrid'},o('kh','Khung ảnh',[['3:4','Dọc 3:4'],['1:1','Vuông 1:1'],['4:5','Dọc 4:5'],['9:16','Story 9:16']])),
   nut('Gửi sang Gemini',sangGemini,'btn pri to2',{id:'ai-chay'}),H('p',{class:'note'},'Dùng tài khoản Gemini của anh, không cần khoá. Trên điện thoại, chọn Gemini trong bảng chia sẻ; nếu ô chat chưa có yêu cầu thì dán vào, đã chép sẵn.'),H('p',{class:'note'},'Có ảnh rồi thì lưu về máy và thêm vào mục Chỉnh ảnh để duyệt.'),H('p',{class:'note'},'Ảnh lấy từ shop khác: chỉ dùng khi shop mình bán đúng món đó. Phần bị che là Gemini đoán, nên đối chiếu hàng thật khi duyệt.'))))}
addEventListener('paste',e=>{if(ST.view!=='taoanh'||$('#modal').classList.contains('on'))return;const f=[...(e.clipboardData?.files||[])].filter(x=>x.type.startsWith('image/'));if(f.length){e.preventDefault();themAnhAI(f)}});

/* ---------- Kho mẫu ---------- */
const xoaNut=(f)=>{const b=nut('Xoá',async()=>{if(b.dataset.c){await f();setTimeout(Z.render,60)}else{b.dataset.c=1;b.textContent='Bấm lần nữa để xoá';setTimeout(()=>{delete b.dataset.c;b.textContent='Xoá'},3000)}},'btn sm ghost red');return b};
const DONG=['Chân váy','Áo','Đầm','Quần','Set','Phụ kiện','Khác'];
function kSp(){const ls=mine(SP).sort((a,b)=>a.ma.localeCompare(b.ma)),b=cur(),ma=H('input',{class:'in',placeholder:'CV01'}),ten=H('input',{class:'in',placeholder:'Chân váy xếp ly'}),dg=H('select',{class:'in'},DONG.map(x=>H('option',{},x)));
 const them=async()=>{const m=ma.value.trim().toUpperCase(),t=ten.value.trim();if(!m)return toast('Nhập mã trước');if(ls.some(x=>x.ma===m))return toast('Mã này đã có');const id=rid();if(!await put('sp',id,{id,shop:S.shop,ma:m,ten:t,dong:dg.value,tao:Date.now()}))return toast('Chưa lưu được');if(t&&b&&!b.products.includes(t)){b.products.push(t);await Z.saveBranches()}toast('Đã thêm '+m);setTimeout(Z.render,60)};
 return H('div',{},H('p',{class:'s'},'Một danh sách dùng chung: gắn mã khi xuất ảnh, và AI lấy tên để soạn bài, dựng video.'),H('div',{class:'card them4'},H('label',{class:'fl'},H('span',{},'Mã'),ma),H('label',{class:'fl'},H('span',{},'Tên sản phẩm'),ten),H('label',{class:'fl'},H('span',{},'Dòng hàng'),dg),nut('Thêm',them,'btn pri')),
  ls.length?H('div',{class:'bang'},ls.map(p=>{const a=mine(MD).filter(m=>m.ma===p.ma);return H('div',{},H('b',{},p.ma),H('span',{},p.ten||'(chưa đặt tên)'),H('span',{class:'note'},a.length+' ảnh, '+a.filter(m=>m.trangThai==='da-duyet').length+' đã duyệt'),nut('Làm ảnh',()=>{S.ma=p.ma;go('anh')},'btn sm ghost'),xoaNut(async()=>{await db.doc('sp/'+p.id).delete();if(b&&p.ten){b.products=b.products.filter(x=>x!==p.ten);await Z.saveBranches()}}))})):H('div',{class:'trong'},'Chưa có sản phẩm có mã.'),
  b&&b.products.some(t=>!ls.some(p=>p.ten===t))?H('p',{class:'note'},'Tên có trong hồ sơ nhánh nhưng chưa có mã: '+b.products.filter(t=>!ls.some(p=>p.ten===t)).join(', ')):null)}
const LOAI=[['thatma','Ảnh hàng thật'],['nen','Ảnh nền'],['dang','Dáng, góc máy'],['mat','Người mẫu AI'],['phoi','Phối đồ'],['loi','Lỗi cần tránh']];
function kAnh(){const ps=mine(SP),lm=LOAI.some(x=>x[0]===S.lm)?S.lm:'thatma',ls=mine(MU).filter(m=>m.loai===lm).sort((a,b)=>b.tao-a.tao),D=kAnh.d=kAnh.d||{nh:'Chung',ma:'',ghi:''};
 const nap=async fs=>{let n=0,hong=0;for(const f of fs){let b;try{b=await thuNho(f,2400)}catch(e){hong++;continue}toast('Đang nạp '+(n+1)+'/'+fs.length);const a=await assets.upload(b),id=rid();if(await put('mau',id,{id,shop:S.shop,loai:lm,nhom:D.nh,ma:lm==='thatma'?D.ma:'',ghi:D.ghi.trim(),assetId:a.id,tao:Date.now()}))n++}D.ghi='';toast('Đã nạp '+n+' ảnh'+(hong?', '+hong+' file không đọc được':''));setTimeout(Z.render,60)};
 const inp=H('input',{type:'file',accept:'image/*,.heic,.heif',multiple:true,onchange:e=>nap([...e.target.files])}),tha=H('label',{class:'tha nho'},inp,H('b',{},'Thả ảnh vào đây hoặc bấm để chọn'));tha.addEventListener('dragover',e=>e.preventDefault());tha.addEventListener('drop',e=>{e.preventDefault();nap([...e.dataTransfer.files])});
 const gh=H('input',{class:'in',value:D.ghi,placeholder:lm==='loi'?'Lỗi gì, để đưa vào lệnh cấm':'Nền gì, ánh sáng gì',oninput:e=>D.ghi=e.target.value});
 return H('div',{},H('p',{class:'s'},'Ảnh để AI bám theo khi tạo ảnh mới. Chỉ nạp ảnh của shop hoặc ảnh nhà cung cấp cho phép dùng.'),H('div',{class:'chips',style:'margin-bottom:14px'},LOAI.map(([k,n])=>nut(n+' ('+mine(MU).filter(m=>m.loai===k).length+')',()=>{S.lm=k;Z.render()},'chip'+(k===lm?' on':'')))),
  H('div',{class:'card'},H('div',{class:'fgrid'},H('label',{class:'fl'},H('span',{},'Nhóm sản phẩm'),H('select',{class:'in',onchange:e=>D.nh=e.target.value},NHOM.map(x=>H('option',{selected:x===D.nh},x)))),lm==='thatma'?H('label',{class:'fl'},H('span',{},'Sản phẩm'),H('select',{class:'in',onchange:e=>D.ma=e.target.value},H('option',{value:''},'Chọn mã'),ps.map(p=>H('option',{value:p.ma,selected:p.ma===D.ma},p.ma+' '+p.ten)))):null,H('label',{class:'fl'},H('span',{},'Ghi chú'),gh)),tha),
  ls.length?H('div',{class:'luoi'},ls.map(m=>H('figure',{},H('img',{src:'/_blob/'+m.assetId,alt:m.ghi||m.nhom,loading:'lazy'}),H('figcaption',{},H('b',{},m.nhom+(m.ma?', '+m.ma:'')),m.ghi?H('span',{class:'note'},m.ghi):null,xoaNut(()=>db.doc('mau/'+m.id).delete()))))):null)}
function kPhong(){const pc=BT.ds().PC.filter(p=>p.shop===S.shop&&p.kieu==='huong-dan').sort((a,b)=>b.tao-a.tao),D=kPhong.d=kPhong.d||{ten:'',ghi:'',id:''};
 const t=H('input',{class:'in',value:D.ten,placeholder:'Cách chỉnh da của anh',oninput:e=>D.ten=e.target.value}),g=H('textarea',{class:'in',rows:5,placeholder:'1. Da chỉ mịn 30, giữ chi tiết. 2. Nền be, không trắng gắt. 3. Màu vải đúng hàng thật.',oninput:e=>D.ghi=e.target.value});g.value=D.ghi;
 const luu=async()=>{if(!D.ten.trim()||!D.ghi.trim())return toast('Điền tên và nội dung hướng dẫn');const id=D.id||rid();if(await put('pc',id,{id,shop:S.shop,kieu:'huong-dan',mo:'ca',ten:D.ten.trim(),ghi:D.ghi.trim(),link:'',anh:[],hoc:null,tt:'moi',em:'',tao:Date.now()})){kPhong.d=null;toast('Đã lưu hướng dẫn');setTimeout(Z.render,60)}};
 const d=H('div',{});d.innerHTML=Z.soStyle();
 return H('div',{},H('p',{class:'s'},'Dạy một lần, dùng cho cả ảnh, video và bài viết của nhánh.'),H('section',{class:'card',style:'margin-bottom:14px'},H('h3',{class:'h3'},'Hướng dẫn của anh'),H('label',{class:'fl'},H('span',{},'Tên'),t),H('label',{class:'fl',style:'margin:10px 0'},H('span',{},'Các bước và điều anh muốn'),g),nut(D.id?'Lưu thay đổi':'Lưu hướng dẫn',luu,'btn pri'),
   pc.length?H('div',{class:'bang'},pc.map(p=>H('div',{},H('b',{},p.ten),H('span',{class:'gh'},p.ghi),nut('Sửa',()=>{kPhong.d={ten:p.ten,ghi:p.ghi,id:p.id};Z.render();$('#main').scrollTop=0},'btn sm ghost'),xoaNut(()=>db.doc('pc/'+p.id).delete())))):null),d)}
// Ảnh mẫu nạp ở mục Phong cách: video học nhịp và màu, đồng thời tạo filter cùng tên trong phần Ảnh
async function hocMau(r){const ss=[],anh=[];for(const f of r.files.filter(f=>f.type!=='video')){const b=await IDB.get('blobs',f.blobId);if(!b)continue;const i=await createImageBitmap(b.blob),k=Math.min(1,1000/Math.max(i.width,i.height));ss.push(MA.stats(MA.copy(i,i.width*k,i.height*k)));anh.push(f.blobId)}
 if(!ss.length)return;const tb=k=>[0,1,2].map(j=>+(ss.reduce((s,q)=>s+q[k][j],0)/ss.length).toFixed(4));for(const s of r.branch?[r.branch]:ST.branches.map(b=>b.id)){const id='r'+r.id+'-'+s;await put('pc',id,{id,shop:s,kieu:'anh-mau',mo:'ca',ten:r.name,ghi:r.note||'',link:'',anh,hoc:{m:tb('m'),s:tb('s')},tt:'da-hoc',em:'',tao:Date.now()})}}
async function quenMau(id){for(const p of await XA.doc('pc'))if(p.id.startsWith('r'+id+'-'))await db.doc('pc/'+p.id).delete()}

/* ---------- Cài đặt: cài app, thư mục Drive, chuyển máy ---------- */
let moiCai=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();moiCai=e;if(ST.view==='caidat')Z.render()});
function vCai(){const tm=H('div',{class:'row'},H('span',{class:'note'},'Đang kiểm tra…')),app=matchMedia('(display-mode: standalone)').matches;
 XA.TM.lay().then(g=>tm.replaceChildren(...(!XA.TM.co?[H('span',{class:'note'},'Trình duyệt này không cho ghi thẳng vào thư mục. Dùng Chrome hoặc Edge trên máy tính.')]:[H('span',{},g?'Đang nối: '+g.name:'Chưa nối thư mục'),nut(g?'Đổi thư mục':'Chọn thư mục',async()=>{try{await XA.TM.dat(await showDirectoryPicker({mode:'readwrite'}));Z.render()}catch(e){}},g?'btn sm ghost':'btn sm pri'),g?nut('Bỏ nối',async()=>{await XA.TM.dat(null);Z.render()},'btn sm ghost'):null].filter(Boolean))));
 return H('div',{class:'icard'},H('div',{},H('h3',{},'Cài thành ứng dụng'),H('p',{class:'note'},app?'Studio đang chạy như một ứng dụng.':'Mở từ màn hình máy tính hoặc điện thoại, không cần vào trình duyệt.'),app?null:moiCai?nut('Cài Studio ND94',async()=>{moiCai.prompt();moiCai=null},'btn pri'):H('p',{class:'note'},'Máy tính: bấm biểu tượng cài đặt ở cuối thanh địa chỉ Chrome hoặc Edge. iPhone: Safari, Chia sẻ, Thêm vào Màn hình chính.')),
  H('div',{},H('h3',{},'Thư mục Drive của '+(cur()?.name||'nhánh')),H('p',{class:'note'},'Chọn thư mục cửa hàng trong Google Drive trên máy. Studio tự lưu bản chỉnh vào “Ảnh chỉnh sửa”, bản duyệt vào “Ảnh duyệt” và “Video duyệt”.'),tm),
  H('div',{},H('h3',{},'Chuyển ảnh sang máy khác'),H('p',{class:'note'},'Ảnh và ghi chú duyệt nằm trong trình duyệt của máy này. Xuất gói rồi nạp ở máy kia.'),H('div',{class:'row'},nut('Xuất gói ảnh',xuatGoi,'btn sm ghost'),napGoi())))}

/* ---------- đăng ký ---------- */
Object.assign(Z.V,{home:vHome,anh:()=>BT.tab(),taoanh:vTaoAnh,duyet:vDuyet,'kho/sp':kSp,'kho/anh':kAnh,'kho/phongcach':kPhong,caidat:vCai});
Object.assign(Z.HK,{dongBo,theVideo,phim,hocMau,quenMau});
addEventListener('xa-xong',e=>{loc='cho-duyet';hien='';go('duyet/anh');toast('Đã đưa '+e.detail+' ảnh sang mục Duyệt')});
const nghe=(c,f)=>db.collection(c).onSnapshot(s=>{f(s.docs.map(x=>x.data()));dongBo();const a=document.activeElement;if(['home','duyet'].includes(ST.view)&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))&&!$('#modal').classList.contains('on'))Z.render()});
nghe('sp',l=>SP=l);nghe('media',l=>MD=l);nghe('mau',l=>MU=l);BT.sub();
window.__luong={AI,themAnhAI,cauLenh,xuatGoi,docGoi,nhanFile,dem};
})();

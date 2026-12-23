/* Đọc ảnh HEIC/HEIF của iPhone: trả về file JPG. File khác giữ nguyên. Bộ đọc (3 MB) chỉ tải khi gặp ảnh HEIC đầu tiên. */
(()=>{const goc=new URL('.',document.currentScript.src).href;let nap;
const tai=()=>nap||(nap=new Promise((ok,ko)=>{const s=document.createElement('script');s.src=goc+'heic-to.js';s.onload=()=>ok(window.HeicTo);s.onerror=()=>{nap=null;s.remove();ko(new Error('chưa tải được bộ đọc HEIC, kiểm tra mạng'))};document.head.append(s)}));
async function laHeic(f){if(/\.hei[cf]s?$/i.test(f.name||'')||/hei[cf]/i.test(f.type||''))return true;if(/^(video|audio)\//.test(f.type||''))return false;const s=new TextDecoder('latin1').decode(await f.slice(0,32).arrayBuffer());return s.slice(4,8)==='ftyp'&&/hei[cxms]|hev[cx]|mif1|msf1/.test(s.slice(8))}
window.heicJpg=async f=>{if(!f||!await laHeic(f))return f;const ten=(f.name||'anh').replace(/\.[^.]+$/,'')+'.jpg';let b;
 try{const i=await createImageBitmap(f,{imageOrientation:'from-image'}),c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);i.close();b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92))}catch(e){}
 if(!b){const m=await tai();b=await(m.heicTo||m)({blob:f,type:'image/jpeg',quality:.92})}
 return new File([b],ten,{type:'image/jpeg'})};
window.heicJpg.la=laHeic})();

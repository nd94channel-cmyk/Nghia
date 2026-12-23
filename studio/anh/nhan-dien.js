// Nhận diện bằng MediaPipe của Google (Apache 2.0), chạy trong trình duyệt, ảnh không gửi đi đâu.
// Chỉ nạp khi dùng lần đầu. Mô hình nằm trong thư mục ../vendor/mediapipe/.
const ND=(()=>{
const C=new URL("../vendor/mediapipe/",location.href).href,F=[[C+"vision_wasm_internal.wasm",9574032],[C+"face_landmarker.task",3758596],[C+"selfie_multiclass_256x256.tflite",16371837]],TONG=F.reduce((s,f)=>s+f[1],0);
let p,mat,seg;
function nap(bao){return p||(p=(async()=>{let n=0;const tai=async([u])=>{const r=await fetch(u);if(!r.ok)throw new Error("mã "+r.status);const d=r.body.getReader(),k=[];for(;;){const{done,value}=await d.read();if(done)break;k.push(value);n+=value.length;bao?.("Đang nạp bộ nhận diện, chỉ lần đầu: "+Math.min(99,Math.round(n/TONG*100))+"%")}return new Uint8Array(await new Blob(k).arrayBuffer())};
  const[w,a,b]=await Promise.all(F.map(tai)),m=await import(C+"vision_bundle.mjs"),fs={wasmLoaderPath:C+"vision_wasm_internal.js",wasmBinaryPath:URL.createObjectURL(new Blob([w],{type:"application/wasm"}))};
  mat=await m.FaceLandmarker.createFromOptions(fs,{baseOptions:{modelAssetBuffer:a},runningMode:"IMAGE",numFaces:6,minFaceDetectionConfidence:.4});
  seg=await m.ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetBuffer:b},runningMode:"IMAGE",outputConfidenceMasks:true,outputCategoryMask:false})})().catch(e=>{p=null;throw new Error("chưa nạp được bộ nhận diện ("+(e.message||e)+")")}))}
const anh=o=>{const s=Math.min(1,1280/Math.max(o.base.width,o.base.height));return MA.copy(MA.render(o,o.base.width*s,o.base.height*s,true))};
// Trả về danh sách mặt, mỗi mặt 478 điểm theo tỉ lệ 0..1. Mặt nhỏ thì phóng vùng người lên dò lại.
async function tim(o,bao){await nap(bao);const c=anh(o);let f=mat.detect(c).faceLandmarks.map(l=>l.map(q=>[q.x,q.y]));if(!f.length){const v=chay(c),W=v.w,H=v.h;let x0=W,x1=0,y0=H,y1=0;for(let i=0;i<W*H;i++)if(v.m[3][i]>.5){const x=i%W,y=i/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(x1>x0&&y1>y0){const r=Math.max((x1-x0)/W*c.width,(y1-y0)/H*c.height)*1.3,X=(x0+x1)/2/W*c.width-r,Y=(y0+y1)/2/H*c.height-r,k=MA.mk(640,640);k.getContext("2d").drawImage(c,X,Y,2*r,2*r,0,0,640,640);f=mat.detect(k).faceLandmarks.map(l=>l.map(q=>[(X+q.x*2*r)/c.width,(Y+q.y*2*r)/c.height]))}}return f}
function chay(c){const r=seg.segment(c),m=r.confidenceMasks.map(x=>x.getAsFloat32Array().slice()),w=r.confidenceMasks[0].width,h=r.confidenceMasks[0].height;r.confidenceMasks.forEach(x=>x.close());return{m,w,h}}
// Phóng một mặt nạ nhỏ về cỡ W x H, có thể chỉ phủ một ô của ảnh
function phong(a,w,h,W,H,x0=0,y0=0,x1=W,y1=H){const o=new Float32Array(W*H),kx=w/(x1-x0),ky=h/(y1-y0);for(let y=Math.max(0,Math.floor(y0));y<Math.min(H,y1);y++){const v=Math.min(h-1.001,Math.max(0,(y+.5-y0)*ky-.5)),j=v|0,b=v-j;for(let x=Math.max(0,Math.floor(x0));x<Math.min(W,x1);x++){const u=Math.min(w-1.001,Math.max(0,(x+.5-x0)*kx-.5)),i=u|0,t=u-i,q=j*w+i;o[y*W+x]=(a[q]*(1-t)+a[q+1]*t)*(1-b)+(a[q+w]*(1-t)+a[q+w+1]*t)*b}}return o}
// Lọc có dẫn hướng: cho viền mặt nạ bám theo viền thật trong ảnh
function bam(p1,I,W,H,r,eps){const B=a=>MA.box(a,W,H,r),n=W*H,mul=(a,b)=>{const o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=a[i]*b[i];return o},mI=B(I),mp=B(p1),cI=B(mul(I,I)),cp=B(mul(I,p1)),a=new Float32Array(n),b=new Float32Array(n);for(let i=0;i<n;i++){a[i]=(cp[i]-mI[i]*mp[i])/(cI[i]-mI[i]*mI[i]+eps);b[i]=mp[i]-a[i]*mI[i]}const A=B(a),D=B(b);for(let i=0;i<n;i++)a[i]=A[i]*I[i]+D[i];return a}
// Vùng người: nen, toc, da, vai (0..1) ở cỡ W x H của mặt nạ app
async function vung(o,bao){await nap(bao);const c=anh(o),M=MA.mask(o,4),W=M.width,H=M.height,v=chay(c);let cat=[0,0,W,H],r=v;
  let x0=v.w,x1=0,y0=v.h,y1=0,n=0;for(let i=0;i<v.w*v.h;i++)if(v.m[0][i]<.5){n++;const x=i%v.w,y=i/v.w|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const nguoi=n/(v.w*v.h);if(nguoi<.015)return{nguoi};
  // người chiếm ít khung thì chạy lại trên phần cắt sát người để viền sắc hơn
  const a=Math.max(0,x0/v.w-.06),b=Math.max(0,y0/v.h-.06),e=Math.min(1,(x1+1)/v.w+.06),f=Math.min(1,(y1+1)/v.h+.06);if((e-a)*(f-b)<.75){const k=MA.mk((e-a)*c.width,(f-b)*c.height);k.getContext("2d").drawImage(c,-a*c.width,-b*c.height);r=chay(k);cat=[a*W,b*H,e*W,f*H]}
  const d=MA.copy(c,W,H).getContext("2d").getImageData(0,0,W,H).data,I=new Float32Array(W*H);for(let i=0;i<I.length;i++)I[i]=(.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2])/255;
  const tr=new Float32Array(r.m[0].length),dd=new Float32Array(tr.length);for(let i=0;i<tr.length;i++){tr[i]=1-r.m[0][i];dd[i]=Math.min(1,r.m[2][i]+r.m[3][i])}
  const R=Math.max(3,Math.round(Math.max(W,H)/110)),go=(q,s=1.25)=>{const t=bam(phong(q,r.w,r.h,W,H,...cat),I,W,H,R,.0015);for(let i=0;i<t.length;i++)t[i]=Math.min(1,Math.max(0,(t[i]-.5)*s+.5))*255;return t};
  let sk=0;for(let i=0;i<v.m[2].length;i++)sk+=v.m[2][i]+v.m[3][i]>.5;
  return{nguoi,coDa:sk/(v.w*v.h)>.003,tren:don(go(tr,1.7),W,H),toc:go(r.m[1]),da:go(dd),ao:go(r.m[4],1.6)}}
// Bỏ mảnh rời nhỏ hơn 12% mảnh lớn nhất (chai nước, sách, đồ trang trí)
function don(a,W,H){const id=new Int32Array(W*H),sz=[0];for(let i=0;i<W*H;i++){if(id[i]||a[i]<70)continue;const k=sz.length,st=[i];id[i]=k;let n=0;while(st.length){const j=st.pop(),x=j%W;n++;for(const q of[x?j-1:-1,x<W-1?j+1:-1,j-W,j+W])if(q>=0&&q<W*H&&!id[q]&&a[q]>=70){id[q]=k;st.push(q)}}sz.push(n)}const mx=Math.max(...sz),keep=new Float32Array(W*H);for(let i=0;i<W*H;i++)keep[i]=id[i]&&sz[id[i]]>=mx*.12?1:0;const g=MA.box(keep,W,H,3);for(let i=0;i<W*H;i++)a[i]*=Math.min(1,g[i]*3);return a}
return{nap,tim,vung}})();

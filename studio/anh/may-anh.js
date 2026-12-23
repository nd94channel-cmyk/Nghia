// Bộ máy xử lý ảnh của app Chỉnh ảnh: WebGL2, chạy hoàn toàn trong trình duyệt.
const MA=(()=>{
const LK=["ex","co","hi","sh","wh","bl","te","ti","sa","vi","fa"];
const mk=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const copy=(s,w=s.width,h=s.height)=>{const c=mk(w,h),x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(s,0,0,c.width,c.height);return c};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);

const VS=`#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const HEAD=`#version 300 es
precision highp float;in vec2 u;out vec4 o;
const vec3 W=vec3(.2126,.7152,.0722);
float L(vec3 c){return dot(c,W);}
`;
const LOOK=`
uniform float k[11];uniform vec3 sc,hc;
vec3 look(vec3 c){
 c*=exp2(k[0]*1.5);
 c*=vec3(1.+.2*k[6]+.07*k[7],1.+.03*k[6]-.09*k[7],1.-.22*k[6]+.07*k[7]);
 float l=clamp(L(c),0.,1.);
 c*=1.+k[3]*1.1*pow(1.-l,2.5);
 float hm=smoothstep(.45,1.,l);c+=k[2]*hm*(k[2]>0.?(1.-c)*.8:c*.4);
 c+=k[4]*.25*l*l;c+=k[5]*.18*(1.-l)*(1.-l);
 c=clamp(c,0.,1.);
 vec3 s=c*c*(3.-2.*c);c=k[1]>=0.?mix(c,s,k[1]):mix(c,vec3(.5)+(c-.5)*.45,-k[1]);
 l=L(c);c+=sc*(1.-l)*(1.-l)+hc*l*l;
 l=L(c);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));
 c=mix(vec3(l),c,max(0.,1.+k[8]+k[9]*(1.-clamp((mx-mn)*1.4,0.,1.))));
 c=mix(c,c*.8+.13,k[10]);
 return clamp(c,0.,1.);}
`;
const FS={
warp:HEAD+`uniform sampler2D s,d;uniform float on;void main(){vec2 v=u;if(on>.5)v+=texture(d,u).xy;o=vec4(texture(s,clamp(v,0.,1.)).rgb,1.);}`,
copy:HEAD+`uniform sampler2D s;void main(){o=texture(s,u);}`,
blur:HEAD+`uniform sampler2D s;uniform vec2 d;void main(){vec4 a=vec4(0.);float w=0.;for(int i=-6;i<=6;i++){float f=float(i),g=exp(-f*f/14.);a+=texture(s,u+d*f)*g;w+=g;}o=a/w;}`,
bil:HEAD+`uniform sampler2D s;uniform vec2 d;void main(){vec3 c=texture(s,u).rgb,a=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float f=float(i);vec3 t=texture(s,u+d*f).rgb;vec3 e=t-c;float g=exp(-f*f/22.-dot(e,e)*55.);a+=t*g;w+=g;}o=vec4(a/w,1.);}`,
beau:HEAD+LOOK+`
uniform sampler2D s,sm,bl,m1,m2,m3,m4,lut;
uniform float ks,da[8],tr[8],cl,tx,dh,uh,ul,rl,rs,rd,hs;uniform vec3 cLip,cBl,cSh,cHair,cRe,hsl[8];uniform float ph;
vec3 r2h(vec3 c){float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b)),d=a-b,h=0.;if(d>1e-4){if(a==c.r)h=mod((c.g-c.b)/d,6.);else if(a==c.g)h=(c.b-c.r)/d+2.;else h=(c.r-c.g)/d+4.;}return vec3(h*60.,a>0.?d/a:0.,a);}
vec3 h2r(vec3 h){vec3 k3=mod(vec3(5.,3.,1.)+h.x/60.,6.);return h.z-h.z*h.y*clamp(min(k3,4.-k3),0.,1.);}
float skin(vec3 c){float cb=.5-.1687*c.r-.3313*c.g+.5*c.b,cr=.5+.5*c.r-.4187*c.g-.0813*c.b;
 return smoothstep(.27,.33,cb)*(1.-smoothstep(.49,.52,cb))*smoothstep(.515,.55,cr)*(1.-smoothstep(.66,.72,cr))*smoothstep(.12,.3,L(c));}
void main(){
 vec3 c=texture(s,u).rgb,m=texture(sm,u).rgb,b=texture(bl,u).rgb;
 vec4 a1=texture(m1,u),a2=texture(m2,u),a3=texture(m3,u),a4=texture(m4,u);
 float sk=(ks>.5?a4.b*(.45+.55*skin(mix(c,b,.5))):skin(mix(c,b,.5)))*(1.-a4.r);
 float am=clamp(sk*da[0]+a2.b,0.,1.);
 c=mix(c,m+(c-m)*(.1+da[1]*.6),am);
 float l=L(c),lb=L(b);
 c=mix(c,l*b/max(lb,.05),sk*da[2]*.6);
 c=mix(c,c+(1.-c)*c*.9,sk*da[3]);
 c+=vec3(.07,.0,.018)*sk*da[4];
 float sp=smoothstep(.72,.95,l)*sk;c=mix(c,mix(c,b,.75),sp*da[5]);
 l=L(c);
 if(tr[0]>0.){vec3 t=cLip*(.38+l*1.25);t+=smoothstep(.62,.95,l)*.3;c=mix(c,clamp(t,0.,1.),a1.r*tr[0]*.8);}
 c=mix(c,c*mix(vec3(1.),cBl*1.18,.42),a1.g*tr[1]);
 c=mix(c,c*mix(vec3(1.),cSh*1.1,.85),a1.b*tr[2]);
 c=mix(c,clamp((c-.45)*1.2+.55,0.,1.),a3.r*tr[3]);
 vec3 th=mix(vec3(L(c)),c,.35);c=mix(c,th+(1.-th)*.18,a3.g*tr[4]);
 c=mix(c,c+max(vec3(0.),b*1.06-c)*.8+.03,a3.b*tr[5]);
 l=L(c);
 c=mix(c,clamp(mix(cHair*(l*1.9+.05),vec3(l),.12)+smoothstep(.6,1.,l)*.2,0.,1.),a4.g*hs);
 if(rs>0.){float r=l/max(rl,.08);vec3 t=cRe*mix(1.,r,1.)*(1.+rd);t+=max(0.,r-1.35)*.2;c=mix(c,clamp(t,0.,1.),a2.r*rs);}
 float mid=1.-abs(L(c)*2.-1.);
 c+=(L(c)-lb)*cl*.9*(.35+.65*mid);
 c+=(c-m)*tx*1.6;
 if(dh!=0.){float mnc=min(b.r,min(b.g,b.b));float t=1.-dh*.75*mnc;c=(c-1.)/max(t,.25)+1.;}
 c=look(clamp(c,0.,1.));
 if(uh>.5){vec3 h=r2h(c);float dhh=0.,ds=0.,dl=0.,wt=0.;float ce[8]=float[8](0.,30.,60.,120.,180.,225.,275.,320.);
  for(int i=0;i<8;i++){float q=abs(h.x-ce[i]);q=min(q,360.-q);float w=pow(max(0.,1.-q/48.),1.5);dhh+=hsl[i].x*w;ds+=hsl[i].y*w;dl+=hsl[i].z*w;wt+=w;}
  float n=smoothstep(.03,.16,h.y);wt=max(wt,.6);h.x=mod(h.x+dhh/wt*30.*n+360.,360.);h.y=clamp(h.y*(1.+ds/wt),0.,1.);vec3 t=h2r(h);c=clamp(t*(1.+dl/wt*.6*n),0.,1.);}
 if(ul>.5)c=vec3(texture(lut,vec2(c.r*.996+.002,.5)).r,texture(lut,vec2(c.g*.996+.002,.5)).g,texture(lut,vec2(c.b*.996+.002,.5)).b);
 o=vec4(c,1.);}`,
lop:HEAD+LOOK+`
uniform sampler2D s;uniform float st;uniform int md,kind;uniform vec3 A,B,R;
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 gam(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec3 ok(vec3 c){c=lin(c);vec3 q=pow(max(vec3(dot(c,vec3(.4122214708,.5363325363,.0514459929)),dot(c,vec3(.2119034982,.6806995451,.1073969566)),dot(c,vec3(.0883024619,.2817188376,.6299787005))),0.),vec3(1./3.));
 return vec3(dot(q,vec3(.2104542553,.793617785,-.0040720468)),dot(q,vec3(1.9779984951,-2.428592205,.4505937099)),dot(q,vec3(.0259040371,.7827717662,-.808675766)));}
vec3 rg(vec3 q){vec3 l=vec3(q.x+.3963377774*q.y+.2158037573*q.z,q.x-.1055613458*q.y-.0638541728*q.z,q.x-.0894841775*q.y-1.291485548*q.z);l=l*l*l;
 return gam(vec3(dot(l,vec3(4.0767416621,-3.3077115913,.2309699292)),dot(l,vec3(-1.2684380046,2.6097574011,-.3413193965)),dot(l,vec3(-.0041960863,-.7034186147,1.707614701))));}
void main(){vec3 c=texture(s,u).rgb,t;
 if(kind==1)t=clamp(rg((ok(c)-A)*R+B),0.,1.);else t=look(c);
 if(md==1)t=c*t;else if(md==2)t=1.-(1.-c)*(1.-t);else if(md==3)t=mix(2.*c*t,1.-2.*(1.-c)*(1.-t),step(.5,c));else if(md==4)t=(1.-2.*t)*c*c+2.*t*c;
 o=vec4(mix(c,clamp(t,0.,1.),st),1.);}`,
fin:HEAD+`
uniform sampler2D s,bb,m2,mb,bi;uniform vec2 px;uniform float e[8],asp,sd,ba;uniform int bg,bk;uniform vec3 c1,c2,fo,lk;uniform vec2 cv;
float rnd(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 vec3 c;if(e[6]>0.){vec2 v=(u-.5)*e[6]*.012;c=vec3(texture(s,u+v).r,texture(s,u).g,texture(s,u-v).b);}else c=texture(s,u).rgb;
 float sub=texture(m2,u).g;
 if(e[0]>0.){vec3 n=(texture(s,u+vec2(px.x,0.)).rgb+texture(s,u-vec2(px.x,0.)).rgb+texture(s,u+vec2(0.,px.y)).rgb+texture(s,u-vec2(0.,px.y)).rgb)*.25;c+=clamp((c-n)*e[0]*2.2,-.18,.18);}
 vec3 b=texture(bb,u).rgb;
 if(bk==1)c=mix(c,b,1.-sub);
 if(bk==2){vec2 q=(u-fo.xy)*vec2(asp,1.);c=mix(c,b,smoothstep(fo.z*.6,fo.z*1.25,length(q)));}
 if(bk==3)c=mix(c,b,smoothstep(fo.z*.35,fo.z*.9,abs(u.y-fo.y)));
 if(e[1]>0.)c=mix(c,1.-(1.-c)*(1.-b*b),e[1]*.75);
 float a=1.;
 if(bg>0){float g=smoothstep(.12,.88,sub);vec3 q=c1;if(bg==2)q=mix(c2,c1,u.y);if(bg==3)q=texture(bi,(u-.5)*cv+.5).rgb;if(bg==4)q=b;
  q*=1.-sd*.5*texture(mb,u+vec2(-.012,.022)).g;if(bg==5){a=g;}else c=mix(q,c,g);}
 vec2 v=(u-.5);float vg=smoothstep(.28,.8,length(v*vec2(1.,1.)*1.15));c=e[2]>=0.?c*(1.-vg*e[2]*.85):c+(1.-c)*vg*-e[2];
 if(e[3]>0.){float n=rnd(floor(u/px/e[4]))-.5;c+=n*e[3]*.28*(1.-.6*L(c));}
 if(e[5]>0.){float q=smoothstep(.95,0.,length((u-lk.xy)*vec2(1.,.8)));vec3 w=mix(vec3(1.,.38,.12),vec3(1.,.8,.45),q);if(lk.z>.5)w=mix(vec3(.95,.25,.55),vec3(.45,.6,1.),u.x);c=1.-(1.-c)*(1.-w*q*q*e[5]*.85);}
 c=clamp(c,0.,1.);o=vec4(c*a,a);}`};

let gl,cv,PR={},FB={},SL={},ready=false,err="";
function init(){
  if(ready)return true;
  cv=mk(4,4);gl=cv.getContext("webgl2",{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});
  if(!gl){err="Trình duyệt này chưa bật WebGL2, không chỉnh ảnh được.";return false}
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();ready=false;PR={};FB={};SL={}});
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  for(const[n,f]of Object.entries(FS)){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,"p");gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(n+": "+gl.getProgramInfoLog(p));PR[n]={p,l:{}}}
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  ready=true;return true;
}
const par=()=>{for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)};
// Ô texture đầu vào: chỉ nạp lại khi canvas hoặc phiên bản (_v) đổi.
function slot(n,src){let s=SL[n];if(!s)s=SL[n]={t:gl.createTexture()};if(s.src===src&&s.v===src._v)return s.t;gl.bindTexture(gl.TEXTURE_2D,s.t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  if(src.f){gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,src.n,src.n,0,gl.RG,gl.FLOAT,src.f)}
  else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
  par();s.src=src;s.v=src._v;return s.t}
function fb(n,w,h){let f=FB[n];if(f&&f.w===w&&f.h===h)return f;if(!f)f=FB[n]={t:gl.createTexture(),f:gl.createFramebuffer()};f.w=w;f.h=h;gl.bindTexture(gl.TEXTURE_2D,f.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);par();gl.bindFramebuffer(gl.FRAMEBUFFER,f.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,f.t,0);return f}
function run(n,to,tex,un={}){const q=PR[n];gl.useProgram(q.p);const lo=k=>k in q.l?q.l[k]:(q.l[k]=gl.getUniformLocation(q.p,k));let i=0;
  for(const[k,t]of Object.entries(tex)){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(lo(k),i++)}
  for(const[k,v]of Object.entries(un)){const l=lo(k);if(l==null)continue;if(k==="md"||k==="kind"||k==="bg"||k==="bk")gl.uniform1i(l,v);else if(typeof v==="number")gl.uniform1f(l,v);else if(k==="hsl")gl.uniform3fv(l,v);else if(v.length===2)gl.uniform2fv(l,v);else if(v.length===3)gl.uniform3fv(l,v);else gl.uniform1fv(l,v)}
  gl.activeTexture(gl.TEXTURE0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,to?to.w:cv.width,to?to.h:cv.height);gl.drawArrays(gl.TRIANGLES,0,3);return to&&to.t}
// Làm nhoè: r là bán kính theo tỉ lệ cạnh dài
function blurOf(n,t,w,h,r,prog="blur",div=4){const W=Math.max(8,Math.round(w/div)),H=Math.max(8,Math.round(h/div)),a=fb(n+"a",W,H),b=fb(n+"b",W,H),m=Math.max(w,h);run("copy",a,{s:t});
  for(const q of r>.02?[1,.45]:[1]){const d=r*m/6*q;run(prog,b,{s:a.t},{d:[d/w,0]});run(prog,a,{s:b.t},{d:[0,d/h]})}return a.t}
const lkU=(p={})=>({k:LK.map(x=>p[x]||0),sc:p.sc||[0,0,0],hc:p.hc||[0,0,0]});

const DEF=()=>({da:{min:0,ct:.4,deu:0,trang:0,hong:0,dau:0},tr:{son:0,ma:0,mat:0,sangmat:0,rang:0,tham:0,cs:"#b8323e",cm:"#f08c8c",ch:"#a9745a"},toc:{m:0,c:"#6b3a22"},re:{m:0,c:"#c04a5a",d:0},
 adj:{},cl:0,tx:0,dh:0,hsl:Array.from({length:8},()=>[0,0,0]),cv:null,lop:[],hu:{net:0,glow:0,vig:0,hat:0,co:1.5,leak:0,lk:0,ca:0},bk:{m:0,r:.4,x:.5,y:.5,s:.28},
 nen:{m:0,c1:"#ffffff",c2:"#e9dfd3",bong:0,anh:null},kh:{t:"goc",f:"vua",c:"#ffffff",v:"",vd:.04,vc:"#ffffff"},vat:[]});

function curveLut(cv){const o=new Uint8Array(1024),one=pts=>{const a=new Float32Array(256);if(!pts||pts.length<2)return a.map((_,i)=>i/255);const p=[...pts].sort((x,y)=>x[0]-y[0]),n=p.length,d=[],m=[];
  for(let i=0;i<n-1;i++)d[i]=(p[i+1][1]-p[i][1])/Math.max(1e-4,p[i+1][0]-p[i][0]);m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  for(let i=0;i<256;i++){const x=i/255;let j=0;while(j<n-2&&x>p[j+1][0])j++;if(x<=p[0][0]){a[i]=p[0][1];continue}if(x>=p[n-1][0]){a[i]=p[n-1][1];continue}const h=p[j+1][0]-p[j][0],t=(x-p[j][0])/h,t2=t*t,t3=t2*t;a[i]=clamp((2*t3-3*t2+1)*p[j][1]+(t3-2*t2+t)*h*m[j]+(-2*t3+3*t2)*p[j+1][1]+(t3-t2)*h*m[j+1])}return a};
  const M=one(cv.l),R=one(cv.r),G=one(cv.g),B=one(cv.b);for(let i=0;i<256;i++){const f=c=>Math.round(clamp(c[Math.round(M[i]*255)])*255);o[i*4]=f(R);o[i*4+1]=f(G);o[i*4+2]=f(B);o[i*4+3]=255}
  const c=mk(256,1),x=c.getContext("2d");x.putImageData(new ImageData(new Uint8ClampedArray(o),256,1),0,0);return{c,one}}

// Thống kê màu (OKLab) để học màu từ ảnh mẫu
const oklab=(r,g,b)=>{const f=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4;r=f(r);g=f(g);b=f(b);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
function stats(src){const c=copy(src,96,96),d=c.getContext("2d").getImageData(0,0,96,96).data,m=[0,0,0],v=[0,0,0],a=[];for(let i=0;i<d.length;i+=4){const q=oklab(d[i]/255,d[i+1]/255,d[i+2]/255);a.push(q);q.forEach((x,j)=>m[j]+=x)}m.forEach((x,j)=>m[j]=x/a.length);for(const q of a)q.forEach((x,j)=>v[j]+=(x-m[j])**2);return{m:m.map(x=>+x.toFixed(4)),s:v.map(x=>+Math.sqrt(x/a.length).toFixed(4))}}

let lutK="",lutC,black,green;
const HUE=["Đỏ","Cam","Vàng","Lục","Lam nhạt","Lam","Tím","Hồng"];
// Vẽ ảnh đã chỉnh ra canvas GL cỡ w x h. tho=true: chỉ áp nắn hình.
function render(im,w,h,tho){
  if(!init())throw new Error(err);w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));
  const P=im.P;cv.width=w;cv.height=h;black=black||(()=>{const c=mk(2,2),x=c.getContext("2d");x.fillStyle="#000";x.fillRect(0,0,2,2);return c})();green=green||(()=>{const c=mk(2,2),x=c.getContext("2d");x.fillStyle="#0f0";x.fillRect(0,0,2,2);return c})();
  const src=slot("src",im.base),D={s:src};if(im.disp)D.d=slot("disp",im.disp);
  if(tho){run("warp",null,D,{on:im.disp?1:0});return cv}
  const A=fb("A",w,h),B=fb("B",w,h);let t=run("warp",A,D,{on:im.disp?1:0});
  const m=im.m||{},M1=slot("m1",m[1]||black),M2=slot("m2",m[2]||green),M3=slot("m3",m[3]||black),M4=slot("m4",m[4]||black);
  const sm=blurOf("sm",t,w,h,.0085,"bil",Math.max(w,h)>1000?2:1),bl=blurOf("bl",t,w,h,.018);
  const uh=P.hsl.some(x=>x.some(Boolean)),ul=!!P.cv;if(ul){const kk=JSON.stringify(P.cv);if(kk!==lutK){lutK=kk;lutC=curveLut(P.cv).c}}
  const r=P.tr;
  t=run("beau",B,{s:t,sm,bl,m1:M1,m2:M2,m3:M3,m4:M4,lut:slot("lut",ul?lutC:black)},{...lkU(P.adj),da:[P.da.min,P.da.ct,P.da.deu,P.da.trang,P.da.hong,P.da.dau,0,0],tr:[r.son,r.ma,r.mat,r.sangmat,r.rang,r.tham,0,0],cLip:hex(r.cs),cBl:hex(r.cm),cSh:hex(r.ch),cHair:hex(P.toc.c),hs:P.toc.m,cRe:hex(P.re.c),rs:P.re.m,rd:P.re.d,rl:im.rl||.5,ks:im.ks?1:0,cl:P.cl,tx:P.tx,dh:P.dh,uh:uh?1:0,ul:ul?1:0,hsl:new Float32Array(P.hsl.flat())});
  let cur=B,oth=A;
  for(const l of P.lop){if(!l.on||!l.st)continue;const u={st:l.st,md:l.md||0,kind:l.hoc?1:0};if(l.hoc){const s=im.st||(im.st=stats(im.base)),R=s.s.map((x,j)=>clamp(l.hoc.s[j]/Math.max(x,.004),.72,1.35)),lim=[.16,.045,.05];Object.assign(u,{A:s.m,B:s.m.map((x,j)=>x+clamp(l.hoc.m[j]-x,-lim[j],lim[j])),R},lkU())}else Object.assign(u,lkU(l.p));t=run("lop",oth,{s:cur.t},u);[cur,oth]=[oth,cur]}
  const e=P.hu,bk=P.bk,ng=P.nen,q=(bk.m||ng.m===4||e.glow)?blurOf("bb",t,w,h,bk.m?.006+.05*bk.r:.035):bl;
  const mb=ng.m&&ng.bong?blurOf("mb",M2,w,h,.03):M2;let bi=black,cvv=[1,1];
  if(ng.m===3&&im.nenAnh){bi=im.nenAnh;const a=w/h,b=bi.width/bi.height;cvv=a>b?[1,b/a]:[a/b,1]}
  run("fin",null,{s:t,bb:q,m2:M2,mb,bi:slot("bi",bi)},{px:[1/w,1/h],asp:w/h,e:[e.net,e.glow,e.vig,e.hat,Math.max(1,e.co*Math.max(w,h)/1400),e.leak,e.ca,0],bg:ng.m===3&&!im.nenAnh?1:ng.m,bk:bk.m,fo:[bk.x,1-bk.y,bk.s],sd:ng.bong,c1:hex(ng.c1),c2:hex(ng.c2),cv:cvv,lk:[[1,1,0],[0,.9,0],[.5,1.1,1]][e.lk]||[1,1,0]});
  return cv}

const TL={goc:["Theo ảnh",0],"1:1":["1:1",1],"3:4":["3:4",3/4],"4:5":["4:5",4/5],"2:3":["2:3",2/3],"9:16":["9:16",9/16],"4:3":["4:3",4/3],"16:9":["16:9",16/9]};
const HINH={tag:"M4 30 L30 4 H92 a4 4 0 0 1 4 4 V52 a4 4 0 0 1 -4 4 H30 Z M28 24 a6 6 0 1 0 .1 0Z",tron:"M50 2 a48 48 0 1 0 .1 0Z",sao:"M50 3 L62 37 L98 37 L69 58 L80 93 L50 72 L20 93 L31 58 L2 37 L38 37Z",tim:"M50 90 C-10 45 15 5 50 28 C85 5 110 45 50 90Z",mui:"M4 40 H62 V18 L98 50 L62 82 V60 H4Z",gio:"M50 2 L59 17 L75 9 L77 26 L94 27 L88 43 L99 55 L84 63 L87 80 L70 79 L63 95 L50 84 L37 95 L30 79 L13 80 L16 63 L1 55 L12 43 L6 27 L23 26 L25 9 L41 17Z",bang:"M2 30 H98 L86 50 L98 70 H2Z",net:"M2 47 H98 V53 H2Z",vien:"M2 2 H98 V98 H2Z M7 7 V93 H93 V7Z"};
// Ghép ảnh, khung, chữ, nhãn vào canvas 2D. Trả về vùng ảnh (px) và hộp của từng vật.
function compose(im,out,max,{raw=false,goc=false,wm=""}={}){
  const P=im.P,K=P.kh,bw=im.base.width,bh=im.base.height,r=raw?0:(TL[K.t]||TL.goc)[1];
  let W,H;if(r){W=r>=1?max:max*r;H=r>=1?max/r:max}else{const s=Math.min(1,max/Math.max(bw,bh));W=bw*s;H=bh*s}
  W=Math.round(W);H=Math.round(H);const pad=!raw&&K.v&&K.v!=="phim"?Math.round(K.vd*Math.min(W,H)):0,pb=K.v==="polaroid"&&!raw?pad*3:0,iw=W-2*pad,ih=H-2*pad-pb;
  const s=(r&&K.f==="day"?Math.max:Math.min)(iw/bw,ih/bh),dw=bw*s,dh=bh*s,x0=pad+(iw-dw)/2,y0=pad+(ih-dh)/2;
  if(out.width!==W)out.width=W;if(out.height!==H)out.height=H;const x=out.getContext("2d");x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
  const g=goc?render({base:im.goc||im.base,P},dw,dh,true):render(im,dw,dh,raw==="tho");
  if(P.nen.m!==5||raw){x.fillStyle=pad?K.vc:K.c;x.fillRect(0,0,W,H);if(pad){x.fillStyle=K.c;x.fillRect(pad,pad,iw,ih)}}
  x.save();x.beginPath();if(K.v==="bo"&&pad)x.roundRect(pad,pad,iw,ih,pad*1.2);else x.rect(pad,pad,iw,ih);x.clip();
  if(r&&K.f==="nhoe"){const q=copy(g,24,Math.max(1,24*dh/dw)),z=Math.max(iw/dw,ih/dh)*1.15;x.imageSmoothingQuality="high";const q2=copy(q,240,240*q.height/q.width);x.drawImage(q2,pad+(iw-dw*z)/2,pad+(ih-dh*z)/2,dw*z,dh*z)}
  x.drawImage(g,x0,y0,dw,dh);x.restore();
  const bx=[];
  if(!raw){
    if(K.v==="manh"){x.strokeStyle=K.vc==="#ffffff"?"#222":K.vc;x.lineWidth=Math.max(1,W*.002);x.strokeRect(pad*.5,pad*.5,W-pad,H-pad)}
    if(K.v==="phim"){const b=Math.round(H*.06);x.fillStyle="#0d0d0d";x.fillRect(0,0,W,b);x.fillRect(0,H-b,W,b);x.fillStyle="#f4efe4";const n=Math.round(W/(b*.75)),st=W/n;for(let i=0;i<n;i++)for(const y of[b*.25,H-b*.75]){x.beginPath();x.roundRect(i*st+st*.25,y,st*.5,b*.5,b*.08);x.fill()}}
    if(!goc)for(const o of P.vat){x.save();x.translate(o.x*W,o.y*H);x.rotate((o.r||0)*Math.PI/180);x.globalAlpha=o.a??1;const z=o.s*Math.min(W,H);let ww,hh;
      if(o.k==="chu"){x.font=(o.b?"700 ":"400 ")+z+"px "+o.f;x.textBaseline="middle";x.textAlign="center";const L=String(o.t).split("\n");ww=Math.max(...L.map(t=>x.measureText(t).width),z);hh=z*1.25*L.length;if(o.bg){x.fillStyle=o.bg;x.beginPath();x.roundRect(-ww/2-z*.45,-hh/2-z*.15,ww+z*.9,hh+z*.3,o.tron?hh:z*.12);x.fill()}
        L.forEach((t,i)=>{const y=(i-(L.length-1)/2)*z*1.25;if(o.vien){x.strokeStyle=o.vien;x.lineWidth=z*.14;x.lineJoin="round";x.strokeText(t,0,y)}if(o.bong){x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=z*.2;x.shadowOffsetY=z*.05}x.fillStyle=o.c;x.fillText(t,0,y);x.shadowColor="transparent"})}
      else{ww=hh=z*2;x.scale(z/50,z/50);x.translate(-50,-50);x.fillStyle=o.c;x.fill(new Path2D(HINH[o.k]),"evenodd");x.setTransform(1,0,0,1,o.x*W,o.y*H)}
      x.restore();bx.push([o.x*W,o.y*H,ww/2+z*.3,hh/2+z*.2])}
    if(wm){x.font=Math.round(Math.min(W,H)*.026)+"px 'Be Vietnam Pro',system-ui,sans-serif";x.textAlign="right";x.textBaseline="alphabetic";x.fillStyle="rgba(110,110,110,.65)";x.fillText(wm,W-Math.min(W,H)*.022,H-Math.min(W,H)*.022)}}
  return{x:x0,y:y0,w:dw,h:dh,bx}}

// Mặt nạ
const MW=768;
function mask(im,n){im.m=im.m||{};if(!im.m[n]){const s=Math.min(1,MW/Math.max(im.base.width,im.base.height)),c=mk(im.base.width*s,im.base.height*s),x=c.getContext("2d",{willReadFrequently:true});x.fillStyle=n===2?"#0f0":"#000";x.fillRect(0,0,c.width,c.height);im.m[n]=c;c._v=1}return im.m[n]}
const own=(im,n)=>{const o=mask(im,n),c=mk(o.width,o.height);c.getContext("2d",{willReadFrequently:true}).drawImage(o,0,0);c._v=(o._v||0)+1;im.m={...im.m,[n]:c};return c};
function dab(c,ch,x,y,r,a,xoa){const q=c.getContext("2d"),X=x*c.width,Y=y*c.height,R=r*Math.max(c.width,c.height),g=q.createRadialGradient(X,Y,R*.35,X,Y,R),k=[0,1,2].map(i=>i===ch?(xoa?0:255):(xoa?255:0)).join();g.addColorStop(0,`rgba(${k},${a})`);g.addColorStop(1,`rgba(${k},0)`);q.globalCompositeOperation=xoa?"multiply":"lighter";q.fillStyle=g;q.fillRect(X-R,Y-R,2*R,2*R);q.globalCompositeOperation="source-over";c._v=(c._v||0)+1}
function setCh(c,ch,f){const q=c.getContext("2d"),d=q.getImageData(0,0,c.width,c.height),a=f instanceof Function?null:f;for(let i=0,j=0;j<d.data.length;i++,j+=4)d.data[j+ch]=a?a[i]:f(d.data[j+ch]);q.putImageData(d,0,0);c._v=(c._v||0)+1}
function box(a,w,h,r){r=Math.max(1,Math.round(r));const t=new Float32Array(a.length),o=new Float32Array(a.length),go=(s,d,n,m,st,ln)=>{for(let j=0;j<m;j++){let q=0;const b=j*ln;for(let i=-r;i<=r;i++)q+=s[b+clamp(i,0,n-1)*st];for(let i=0;i<n;i++){d[b+i*st]=q/(2*r+1);q+=s[b+Math.min(n-1,i+r+1)*st]-s[b+Math.max(0,i-r)*st]}}};go(a,t,w,h,1,w);go(t,o,h,w,w,1);return o}

// Tách nền theo màu: loang từ mép ảnh vào, hợp với nền trơn
function tachNen(im,tol,thu){const s=Math.min(1,520/Math.max(im.base.width,im.base.height)),src=im.disp?copy(render(im,im.base.width*s,im.base.height*s,true)):copy(im.base,im.base.width*s,im.base.height*s),w=src.width,h=src.height,d=src.getContext("2d").getImageData(0,0,w,h).data,n=w*h,Lb=new Float32Array(n*3);
  for(let i=0;i<n;i++){const q=oklab(d[i*4]/255,d[i*4+1]/255,d[i*4+2]/255);Lb[i*3]=q[0]*.75;Lb[i*3+1]=q[1]*2;Lb[i*3+2]=q[2]*2}
  const bg=new Uint8Array(n),av=new Float32Array(n*3),Q=new Int32Array(n);let a=0,b=0;const push=(i,p)=>{bg[i]=1;for(let c=0;c<3;c++)av[i*3+c]=p<0?Lb[i*3+c]:av[p*3+c]*.97+Lb[i*3+c]*.03;Q[b++]=i},df=(i,A,j)=>Math.hypot(Lb[i*3]-A[j*3],Lb[i*3+1]-A[j*3+1],Lb[i*3+2]-A[j*3+2]);
  const top=[];for(let x=0;x<w;x++)top.push(x);for(let y=0;y<h*.92;y++)top.push(y*w,y*w+w-1);
  const md=[0,1,2].map(c=>{const v=top.map(i=>Lb[i*3+c]).sort((p,q)=>p-q);return v[v.length>>1]}),T=tol*.16+.008;
  for(const i of top)if(!bg[i]&&Math.hypot(Lb[i*3]-md[0],Lb[i*3+1]-md[1],Lb[i*3+2]-md[2])<T*3.2)push(i,-1);
  for(let x=0;x<w;x++){const i=(h-1)*w+x;if(!bg[i]&&Math.hypot(Lb[i*3]-md[0],Lb[i*3+1]-md[1],Lb[i*3+2]-md[2])<T*1.5)push(i,-1)}
  // rào theo đường viền: chỗ màu đổi gấp thì không cho loang qua
  const E=new Uint8Array(n),gT=.012+tol*.085;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;let g=0;for(let c=0;c<3;c++){const q=j=>Lb[j*3+c],gx=(q(i+1)+.5*q(i+1-w)+.5*q(i+1+w)-q(i-1)-.5*q(i-1-w)-.5*q(i-1+w))/2,gy=(q(i+w)+.5*q(i+w-1)+.5*q(i+w+1)-q(i-w)-.5*q(i-w-1)-.5*q(i-w+1))/2;g+=gx*gx+gy*gy}if(g>gT*gT){E[i]=1;E[i+1]=E[i-1]=1;E[i+w]=E[i-w]=1}}
  while(a<b){const i=Q[a++],x=i%w,y=i/w|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(!bg[j]&&!E[j]&&df(j,av,i)<T&&df(j,Lb,i)<T*.75)push(j,i)}}
  // rào dày 1-2 điểm ảnh: nới nền trở lại sát viền
  for(let k=0;k<1;k++){const o=bg.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!o[i]&&(o[i-1]||o[i+1]||o[i-w]||o[i+w]))bg[i]=1}}
  // bỏ mảnh vụn, lấp lỗ nhỏ
  const seen=new Uint8Array(n);for(let i=0;i<n;i++){if(seen[i])continue;const v=bg[i],st=[i],all=[];seen[i]=1;while(st.length){const j=st.pop();all.push(j);const x=j%w,y=j/w|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,k=Y*w+X;if(X>=0&&Y>=0&&X<w&&Y<h&&!seen[k]&&bg[k]===v){seen[k]=1;st.push(k)}}}if(all.length<n*(v?.0008:.006))for(const j of all)bg[j]=1-v}
  let f=new Float32Array(n);let c=0;for(let i=0;i<n;i++){f[i]=bg[i]?0:255;c+=!bg[i]}if(thu)return c/n;f=box(box(f,w,h,1),w,h,1);for(let i=0;i<n;i++)f[i]=clamp((f[i]-60)/150)*255;
  const mc=mk(w,h),md2=new ImageData(w,h);for(let i=0;i<n;i++){md2.data[i*4+1]=f[i];md2.data[i*4+3]=255}mc.getContext("2d").putImageData(md2,0,0);
  const M=own(im,2),z=copy(mc,M.width,M.height).getContext("2d").getImageData(0,0,M.width,M.height).data;setCh(M,1,Float32Array.from({length:M.width*M.height},(_,i)=>z[i*4+1]));return c/n}

// Tự chọn độ loang: mức cao nhất mà chưa ăn lẹm vào món hàng
function tachTuDong(im){const T=[.08,.13,.2,.3,.42,.56],v=T.map(t=>tachNen(im,t,true));let k=-1;for(let i=0;i<T.length;i++){if(v[i]<.06||v[i]>.9)continue;if(k>=0&&v[i]<v[k]*.92&&v[k]<.85)break;k=i}if(k<0)return null;return{tol:T[k],t:tachNen(im,T[k])}}

// Xoá điểm: lấy mảng da/vải lân cận giống nhất đắp vào
function xoaDiem(c,x,y,r){const q=c.getContext("2d",{willReadFrequently:true}),R=Math.max(3,Math.round(r)),S=R*8+2,sx=Math.round(clamp(x-S/2,0,Math.max(0,c.width-S))),sy=Math.round(clamp(y-S/2,0,Math.max(0,c.height-S))),w=Math.min(S,c.width),h=Math.min(S,c.height),I=q.getImageData(sx,sy,w,h),d=I.data,cx=Math.round(x-sx),cy=Math.round(y-sy),ring=[];
  for(let k=0;k<40;k++){const t=k/40*6.2832;for(const f of[1.02,1.2])ring.push([Math.round(Math.cos(t)*R*f),Math.round(Math.sin(t)*R*f)])}
  let best=1e18,bo=null,bm=null;const at=(X,Y)=>{X=clamp(X,0,w-1);Y=clamp(Y,0,h-1);return(Y*w+X)*4};
  for(let k=0;k<24;k++)for(const f of[2.1,2.6,3]){const t=k/24*6.2832,ox=Math.round(Math.cos(t)*R*f),oy=Math.round(Math.sin(t)*R*f);if(cx+ox-R<0||cy+oy-R<0||cx+ox+R>=w||cy+oy+R>=h)continue;let e=0;const m=[0,0,0];for(const[a,b]of ring){const i=at(cx+a,cy+b),j=at(cx+a+ox,cy+b+oy);for(let z=0;z<3;z++){const v=d[i+z]-d[j+z];m[z]+=v;e+=v*v}}if(e<best){best=e;bo=[ox,oy];bm=m.map(v=>v/ring.length)}}
  if(!bo)return;const o=new Uint8ClampedArray(d);for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const l=Math.hypot(a,b)/R;if(l>1||cx+a<0||cy+b<0||cx+a>=w||cy+b>=h)continue;const i=at(cx+a,cy+b),j=at(cx+a+bo[0],cy+b+bo[1]),v=1-clamp((l-.6)/.4);for(let z=0;z<3;z++)o[i+z]=d[i+z]*(1-v)+(d[j+z]+bm[z])*v}
  I.data.set(o);q.putImageData(I,sx,sy)}
function mosaic(c,src,x,y,r,kieu,co){const q=c.getContext("2d"),b=Math.max(4,co*Math.max(c.width,c.height));let t=src._ms;if(!t||t.k!==kieu+co){const s=copy(src,src.width/b,src.height/b);const o=mk(src.width,src.height),z=o.getContext("2d");z.imageSmoothingEnabled=kieu!=="o";z.imageSmoothingQuality="high";z.drawImage(s,0,0,o.width,o.height);t=src._ms={k:kieu+co,o}}q.save();q.beginPath();q.arc(x,y,r,0,7);q.clip();q.drawImage(t.o,0,0);q.restore()}

// Nắn hình: lưới dịch chuyển, không đụng ảnh gốc
const GN=96;
function nan(im,kieu,x,y,dx,dy,r,f){const o=im.disp,D={n:GN,f:o?o.f:new Float32Array(GN*GN*2),_v:(o?o._v:0)+1},as=im.base.width/im.base.height,Y0=1-y;for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const u=(i+.5)/GN,v=(j+.5)/GN,a=(u-x)*Math.min(1,as),b=(v-Y0)*Math.min(1,1/as),l=Math.hypot(a,b)/r;if(l>=1)continue;const w=(1-l*l)**2,k=(j*GN+i)*2,ed=Math.min(1,Math.min(u,1-u,v,1-v)*14);
    if(kieu==="day"){D.f[k]-=dx*w*f*ed;D.f[k+1]+=dy*w*f*ed}else if(kieu==="to"){D.f[k]-=(u-x)*w*f*.06*ed;D.f[k+1]-=(v-Y0)*w*f*.06*ed}else if(kieu==="nho"){D.f[k]+=(u-x)*w*f*.06*ed;D.f[k+1]+=(v-Y0)*w*f*.06*ed}else{D.f[k]*=1-w*.25;D.f[k+1]*=1-w*.25}}
  im.disp=D}
function ownDisp(im){if(im.disp)im.disp={n:GN,f:new Float32Array(im.disp.f),_v:im.disp._v+1}}
function bake(im){if(!im.disp)return;im.base=copy(render(im,im.base.width,im.base.height,true));im.disp=null}
// Đổi hình học (cắt, xoay, lật): áp như nhau cho ảnh và mọi mặt nạ
function hinhHoc(im,rw,rh,ve){bake(im);const bw=im.base.width,bh=im.base.height,go=(c,fill)=>{const kx=c.width/bw,o=mk(rw*bw*kx,rh*bh*kx),x=o.getContext("2d",{willReadFrequently:!!fill});if(fill){x.fillStyle=fill;x.fillRect(0,0,o.width,o.height)}x.imageSmoothingQuality="high";ve(x,c,o.width,o.height,c.width,c.height);o._v=1;return o};
  const nb=go(im.base);if(im.m)im.m=Object.fromEntries(Object.entries(im.m).map(([k,c])=>[k,go(c,k==="2"?"#0f0":"#000")]));if(im.goc)im.goc=go(im.goc);im.base=nb;im.st=null;im.mat=null}

// Tự động: kéo dải sáng, cân trắng nhẹ
function tuDong(im,manh=1){const c=copy(im.base,160,160),d=c.getContext("2d").getImageData(0,0,160,160).data,l=[],m=[0,0,0];let n=0;for(let i=0;i<d.length;i+=4){const v=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];l.push(v);const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]);if(v>90&&v<250&&mx-mn<46){m[0]+=d[i];m[1]+=d[i+1];m[2]+=d[i+2];n++}}l.sort((a,b)=>a-b);const p=q=>l[Math.floor(q*(l.length-1))]/255,md=p(.5),lo=p(.01),hi=p(.99),a={};
  a.ex=+clamp(Math.log2(.56/Math.max(md,.08))*.28,-.05,.38).toFixed(2);a.wh=+clamp((.97-hi)*1.6,0,.5).toFixed(2);a.bl=+clamp((.03-lo)*2.2,-.5,.1).toFixed(2);a.sh=+clamp((.32-p(.2))*.7,0,.3).toFixed(2);a.hi=+(hi>.995&&md>.75?-.06:0).toFixed(2);a.vi=.12;a.co=+clamp((.55-(p(.9)-p(.1)))*.5,0,.22).toFixed(2);
  if(n>l.length*.04){const g=(m[0]+m[1]+m[2])/3;a.te=+clamp((m[2]-m[0])/g*.8,-.2,.2).toFixed(2);a.ti=+clamp((m[1]-(m[0]+m[2])/2)/g*1.1,-.15,.15).toFixed(2)}
  for(const k in a)a[k]=+(a[k]*manh).toFixed(3);return a}
// Lệch màu vùng hàng (OKLab x100) giữa ảnh gốc và ảnh đã chỉnh
function lechMau(im){const N=72,a=copy(im.goc||im.base,N,N),b=copy(render({...im,P:{...im.P,nen:{...im.P.nen,m:0},hu:{...im.P.hu,hat:0}}},300,300*im.base.height/im.base.width),N,N),A=a.getContext("2d").getImageData(0,0,N,N).data,B=b.getContext("2d").getImageData(0,0,N,N).data,M=im.m&&im.m[2]?copy(im.m[2],N,N).getContext("2d").getImageData(0,0,N,N).data:null;let s=0,w=0;const u=[0,0,0],v=[0,0,0];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,q=(M?M[i+1]/255:1)*Math.exp(-(((x/N-.5)/.3)**2)-(((y/N-.5)/.36)**2));const p=oklab(A[i]/255,A[i+1]/255,A[i+2]/255),r=oklab(B[i]/255,B[i+1]/255,B[i+2]/255);for(let z=0;z<3;z++){u[z]+=p[z]*q;v[z]+=r[z]*q}w+=q}s=Math.hypot((u[0]-v[0])*.5,u[1]-v[1],u[2]-v[2])/Math.max(w,1e-3);return s*100}

// Gói zip không nén, để tải nhiều ảnh một lần
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
async function zip(fs){const te=new TextEncoder(),ps=[],cd=[];let off=0;for(const f of fs){const d=new Uint8Array(await f.blob.arrayBuffer()),nm=te.encode(f.name);let c=~0;for(const b of d)c=crcT[(c^b)&255]^(c>>>8);c=~c>>>0;const H=(sig,ex)=>{const v=new DataView(new ArrayBuffer(ex?46:30));let o=0;const a=(n,x)=>{n===4?v.setUint32(o,x,true):v.setUint16(o,x,true);o+=n};a(4,sig);if(ex)a(2,20);a(2,20);a(2,0x800);a(2,0);a(2,0);a(2,0x21);a(4,c);a(4,d.length);a(4,d.length);a(2,nm.length);a(2,0);if(ex){a(2,0);a(2,0);a(2,0);a(4,0);a(4,off)}return v.buffer};ps.push(H(0x04034b50),nm,d);cd.push(H(0x02014b50,1),nm);off+=30+nm.length+d.length}
  const cs=cd.reduce((s,x)=>s+(x.byteLength),0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,fs.length,true);e.setUint16(10,fs.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);return new Blob([...ps,...cd,e.buffer],{type:"application/zip"})}

return{init,render,compose,DEF,mk,copy,clamp,hex,mask,own,dab,setCh,box,tachNen,tachTuDong,xoaDiem,mosaic,nan,ownDisp,bake,hinhHoc,tuDong,lechMau,stats,curveLut,zip,TL,HINH,HUE,LK,err:()=>err}})();

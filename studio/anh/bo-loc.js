// Kho filter và công thức có sẵn. Mỗi filter là một bộ thông số tự pha, không lấy từ phần mềm nào.
// ex sáng, co tương phản, hi vùng sáng, sh vùng tối, wh trắng, bl đen, te ấm, ti hồng/lục, sa bão hoà, vi rực, fa phai, sc màu vùng tối, hc màu vùng sáng
const BL=[
["Tự nhiên",[
["Sương sớm",{ex:.12,co:-.08,sh:.18,vi:.12,fa:.12,hc:[.01,.015,.03]}],["Trong veo",{ex:.18,co:.08,hi:-.1,sh:.15,vi:.18,te:-.06}],["Nắng nhẹ",{ex:.1,te:.16,vi:.15,hc:[.04,.02,-.03]}],["Kem sữa",{ex:.16,co:-.1,te:.12,sa:-.08,fa:.2,hc:[.03,.02,0]}],["Mây trắng",{ex:.2,wh:.25,sh:.2,te:-.08,sa:-.06}],["Đủ sáng",{ex:.14,sh:.22,co:.06}],["Rõ nét",{co:.22,vi:.2,bl:-.12}],["Dịu mắt",{co:-.15,fa:.15,sa:-.1,te:.05}]]],
["Thời trang",[
["Tạp chí",{co:.3,sa:-.12,sh:-.06,hc:[.02,.01,-.01],sc:[-.01,0,.02]}],["Studio trắng",{ex:.2,wh:.3,co:.12,sa:-.04}],["Lụa",{ex:.1,co:.08,hi:.14,sa:-.05,te:.05,hc:[.02,.01,.01]}],["Linen",{te:.14,sa:-.18,fa:.12,co:.05,hc:[.02,.015,-.01]}],["Denim",{te:-.14,co:.16,sa:.04,sc:[-.02,0,.04]}],["Runway",{co:.38,bl:-.2,vi:.12}],["Tối giản",{sa:-.28,ex:.12,co:.05,fa:.08}],["Vintage shop",{te:.18,fa:.22,sa:-.12,sc:[.04,.01,-.02]}],["Lookbook",{ex:.08,co:.1,te:.06,sa:-.1,sc:[.01,.02,.03]}],["Nữ tính",{ex:.14,ti:.14,sa:-.05,fa:.1,hc:[.03,0,.015]}]]],
["Hàn Quốc",[
["Seoul",{ex:.18,co:-.06,te:-.06,sa:-.14,fa:.12,hc:[.01,.01,.03]}],["Cà phê Hannam",{te:.1,sa:-.16,fa:.16,co:.05,sc:[.03,.02,.01]}],["Sữa dâu",{ex:.16,ti:.18,fa:.14,sa:-.06,hc:[.03,-.005,.01]}],["Mùa đông",{ex:.1,te:-.2,sa:-.2,fa:.1}],["Hoa anh đào",{ex:.14,ti:.22,te:-.03,vi:.1,fa:.08}],["Sông Hàn",{te:-.12,co:.1,fa:.1,sc:[-.02,.01,.04]}]]],
["Nhật Bản",[
["Kyoto",{te:.06,ti:-.08,sa:-.12,fa:.18,sc:[-.01,.03,.01]}],["Biển Kamakura",{ex:.16,te:-.12,ti:-.08,vi:.12,fa:.12,hc:[0,.02,.02]}],["Mùa hạ",{ex:.22,co:-.1,ti:-.06,vi:.16,fa:.14}],["Trà xanh",{ti:-.16,sa:-.1,fa:.14,ex:.08}],["Giấy cũ",{te:.16,sa:-.24,fa:.24}],["Chiều muộn",{te:.2,ex:.04,fa:.12,hc:[.04,.01,-.03],sc:[0,.01,.03]}]]],
["Phim",[
["Âm bản 01",{co:.16,fa:.16,te:.1,sc:[-.02,.02,.02],hc:[.04,.02,-.03]}],["Âm bản 02",{co:.1,fa:.2,ti:-.08,sc:[0,.04,.02],hc:[.03,.01,-.02]}],["Âm bản 03",{co:.24,te:-.06,fa:.1,sc:[-.03,0,.05],hc:[.03,.015,0]}],["Cam xanh",{co:.2,sc:[-.05,.02,.07],hc:[.07,.02,-.05]}],["Đêm neon",{co:.25,ti:.16,te:-.14,vi:.2,sc:[.03,-.02,.08]}],["Rạp cũ",{co:.18,sa:-.2,te:.14,fa:.14,sc:[.02,.02,0]}],["Tráng lỗi",{ti:.1,te:.12,fa:.26,co:.12,sc:[.06,0,.05]}],["Máy dùng một lần",{ex:.12,co:.26,te:.08,vi:.14,sc:[0,.02,.02]}]]],
["Tông da",[
["Da sứ",{ex:.2,te:-.08,ti:.08,sa:-.12,sh:.12}],["Hồng hào",{ex:.1,ti:.12,te:.04,vi:.1}],["Mật ong",{te:.18,co:.08,vi:.1,hc:[.02,.01,-.02]}],["Đào chín",{te:.1,ti:.1,ex:.12,fa:.06,hc:[.03,.01,0]}],["Da khoẻ",{co:.12,te:.1,vi:.14,sh:.08}],["Trong suốt",{ex:.22,co:-.05,te:-.05,sh:.2,sa:-.06}]]],
["Phố và đêm",[
["Phố mưa",{te:-.16,co:.2,sa:-.18,sc:[-.02,.01,.04]}],["Đèn vàng",{te:.22,co:.14,sh:.08,sc:[.02,0,-.02]}],["Bê tông",{sa:-.35,co:.24,bl:-.1}],["Hoàng hôn",{te:.24,ti:.1,vi:.18,hc:[.06,.01,-.05],sc:[.02,0,.05]}],["Xanh lạnh",{te:-.24,co:.14,sa:-.1}],["Quán bar",{ti:.12,te:.08,co:.28,sc:[.05,-.01,.04]}]]],
["Đen trắng",[
["Bạc",{sa:-1,co:.12}],["Mực",{sa:-1,co:.42,bl:-.18}],["Khói",{sa:-1,co:-.12,fa:.26}],["Nâu cổ",{sa:-1,co:.08,fa:.12,sc:[.05,.02,-.02],hc:[.03,.02,-.02]}],["Chân dung xám",{sa:-1,ex:.14,sh:.16,co:.1}],["Báo in",{sa:-1,co:.6,wh:.2}]]]];
// Công thức: chỉnh một chạm. tu: có kèm tự động cân sáng cho từng ảnh.
const loc=(n,st)=>{for(const[g,a]of BL)for(const[t,p]of a)if(t===n)return[{on:1,st,md:0,n:t,p}];return[]};
const CT=[
{m:"tt",n:"Sàn, nền trắng 1:1",d:"Cân sáng, tách nền trơn sang trắng, bóng nhẹ",tu:1,tach:1,P:{nen:{m:1,c1:"#ffffff",c2:"#e9dfd3",bong:.35,anh:null},kh:{t:"1:1",f:"vua",c:"#ffffff",v:"",vd:.04,vc:"#ffffff"},tx:.15}},
{m:"tt",n:"Fanpage 3:4 sáng ấm",d:"Cân sáng, filter Lụa, rõ chất vải",tu:1,P:{lop:loc("Lụa",.6),tx:.2,cl:.06,kh:{t:"3:4",f:"nhoe",c:"#ffffff",v:"",vd:.04,vc:"#ffffff"}}},
{m:"tt",n:"Lookbook 4:5",d:"Tông lookbook, viền trắng mảnh",tu:1,P:{lop:loc("Lookbook",.75),cl:.08,kh:{t:"4:5",f:"day",c:"#ffffff",v:"vien",vd:.035,vc:"#ffffff"}}},
{m:"tt",n:"Story 9:16",d:"Khung dọc, nền nhoè theo ảnh",tu:1,P:{lop:loc("Studio trắng",.45),kh:{t:"9:16",f:"nhoe",c:"#ffffff",v:"",vd:.04,vc:"#ffffff"}}},
{m:"tt",n:"Giữ đúng màu hàng",d:"Chỉ cân sáng nhẹ và làm nét, không filter",tu:.5,P:{tx:.18,lop:[]}},
{m:"cn",n:"Tự nhiên",d:"Da mịn nhẹ, giữ lỗ chân lông",tu:.8,P:{da:{min:.35,ct:.55,deu:.2,trang:.06,hong:.1,dau:.25}}},
{m:"cn",n:"Trong trẻo",d:"Da sáng, filter Trong suốt",tu:1,P:{da:{min:.5,ct:.45,deu:.35,trang:.2,hong:.15,dau:.35},lop:loc("Trong suốt",.6)}},
{m:"cn",n:"Seoul dịu",d:"Da mịn, tông Hàn, phai nhẹ",tu:1,P:{da:{min:.45,ct:.45,deu:.3,trang:.16,hong:.18,dau:.3},lop:loc("Seoul",.7)}},
{m:"cn",n:"Phim ấm",d:"Màu phim, hạt nhẹ",tu:.6,P:{da:{min:.25,ct:.6,deu:.15,trang:0,hong:.05,dau:.2},lop:loc("Âm bản 01",.75),hu:{net:.1,glow:.1,vig:.15,hat:.3,co:1.5,leak:0,lk:0,ca:0}}},
{m:"cn",n:"Chân dung xám",d:"Đen trắng, da sạch",tu:.8,P:{da:{min:.3,ct:.6,deu:.2,trang:0,hong:0,dau:.3},lop:loc("Chân dung xám",1)}}];

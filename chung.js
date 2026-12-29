/* Dùng chung mọi trang: thanh menu (thêm hoặc đổi tab ở TAB) và cách tính lớp còn mở */
const QC=(()=>{
const TAB=[['','Trang chủ'],['khoa-hoc/','Khóa học'],['lich-khai-giang/','Lịch khai giảng'],['hoc/','Học tập'],['baigiang/','Bài giảng'],['du-hoc/','Du học']];
const goc=new URL('.',document.currentScript.src).href,ZALO='https://zalo.me/0961753888';
const menu=dang=>{document.currentScript.insertAdjacentHTML('afterend',`<nav class="qcn" aria-label="Menu chính"><button type="button" aria-expanded="false" aria-controls="qcm"><i></i>Menu</button><div id="qcm">${TAB.map(([u,t])=>`<a href="${goc}${u}"${u===dang?' aria-current="page"':''}>${t}</a>`).join('')}</div></nav>`);
  const n=document.querySelector('.qcn'),b=n.querySelector('button'),dat=m=>{n.classList.toggle('mo',m);b.setAttribute('aria-expanded',m)};
  b.onclick=()=>dat(!n.classList.contains('mo'));
  document.addEventListener('click',e=>{if(!n.contains(e.target))dat(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')dat(false)})};
const nay=()=>Date.parse(new Date(Date.now()+7*36e5).toISOString().slice(0,10));
const THU=['Chủ Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
/* con: số ngày còn lại; null là chưa có lịch, số âm là đã khóa */
const lop=()=>LICH.map(l=>{const t=l.ngay?Date.parse(l.ngay):null,[y,m,d]=l.ngay.split('-'),con=t===null?null:Math.round((t-nay())/864e5);
  return{...l,con,mo:con!==null&&con>=0,khoaLop:con!==null&&con<0,thu:t===null?'':THU[new Date(t).getUTCDay()],ngan:t===null?'':`${d}/${m}`,day:t===null?'':`${d}/${m}/${y}`,
  chu:con===null?'Đang xếp lịch':con>1?`Còn ${con} ngày`:con===1?'Ngày mai khai giảng':con===0?'Khai giảng hôm nay':'Đã khóa đăng ký'}});
/* đợt gần nhất của một khóa: ưu tiên lớp còn mở, rồi lớp chưa có lịch, sau cùng là lớp đã khóa */
const dot=k=>{const a=lop().filter(l=>l.khoa===k);return a.filter(l=>l.mo).sort((x,y)=>x.con-y.con)[0]||a.find(l=>l.con===null)||a.sort((x,y)=>y.con-x.con)[0]};
const hang=l=>`<div class="row${l.khoaLop?' dong':''}"><div class="day"><span>${l.thu||'Lịch'}</span><b>${l.ngan||'Sắp có'}</b></div><h3>${l.ten}<small>${l.ai}</small><span class="onl">${l.hinhThuc}</span></h3><div>${l.gio?l.gio+'<br>':''}${l.buoi} buổi · <span class="con">${l.chu}</span></div>${l.khoaLop?'<span class="het">Đã khóa đăng ký</span>':`<a href="${goc}khoa-hoc/#${l.khoa}">${l.con===null?'Xem khóa học':'Xem và đăng ký'}</a>`}</div>`;
/* Địa chỉ và số điện thoại toàn web: sửa ở đây. MAP là link vị trí của lớp; ô bản đồ ở trang chủ dùng cùng tọa độ. */
const DC='Số 047, Đường Tiếp giáp CATP, TDP Văn Phú 1, Phường Kiến Hưng, Hà Nội',MAP='https://www.google.com/maps/place/47+Ti%E1%BA%BFp+Gi%C3%A1p+Catp,+Khu+%C4%91%C3%B4+th%E1%BB%8B+V%C4%83n+Ph%C3%BA,+Ki%E1%BA%BFn+H%C6%B0ng,+H%C3%A0+N%E1%BB%99i,+Vietnam/@20.9622079,105.7675164,17z/data=!3m1!4b1!4m6!3m5!1s0x313452da0625fa9d:0x2cfaf20709f95735!8m2!3d20.9622079!4d105.7700967!16s%2Fg%2F11vqmwtd19';
/* Dòng ưu đãi trên lịch khai giảng; hết ưu đãi thì để '' và sửa giá ở khoa-hoc/ */
const UD='Ưu đãi 10% nhân dịp Năm mới',uuDai=()=>UD?`<p class="ud">${UD}</p>`:'';
/* chan(true): không có thanh Gọi, Nhắn Zalo ở đáy màn hình điện thoại (trang cho học viên) */
const chan=an=>document.currentScript.insertAdjacentHTML('afterend',`<footer class="chan"><div><div><b>Tiếng Trung QingChun <span>青春中文</span></b><p>Lớp tiếng Trung cho người lớn và trẻ em</p></div><div><b>Điện thoại, Zalo</b><a class="so" href="tel:0961753888">0961 753 888</a></div><div><b>Website</b><a href="${goc}">qingchunchinese.com</a></div><div><b>Địa chỉ</b><p>${DC}</p><a href="${MAP}" target="_blank" rel="noopener">Xem trên Google Maps</a></div></div></footer>${an?'':`<div class="day-dt"><a href="tel:0961753888">Gọi cô</a><a class="z" href="${ZALO}" target="_blank" rel="noopener">Nhắn Zalo</a></div>`}`);
return{menu,uuDai,chan,lop,dot,hang,goc,ZALO}})();

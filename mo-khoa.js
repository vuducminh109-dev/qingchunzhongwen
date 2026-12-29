/* Khóa bài giảng. Tệp bài (.khoa) đã mã hóa; chìa nằm trong Supabase và chỉ trả về khi email + mã đúng và còn quyền. */
(()=>{
const SB='https://upadrtwbkwgmjptskiqe.supabase.co',KEY='sb_publishable_Zhbs8QJJYZarho_IJt6lqw_QYH7MPaA';
const goi=async(ham,d)=>{const r=await fetch(`${SB}/rest/v1/rpc/${ham}`,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify(d)});if(!r.ok)throw Error((await r.json().catch(()=>({}))).message||'Lỗi '+r.status);return r.status===204?null:r.json()};
window.QCgoi=goi;
const b=document.currentScript.dataset;if(!b.bai)return;
const goc=new URL('.',document.currentScript.src).href,L='qc-hocvien';
document.body.innerHTML=`<style>.kh{max-width:440px;margin:clamp(28px,8vh,90px) auto;padding:0 20px}.kh h1{font-size:28px;color:var(--g)}.kh p{margin:10px 0 0;color:var(--mut)}.kh label{display:block;margin-top:18px;font-weight:600}.kh input{width:100%;margin-top:6px;padding:12px 14px;font:inherit;border:1px solid #b9c8c1;border-radius:12px;background:#fff;color:inherit}.kh .btn{width:100%;margin-top:20px;border:0;font:inherit;font-weight:700;cursor:pointer}.kh .btn[disabled]{opacity:.6}.kh .loi{color:var(--r);font-weight:600;min-height:1.6em}.kh .z{margin-top:6px}</style>
<div class="kh"><a href="${goc}baigiang/">‹ Bài giảng</a><h1>${b.ten}</h1><form><p>Bài giảng dành cho học viên. Nhập email và mã học viên cô đã gửi cho bạn.</p><label>Email<input name="e" type="email" autocomplete="email" required></label><label>Mã học viên<input name="m" autocomplete="off" autocapitalize="characters" placeholder="ABCDE-12345" required></label><button class="btn">Mở bài giảng</button></form><p class="loi" role="status"></p><p class="z">Chưa có mã? <a href="https://zalo.me/0961753888" target="_blank" rel="noopener">Nhắn Zalo cho cô</a></p></div>`;
const f=document.querySelector('form'),bao=document.querySelector('.loi'),nut=f.querySelector('button');
const mo=async(e,m)=>{nut.disabled=true;bao.style.color='var(--g)';bao.textContent='Đang mở bài giảng…';
  try{const k=await goi('bg_mo',{p_email:e,p_ma:m,p_bai:b.bai});
    if(!k){localStorage.removeItem(L);throw Error('Email hoặc mã chưa đúng, hoặc chưa được cấp quyền bài giảng này.')}
    localStorage.setItem(L,JSON.stringify([e,m]));
    const r=await fetch(b.tep);if(!r.ok)throw Error('Chưa tải được bài, bạn thử lại nhé.');
    const d=new Uint8Array(await r.arrayBuffer()),khoa=await crypto.subtle.importKey('raw',Uint8Array.from(atob(k),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);
    const nen=await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},khoa,d.slice(12));
    if(!window.DecompressionStream)throw Error('Trình duyệt đã cũ, bạn cập nhật máy rồi mở lại nhé.');
    const h=await new Response(new Blob([nen]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    document.open();document.write(h);document.close();
  }catch(x){nut.disabled=false;bao.style.color='';bao.textContent=x instanceof TypeError?'Mất kết nối, bạn thử lại nhé.':x.message}};
f.onsubmit=v=>{v.preventDefault();mo(f.e.value.trim(),f.m.value.trim())};
let c;try{c=JSON.parse(localStorage.getItem(L))}catch(_){}
if(c){f.e.value=c[0];f.m.value=c[1];mo(...c)}
})();

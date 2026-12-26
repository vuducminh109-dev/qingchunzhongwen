/* Khóa bài giảng: học viên nhập email và mã cô cấp. Cơ sở dữ liệu kiểm tra rồi mới trả khóa giải mã;
   file bài giảng trên web đã được mã hóa. */
(() => {
  const API = 'https://upadrtwbkwgmjptskiqe.supabase.co/rest/v1/rpc/', ANON = 'sb_publishable_Zhbs8QJJYZarho_IJt6lqw_QYH7MPaA';
  const $ = s => document.querySelector(s), lesson = document.body.dataset.bai || '', LS = 'qc-lesson-login';
  const msg = $('#gate-msg'), form = $('#gate-form'), bOut = $('#gate-out');
  const NET = 'Chưa kết nối được. Bạn kiểm tra mạng rồi tải lại trang nhé.';
  const HELLO = 'Bài giảng dành cho học viên của cô Thanh Xuân. Bạn nhập email và mã cô đã gửi để xem.';
  const show = (text, { login = false, logout = false, bad = false } = {}) => {
    msg.textContent = text; msg.className = bad ? 'bad' : ''; form.hidden = !login; bOut.hidden = !logout;
  };
  let me = null;
  try { me = JSON.parse(localStorage.getItem(LS)); } catch (e) { /* chưa đăng nhập */ }

  async function rpc(name, args) {
    const r = await fetch(API + name, { method: 'POST', headers: { apikey: ANON, 'content-type': 'application/json' }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error(name + ' ' + r.status);
    return r.json();
  }

  async function openLesson(key) {
    show('Đang mở bài, lần đầu có thể mất một lúc…');
    const res = await fetch('d/bai-' + lesson + '.bin');
    if (!res.ok) throw new Error('file ' + res.status);
    const raw = new Uint8Array(await res.arrayBuffer());
    const k = await crypto.subtle.importKey('raw', Uint8Array.from(atob(key), c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.subarray(0, 12) }, k, raw.subarray(12));
    const html = await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    document.open(); document.write(html); document.close();
  }

  const newCode = () => {
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', out = [];
    while (out.length < 8) { const n = crypto.getRandomValues(new Uint8Array(1))[0]; if (n < 248) out.push(A[n % 31]); }
    return out.join('');
  };

  function admin() {
    const wrap = $('#admin'); if (!wrap) return;
    wrap.hidden = false;
    const list = $('#ad-list'), note = $('#ad-msg');
    const say = (t, bad) => { note.textContent = t; note.className = bad ? 'bad' : ''; };
    const call = (action, items) => rpc('lesson_admin', { p_email: me.email, p_code: me.code, p_action: action, p_items: items || [] });
    const btn = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = () => fn(b); return b; };
    const draw = rows => {
      $('#ad-n').textContent = rows.length; list.replaceChildren();
      rows.forEach(p => {
        const li = document.createElement('li'), t = document.createElement('span');
        t.textContent = p.email + ' · mã ' + p.code + (p.note ? ' · ' + p.note : '');
        li.append(t, btn('Chép tin gửi', async b => {
          const text = 'Link bài giảng: ' + location.origin + location.pathname + '\nEmail: ' + p.email + '\nMã: ' + p.code;
          try { await navigator.clipboard.writeText(text); b.textContent = 'Đã chép'; setTimeout(() => { b.textContent = 'Chép tin gửi'; }, 2000); } catch (e) { say(text); }
        }), btn('Xóa', async b => {
          if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Bấm lần nữa để xóa'; setTimeout(() => { b.dataset.sure = ''; b.textContent = 'Xóa'; }, 4000); return; }
          try { draw(await call('delete', [{ email: p.email }])); say('Đã xóa ' + p.email); } catch (e) { say('Chưa xóa được.', true); }
        }));
        list.append(li);
      });
    };
    $('#ad-form').onsubmit = async ev => {
      ev.preventDefault();
      const tag = $('#ad-note').value.trim();
      const em = [...new Set(($('#ad-emails').value.toLowerCase().match(/[^\s,;<>()"']+@[^\s,;<>()"']+\.[a-z]{2,}/g) || []))];
      if (!em.length) return say('Chưa thấy email nào hợp lệ.', true);
      try {
        draw(await call('add', em.map(email => ({ email, note: tag, code: newCode() }))));
        $('#ad-emails').value = ''; say('Đã cấp quyền cho ' + em.length + ' email. Bấm “Chép tin gửi” để gửi mã cho từng bạn.');
      } catch (e) { say('Chưa lưu được, cô thử lại nhé.', true); }
    };
    call('list').then(draw).catch(() => say('Chưa tải được danh sách.', true));
  }

  async function enter() {
    show('Đang kiểm tra…');
    const r = await rpc('lesson_open', { p_email: me.email, p_code: me.code });
    if (!r) { me = null; localStorage.removeItem(LS); return show('Email hoặc mã chưa đúng, hoặc quyền xem đã hết. Bạn kiểm tra lại, cần thì nhắn cô Thanh Xuân.', { login: true, bad: true }); }
    localStorage.setItem(LS, JSON.stringify(me));
    if (lesson) return openLesson(r.key);
    show('Đang đăng nhập: ' + me.email, { logout: true });
    $('#lessons').classList.remove('locked');
    if (r.admin) admin();
  }
  const fail = e => { console.error(e); show(NET, { logout: !!me, bad: true }); };
  form.onsubmit = ev => {
    ev.preventDefault();
    me = { email: $('#gate-email').value.trim().toLowerCase(), code: $('#gate-code').value.replace(/\s/g, '').toUpperCase() };
    if (me.email && me.code) enter().catch(fail);
  };
  bOut.onclick = () => { localStorage.removeItem(LS); location.reload(); };
  if (me && me.email && me.code) enter().catch(fail); else show(HELLO, { login: true });
})();

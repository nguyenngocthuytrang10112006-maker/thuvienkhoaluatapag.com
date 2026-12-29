{
const $ = (s, r = document) => r.querySelector(s), S = window.STORE, C = window.CONFIG;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
// Khớp từ đầu mỗi từ: gõ "hien phap" không ra "nghiên cứu".
const hit = (text, q) => { const t = ' ' + plain(text).replace(/[^a-z0-9]+/g, ' '); return plain(q).split(/[^a-z0-9]+/).filter(Boolean).every(w => t.includes(' ' + w)); };
const P = { home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z', book: 'M4 4h5v16H4zM9 4h5v16H9zM15 5l4-1 3 15-4 1z', file: 'M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7', mark: 'M6 3h12v18l-6-4.5L6 21z', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', check: 'M4 12l5 5L20 6', chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-7 7-7s7 3 7 7M16 3.5a4 4 0 0 1 0 7M18 14.5c2.500 1 4 3.500 4 6.500', up: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4', down: 'M12 4v12M7 11l5 5 5-5M4 16v4h16v-4', find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5', x: 'M5 5l14 14M19 5L5 19', edit: 'M4 20l1-5L16 4l4 4L9 19z', out: 'M10 4H4v16h6M9 12h12M17 8l4 4-4 4', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6', ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', chat: 'M4 4h16v12H10l-5 5v-5H4zM8 9h8M8 12h5', cup: 'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 6 4 6M17 5h4c0 4-2 6-4 6M12 14v4M8 21h8M9 21c0-2 1-3 3-3s3 1 3 3', push: 'M12 20V5M5 12l7-7 7 7', send: 'M4 12L20 4l-5 16-3-7zM12 13l8-9', clip: 'M20 11l-8 8a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a1.5 1.5 0 0 1-2-2l8-8' };
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const logo = `<svg viewBox="0 0 34 34" aria-hidden="true"><rect x="2" y="5" width="8" height="21" rx="1.500" fill="#ffb81c"/><rect x="11" y="2" width="8" height="24" rx="1.500" fill="#d81e5b"/><path d="M21 6l7-1.800 5 20-7 1.800z" fill="#1f5fe0"/><rect y="26" width="34" height="5" rx="1.500" fill="#2a1136"/></svg>`;
const scales = `<svg viewBox="0 0 150 170" aria-hidden="true"><path d="M52 158h46l8 12H44z" fill="#2a1136"/><path d="M71 26h8v132h-8z" fill="#2a1136"/><path d="M75 26h4v132h-4z" fill="#5a3a6b"/><circle cx="75" cy="20" r="10" fill="#ffb81c"/><path d="M14 40q61-22 122 0v7q-61-20-122 0z" fill="#2a1136"/><path d="M20 44L4 96h34zM130 44l-18 52h34z" fill="none" stroke="#2a1136" stroke-width="2"/><path d="M0 96h42q-3 18-21 18T0 96zM108 96h42q-3 18-21 18t-21-18z" fill="#ffb81c"/><path d="M21 114q18 0 21-18H30q-2 14-9 18zM129 114q18 0 21-18h-12q-2 14-9 18z" fill="#e0940a"/></svg>`;

const EMPTY = { subjects: [], docs: [], marks: [], users: [], votes: {}, voted: [] };
let D = EMPTY, R = 30, chat = { lim: 60, draft: {}, sig: '', att: null }, unread = 0, off = null, F = { q: '', sub: '', type: '', sort: 'new' }, auth = 'in', wants = false, viewed = '', urls = [], pick = null, seq = 0;
const staff = () => S.me.role !== 'sv', sub = id => D.subjects.find(s => s.id === id) || { name: 'Chưa rõ môn', short: '?', color: 9 }, doc = id => D.docs.find(d => d.id === id);
const pal = s => { const [c, t] = PALETTE[s.color % PALETTE.length]; return `--c:${c};--t:${t}`; };
const role = r => ({ sv: 'Sinh viên', gv: 'Giảng viên', admin: 'Quản trị viên' }[r]);
const ok = () => D.docs.filter(d => d.status === 'approved'), newest = a => [...a].sort((x, y) => y.updated_at.localeCompare(x.updated_at));
const initials = n => esc(n.trim().split(/\s+/).slice(-2).map(w => w[0]).join('').toUpperCase());
const date = t => new Date(t).toLocaleDateString('vi-VN');
const ago = t => { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return d < 1 ? 'hôm nay' : d < 2 ? 'hôm qua' : d < 30 ? d + ' ngày trước' : date(t); };
const size = b => b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB';
const ext = v => v.kind === 'link' ? 'WEB' : (v.file_name.includes('.') ? v.file_name.split('.').pop() : 'file').toUpperCase().slice(0, 5);
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3600); };
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };
const opt = (v, t, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(t)}</option>`;
async function reload() { D = await S.load(); }
const seenKey = () => 'seen-' + S.me.id;
const seen = v => { try { if (v) localStorage.setItem(seenKey(), v); return localStorage.getItem(seenKey()); } catch { return null; } };
async function countNew() { if (!S.me) return; try { unread = await S.unread(seen() || S.me.created_at || new Date(0).toISOString()); } catch { return; } document.querySelectorAll('[data-n=chat]').forEach(x => { x.hidden = !unread; x.textContent = unread > 99 ? '99+' : unread; }); }
const onChatPage = () => /^#chat(-|$)/.test(location.hash);
async function start() { await reload(); off?.(); off = S.onChat(() => onChatPage() && !document.hidden ? drawChat() : countNew()); countNew(); }
async function saveFile(blob, name) {
  if (window.claude?.use) { const d = await window.claude.use('downloads'); if (!d) throw Error('Bản xem thử này không tải file về được.'); try { await d.save({ filename: name, data: blob }); } catch (e) { if (e.code === 'declined') return false; throw Error('Bản xem thử không tải được loại file này.'); } return true; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return true;
}

/* ---------- Đăng nhập ---------- */
const spine = (s, i, n, tag = 'button') => `<${tag} class="book" style="${pal(s)};--h:${[88, 100, 80, 94, 72, 97, 84, 91, 76, 100][i % 10]}%;--w:${1 + Math.min(n, 12) * .12}"${tag === 'button' ? ` data-go="subject-${s.id}" aria-label="${esc(s.name)}, ${n} tài liệu" title="${esc(s.name)}"` : ''}><b>${esc(s.short)}</b><i>${tag === 'button' ? n : ''}</i></${tag}>`;
function authPage() {
  const B = SEED.subjects.map(([, name, short, , color]) => ({ name, short, color }));
  const form = {
    in: () => `<div><h2>Đăng nhập</h2></div><form class="g" id="f-in"><label class="f">Email<input id="in-email" name="email" type="email" autocomplete="username" required></label>${pw('in-pw', 'Mật khẩu', 'current-password')}
      <div class="row sp"><label class="chk"><input type="checkbox" id="in-keep" name="keep" checked>Ghi nhớ đăng nhập</label><button type="button" class="link sm" data-act="auth" data-v="forgot">Quên mật khẩu?</button></div><div class="err" role="alert"></div><button class="btn">Đăng nhập</button></form>
      <p>Chưa có tài khoản? <button class="link" data-act="auth" data-v="up">Đăng ký</button></p>`,
    up: () => `<div><h2>Tạo tài khoản</h2></div><div class="seg" role="group" aria-label="Vai trò"><button data-act="wants" data-v="" aria-pressed="${!wants}">Sinh viên</button><button data-act="wants" data-v="1" aria-pressed="${wants}">Giảng viên</button></div>
      <form class="g" id="f-up"><label class="f">Họ và tên<input id="up-name" name="full_name" maxlength="100" autocomplete="name" required></label>
      <div class="two"><label class="f"><span id="up-code-l">${wants ? 'Mã giảng viên' : 'Mã sinh viên'}</span><input id="up-code" name="code" maxlength="40" required></label><label class="f"><span id="up-class-l">${wants ? 'Khoa, bộ môn' : 'Lớp'}</span><input id="up-class" name="class_name" maxlength="80"></label></div>
      <label class="f">Email<input id="up-email" name="email" type="email" autocomplete="username" required></label>${pw('up-pw', 'Mật khẩu', 'new-password', 'Ít nhất 8 ký tự')}
      <p class="note sm" id="up-wait"${wants ? '' : ' hidden'}>Tài khoản dùng được ngay như sinh viên. Quyền đăng thẳng và duyệt bài mở sau khi quản trị viên xác nhận bạn là giảng viên.</p>
      <div><label class="chk"><input type="checkbox" id="up-priv" name="privacy" required><span>Tôi đồng ý để thư viện xử lý họ tên, email, mã số và lớp của tôi nhằm tạo và quản lý tài khoản. <button type="button" class="link" data-act="privacy">Đọc thông báo</button></span></label>
      <label class="chk"><input type="checkbox" id="up-res" name="research"><span>Tôi đồng ý cho đề tài nghiên cứu dùng nhật ký xem và tải của tôi ở dạng ẩn danh. Không bắt buộc, rút lại lúc nào cũng được.</span></label></div>
      <div class="err" role="alert"></div><button class="btn">Tạo tài khoản</button></form><p>Đã có tài khoản? <button class="link" data-act="auth" data-v="in">Đăng nhập</button></p>`,
    forgot: () => `<div><h2>Đặt lại mật khẩu</h2><p class="mute">Nhập email đã đăng ký để nhận liên kết đặt lại.</p></div><form class="g" id="f-forgot"><label class="f">Email<input id="fg-email" name="email" type="email" required></label><div class="err" role="alert"></div><button class="btn">Gửi liên kết</button></form><p><button class="link" data-act="auth" data-v="in">Về trang đăng nhập</button></p>`,
    newpw: () => `<div><h2>Tạo mật khẩu mới</h2></div><form class="g" id="f-newpw">${pw('np-pw', 'Mật khẩu mới', 'new-password', 'Ít nhất 8 ký tự')}<div class="err" role="alert"></div><button class="btn">Lưu mật khẩu</button></form>`,
    sent: () => `<div><h2>Kiểm tra hộp thư</h2><p class="mute">Chúng tôi đã gửi một liên kết tới email của bạn. Mở liên kết trên chính thiết bị này để tiếp tục.</p></div><p><button class="link" data-act="auth" data-v="in">Về trang đăng nhập</button></p>`
  }[auth]();
  $('#app').innerHTML = `<div class="auth"><section class="wall"><span class="brand">${logo}<span>${esc(C.ten)}</span></span><div><h1>Mỗi môn học là một cuốn sách trên cùng một kệ</h1><p>${esc(C.moTa)}.</p><p class="sm">${esc(C.donVi)}</p></div>
    <div class="cases" aria-hidden="true"><div class="shelf">${B.slice(0, 6).map((s, i) => spine(s, i, 3, 'div')).join('')}</div><div class="shelf"><span class="gap">${scales}</span>${B.slice(6).map((s, i) => spine(s, i + 6, 3, 'div')).join('')}</div></div></section>
    <main class="pane">${form}${S.demo && auth === 'in' ? `<div class="try"><div><h3>Vào xem thử ngay</h3><p class="sm">Bản dùng thử lưu dữ liệu trong trình duyệt này. Đừng nhập mật khẩu thật.</p></div><div class="row"><button class="btn alt" data-act="quick" data-v="sv">Sinh viên</button><button class="btn alt" data-act="quick" data-v="gv">Giảng viên</button><button class="btn alt" data-act="quick" data-v="admin">Quản trị</button></div></div>` : ''}</main></div>`;
}
const pw = (id, l, ac, hint) => `<div class="f" style="display:grid;gap:6px"><label class="f" for="${id}">${l}</label><div class="pw"><input id="${id}" name="pw" type="password" autocomplete="${ac}"${hint ? ' minlength="8"' : ''} required><button type="button" data-act="eye" aria-label="Hiện hoặc ẩn mật khẩu">Hiện</button></div>${hint ? `<small class="mute">${hint}</small>` : ''}</div>`;

/* ---------- Khung ---------- */
function frame(cur, body) {
  const wait = D.docs.filter(d => d.status === 'pending').length, ask = D.users.filter(u => u.wants_staff).length;
  const L = [['home', 'home', 'Trang chủ'], ['subjects', 'book', 'Môn học'], ['library', 'file', 'Kho tài liệu'], ['share', 'cup', 'Xếp hạng, chia sẻ'], ['chat', 'chat', 'Chat lớp'], ['saved', 'mark', 'Đã lưu'], ['mine', 'up', 'Tài liệu của tôi'], ['sources', 'globe', 'Nguồn tra cứu'], ...(staff() ? [['review', 'check', 'Duyệt bài', wait], ['stats', 'chart', 'Thống kê']] : []), ...(S.me.role === 'admin' ? [['members', 'users', 'Thành viên', ask]] : [])];
  const bot = [['home', 'home', 'Trang chủ'], ['library', 'file', 'Kho'], ['share', 'cup', 'Xếp hạng'], ['chat', 'chat', 'Chat'], ['menu', 'user', 'Thêm']], c = h => h === cur ? ' aria-current="page"' : '';
  $('#app').innerHTML = `<header class="top"><a class="brand" href="#home" aria-label="${esc(C.ten)}, trang chủ">${logo}<span>${esc(C.ten)}</span></a><form class="find" id="f-find" role="search">${ic('find')}<input id="q-top" name="q" type="search" placeholder="Tìm tài liệu, môn học, từ khóa" aria-label="Tìm trong thư viện" value="${esc(cur === 'library' ? F.q : '')}"></form><button class="btn" data-act="upload" aria-label="Tải tài liệu lên">${ic('up')}<span>Tải lên</span></button><a class="ava" href="#account" aria-label="Tài khoản của ${esc(S.me.full_name)}">${initials(S.me.full_name)}</a></header>
  <div class="shell"><nav class="side" aria-label="Chính">${L.map(([h, i, t, n]) => `<a href="#${h}"${c(h)}>${ic(i)}${t}${h === 'chat' ? `<span class="n" data-n="chat"${unread ? '' : ' hidden'}>${unread}</span>` : n ? `<span class="n">${n}</span>` : ''}</a>`).join('')}<p class="foot">${esc(C.donVi)}${C.lienHe ? `<br>Liên hệ: ${esc(C.lienHe)}` : ''}</p></nav>
  <main id="main" tabindex="-1">${S.demo ? `<div class="demo"><span>Bản dùng thử với vai trò <b>${role(S.me.role)}</b>. Tài liệu, lượt xem là dữ liệu mẫu.</span><button class="link" data-act="out">Đổi vai trò</button></div>` : ''}${body}</main></div>
  <nav class="bot" aria-label="Chính">${bot.map(([h, i, t]) => `<a href="#${h}"${c(h)}>${ic(i)}${t}${h === 'chat' ? `<span class="n" data-n="chat"${unread ? '' : ' hidden'}>${unread}</span>` : ''}</a>`).join('')}</nav>`;
  frame.L = L.filter(l => !bot.some(b => b[0] === l[0]));
}
const badge = d => d.status === 'approved' ? '' : `<span class="tag ${d.status}">${d.status === 'pending' ? 'Chờ duyệt' : 'Cần sửa lại'}</span>`;
const line = d => { const v = d.versions[0], s = sub(d.subject_id), on = D.marks.includes(d.id); return `<li><span class="pg" style="${pal(s)}">${esc(ext(v))}</span><div><h3><a href="#doc-${esc(d.id)}">${esc(d.title)}</a> ${badge(d)}</h3><div class="meta"><span class="dot" style="${pal(s)}">${esc(s.short)}</span><span>${esc(d.type)}</span><span>${v.n > 1 ? 'Bản ' + v.n + ', ' : ''}${ago(d.updated_at)}</span><span>${d.views} lượt xem</span>${D.votes[d.id] ? `<span>${D.votes[d.id]} lượt đẩy</span>` : ''}</div></div><button class="ic" data-act="mark" data-id="${esc(d.id)}" aria-pressed="${on}" aria-label="${on ? 'Bỏ lưu' : 'Lưu'} ${esc(d.title)}">${ic('mark')}</button></li>`; };
const list = (a, empty) => a.length ? `<ul class="docs">${a.map(line).join('')}</ul>` : `<div class="empty">${empty}</div>`;
const upBtn = (s = '') => `<button class="btn" data-act="upload" data-sub="${esc(s)}">${ic('up')}Tải tài liệu lên</button>`;

const pages = {
  home() {
    const n = id => ok().filter(d => d.subject_id === id).length, wait = D.docs.filter(d => d.status === 'pending');
    const saved = D.marks.map(doc).filter(Boolean).slice(0, 4), top = [...ok()].sort((a, b) => b.downloads - a.downloads).slice(0, 4);
    const mini = a => a.map(d => `<div><a href="#doc-${esc(d.id)}"><b>${esc(d.title)}</b></a><p class="mute sm">${esc(sub(d.subject_id).short)}</p></div>`).join('');
    return `<section class="hero"><div class="t"><h1>Chào ${esc(S.me.full_name)}, hôm nay mở môn nào?</h1><p>${ok().length} tài liệu trong ${D.subjects.length} môn. Chọn một gáy sách để mở môn học.</p></div><div class="sc"><div class="shelf" style="--n:${D.subjects.length}">${D.subjects.map((s, i) => spine(s, i, n(s.id))).join('')}</div></div></section>
    <div class="band cols"><section><div class="row sp" style="margin-bottom:14px"><h2>Mới cập nhật</h2><a href="#library">Xem tất cả</a></div>${list(newest(ok()).slice(0, 6), `<h3>Kệ đang trống</h3><p>Hãy là người đầu tiên đóng góp tài liệu.</p>${upBtn()}`)}</section>
    <aside class="stack" style="gap:32px">${staff() && wait.length ? `<div class="note stack" style="gap:10px"><h3>${wait.length} tài liệu chờ duyệt</h3><p class="sm">Sinh viên vừa gửi đóng góp, cần giảng viên xem trước khi công khai.</p><a class="btn" href="#review">Mở danh sách</a></div>` : ''}
    <section class="stack"><h2>Tải nhiều nhất</h2>${mini(top) || '<p class="mute">Chưa có lượt tải.</p>'}</section><section class="stack"><h2>Bạn đã lưu</h2>${mini(saved) || '<p class="mute">Bấm biểu tượng dấu trang cạnh tài liệu để lưu lại đây.</p>'}</section></aside></div>`;
  },
  subjects() {
    const gs = [...new Set([...GROUPS, ...D.subjects.map(s => s.grp)])].filter(g => D.subjects.some(s => s.grp === g));
    return `<div class="band"><div class="head"><div><h1>Môn học</h1><p>${D.subjects.length} môn, xếp theo khối kiến thức.</p></div>${staff() ? `<button class="btn" data-act="subject">Thêm môn học</button>` : ''}</div>${gs.map(g => `<h2>${esc(g)}</h2><div class="subs">${D.subjects.filter(s => s.grp === g).map(s => `<a class="sub" href="#subject-${esc(s.id)}" style="${pal(s)}"><i>${ok().filter(d => d.subject_id === s.id).length}</i><div><h3>${esc(s.name)}</h3><p>${esc(s.description)}</p></div></a>`).join('')}</div>`).join('') || '<div class="empty"><h3>Chưa có môn học</h3></div>'}</div>`;
  },
  library() {
    return `<div class="band"><div class="head"><div><h1>Kho tài liệu</h1></div>${upBtn()}</div><div class="filters"><input id="lib-q" type="search" data-f="q" value="${esc(F.q)}" placeholder="Từ khóa, có dấu hoặc không dấu" aria-label="Từ khóa"><select id="lib-sub" data-f="sub" aria-label="Môn học">${opt('', 'Mọi môn học', F.sub)}${D.subjects.map(s => opt(s.id, s.name, F.sub)).join('')}</select><select id="lib-type" data-f="type" aria-label="Loại tài liệu">${opt('', 'Mọi loại', F.type)}${TYPES.map(t => opt(t, t, F.type)).join('')}</select><select id="lib-sort" data-f="sort" aria-label="Sắp xếp">${[['new', 'Mới cập nhật'], ['down', 'Tải nhiều'], ['az', 'Tên A đến Z']].map(([v, t]) => opt(v, t, F.sort)).join('')}</select></div><div id="lib"></div></div>`;
  },
  share: () => `<section class="hero rank"><div class="t row sp" style="gap:18px"><div><h1>Bảng xếp hạng tài liệu</h1><p>Tài liệu hay thì đẩy một lượt để cả lớp cùng thấy.</p></div><button class="btn" data-act="upload">${ic('up')}Chia sẻ tài liệu</button></div><div class="t" style="padding-bottom:20px"><div class="seg per" role="group" aria-label="Khoảng thời gian">${[[7, '7 ngày'], [30, '30 ngày'], [0, 'Tất cả']].map(([v, t]) => `<button data-act="per" data-v="${v}" aria-pressed="${v === R}">${t}</button>`).join('')}</div></div><div id="podium"></div></section><div class="band cols"><section id="rk"><p class="mute">Đang xếp hạng…</p></section><aside id="ppl"></aside></div>`,
  saved: () => `<div class="band"><div class="head"><h1>Đã lưu</h1></div>${list(D.marks.map(doc).filter(Boolean), '<h3>Chưa lưu tài liệu nào</h3><p>Bấm biểu tượng dấu trang cạnh tên tài liệu để đọc lại sau.</p><a class="btn" href="#library">Mở kho tài liệu</a>')}</div>`,
  mine: () => `<div class="band"><div class="head"><div><h1>Tài liệu của tôi</h1><p>${staff() ? 'Tài liệu của giảng viên được công khai ngay.' : 'Tài liệu của sinh viên được công khai sau khi giảng viên duyệt.'}</p></div>${upBtn()}</div>${list(newest(D.docs.filter(d => d.owner_id === S.me.id)), '<h3>Bạn chưa đóng góp tài liệu</h3><p>Giáo án, đề cương, ghi chú hoặc đường dẫn đều được.</p>')}</div>`,
  sources: () => `<div class="band"><div class="head"><div><h1>Nguồn tra cứu</h1><p>Luôn kiểm tra tình trạng hiệu lực tại nguồn chính thức trước khi trích dẫn.</p></div></div>${SEED.sources.map(([g, a]) => `<h2>${g}</h2><div class="src">${a.map(([t, u, d]) => `<a href="${u}" target="_blank" rel="noopener noreferrer"><h3>${t} ${ic('ext').replace('class="i"', 'class="i" style="width:15px;height:15px;vertical-align:-1px"')}</h3><p>${d}</p></a>`).join('')}</div>`).join('')}</div>`,
  review() {
    const a = newest(D.docs.filter(d => d.status === 'pending')).reverse();
    return `<div class="band"><div class="head"><div><h1>Duyệt bài</h1><p>Mở tài liệu để đọc rồi duyệt hoặc gửi lại kèm góp ý. Tài liệu gửi trước nằm trên.</p></div></div>${list(a, '<h3>Không còn tài liệu chờ duyệt</h3><p>Đóng góp mới của sinh viên sẽ xuất hiện ở đây.</p>')}</div>`;
  },
  stats() {
    const a = ok(), sum = k => a.reduce((t, d) => t + d[k], 0), bars = r => { const m = Math.max(1, ...r.map(x => x[1])); return `<div class="bars">${r.map(([t, n]) => `<div><span>${esc(t)}</span><i style="width:${n / m * 100}%"></i><b>${n}</b></div>`).join('')}</div>`; };
    const by = (rows, f) => rows.map(([k, t]) => [t, f(k)]).sort((x, y) => y[1] - x[1]);
    return `<div class="band"><div class="head"><div><h1>Thống kê sử dụng</h1><p>${S.demo ? 'Lượt xem và lượt tải đang gồm số minh họa.' : 'Chỉ tính tài liệu đã công khai.'}</p></div><div class="row"><button class="btn alt" data-act="csv" data-v="docs">${ic('down')}Bảng tài liệu (CSV)</button><button class="btn alt" data-act="csv" data-v="events">${ic('down')}Nhật ký ẩn danh (CSV)</button></div></div>
    <div class="nums"><div><b>${a.length}</b>tài liệu</div><div><b>${sum('views')}</b>lượt xem</div><div><b>${sum('downloads')}</b>lượt tải</div><div><b>${a.filter(d => d.owner_role === 'sv').length}</b>do sinh viên đóng góp</div></div>
    <div class="g2"><section class="stack"><h2>Lượt xem theo môn</h2>${bars(by(D.subjects.map(s => [s.id, s.short]), k => a.filter(d => d.subject_id === k).reduce((t, d) => t + d.views, 0)))}</section><section class="stack"><h2>Số tài liệu theo loại</h2>${bars(by(TYPES.map(t => [t, t]), k => a.filter(d => d.type === k).length))}</section><section class="stack"><h2>Tải nhiều nhất</h2>${bars([...a].sort((x, y) => y.downloads - x.downloads).slice(0, 6).map(d => [d.title, d.downloads]))}</section>
    <section class="stack"><h2>Dùng cho đề tài nghiên cứu</h2><p>Nhật ký chỉ ghi lượt xem, tải của người đã đồng ý tham gia. File xuất ra thay danh tính bằng mã P1, P2 và không kèm họ tên, email, mã số.</p></section></div></div>`;
  },
  members() {
    if (S.me.role !== 'admin') return pages.home();
    return `<div class="band"><div class="head"><div><h1>Thành viên</h1><p>Xác minh danh tính trước khi trao quyền giảng viên.</p></div></div>${[...D.users].sort((a, b) => b.wants_staff - a.wants_staff).map(u => `<div class="mem"><span class="ava">${initials(u.full_name)}</span><div><h3>${esc(u.full_name)} ${u.wants_staff ? '<span class="tag">Xin quyền giảng viên</span>' : ''}</h3><p class="mute sm" style="overflow-wrap:anywhere">${esc([u.code, u.class_name, u.email].filter(Boolean).join(', '))}</p></div><select id="r-${esc(u.id)}" data-role="${esc(u.id)}" aria-label="Vai trò của ${esc(u.full_name)}"${u.id === S.me.id ? ' disabled' : ''}>${['sv', 'gv', 'admin'].map(r => opt(r, role(r), u.role)).join('')}</select></div>`).join('')}</div>`;
  },
  account: () => `<div class="band" style="max-width:680px"><div class="head"><div><h1>Tài khoản</h1><p>${role(S.me.role)}, ${esc(S.me.email)}</p></div><button class="btn alt" data-act="out">${ic('out')}Đăng xuất</button></div>
    <form class="g" id="f-me"><label class="f">Họ và tên<input id="me-name" name="full_name" maxlength="100" value="${esc(S.me.full_name)}" required></label><div class="two"><label class="f">Mã số<input id="me-code" name="code" maxlength="40" value="${esc(S.me.code)}"></label><label class="f">Lớp, khoa<input id="me-class" name="class_name" maxlength="80" value="${esc(S.me.class_name)}"></label></div><div class="err" role="alert"></div><button class="btn" style="justify-self:start">Lưu thay đổi</button></form>
    <section class="stack" style="margin-top:40px"><h2>Dữ liệu của tôi</h2><label class="chk"><input type="checkbox" id="me-res" data-act="consent"${S.me.research_consent ? ' checked' : ''}><span>Cho đề tài nghiên cứu dùng nhật ký xem và tải của tôi ở dạng ẩn danh. Khi bỏ chọn, nhật ký đã ghi của bạn bị xóa.</span></label><p><button class="link" data-act="privacy">Đọc thông báo xử lý dữ liệu cá nhân</button></p></section></div>`,
  menu: () => `<div class="band"><div class="head"><h1>Tất cả mục</h1></div><nav class="stack" aria-label="Tất cả mục">${frame.L.map(([h, i, t, n]) => `<a class="btn alt" style="justify-content:flex-start" href="#${h}">${ic(i)}${t}${n ? `<span class="n">${n}</span>` : ''}</a>`).join('')}<a class="btn alt" style="justify-content:flex-start" href="#account">${ic('user')}Tài khoản</a></nav></div>`
};
const mineDoc = d => d.owner_id === S.me.id;
const pushBtn = d => { const on = D.voted.includes(d.id), n = D.votes[d.id] || 0; return mineDoc(d) ? `<span class="push off" title="Tài liệu của bạn">${ic('push')}${n}</span>` : `<button class="push" data-act="vote" data-id="${esc(d.id)}" aria-pressed="${on}" aria-label="${on ? 'Bỏ đẩy' : 'Đẩy'} ${esc(d.title)}, đang có ${n} lượt">${ic('push')}<span>${n}</span></button>`; };
async function drawRank() {
  const my = seq, since = R ? new Date(Date.now() - R * 864e5).toISOString() : '', c = await S.ranks(since); if (my !== seq || !$('#rk')) return;
  const a = ok().filter(d => c[d.id]).sort((x, y) => c[y.id] - c[x.id] || y.downloads - x.downloads || y.updated_at.localeCompare(x.updated_at)), top = a.slice(0, 3), label = R ? `trong ${R} ngày qua` : 'từ trước đến nay';
  $('#podium').innerHTML = top.length ? `<div class="podium">${[1, 0, 2].filter(i => top[i]).map(i => { const d = top[i]; return `<a class="cover r${i + 1}" href="#doc-${esc(d.id)}" style="${pal(sub(d.subject_id))}"><b>${i + 1}</b><strong>${esc(d.title)}</strong><span>${c[d.id]} lượt đẩy</span></a>`; }).join('')}</div>` : '';
  $('#rk').innerHTML = `<h2 style="margin-bottom:14px">Tài liệu được đẩy nhiều ${label}</h2>` + (a.length ? `<ol class="rk">${a.slice(0, 20).map((d, i) => `<li><b class="no">${i + 1}</b><div><h3><a href="#doc-${esc(d.id)}">${esc(d.title)}</a></h3><p class="mute sm">${esc(sub(d.subject_id).short)}, ${esc(d.owner_name)}, ${c[d.id]} lượt đẩy ${R ? 'mới' : ''}</p></div>${pushBtn(d)}</li>`).join('')}</ol><p class="mute sm" style="margin-top:14px">Nút bên phải ghi tổng số lượt đẩy. Bằng lượt thì tài liệu được tải nhiều hơn đứng trước.</p>` : `<div class="empty"><h3>Chưa có lượt đẩy nào ${label}</h3><p>Mở một tài liệu hay và bấm Đẩy tài liệu để bắt đầu.</p><a class="btn" href="#library">Mở kho tài liệu</a></div>`);
  const m = new Map(); for (const d of ok()) { if (!d.owner_id) continue; const p = m.get(d.owner_id) || { id: d.owner_id, name: d.owner_name, role: d.owner_role, docs: 0, v: 0 }; if (!since || d.created_at >= since) p.docs++; p.v += c[d.id] || 0; m.set(d.owner_id, p); }
  const pp = [...m.values()].map(p => ({ ...p, pt: p.docs * 10 + p.v * 2 })).filter(p => p.pt).sort((x, y) => y.pt - x.pt || y.docs - x.docs), me = pp.findIndex(p => p.id === S.me.id);
  $('#ppl').innerHTML = `<h2 style="margin-bottom:14px">Người đóng góp nổi bật</h2>${pp.length ? `<ol class="rk p">${pp.slice(0, 10).map((p, i) => `<li${p.id === S.me.id ? ' class="me"' : ''}><b class="no">${i + 1}</b><div><h3>${esc(p.name)}</h3><p class="mute sm">${p.docs} tài liệu, ${p.v} lượt đẩy</p></div><b>${p.pt} điểm</b></li>`).join('')}</ol>` : '<p class="mute">Chưa có ai ghi điểm.</p>'}<div class="note sm" style="margin-top:18px">${me < 0 ? 'Bạn chưa có điểm ở khoảng thời gian này.' : `Bạn đang đứng thứ <b>${me + 1}</b> với <b>${pp[me].pt} điểm</b>.`} Mỗi tài liệu được công khai cộng 10 điểm, mỗi lượt đẩy nhận được cộng 2 điểm.</div>`;
}

/* ---------- Chat lớp ---------- */
const room = () => { const r = location.hash.slice(6); return D.subjects.some(s => s.id === r) ? r : ''; };
const linkify = t => esc(t).replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)]/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
function chatPage() {
  const r = room(), s = r ? sub(r) : null, item = (id, name, css) => `<a href="#chat${id ? '-' + esc(id) : ''}"${id === r ? ' aria-current="true"' : ''}><i style="${css}"></i>${esc(name)}</a>`;
  return `<div class="chat"><nav class="rooms" aria-label="Phòng chat">${item('', 'Cả lớp', '--c:var(--red)')}${D.subjects.map(x => item(x.id, x.short, pal(x))).join('')}</nav>
  <section class="talk"><header><h1>${s ? esc(s.name) : 'Chat chung cả lớp'}</h1><p class="mute sm">Mọi thành viên của thư viện đều đọc được. Không gửi thông tin riêng tư.</p></header>
  <div class="log" id="log" role="log" aria-label="Tin nhắn" tabindex="0"><p class="mute">Đang tải tin nhắn…</p></div>
  <form id="f-msg"><div id="att"></div><button type="button" class="ic" data-act="attach" aria-label="Đính kèm tài liệu trong kho">${ic('clip')}</button><textarea id="msg" name="body" rows="1" maxlength="1000" placeholder="Nhắn cho ${s ? 'lớp ' + esc(s.short) : 'cả lớp'}" aria-label="Nội dung tin nhắn">${esc(chat.draft[r] || '')}</textarea><button class="btn" aria-label="Gửi tin nhắn">${ic('send')}</button><div class="err" role="alert"></div></form></section></div>`;
}
const drawAtt = () => { const d = chat.att && doc(chat.att), e = $('#att'); if (e) e.innerHTML = d ? `<span>${ic('file')}<b>${esc(d.title)}</b></span><button type="button" class="link sm" data-act="unatt">Bỏ</button>` : ''; };
async function drawChat(force) {
  const r = room(), my = seq, a = await S.messages(r, chat.lim), el = $('#log'); if (!el || my !== seq) return;
  if (a.some(m => m.document_id && !doc(m.document_id)) && !chat.tried) { chat.tried = true; await reload(); if (my !== seq) return; }
  if (a.length && !document.hidden) { const last = a.at(-1).created_at; if (last > (seen() || '')) seen(last); if (!r) { unread = 0; } countNew(); }
  const sig = r + a.map(m => m.id).join(); if (sig === chat.sig && !force) return; chat.sig = sig;
  const down = force || el.scrollHeight - el.scrollTop - el.clientHeight < 90, h = el.scrollHeight - el.scrollTop; let day = '', who = '';
  el.innerHTML = (a.length >= chat.lim ? '<button class="btn alt" data-act="older" style="justify-self:center">Xem tin cũ hơn</button>' : '') + (a.map(m => {
    const t = new Date(m.created_at), dd = date(t), mine = m.user_id === S.me.id, d = m.document_id && doc(m.document_id); let o = '';
    if (dd !== day) { o += `<p class="day">${ago(m.created_at) === 'hôm nay' ? 'Hôm nay' : ago(m.created_at) === 'hôm qua' ? 'Hôm qua' : dd}</p>`; day = dd; who = ''; }
    const first = who !== m.user_id; who = m.user_id;
    return o + `<article class="msg${mine ? ' mine' : ''}${first ? ' first' : ''}">${mine ? '' : `<span class="ava"${m.by_role === 'sv' ? '' : ' style="background:var(--red)"'}>${first ? initials(m.by_name || '?') : ''}</span>`}<div>${first && !mine ? `<p class="by"><b>${esc(m.by_name)}</b>${m.by_role === 'sv' ? '' : ` <span class="tag k">${role(m.by_role)}</span>`}</p>` : ''}<div class="bub"><p>${linkify(m.body)}</p>${d ? `<a class="dc" href="#doc-${esc(d.id)}"><span class="pg" style="${pal(sub(d.subject_id))}">${esc(ext(d.versions[0]))}</span><span><b>${esc(d.title)}</b><small>${esc(sub(d.subject_id).short)}, ${esc(d.type)}</small></span></a>` : ''}</div><p class="at">${t.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}${mine || staff() ? ` <button data-act="delmsg" data-id="${esc(m.id)}">Xóa</button>` : ''}</p></div></article>`;
  }).join('') || '<div class="empty" style="align-self:center"><h3>Phòng này chưa có tin nhắn</h3><p>Gửi lời chào đầu tiên cho mọi người nhé.</p></div>');
  el.scrollTop = down ? el.scrollHeight : el.scrollHeight - h;
}
setInterval(() => { if (S.me && !S.demo && !document.hidden) onChatPage() ? drawChat().catch(() => {}) : countNew(); }, 15000);
document.addEventListener('visibilitychange', () => { if (S.me && !document.hidden && onChatPage()) drawChat().catch(() => {}); });

function subjectPage(id, type) {
  const s = D.subjects.find(x => x.id === id); if (!s) return lost;
  const a = newest(ok().filter(d => d.subject_id === id)), ts = TYPES.filter(t => a.some(d => d.type === t));
  return `<section class="shero" style="${pal(s)}"><div class="row sp" style="gap:20px"><div><h1>${esc(s.name)}</h1><p>${esc(s.description)}</p></div><div class="row"><button class="btn" data-act="upload" data-sub="${esc(id)}">${ic('up')}Tải lên môn này</button><a class="btn alt" href="#chat-${esc(id)}">${ic('chat')}Chat môn này</a>${staff() ? `<button class="btn alt" data-act="subject" data-id="${esc(id)}">${ic('edit')}Sửa</button>` : ''}</div></div></section><div class="band">${ts.length > 1 ? `<div class="tabs" role="group" aria-label="Lọc theo loại">${['', ...ts].map(t => `<button data-act="tab" data-id="${esc(id)}" data-v="${esc(t)}" aria-pressed="${t === type}">${esc(t || 'Tất cả')} ${t ? a.filter(d => d.type === t).length : a.length}</button>`).join('')}</div>` : ''}${list(type ? a.filter(d => d.type === type) : a, '<h3>Môn này chưa có tài liệu</h3><p>Tải lên tài liệu đầu tiên để cả lớp cùng dùng.</p>')}</div>`;
}
const lost = '<div class="band"><div class="empty"><h2>Không tìm thấy nội dung</h2><p>Có thể tài liệu đã bị xóa hoặc đang chờ duyệt.</p><a class="btn" href="#home">Về trang chủ</a></div></div>';
function docPage(d) {
  const s = sub(d.subject_id), v = d.versions[0], can = staff() || d.owner_id === S.me.id, on = D.marks.includes(d.id);
  return `<div class="band"><p class="sm" style="margin-bottom:12px"><a href="#subject-${esc(s.id)}">${esc(s.name)}</a></p><div class="head"><div><h1>${esc(d.title)}</h1><p>${esc(d.description)}</p></div></div>
  ${d.status === 'pending' ? `<div class="note row sp" style="margin-bottom:22px"><div><h3>Đang chờ duyệt</h3><p class="sm">Chỉ người đăng và giảng viên thấy tài liệu này.</p></div>${staff() ? `<div class="row"><button class="btn" data-act="approve" data-id="${esc(d.id)}">${ic('check')}Duyệt</button><button class="btn alt" data-act="reject" data-id="${esc(d.id)}">Gửi lại kèm góp ý</button></div>` : ''}</div>` : d.status === 'rejected' ? `<div class="err" style="margin-bottom:22px"><b>Cần sửa lại.</b> ${esc(d.review_note)} Cập nhật tài liệu để gửi duyệt lại.</div>` : ''}
  <div class="doc"><div><div class="view" id="view"><p class="mute">Đang mở tài liệu…</p></div><section style="margin-top:36px"><h2>Hỏi đáp</h2><ul class="cm" id="cm"></ul><form class="g" id="f-cm" data-id="${esc(d.id)}"><label class="f">Câu hỏi hoặc góp ý<textarea id="cm-body" name="body" maxlength="2000" required></textarea></label><div class="err" role="alert"></div><button class="btn" style="justify-self:start">Gửi</button></form></section></div>
  <aside class="stack" style="gap:26px"><div class="stack" style="gap:10px">${d.status === 'approved' ? (mineDoc(d) ? `<p class="note"><b>${D.votes[d.id] || 0} lượt đẩy</b> cho tài liệu của bạn</p>` : `<button class="btn alt${D.voted.includes(d.id) ? ' on' : ''}" data-act="vote" data-id="${esc(d.id)}" aria-pressed="${D.voted.includes(d.id)}">${ic('push')}${D.voted.includes(d.id) ? 'Đã đẩy' : 'Đẩy tài liệu'}, ${D.votes[d.id] || 0} lượt</button>`) : ''}${v.kind === 'link' ? `<a class="btn" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" data-link="${esc(d.id)}">${ic('ext')}Mở đường dẫn</a>` : `<button class="btn" data-act="down" data-id="${esc(d.id)}" data-v="${esc(v.id)}">${ic('down')}Tải về, ${size(v.size)}</button>`}<button class="btn alt${on ? ' on' : ''}" data-act="mark" data-id="${esc(d.id)}" aria-pressed="${on}">${ic('mark')}${on ? 'Đã lưu' : 'Lưu lại'}</button>${d.status === 'approved' ? `<div class="row"><button class="btn alt" style="flex:1" data-act="tochat" data-id="${esc(d.id)}">${ic('chat')}Gửi vào chat</button>${window.claude ? '' : `<button class="btn alt" style="flex:1" data-act="copy">Chép link</button>`}</div>` : ''}${can ? `<button class="btn alt" data-act="version" data-id="${esc(d.id)}">${ic('up')}Cập nhật phiên bản</button><div class="row"><button class="btn alt" style="flex:1" data-act="edit" data-id="${esc(d.id)}">${ic('edit')}Sửa thông tin</button><button class="btn bad" data-act="del" data-id="${esc(d.id)}">Xóa</button></div>` : ''}</div>
  <dl><dt>Loại</dt><dd>${esc(d.type)}</dd><dt>Người đăng</dt><dd>${esc(d.owner_name)}</dd><dt>Tác giả, nguồn</dt><dd>${esc(d.source || 'Chưa ghi')}</dd><dt>Cập nhật</dt><dd>${date(d.updated_at)}</dd><dt>Sử dụng</dt><dd>${d.views} lượt xem, ${d.downloads} lượt tải</dd>${d.tags ? `<dt>Từ khóa</dt><dd>${d.tags.split(',').map(t => t.trim()).filter(Boolean).map(t => `<button class="tag k" data-act="tag" data-v="${esc(t)}">${esc(t)}</button>`).join(' ')}</dd>` : ''}</dl>
  <section class="stack" style="gap:12px"><h2>Các phiên bản</h2><ul class="vers">${d.versions.map(x => `<li><b>${x.n}</b><div>${esc(x.note || (x.n === 1 ? 'Bản đầu tiên' : 'Cập nhật nội dung'))}<div class="mute sm">${date(x.created_at)}, ${esc(x.by_name)}</div></div>${x.kind === 'link' ? `<a class="ic" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" aria-label="Mở bản ${x.n}">${ic('ext')}</a>` : `<button class="ic" data-act="down" data-id="${esc(d.id)}" data-v="${esc(x.id)}" aria-label="Tải bản ${x.n}">${ic('down')}</button>`}</li>`).join('')}</ul></section></aside></div></div>`;
}

/* ---------- Xem trước ---------- */
const lib = (src, name) => window[name] ? Promise.resolve(window[name]) : new Promise((y, n) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/' + src; s.onload = () => y(window[name]); s.onerror = () => n(Error('Không tải được trình đọc. Hãy kiểm tra mạng hoặc tải file về.')); document.head.append(s); });
const paper = t => { let h = '', ul = false; for (const l of t.split(/\r?\n/)) { const li = /^- /.test(l); if (li && !ul) h += '<ul>'; if (!li && ul) h += '</ul>'; ul = li; h += li ? `<li>${esc(l.slice(2))}</li>` : /^## /.test(l) ? `<h2>${esc(l.slice(3))}</h2>` : l.trim() ? `<p>${esc(l)}</p>` : ''; } return `<div class="paper">${h}${ul ? '</ul>' : ''}</div>`; };
async function preview(d, my) {
  const v = d.versions[0], el = $('#view'), live = () => my === seq && el.isConnected, e = ext(v).toLowerCase();
  const none = m => el.innerHTML = `<div class="empty" style="background:none">${m}</div>`;
  try {
    if (v.kind === 'link') return none(`<h3>Tài liệu là một đường dẫn</h3><p style="overflow-wrap:anywhere">${esc(v.url)}</p>`);
    if (v.kind === 'text') return el.innerHTML = paper(v.text);
    if (!['pdf', 'docx', 'txt', 'md', 'csv', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'mp4', 'webm', 'mp3'].includes(e)) return none(`<h3>${esc(v.file_name)}</h3><p>Loại file này chưa xem trực tiếp được. Hãy tải về để mở.</p>`);
    const b = await S.blob(v); if (!live()) return;
    const url = t => { const u = URL.createObjectURL(new Blob([b], { type: t })); urls.push(u); return u; };
    if (/png|jpe?g|gif|webp/.test(e)) el.innerHTML = `<img src="${url('image/' + e.replace('jpg', 'jpeg'))}" alt="${esc(d.title)}">`;
    else if (/mp4|webm/.test(e)) el.innerHTML = `<video controls src="${url('video/' + e)}"></video>`;
    else if (e === 'mp3') el.innerHTML = `<audio controls src="${url('audio/mpeg')}"></audio>`;
    else if (/txt|md|csv/.test(e)) { const t = await b.text(); if (live()) el.innerHTML = `<div class="paper"><pre>${esc(t.slice(0, 200000))}</pre></div>`; }
    else if (e === 'docx') {
      const m = await lib('mammoth/1.8.0/mammoth.browser.min.js', 'mammoth'), { value } = await m.convertToHtml({ arrayBuffer: await b.arrayBuffer() }); if (!live()) return;
      const f = document.createElement('iframe'); f.setAttribute('sandbox', ''); f.title = d.title; // sandbox rỗng: file của người dùng không chạy được mã
      f.srcdoc = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src data:;style-src 'unsafe-inline'"><style>body{font:16px/1.65 "Times New Roman",serif;max-width:720px;margin:0 auto;padding:36px 24px;color:#222}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 8px}</style>${value}`;
      el.replaceChildren(f);
    } else {
      const J = await lib('pdf.js/3.11.174/pdf.min.js', 'pdfjsLib'); J.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf = await J.getDocument({ data: await b.arrayBuffer(), isEvalSupported: false }).promise; if (!live()) return; // tắt eval để PDF độc hại không chạy được mã
      el.innerHTML = ''; let p = 0;
      const more = async () => { for (const end = Math.min(p + 10, pdf.numPages); p < end;) { const g = await pdf.getPage(++p); if (!live()) return; const w = Math.min(el.clientWidth - 24, 860), r = Math.min(devicePixelRatio || 1, 2), vp = g.getViewport({ scale: w / g.getViewport({ scale: 1 }).width * r }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; c.style.width = w + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Trang ' + p); el.append(c); await g.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; }
        if (p < pdf.numPages) { const n = document.createElement('button'); n.className = 'btn'; n.style.cssText = 'display:flex;margin:0 auto'; n.textContent = `Xem tiếp, còn ${pdf.numPages - p} trang`; n.onclick = () => { n.remove(); more(); }; el.append(n); } };
      await more();
    }
  } catch (x) { if (live()) none(`<h3>Không xem trước được</h3><p>${esc(x.message)}</p>`); }
}
async function comments(id) {
  const a = await S.comments(id), el = $('#cm'); if (!el || location.hash !== '#doc-' + id) return;
  el.innerHTML = a.map(c => `<li><span class="ava"${c.by_role === 'sv' ? '' : ' style="background:var(--red)"'}>${initials(c.by_name || '?')}</span><div><h3>${esc(c.by_name)} <span class="mute sm" style="font-weight:400">${c.by_role === 'sv' ? '' : role(c.by_role) + ', '}${ago(c.created_at)}</span></h3><p>${esc(c.body)}</p>${c.user_id === S.me.id || staff() ? `<button class="link sm" data-act="delcm" data-id="${esc(c.id)}" data-doc="${esc(id)}">Xóa</button>` : ''}</div></li>`).join('') || '<li style="display:block" class="mute">Chưa có câu hỏi nào.</li>';
}
function drawLib() {
  const a = newest(ok()).filter(d => (!F.sub || d.subject_id === F.sub) && (!F.type || d.type === F.type) && hit([d.title, d.description, d.tags, d.source, d.owner_name, d.type, sub(d.subject_id).name, d.versions[0].file_name].join(' '), F.q));
  if (F.sort === 'down') a.sort((x, y) => y.downloads - x.downloads); if (F.sort === 'az') a.sort((x, y) => x.title.localeCompare(y.title, 'vi'));
  $('#lib').innerHTML = `<p class="mute" style="margin-bottom:12px" aria-live="polite">${a.length} tài liệu</p>` + list(a, '<h3>Không có tài liệu khớp</h3><p>Thử bớt từ khóa hoặc bỏ bộ lọc.</p><button class="btn alt" data-act="clear">Xóa bộ lọc</button>');
}

function render(type = '') {
  const my = ++seq; urls.forEach(URL.revokeObjectURL); urls = [];
  if (S.recovery) { auth = 'newpw'; return authPage(); }
  if (!S.me) return authPage();
  const h = location.hash.slice(1) || 'home';
  if (h.startsWith('doc-')) {
    const d = doc(h.slice(4)); frame('library', d ? docPage(d) : lost); if (!d) return;
    preview(d, my); comments(d.id).catch(e => toast(e.message));
    if (viewed !== d.id) { viewed = d.id; S.log(d.id, 'view').then(() => { if (d.status === 'approved') d.views++; }).catch(() => {}); }
    return;
  }
  viewed = '';
  if (h.startsWith('subject-')) return frame('subjects', subjectPage(h.slice(8), typeof type === 'string' ? type : ''));
  if (onChatPage()) { chat.sig = ''; chat.lim = 60; chat.tried = false; frame('chat', chatPage()); drawAtt(); return drawChat(true).catch(e => toast(e.message)); }
  const k = Object.hasOwn(pages, h) && !(['review', 'stats'].includes(h) && !staff()) ? h : 'home';
  if (k === 'menu') frame('menu', ''); frame(k, pages[k]()); if (k === 'library') drawLib(); if (k === 'share') drawRank().catch(e => toast(e.message));
}

/* ---------- Hộp thoại ---------- */
const dlg = $('#dlg');
function open(title, body) { dlg.innerHTML = `<div class="dh"><h2 id="dlg-h">${title}</h2><button class="ic" data-act="close" aria-label="Đóng">${ic('x')}</button></div><div class="db">${body}</div>`; dlg.showModal(); dlg.scrollTop = 0; }
const picker = `<div class="seg" role="group" aria-label="Nguồn"><button type="button" data-act="kind" data-v="file" aria-pressed="true">Tải file</button><button type="button" data-act="kind" data-v="link" aria-pressed="false">Dán đường dẫn</button></div>
  <div class="drop" id="drop">${ic('up')}<b id="drop-t">Kéo file vào đây hoặc bấm để chọn</b><span class="mute sm">PDF, Word, PowerPoint, Excel, ảnh, video. Tối đa ${C.dungLuongToiDaMB} MB.</span><input type="file" id="up-file" aria-label="Chọn file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.png,.jpg,.jpeg,.gif,.webp,.mp4,.webm,.mp3,.zip"></div>
  <label class="f" id="up-link" hidden>Đường dẫn<input id="up-url" name="url" type="url" placeholder="https://"></label>`;
const fields = (d, s) => `<label class="f">Tên tài liệu<input id="d-title" name="title" maxlength="250" minlength="2" value="${esc(d.title)}" required></label><div class="two"><label class="f">Môn học<select id="d-sub" name="subject_id" required>${opt('', 'Chọn môn', s)}${D.subjects.map(x => opt(x.id, x.name, s)).join('')}</select></label><label class="f">Loại<select id="d-type" name="type">${TYPES.map(t => opt(t, t, d.type)).join('')}</select></label></div>
  <label class="f">Mô tả ngắn<textarea id="d-desc" name="description" maxlength="600">${esc(d.description)}</textarea></label><label class="f">Tác giả, nguồn gốc<input id="d-src" name="source" maxlength="250" value="${esc(d.source)}" required placeholder="Ví dụ: tự biên soạn, hoặc tên tác giả và nơi công bố"></label><label class="f">Từ khóa <small>Cách nhau bằng dấu phẩy</small><input id="d-tags" name="tags" maxlength="200" value="${esc(d.tags)}"></label>`;
const setPick = f => { if (!f) return; if (f.size > C.dungLuongToiDaMB * 1048576) return toast(`File nặng ${size(f.size)}, vượt mức ${C.dungLuongToiDaMB} MB.`); if (!f.size) return toast('File đang trống.'); pick = f; $('#drop-t').textContent = `${f.name}, ${size(f.size)}`; const t = $('#d-title'); if (t && !t.value) t.value = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '); };
const payload = fd => { if (!$('#up-link').hidden) { const u = (fd.get('url') || '').trim(); if (!/^https?:\/\/\S+$/i.test(u)) throw Error('Đường dẫn cần bắt đầu bằng https://'); return { kind: 'link', url: u }; } if (!pick) throw Error('Hãy chọn một file.'); return { kind: 'file', file: pick }; };
const privacy = () => open('Thông báo xử lý dữ liệu cá nhân', `<dl><dt>Dữ liệu</dt><dd>Họ tên, email, mã số, lớp hoặc khoa; tài liệu, bình luận, tin nhắn chat và lượt đẩy của bạn.</dd><dt>Mục đích 1</dt><dd>Tạo, quản lý tài khoản và phân quyền trong thư viện.</dd><dt>Mục đích 2</dt><dd>Nghiên cứu khoa học, từ nhật ký xem và tải đã ẩn danh. Chỉ thực hiện khi bạn chọn đồng ý riêng.</dd><dt>Ai xem được</dt><dd>Quản trị viên xem hồ sơ. Thành viên khác thấy họ tên và vai trò cạnh nội dung bạn đăng, tin nhắn chat và thứ hạng đóng góp; không biết bạn đã đẩy tài liệu nào.</dd><dt>Bên kiểm soát</dt><dd>${esc(C.donVi)}${C.lienHe ? ', ' + esc(C.lienHe) : ''}</dd><dt>Quyền của bạn</dt><dd>Xem, chỉnh sửa, yêu cầu xóa dữ liệu và rút lại sự đồng ý. Sửa hồ sơ và rút đồng ý nghiên cứu ngay ở trang Tài khoản; yêu cầu xóa tài khoản gửi tới nhóm phụ trách.</dd></dl><p class="mute sm">Xây dựng theo <a href="https://lawgical.vn/tra-cuu/van-ban/luat-91-2025-qh15#dieu-9" target="_blank" rel="noopener noreferrer">Điều 9 Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15</a>.</p>`);

const grow = () => { const t = $('#msg'); if (t) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 3, 140) + 'px'; } };
const drawPick = q => { const a = newest(ok()).filter(d => hit(d.title + ' ' + sub(d.subject_id).name, q)).slice(0, 12); $('#at-l').innerHTML = a.map(d => `<button data-act="pickdoc" data-id="${esc(d.id)}"><span class="pg" style="${pal(sub(d.subject_id))}">${esc(ext(d.versions[0]))}</span><span><b>${esc(d.title)}</b><small class="mute">${esc(sub(d.subject_id).short)}</small></span></button>`).join('') || '<p class="mute">Không có tài liệu khớp.</p>'; };

/* ---------- Thao tác ---------- */
const A = {
  auth: b => { auth = b.dataset.v; authPage(); }, wants: b => { wants = !!b.dataset.v; document.querySelectorAll('[data-act=wants]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#up-code-l').textContent = wants ? 'Mã giảng viên' : 'Mã sinh viên'; $('#up-class-l').textContent = wants ? 'Khoa, bộ môn' : 'Lớp'; $('#up-wait').hidden = !wants; },
  eye: b => { const i = b.previousElementSibling, s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.textContent = s ? 'Ẩn' : 'Hiện'; }, privacy,
  quick: async b => { await S.quick(b.dataset.v); await start(); go('home'); },
  out: async () => { off?.(); off = null; unread = 0; chat.draft = {}; chat.att = null; await S.signOut(); auth = 'in'; F = { q: '', sub: '', type: '', sort: 'new' }; D = EMPTY; go('home'); },
  per: b => { R = +b.dataset.v; const y = scrollY; render(); scrollTo(0, y); }, unatt: () => { chat.att = null; drawAtt(); },
  vote: async b => { const id = b.dataset.id, on = !D.voted.includes(id); await S.vote(id, on); D.voted = on ? [...D.voted, id] : D.voted.filter(x => x !== id); const n = D.votes[id] = Math.max(0, (D.votes[id] || 0) + (on ? 1 : -1)); b.setAttribute('aria-pressed', on); if (b.classList.contains('btn')) { b.classList.toggle('on', on); b.innerHTML = `${ic('push')}${on ? 'Đã đẩy' : 'Đẩy tài liệu'}, ${n} lượt`; } toast(on ? 'Đã đẩy tài liệu lên một lượt.' : 'Đã rút lượt đẩy.'); if (location.hash === '#share') await drawRank(); },
  copy: async () => { try { await navigator.clipboard.writeText(location.href); toast('Đã chép link tài liệu. Người nhận cần đăng nhập để xem.'); } catch { toast('Trình duyệt không cho chép. Hãy chép link trên thanh địa chỉ.'); } },
  tochat: b => { chat.att = b.dataset.id; const d = doc(chat.att); open('Gửi vào phòng nào?', `<p>Chia sẻ <b>${esc(d.title)}</b> với mọi người.</p><div class="stack" style="gap:10px"><a class="btn" href="#chat">Chat chung cả lớp</a><a class="btn alt" href="#chat-${esc(d.subject_id)}">Phòng ${esc(sub(d.subject_id).name)}</a></div>`); },
  attach: () => { open('Chọn tài liệu để gửi', `<label class="f">Tìm trong kho<input id="at-q" type="search" placeholder="Tên tài liệu"></label><div id="at-l" class="pick"></div>`); drawPick(''); },
  pickdoc: b => { chat.att = b.dataset.id; dlg.close(); drawAtt(); $('#msg')?.focus(); },
  older: async () => { chat.lim += 60; await drawChat(); }, delmsg: async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Bấm lần nữa để xóa'; return; } await S.delMessage(b.dataset.id); await drawChat(); },
  close: () => dlg.close(), clear: () => { F = { ...F, q: '', sub: '', type: '' }; go('library'); }, tag: b => { F = { q: b.dataset.v, sub: '', type: '', sort: 'new' }; go('library'); }, tab: b => render(b.dataset.v),
  kind: b => { document.querySelectorAll('[data-act=kind]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#drop').hidden = b.dataset.v === 'link'; $('#drop').style.display = b.dataset.v === 'link' ? 'none' : ''; $('#up-link').hidden = b.dataset.v !== 'link'; $('#up-link').style.display = b.dataset.v !== 'link' ? 'none' : ''; },
  upload: b => { pick = null; open('Tải tài liệu lên', `<form class="g" id="f-doc">${picker}${fields({ type: 'Bài giảng' }, b.dataset.sub || (location.hash.startsWith('#subject-') ? location.hash.slice(9) : ''))}<label class="chk"><input type="checkbox" id="d-right" required><span>Tôi có quyền chia sẻ tài liệu này và đã ghi đúng tên tác giả, nguồn gốc.</span></label>${staff() ? '' : '<p class="note sm">Giảng viên sẽ xem và duyệt trước khi tài liệu hiển thị với cả lớp.</p>'}<div class="err" role="alert"></div><button class="btn">${staff() ? 'Đăng tài liệu' : 'Gửi duyệt'}</button></form>`); A.kind($('[data-act=kind]')); },
  version: b => { const d = doc(b.dataset.id); pick = null; open('Cập nhật phiên bản', `<form class="g" id="f-ver" data-id="${esc(d.id)}"><p>Bản mới thay bản ${d.versions[0].n} của <b>${esc(d.title)}</b>. Các bản cũ vẫn được giữ.</p>${picker}<label class="f">Có gì thay đổi?<input id="v-note" name="note" maxlength="200" required placeholder="Ví dụ: cập nhật theo văn bản mới"></label>${staff() ? '' : '<p class="note sm">Tài liệu tạm ẩn với người khác cho đến khi bản mới được duyệt.</p>'}<div class="err" role="alert"></div><button class="btn">Lưu bản mới</button></form>`); A.kind($('[data-act=kind]')); },
  edit: b => { const d = doc(b.dataset.id); open('Sửa thông tin', `<form class="g" id="f-edit" data-id="${esc(d.id)}">${fields(d, d.subject_id)}${staff() ? '' : '<p class="note sm">Sau khi sửa, tài liệu cần được duyệt lại.</p>'}<div class="err" role="alert"></div><button class="btn">Lưu</button></form>`); },
  del: b => open('Xóa tài liệu?', `<p>Tài liệu <b>${esc(doc(b.dataset.id).title)}</b>, mọi phiên bản và phần hỏi đáp sẽ bị xóa hẳn.</p><div class="row"><button class="btn" data-act="delok" data-id="${esc(b.dataset.id)}">Xóa hẳn</button><button class="btn alt" data-act="close">Giữ lại</button></div>`),
  delok: async b => { await S.delDoc(b.dataset.id); dlg.close(); await reload(); go('library'); toast('Đã xóa tài liệu.'); },
  mark: async b => { const id = b.dataset.id, on = !D.marks.includes(id); await S.mark(id, on); D.marks = on ? [...D.marks, id] : D.marks.filter(x => x !== id); b.setAttribute('aria-pressed', on); if (b.classList.contains('btn')) { b.classList.toggle('on', on); b.innerHTML = ic('mark') + (on ? 'Đã lưu' : 'Lưu lại'); } if (location.hash === '#saved') render(); toast(on ? 'Đã lưu tài liệu.' : 'Đã bỏ lưu.'); },
  down: async b => { const d = doc(b.dataset.id), v = d.versions.find(x => x.id === b.dataset.v); if (await saveFile(await S.blob(v), v.file_name)) { await S.log(d.id, 'download'); if (d.status === 'approved') d.downloads++; } },
  approve: async b => { await S.review(b.dataset.id, 'approved'); await reload(); toast('Đã duyệt, cả lớp thấy được tài liệu.'); go('review'); },
  reject: b => open('Gửi lại kèm góp ý', `<form class="g" id="f-rej" data-id="${esc(b.dataset.id)}"><label class="f">Cần sửa điều gì?<textarea id="rj-note" name="note" maxlength="500" required></textarea></label><div class="err" role="alert"></div><button class="btn">Gửi lại cho người đăng</button></form>`),
  delcm: async b => { await S.delComment(b.dataset.id); comments(b.dataset.doc); },
  subject: b => { const s = D.subjects.find(x => x.id === b.dataset.id) || { color: D.subjects.length % PALETTE.length, grp: GROUPS[1] }; open(s.id ? 'Sửa môn học' : 'Thêm môn học', `<form class="g" id="f-sub" data-id="${esc(s.id || '')}"><label class="f">Tên môn<input id="s-name" name="name" minlength="2" maxlength="120" value="${esc(s.name)}" required></label><div class="two"><label class="f">Tên ngắn trên gáy sách<input id="s-short" name="short" maxlength="24" value="${esc(s.short)}" required></label><label class="f">Khối kiến thức<input id="s-grp" name="grp" list="grps" maxlength="60" value="${esc(s.grp)}" required><datalist id="grps">${GROUPS.map(g => `<option value="${g}">`).join('')}</datalist></label></div><label class="f">Mô tả<textarea id="s-desc" name="description" maxlength="400">${esc(s.description)}</textarea></label><div class="f" style="display:grid;gap:8px"><b class="sm">Màu gáy sách</b><div class="sw">${PALETTE.map(([c], i) => `<label style="--c:${c}"><input type="radio" name="color" id="s-c${i}" value="${i}" aria-label="Màu ${i + 1}"${i === s.color ? ' checked' : ''}></label>`).join('')}</div></div><div class="err" role="alert"></div><div class="row sp"><button class="btn">Lưu môn học</button>${s.id && S.me.role === 'admin' ? `<button type="button" class="btn bad" data-act="delsub" data-id="${esc(s.id)}">Xóa môn</button>` : ''}</div></form>`); },
  delsub: async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Bấm lần nữa để xóa'; return; } await S.delSubject(b.dataset.id); dlg.close(); await reload(); go('subjects'); toast('Đã xóa môn học.'); },
  consent: async b => { await S.consent(b.checked); toast(b.checked ? 'Cảm ơn bạn đã tham gia nghiên cứu.' : 'Đã rút đồng ý và xóa nhật ký.'); },
  csv: async b => {
    const q = x => { x = String(x ?? ''); if (/^[=+\-@\t\r]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }; let rows; // chặn công thức Excel ẩn trong tên tài liệu
    if (b.dataset.v === 'docs') rows = [['ten', 'mon', 'loai', 'nguoi_dang_la', 'so_phien_ban', 'luot_xem', 'luot_tai', 'luot_day', 'ngay_dang', 'cap_nhat'], ...ok().map(d => [d.title, sub(d.subject_id).name, d.type, role(d.owner_role), d.versions.length, d.views, d.downloads, D.votes[d.id] || 0, d.created_at, d.updated_at])];
    else { const e = await S.events(), m = new Map(); if (!e.length) return toast('Chưa có nhật ký nào được ghi.'); const ids = [...new Set(e.map(x => x.user_id))].map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]); ids.forEach(([, i], n) => m.set(i, 'P' + (n + 1))); rows = [['nguoi_dung', 'hanh_dong', 'tai_lieu', 'mon', 'loai', 'thoi_diem'], ...e.map(x => { const d = doc(x.document_id); return [m.get(x.user_id), x.kind === 'view' ? 'xem' : 'tai', d?.title, d && sub(d.subject_id).name, d?.type, x.at]; })]; }
    if (await saveFile(new Blob(['\ufeff' + rows.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' }), b.dataset.v === 'docs' ? 'thong-ke-tai-lieu.csv' : 'nhat-ky-an-danh.csv')) toast('Đã xuất file CSV.');
  }
};
const meta = fd => Object.fromEntries(['title', 'subject_id', 'type', 'description', 'source', 'tags'].map(k => [k, fd.get(k).trim()]));
const done = async (h, m) => { dlg.close(); await reload(); go(h); toast(m); };
const X = {
  'f-in': async (f, d) => { await S.signIn(d.get('email').trim(), d.get('pw'), !!d.get('keep')); await start(); go('home'); },
  'f-up': async (f, d) => { const r = await S.signUp({ full_name: d.get('full_name').trim(), code: d.get('code').trim(), class_name: d.get('class_name').trim(), email: d.get('email').trim(), pw: d.get('pw'), wants_staff: wants, research: !!d.get('research') }); if (r.confirm) { auth = 'sent'; return authPage(); } await start(); go('home'); },
  'f-msg': async (f, d) => { const r = room(), at = chat.att && doc(chat.att), b = d.get('body').trim() || (at ? 'Mời mọi người xem tài liệu này.' : ''); if (!b) return; await S.send(r, b, at?.id); f.reset(); $('#msg').value = ''; grow(); delete chat.draft[r]; chat.att = null; drawAtt(); await drawChat(true); $('#msg')?.focus(); },
  'f-forgot': async (f, d) => { await S.resetPw(d.get('email').trim()); auth = 'sent'; authPage(); },
  'f-newpw': async (f, d) => { await S.setPw(d.get('pw')); auth = 'in'; await start(); go('home'); toast('Đã đổi mật khẩu.'); },
  'f-find': async (f, d) => { F = { q: d.get('q').trim(), sub: '', type: '', sort: 'new' }; go('library'); },
  'f-doc': async (f, d) => { const id = await S.addDoc(meta(d), payload(d)); await done('doc-' + id, staff() ? 'Đã đăng tài liệu.' : 'Đã gửi, chờ giảng viên duyệt.'); },
  'f-ver': async (f, d) => { await S.addVersion(f.dataset.id, payload(d), d.get('note').trim()); await done('doc-' + f.dataset.id, 'Đã lưu bản mới.'); },
  'f-edit': async (f, d) => { await S.editDoc(f.dataset.id, meta(d)); await done('doc-' + f.dataset.id, 'Đã lưu thông tin.'); },
  'f-rej': async (f, d) => { await S.review(f.dataset.id, 'rejected', d.get('note').trim()); await done('review', 'Đã gửi góp ý cho người đăng.'); },
  'f-sub': async (f, d) => { const s = { id: f.dataset.id || undefined, color: +d.get('color') }; for (const k of ['name', 'short', 'grp', 'description']) s[k] = d.get(k).trim(); await S.saveSubject(s); await done(s.id ? 'subject-' + s.id : 'subjects', 'Đã lưu môn học.'); },
  'f-cm': async (f, d) => { const b = d.get('body').trim(); if (!b) throw Error('Hãy nhập nội dung.'); await S.addComment(f.dataset.id, b); f.reset(); await comments(f.dataset.id); },
  'f-me': async (f, d) => { await S.updateMe({ full_name: d.get('full_name').trim(), code: d.get('code').trim(), class_name: d.get('class_name').trim() }); render(); toast('Đã lưu hồ sơ.'); }
};
document.addEventListener('click', async e => {
  const g = e.target.closest('[data-go]'); if (g) return go(g.dataset.go);
  const l = e.target.closest('[data-link]'); if (l) S.log(l.dataset.link, 'download').catch(() => {});
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  try { const r = A[b.dataset.act](b); if (r instanceof Promise) { b.disabled = true; await r; } } catch (x) { if (b.type === 'checkbox') b.checked = !b.checked; toast(x.message); } finally { b.disabled = false; }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, b = $('button:not([type=button])', f), er = $('.err', f), t = b?.innerHTML; if (b?.disabled) return; if (er) er.textContent = ''; if (b) { b.disabled = true; if (f.id !== 'f-msg') b.textContent = 'Đang xử lý…'; }
  try { await X[f.id](f, new FormData(f)); } catch (x) { er ? er.textContent = x.message : toast(x.message); } finally { if (b) { b.disabled = false; b.innerHTML = t; } }
});
document.addEventListener('input', e => { const k = e.target.dataset.f; if (k) { F[k] = e.target.value; drawLib(); } if (e.target.id === 'msg') { chat.draft[room()] = e.target.value; grow(); } if (e.target.id === 'at-q') drawPick(e.target.value); });
// Enter để gửi, Shift+Enter xuống dòng. Bỏ qua Enter khi bộ gõ tiếng Việt đang ghép chữ; trên điện thoại Enter luôn xuống dòng.
document.addEventListener('keydown', e => { if (e.target.id === 'msg' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && matchMedia('(pointer:fine)').matches) { e.preventDefault(); e.target.form.requestSubmit(); } });
document.addEventListener('change', async e => { const t = e.target; if (t.id === 'up-file') setPick(t.files[0]); if (t.dataset.role) { try { await S.setRole(t.dataset.role, t.value); toast('Đã đổi vai trò.'); } catch (x) { toast(x.message); } await reload(); render(); } });
for (const n of ['dragover', 'dragleave', 'drop']) document.addEventListener(n, e => { const d = $('#drop'); if (!d || !dlg.open) return; e.preventDefault(); d.classList.toggle('over', n === 'dragover'); if (n === 'drop' && $('#up-link').hidden) setPick(e.dataTransfer.files[0]); });
window.addEventListener('hashchange', () => { dlg.close(); render(); scrollTo(0, 0); $('#main')?.focus({ preventScroll: true }); });
window.addEventListener('recovery', () => render());
document.title = C.ten;
S.init().then(async u => { if (u) await start(); render(); }).catch(e => { $('#app').innerHTML = `<div class="boot"><p>${esc(e.message)}</p><p><a href="">Tải lại trang</a></p></div>`; });
}

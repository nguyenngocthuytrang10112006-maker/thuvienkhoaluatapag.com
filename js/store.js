// Lớp dữ liệu. demoStore: lưu trong trình duyệt. cloudStore: Supabase. Hai lớp có cùng các hàm.
window.uid = () => crypto.randomUUID ? crypto.randomUUID() : ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
const extOf = n => (n.includes('.') ? n.split('.').pop() : '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);

const SAMPLE = { g: ['gv', 'Giảng viên mẫu'], s: ['sv', 'Sinh viên mẫu'], b: ['svb', 'Sinh viên mẫu B'], c: ['svc', 'Sinh viên mẫu C'] };
function demoStore() {
  let idb = null, st = null, me = null; const mem = new Map();
  const tx = (store, mode, fn) => new Promise((ok, no) => { const t = idb.transaction(store, mode), r = fn(t.objectStore(store)); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); });
  const get = async k => idb ? tx('kv', 'readonly', s => s.get(k)) : mem.get(k);
  const put = async (k, v) => idb ? tx('kv', 'readwrite', s => s.put(v, k)) : void mem.set(k, v);
  const rm = async k => idb ? tx('kv', 'readwrite', s => s.delete(k)) : void mem.delete(k);
  const save = () => put('state', st);
  const sess = v => { try { if (v === undefined) return localStorage.getItem('kemo-me') || sessionStorage.getItem('kemo-me'); localStorage.removeItem('kemo-me'); sessionStorage.removeItem('kemo-me'); if (v) (v.keep ? localStorage : sessionStorage).setItem('kemo-me', v.id); } catch { return null; } };
  const hash = async (p, salt) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + p)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const staff = () => me && me.role !== 'sv';
  const own = d => { if (!d || (d.owner_id !== me.id && !staff())) throw Error('Bạn không có quyền sửa tài liệu này.'); return d; };
  const doc = id => st.docs.find(d => d.id === id);
  function fresh() {
    const S = window.SEED, now = Date.now(), day = 864e5, who = SAMPLE;
    const u = (id, role, full_name, code, class_name) => ({ id, role, full_name, code, class_name, email: id + '@demo.vn', wants_staff: false, research_consent: true, demo: true, created_at: new Date(now - 20 * day).toISOString() });
    return {
      users: [u('gv', 'gv', 'Giảng viên mẫu', 'GV001', 'Khoa Luật'), u('sv', 'sv', 'Sinh viên mẫu', 'SV001', 'Luật K01'), u('admin', 'admin', 'Quản trị mẫu', 'QT001', '')],
      subjects: S.subjects.map(([id, name, short, grp, color, description]) => ({ id, name, short, grp, color, description })),
      docs: S.docs.map(([subject_id, title, type, description, tags, w, ago, views, downloads, text, status], i) => {
        const at = new Date(now - ago * day - i * 36e5 - 18e5).toISOString(), [owner_id, owner_name] = who[w];
        return { id: 'mau' + (i + 1), subject_id, title, type, description, tags, source: 'Nội dung mẫu của bản dùng thử', owner_id, owner_name, owner_role: owner_id === 'gv' ? 'gv' : 'sv', status: status || 'approved', review_note: '', views, downloads, created_at: at, updated_at: at,
          versions: [{ id: 'v' + i, n: 1, kind: 'text', text, file_name: title + '.txt', size: new Blob([text]).size, mime: 'text/plain', note: '', by_name: owner_name, created_at: at }] };
      }),
      marks: { sv: ['mau2', 'mau5'], gv: ['mau1'] },
      comments: [{ id: 'c1', document_id: 'mau2', user_id: 'sv', by_name: 'Sinh viên mẫu', by_role: 'sv', body: 'Khi một tình huống có hai vấn đề pháp lý thì viết hai lần IRAC hay gộp lại ạ?', created_at: new Date(now - day).toISOString() },
        { id: 'c2', document_id: 'mau2', user_id: 'gv', by_name: 'Giảng viên mẫu', by_role: 'gv', body: 'Viết riêng từng vấn đề, sau đó có một đoạn kết luận chung ở cuối bài.', created_at: new Date(now - day / 2).toISOString() }],
      events: []
    };
  }
  // Thêm dữ liệu mẫu của tính năng mới cho người đã mở bản cũ.
  const upgrade = () => {
    const now = Date.now(), day = 864e5;
    if (!st.votes) { st.votes = []; for (const [i, w, m, o] of SEED.votes) if (st.docs.some(d => d.id === 'mau' + i)) [[w, 0.2, 6], [m - w, 8, 20], [o, 32, 30]].forEach(([n, from, span], k) => { for (let j = 0; j < n; j++) st.votes.push({ user_id: `x${k}-${j}`, document_id: 'mau' + i, created_at: new Date(now - (from + span * j / Math.max(n, 1)) * day).toISOString() }); }); }
    if (!st.messages) st.messages = SEED.chat.map(([room, w, min, body, i], k) => ({ id: 'm' + k, subject_id: room || null, document_id: i ? 'mau' + i : null, user_id: SAMPLE[w][0], by_name: SAMPLE[w][1], by_role: w === 'g' ? 'gv' : 'sv', body, created_at: new Date(now - min * 6e4).toISOString() }));
  };
  const count = since => { const c = {}; for (const v of st.votes) if ((!since || v.created_at >= since) && doc(v.document_id)?.status === 'approved') c[v.document_id] = (c[v.document_id] || 0) + 1; return c; };
  const version = async (p, note) => {
    const v = { id: uid(), kind: p.kind, note: note || '', by_name: me.full_name, created_at: new Date().toISOString(), file_name: '', size: 0, mime: '' };
    if (p.kind === 'link') return { ...v, url: p.url };
    await put('file:' + v.id, p.file);
    return { ...v, file_name: p.file.name, size: p.file.size, mime: p.file.type };
  };
  return {
    demo: true, get me() { return me; },
    async init() {
      try { idb = await new Promise((ok, no) => { const r = indexedDB.open('ke-mo', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); } catch { idb = null; }
      st = await get('state'); if (!st) st = fresh(); if (!st.votes || !st.messages) { upgrade(); await save(); }
      const id = sess(); me = st.users.find(u => u.id === id) || null; return me;
    },
    async quick(role) { me = st.users.find(u => u.id === role); sess({ id: me.id, keep: true }); return me; },
    async signIn(email, pw, keep) {
      const u = st.users.find(u => u.email === email.toLowerCase());
      if (!u || !(u.demo ? pw === '123456' : u.pw === await hash(pw, u.salt))) throw Error('Email hoặc mật khẩu chưa đúng.');
      me = u; sess({ id: u.id, keep }); return u;
    },
    async signUp(f) {
      const email = f.email.toLowerCase(); if (st.users.some(u => u.email === email)) throw Error('Email này đã có tài khoản.');
      const salt = uid(); me = { id: uid(), role: 'sv', full_name: f.full_name, code: f.code, class_name: f.class_name, email, wants_staff: f.wants_staff, research_consent: f.research, salt, pw: await hash(f.pw, salt), created_at: new Date().toISOString() };
      st.users.push(me); await save(); sess({ id: me.id, keep: true }); return { user: me };
    },
    async signOut() { me = null; sess(null); },
    async resetPw() { throw Error('Bản dùng thử không gửi email. Tính năng này hoạt động sau khi nối Supabase.'); },
    async load() {
      return structuredClone({ subjects: st.subjects, docs: st.docs.filter(d => d.status === 'approved' || d.owner_id === me.id || staff()), marks: st.marks[me.id] || [], votes: count(), voted: st.votes.filter(v => v.user_id === me.id).map(v => v.document_id), users: me.role === 'admin' ? st.users : [] });
    },
    async saveSubject(s) { if (!staff()) throw Error('Chỉ giảng viên được sửa môn học.'); const o = st.subjects.find(x => x.id === s.id); if (o) Object.assign(o, s); else st.subjects.push({ ...s, id: uid() }); await save(); },
    async delSubject(id) { if (me.role !== 'admin') throw Error('Chỉ quản trị viên được xóa môn học.'); if (st.docs.some(d => d.subject_id === id)) throw Error('Môn học còn tài liệu. Hãy chuyển hoặc xóa tài liệu trước.'); st.subjects = st.subjects.filter(s => s.id !== id); st.messages = st.messages.filter(m => m.subject_id !== id); await save(); },
    async addDoc(m, p) {
      const v = await version(p, ''), at = v.created_at, id = uid();
      st.docs.push({ id, ...m, owner_id: me.id, owner_name: me.full_name, owner_role: me.role, status: staff() ? 'approved' : 'pending', review_note: '', views: 0, downloads: 0, created_at: at, updated_at: at, versions: [{ ...v, n: 1 }] }); await save(); return id;
    },
    async editDoc(id, m) { const d = own(doc(id)); Object.assign(d, m, { updated_at: new Date().toISOString() }); if (!staff()) { d.status = 'pending'; d.review_note = ''; } await save(); },
    async addVersion(id, p, note) { const d = own(doc(id)), v = await version(p, note); d.versions.unshift({ ...v, n: d.versions[0].n + 1 }); d.updated_at = v.created_at; if (!staff()) { d.status = 'pending'; d.review_note = ''; } await save(); },
    async delDoc(id) { const d = own(doc(id)); for (const v of d.versions) if (v.kind === 'file') await rm('file:' + v.id); st.docs = st.docs.filter(x => x !== d); st.comments = st.comments.filter(c => c.document_id !== id); st.events = st.events.filter(e => e.document_id !== id); st.votes = st.votes.filter(v => v.document_id !== id); st.messages.forEach(m => { if (m.document_id === id) m.document_id = null; }); await save(); },
    async review(id, status, note) { if (!staff()) throw Error('Chỉ giảng viên được duyệt.'); Object.assign(doc(id), { status, review_note: note || '' }); await save(); },
    async mark(id, on) { const a = new Set(st.marks[me.id] || []); on ? a.add(id) : a.delete(id); st.marks[me.id] = [...a]; await save(); },
    async comments(id) { return structuredClone(st.comments.filter(c => c.document_id === id)); },
    async addComment(id, body) { st.comments.push({ id: uid(), document_id: id, user_id: me.id, by_name: me.full_name, by_role: me.role, body, created_at: new Date().toISOString() }); await save(); },
    async delComment(id) { st.comments = st.comments.filter(c => c.id !== id || (c.user_id !== me.id && !staff())); await save(); },
    async blob(v) { if (v.kind === 'text') return new Blob([v.text], { type: 'text/plain' }); const b = await get('file:' + v.id); if (!b) throw Error('Không tìm thấy file trong trình duyệt này.'); return b; },
    async log(id, kind) { const d = doc(id); if (d.status !== 'approved') return; d[kind + 's']++; if (me.research_consent) st.events.push({ user_id: me.id, document_id: id, kind, at: new Date().toISOString() }); await save(); },
    async setRole(id, role) { if (me.role !== 'admin' || id === me.id) throw Error('Không thể đổi vai trò này.'); Object.assign(st.users.find(u => u.id === id), { role, wants_staff: false }); await save(); },
    async updateMe(f) { Object.assign(me, f); await save(); },
    async consent(ok) { me.research_consent = ok; if (!ok) st.events = st.events.filter(e => e.user_id !== me.id); await save(); },
    async events() { return structuredClone(st.events); },
    async vote(id, on) { const d = doc(id); if (d.owner_id === me.id) throw Error('Bạn không thể tự đẩy tài liệu của mình.'); st.votes = st.votes.filter(v => !(v.user_id === me.id && v.document_id === id)); if (on) st.votes.push({ user_id: me.id, document_id: id, created_at: new Date().toISOString() }); await save(); },
    async ranks(since) { return count(since); },
    async messages(room, limit) { return structuredClone(st.messages.filter(m => (m.subject_id || '') === room).sort((a, b) => a.created_at.localeCompare(b.created_at)).slice(-limit)); },
    async send(room, body, docId) { st.messages.push({ id: uid(), subject_id: room || null, document_id: docId || null, user_id: me.id, by_name: me.full_name, by_role: me.role, body, created_at: new Date().toISOString() }); await save(); },
    async delMessage(id) { st.messages = st.messages.filter(m => m.id !== id || (m.user_id !== me.id && !staff())); await save(); },
    async unread(since) { return st.messages.filter(m => m.user_id !== me.id && m.created_at > since).length; },
    onChat() { return () => {}; }
  };
}

function cloudStore(cfg) {
  let sb, me = null;
  const VI = [[/invalid login/i, 'Email hoặc mật khẩu chưa đúng.'], [/not confirmed/i, 'Email chưa được xác nhận. Hãy mở thư xác nhận trong hộp thư của bạn.'], [/already registered/i, 'Email này đã có tài khoản.'], [/rate limit|too many/i, 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.'], [/row-level security|permission denied/i, 'Bạn không có quyền làm việc này.'], [/violates foreign key/i, 'Môn học còn tài liệu. Hãy chuyển hoặc xóa tài liệu trước.'], [/fetch/i, 'Không kết nối được máy chủ. Hãy kiểm tra mạng.'], [/exceeded the maximum/i, 'File vượt quá dung lượng cho phép.']];
  const ck = ({ data, error }) => { if (error) { const h = VI.find(([r]) => r.test(error.message)); throw Error(h ? h[1] : error.message); } return data; };
  // Supabase trả tối đa 1000 dòng mỗi lần nên phải đọc theo trang.
  const all = async q => { const out = []; for (let i = 0; ; i += 1000) { const r = ck(await q().range(i, i + 999)); out.push(...r); if (r.length < 1000) return out; } };
  const profile = async user => me = user ? ck(await sb.from('profiles').select('*').eq('id', user.id).single()) : null;
  const back = () => location.href.split(/[?#]/)[0];
  const version = async (docId, p, note) => {
    if (p.kind === 'link') return ck(await sb.from('versions').insert({ document_id: docId, kind: 'link', url: p.url, note: note || '' }));
    const path = `${me.id}/${docId}/${uid()}${extOf(p.file.name) ? '.' + extOf(p.file.name) : ''}`;
    ck(await sb.storage.from('hoclieu').upload(path, p.file, { contentType: p.file.type || 'application/octet-stream' }));
    const r = await sb.from('versions').insert({ document_id: docId, kind: 'file', path, file_name: p.file.name, size: p.file.size, mime: p.file.type, note: note || '' });
    if (r.error) { await sb.storage.from('hoclieu').remove([path]); ck(r); }
  };
  return {
    demo: false, recovery: false, get me() { return me; },
    async init() {
      await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'; s.onload = ok; s.onerror = () => no(Error('Không tải được thư viện kết nối. Hãy kiểm tra mạng.')); document.head.append(s); });
      sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { flowType: 'pkce' } });
      sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') { this.recovery = true; window.dispatchEvent(new Event('recovery')); } });
      const { data } = await sb.auth.getSession(); return profile(data.session?.user);
    },
    async signIn(email, password) { return profile(ck(await sb.auth.signInWithPassword({ email, password })).user); },
    async signUp(f) {
      const d = ck(await sb.auth.signUp({ email: f.email, password: f.pw, options: { emailRedirectTo: back(), data: { full_name: f.full_name, code: f.code, class_name: f.class_name, wants_staff: String(f.wants_staff), privacy: 'true', research: String(f.research) } } }));
      return d.session ? { user: await profile(d.user) } : { confirm: true };
    },
    async signOut() { await sb.auth.signOut(); me = null; },
    async resetPw(email) { ck(await sb.auth.resetPasswordForEmail(email, { redirectTo: back() })); },
    async setPw(password) { ck(await sb.auth.updateUser({ password })); this.recovery = false; },
    async load() {
      const [subjects, docs, marks, users, votes, voted] = await Promise.all([all(() => sb.from('subjects').select('*').order('created_at').order('id')), all(() => sb.from('documents').select('*, versions(*), doc_stats(views,downloads)').order('updated_at', { ascending: false }).order('id')), all(() => sb.from('bookmarks').select('document_id').order('document_id')), me.role === 'admin' ? all(() => sb.from('profiles').select('*').order('created_at').order('id')) : [], this.ranks(), all(() => sb.from('votes').select('document_id').order('document_id'))]);
      // Bỏ tài liệu tải lên dở dang (chưa có phiên bản nào).
      return { subjects, users, votes, voted: voted.map(v => v.document_id), marks: marks.map(m => m.document_id), docs: docs.filter(d => d.versions.length).map(d => { const s = [].concat(d.doc_stats || [])[0] || {}; return { ...d, views: s.views || 0, downloads: s.downloads || 0, versions: d.versions.sort((a, b) => b.n - a.n) }; }) };
    },
    async saveSubject({ id, name, short, grp, color, description }) { const r = { name, short, grp, color, description }; ck(id ? await sb.from('subjects').update(r).eq('id', id) : await sb.from('subjects').insert(r)); },
    async delSubject(id) { ck(await sb.from('subjects').delete().eq('id', id)); },
    async addDoc(m, p) { const id = uid(); ck(await sb.from('documents').insert({ id, ...m, owner_id: me.id })); try { await version(id, p, ''); } catch (e) { await sb.from('documents').delete().eq('id', id); throw e; } return id; },
    async editDoc(id, m) { ck(await sb.from('documents').update(m).eq('id', id)); },
    async addVersion(id, p, note) { await version(id, p, note); },
    async delDoc(id) { const v = ck(await sb.from('versions').select('path').eq('document_id', id)).map(v => v.path).filter(Boolean); if (v.length) ck(await sb.storage.from('hoclieu').remove(v)); ck(await sb.from('documents').delete().eq('id', id)); },
    async review(id, status, note) { ck(await sb.from('documents').update({ status, review_note: note || '' }).eq('id', id)); },
    async mark(id, on) { ck(on ? await sb.from('bookmarks').insert({ document_id: id }) : await sb.from('bookmarks').delete().eq('document_id', id).eq('user_id', me.id)); },
    async comments(id) { return all(() => sb.from('comments').select('*').eq('document_id', id).order('created_at').order('id')); },
    async addComment(id, body) { ck(await sb.from('comments').insert({ document_id: id, user_id: me.id, body })); },
    async delComment(id) { ck(await sb.from('comments').delete().eq('id', id)); },
    async blob(v) { return ck(await sb.storage.from('hoclieu').download(v.path)); },
    async log(doc, k) { ck(await sb.rpc('log_event', { doc, k })); },
    async setRole(uid, r) { ck(await sb.rpc('set_role', { uid, r })); },
    async updateMe(f) { ck(await sb.from('profiles').update(f).eq('id', me.id)); Object.assign(me, f); },
    async consent(ok) { ck(await sb.rpc('set_research_consent', { ok })); me.research_consent = ok; },
    async events() { return all(() => sb.from('events').select('user_id,document_id,kind,at').order('id')); },
    async vote(id, on) { ck(on ? await sb.from('votes').insert({ document_id: id }) : await sb.from('votes').delete().eq('document_id', id).eq('user_id', me.id)); },
    async ranks(since) { return Object.fromEntries((await all(() => sb.rpc('vote_counts', since ? { since } : {}).order('document_id'))).map(r => [r.document_id, Number(r.n)])); },
    async messages(room, limit) { const q = sb.from('messages').select('*'); return ck(await (room ? q.eq('subject_id', room) : q.is('subject_id', null)).order('created_at', { ascending: false }).order('id').limit(limit)).reverse(); },
    async send(room, body, docId) { ck(await sb.from('messages').insert({ subject_id: room || null, document_id: docId || null, user_id: me.id, body })); },
    async delMessage(id) { ck(await sb.from('messages').delete().eq('id', id)); },
    async unread(since) { const r = await sb.from('messages').select('id', { count: 'exact', head: true }).gt('created_at', since).neq('user_id', me.id); ck(r); return r.count || 0; },
    onChat(fn) {
      let ch; sb.auth.getSession().then(({ data }) => { if (ch === null) return; sb.realtime.setAuth(data.session?.access_token); ch = sb.channel('chat-lop').on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, fn).subscribe(); });
      return () => { if (ch) sb.removeChannel(ch); ch = null; };
    }
  };
}
window.STORE = CONFIG.supabaseUrl && CONFIG.supabaseAnonKey ? cloudStore(CONFIG) : demoStore();

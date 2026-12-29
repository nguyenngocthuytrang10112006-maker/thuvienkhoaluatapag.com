-- Chạy toàn bộ file này MỘT LẦN trong Supabase > SQL Editor > New query > Run.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null, full_name text not null, code text not null default '', class_name text not null default '',
  role text not null default 'sv' check (role in ('sv','gv','admin')),
  wants_staff boolean not null default false,          -- người đăng ký xin quyền giảng viên, chờ duyệt
  privacy_accepted_at timestamptz, research_consent boolean not null default false,
  created_at timestamptz not null default now());

create table public.subjects (
  id uuid primary key default gen_random_uuid(), name text not null check (length(name) between 2 and 120),
  short text not null, grp text not null, color int not null default 0, description text not null default '',
  created_at timestamptz not null default now());

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects on delete restrict,
  title text not null check (length(title) between 2 and 250), type text not null,
  description text not null default '', tags text not null default '', source text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  review_note text not null default '',
  owner_id uuid references public.profiles on delete set null, owner_name text not null default '', owner_role text not null default 'sv',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());

create table public.versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents on delete cascade,
  n int not null default 1, kind text not null check (kind in ('file','link')),
  file_name text not null default '', size bigint not null default 0, mime text not null default '',
  path text unique, url text check (url is null or url ~* '^https?://'),
  note text not null default '', by_name text not null default '', created_at timestamptz not null default now(),
  check ((kind='file' and path is not null) or (kind='link' and url is not null)));

create table public.doc_stats (document_id uuid primary key references public.documents on delete cascade,
  views int not null default 0, downloads int not null default 0);
create table public.bookmarks (user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  document_id uuid not null references public.documents on delete cascade, primary key (user_id, document_id));
create table public.comments (id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents on delete cascade,
  user_id uuid references public.profiles on delete cascade, by_name text not null default '', by_role text not null default 'sv',
  body text not null check (length(body) between 1 and 2000), created_at timestamptz not null default now());
-- Nhật ký chi tiết: chỉ ghi cho người đã đồng ý tham gia nghiên cứu.
create table public.events (id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  document_id uuid not null references public.documents on delete cascade,
  kind text not null check (kind in ('view','download')), at timestamptz not null default now());
-- Lượt đẩy: mỗi người một lượt cho mỗi tài liệu.
create table public.votes (user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  document_id uuid not null references public.documents on delete cascade,
  created_at timestamptz not null default now(), primary key (user_id, document_id));
-- Chat lớp: subject_id trống là phòng chung, có giá trị là phòng của môn đó.
create table public.messages (id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.subjects on delete cascade,
  document_id uuid references public.documents on delete set null,
  user_id uuid references public.profiles on delete cascade, by_name text not null default '', by_role text not null default 'sv',
  body text not null check (length(btrim(body)) between 1 and 1000), created_at timestamptz not null default now());
create index on public.messages (subject_id, created_at); create index on public.messages (user_id, created_at); create index on public.votes (document_id);
create index on public.documents (subject_id); create index on public.versions (document_id);
create index on public.comments (document_id); create index on public.events (at);

-- ===== Hàm kiểm tra quyền =====
create function public.is_staff() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role in ('gv','admin')) $$;
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

-- Tài khoản mới LUÔN là sinh viên; quyền giảng viên do quản trị viên duyệt.
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id,email,full_name,code,class_name,wants_staff,privacy_accepted_at,research_consent)
  values (new.id, coalesce(new.email,''), coalesce(nullif(left(new.raw_user_meta_data->>'full_name',100),''), split_part(coalesce(new.email,''),'@',1)),
    left(coalesce(new.raw_user_meta_data->>'code',''),40), left(coalesce(new.raw_user_meta_data->>'class_name',''),80),
    coalesce(new.raw_user_meta_data->>'wants_staff','')='true',
    case when new.raw_user_meta_data->>'privacy'='true' then now() end,
    coalesce(new.raw_user_meta_data->>'research','')='true');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create function public.guard_document() returns trigger language plpgsql security definer set search_path = '' as $$
declare p public.profiles;
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    select * into p from public.profiles where id = auth.uid();
    new.owner_id := p.id; new.owner_name := p.full_name; new.owner_role := p.role; new.review_note := '';
    new.status := case when p.role in ('gv','admin') then 'approved' else 'pending' end;
    new.created_at := now();
  else
    new.id := old.id; new.owner_id := old.owner_id; new.owner_name := old.owner_name; new.owner_role := old.owner_role; new.created_at := old.created_at;
    if not public.is_staff() then new.status := 'pending'; new.review_note := ''; end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger guard_document before insert or update on public.documents for each row execute function public.guard_document();

create function public.guard_version() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.documents where id = new.document_id for update;
  select coalesce(max(n),0)+1 into new.n from public.versions where document_id = new.document_id;
  new.by_name := coalesce((select full_name from public.profiles where id = auth.uid()),''); new.created_at := now();
  return new;
end $$;
create trigger guard_version before insert on public.versions for each row execute function public.guard_version();
create function public.touch_document() returns trigger language plpgsql set search_path = '' as $$
begin update public.documents set updated_at = now() where id = new.document_id; return null; end $$;
create trigger touch_document after insert on public.versions for each row execute function public.touch_document();

create function public.guard_comment() returns trigger language plpgsql security definer set search_path = '' as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = auth.uid();
  new.user_id := p.id; new.by_name := p.full_name; new.by_role := p.role; new.created_at := now(); return new;
end $$;
create trigger guard_comment before insert on public.comments for each row execute function public.guard_comment();

create function public.guard_vote() returns trigger language plpgsql set search_path = '' as $$
begin new.created_at := now(); return new; end $$;
create trigger guard_vote before insert on public.votes for each row execute function public.guard_vote();

create function public.guard_message() returns trigger language plpgsql security definer set search_path = '' as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = auth.uid();
  if (select count(*) from public.messages where user_id = p.id and created_at > now() - interval '30 seconds') >= 10 then
    raise exception 'Bạn nhắn quá nhanh. Vui lòng chờ một chút.'; end if;
  if new.document_id is not null and not exists (select 1 from public.documents where id = new.document_id and status = 'approved') then
    raise exception 'Chỉ gửi được tài liệu đã duyệt vào chat.'; end if;
  new.user_id := p.id; new.by_name := p.full_name; new.by_role := p.role; new.created_at := clock_timestamp(); return new;
end $$;
create trigger guard_message before insert on public.messages for each row execute function public.guard_message();

-- ===== Hàm web gọi =====
-- Chỉ trả tổng số lượt đẩy, không cho biết ai đã đẩy.
create function public.vote_counts(since timestamptz default null) returns table (document_id uuid, n bigint)
  language sql stable security definer set search_path = '' as
$$ select v.document_id, count(*) from public.votes v join public.documents d on d.id = v.document_id
   where auth.uid() is not null and d.status = 'approved' and (since is null or v.created_at >= since) group by v.document_id $$;
create function public.log_event(doc uuid, k text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or k not in ('view','download') then raise exception 'Không hợp lệ'; end if;
  if not exists (select 1 from public.documents d where d.id=doc and d.status='approved') then return; end if;
  insert into public.doc_stats values (doc, (k='view')::int, (k='download')::int)
    on conflict (document_id) do update set views=doc_stats.views+excluded.views, downloads=doc_stats.downloads+excluded.downloads;
  if exists (select 1 from public.profiles where id=auth.uid() and research_consent) then
    insert into public.events (user_id,document_id,kind) values (auth.uid(),doc,k); end if;
end $$;
create function public.set_role(uid uuid, r text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Chỉ quản trị viên được đổi vai trò'; end if;
  if uid = auth.uid() then raise exception 'Không thể tự đổi vai trò của mình'; end if;
  update public.profiles set role=r, wants_staff=false where id=uid;
end $$;
create function public.set_research_consent(ok boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set research_consent=ok where id=auth.uid();
  if not ok then delete from public.events where user_id=auth.uid(); end if;
end $$;

-- ===== Phân quyền từng dòng (RLS) =====
alter table public.profiles enable row level security;  alter table public.subjects enable row level security;
alter table public.documents enable row level security; alter table public.versions enable row level security;
alter table public.doc_stats enable row level security; alter table public.bookmarks enable row level security;
alter table public.votes enable row level security;    alter table public.messages enable row level security;
alter table public.comments enable row level security;  alter table public.events enable row level security;

create policy p_sel on public.profiles for select to authenticated using (id=auth.uid() or public.is_admin());
create policy p_upd on public.profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid());

create policy s_sel on public.subjects for select to authenticated using (true);
create policy s_ins on public.subjects for insert to authenticated with check (public.is_staff());
create policy s_upd on public.subjects for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy s_del on public.subjects for delete to authenticated using (public.is_admin());

create policy d_sel on public.documents for select to authenticated using (status='approved' or owner_id=auth.uid() or public.is_staff());
create policy d_ins on public.documents for insert to authenticated with check (owner_id=auth.uid());
create policy d_upd on public.documents for update to authenticated using (owner_id=auth.uid() or public.is_staff()) with check (owner_id=auth.uid() or public.is_staff());
create policy d_del on public.documents for delete to authenticated using (owner_id=auth.uid() or public.is_staff());

create policy v_sel on public.versions for select to authenticated using (exists (select 1 from public.documents d where d.id=document_id));
create policy v_ins on public.versions for insert to authenticated with check (
  exists (select 1 from public.documents d where d.id=document_id and (d.owner_id=auth.uid() or public.is_staff()))
  and (path is null or split_part(path,'/',1)=auth.uid()::text));

create policy st_sel on public.doc_stats for select to authenticated using (exists (select 1 from public.documents d where d.id=document_id));
create policy b_all on public.bookmarks for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy c_sel on public.comments for select to authenticated using (exists (select 1 from public.documents d where d.id=document_id));
create policy c_ins on public.comments for insert to authenticated with check (user_id=auth.uid() and exists (select 1 from public.documents d where d.id=document_id));
create policy c_del on public.comments for delete to authenticated using (user_id=auth.uid() or public.is_staff());
create policy e_sel on public.events for select to authenticated using (user_id=auth.uid() or public.is_staff());

create policy vo_sel on public.votes for select to authenticated using (user_id=auth.uid());
create policy vo_ins on public.votes for insert to authenticated with check (user_id=auth.uid() and exists (
  select 1 from public.documents d where d.id=document_id and d.status='approved' and d.owner_id is distinct from auth.uid()));
create policy vo_del on public.votes for delete to authenticated using (user_id=auth.uid());
create policy m_sel on public.messages for select to authenticated using (true);
create policy m_ins on public.messages for insert to authenticated with check (user_id=auth.uid());
create policy m_del on public.messages for delete to authenticated using (user_id=auth.uid() or public.is_staff());
alter publication supabase_realtime add table public.messages; -- tin nhắn hiện ngay, không cần tải lại trang

-- ===== Quyền trên bảng: ghi rõ từng quyền, không phụ thuộc mặc định của Supabase. Người chưa đăng nhập không có quyền nào. =====
revoke all on public.profiles, public.subjects, public.documents, public.versions, public.doc_stats,
  public.bookmarks, public.votes, public.messages, public.comments, public.events from anon, authenticated;
grant select on public.profiles, public.doc_stats, public.events to authenticated;
grant update (full_name, code, class_name) on public.profiles to authenticated;
grant select, insert, update, delete on public.subjects, public.documents to authenticated;
grant select, insert on public.versions to authenticated;
grant select, insert, delete on public.bookmarks, public.votes, public.messages, public.comments to authenticated;
grant execute on function public.is_staff(), public.is_admin() to authenticated;

revoke execute on function public.vote_counts(timestamptz) from public, anon; grant execute on function public.vote_counts(timestamptz) to authenticated;
revoke execute on function public.log_event(uuid,text), public.set_role(uuid,text), public.set_research_consent(boolean) from public, anon;
grant execute on function public.log_event(uuid,text), public.set_role(uuid,text), public.set_research_consent(boolean) to authenticated;

-- ===== Kho file (riêng tư, tối đa 50 MB mỗi file) =====
insert into storage.buckets (id,name,public,file_size_limit) values ('hoclieu','hoclieu',false,52428800);
create policy hl_sel on storage.objects for select to authenticated using (bucket_id='hoclieu' and
  ((storage.foldername(objects.name))[1]=auth.uid()::text or exists (select 1 from public.versions v where v.path=objects.name)));
create policy hl_ins on storage.objects for insert to authenticated with check (bucket_id='hoclieu' and (storage.foldername(objects.name))[1]=auth.uid()::text);
create policy hl_del on storage.objects for delete to authenticated using (bucket_id='hoclieu' and
  ((storage.foldername(objects.name))[1]=auth.uid()::text or public.is_staff()));

-- ===== Môn học ban đầu (sửa, thêm trên web sau cũng được) =====
insert into public.subjects (name,short,grp,color,description) values
 ('Lý luận Nhà nước và Pháp luật','Lý luận','Cơ sở ngành',0,'Nền tảng về nhà nước, quy phạm, quan hệ pháp luật và trách nhiệm pháp lý.'),
 ('Luật Hiến pháp','Hiến pháp','Cơ sở ngành',1,'Tổ chức bộ máy nhà nước, quyền con người, quyền và nghĩa vụ công dân.'),
 ('Luật Hành chính','Hành chính','Chuyên ngành luật',2,'Quản lý hành chính nhà nước, quyết định hành chính, xử lý vi phạm.'),
 ('Pháp luật về Thanh tra','Thanh tra','Chuyên ngành luật',5,'Thanh tra, tiếp công dân, giải quyết khiếu nại và tố cáo.'),
 ('Luật Dân sự','Dân sự','Chuyên ngành luật',3,'Tài sản, nghĩa vụ, hợp đồng, bồi thường thiệt hại, thừa kế.'),
 ('Luật Hình sự','Hình sự','Chuyên ngành luật',9,'Tội phạm, cấu thành tội phạm, hình phạt và các biện pháp tư pháp.'),
 ('Triết học Mác - Lênin','Triết học','Đại cương',4,'Phép biện chứng duy vật, lý luận nhận thức, duy vật lịch sử.'),
 ('Phương pháp nghiên cứu khoa học','Nghiên cứu khoa học','Đại cương',7,'Chọn đề tài, thiết kế nghiên cứu, trích dẫn và viết báo cáo.'),
 ('Tiếng Anh pháp lý','Tiếng Anh pháp lý','Ngoại ngữ và kỹ năng',6,'Thuật ngữ, đọc hợp đồng và án lệ bằng tiếng Anh.'),
 ('Kỹ năng tranh tụng','Tranh tụng','Ngoại ngữ và kỹ năng',8,'Lập luận, đặt câu hỏi, viết bản luận cứ, diễn án.');

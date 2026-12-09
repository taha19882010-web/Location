-- شغّل الملف ده مرة واحدة في Supabase: SQL Editor → New query → Run

create table if not exists employees (id text primary key, data jsonb not null default '{}');
create table if not exists records   (id text primary key, date text not null, data jsonb not null default '{}');
create index if not exists records_date_idx on records(date);

alter table employees enable row level security;
alter table records   enable row level security;
create policy "auth all employees" on employees for all to authenticated using (true) with check (true);
create policy "auth all records"   on records   for all to authenticated using (true) with check (true);

alter publication supabase_realtime add table employees, records;

-- مخزن ملفات الوورد
insert into storage.buckets (id, name, public) values ('files', 'files', true) on conflict (id) do nothing;
create policy "auth upload files" on storage.objects for insert to authenticated with check (bucket_id = 'files');
create policy "auth delete files" on storage.objects for delete to authenticated using (bucket_id = 'files');
create policy "public read files" on storage.objects for select using (bucket_id = 'files');

-- الموظفين الحاليين
insert into employees (id, data) values
 ('e1','{"name":"Farha Farid Abdel Mohsen","order":1,"team":"Operation · Azhar"}'),
 ('e2','{"name":"Merna Belal El-Din Abd-El-Rehim Zaky","order":2,"team":"Operation · Azhar"}'),
 ('e3','{"name":"Nourhan Mohamed abd el-moteleb","order":3,"team":"Operation · Azhar"}'),
 ('e4','{"name":"Abd Elrahman Bakhit","order":4,"team":"Operation · Azhar"}'),
 ('e5','{"name":"Ahmed Rady","order":5,"team":"Operation · Azhar"}'),
 ('e6','{"name":"Ahmed Taha Mohamed Ahmed","order":6,"team":"Operation · Azhar"}'),
 ('e7','{"name":"Shady Ashraf","order":7,"team":"Operation · Azhar"}')
on conflict (id) do nothing;

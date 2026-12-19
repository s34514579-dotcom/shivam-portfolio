-- Shivam Kumar portfolio CMS
-- Run this once in Supabase SQL Editor after creating your project.
create table if not exists public.portfolio_content (
  id integer primary key default 1 check (id = 1),
  content jsonb not null default '{}'::jsonb,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;

grant select on public.portfolio_content to anon, authenticated;
grant insert, update, delete on public.portfolio_content to authenticated;

drop policy if exists "Public can read published portfolio" on public.portfolio_content;
create policy "Public can read published portfolio"
on public.portfolio_content for select
to anon, authenticated
using (published = true);

drop policy if exists "Only Shivam can insert portfolio content" on public.portfolio_content;
create policy "Only Shivam can insert portfolio content"
on public.portfolio_content for insert
to authenticated
with check ((auth.jwt() ->> 'email') = 'dipukumar3766@gmail.com');

drop policy if exists "Only Shivam can update portfolio content" on public.portfolio_content;
create policy "Only Shivam can update portfolio content"
on public.portfolio_content for update
to authenticated
using ((auth.jwt() ->> 'email') = 'dipukumar3766@gmail.com')
with check ((auth.jwt() ->> 'email') = 'dipukumar3766@gmail.com');

drop policy if exists "Only Shivam can delete portfolio content" on public.portfolio_content;
create policy "Only Shivam can delete portfolio content"
on public.portfolio_content for delete
to authenticated
using ((auth.jwt() ->> 'email') = 'dipukumar3766@gmail.com');

insert into public.portfolio_content (id, content, published)
values (1, '{
  "profile": {
    "name": "Shivam Kumar",
    "role": "Content Head",
    "organisation": "Target 20 Judiciary",
    "location": "Patna, Bihar, India",
    "education": "BCA · Usha Martin University",
    "tagline": "Making learning clearer, more accessible and easier to discover.",
    "email": "dipukumar3766@gmail.com",
    "phone": "+91 93436 22791",
    "photo": ""
  },
  "about": {
    "title": "Curious by nature. Driven by purpose.",
    "description": "I’m Shivam Kumar, a Bachelor of Computer Applications graduate from Usha Martin University. I currently work as Content Head at Target 20 Judiciary, where my focus includes educational content planning, judiciary aspirant guidance and YouTube SEO."
  },
  "expertise": [
    {"title":"Educational Content Leadership","description":"Planning and coordinating educational content for judiciary exam preparation."},
    {"title":"Judiciary Exam Counseling","description":"Helping aspirants understand preparation pathways and make informed study decisions."},
    {"title":"YouTube SEO","description":"Improving search visibility and discoverability of educational video content."}
  ],
  "skills": ["Content planning","Student guidance","YouTube SEO","Educational communication","HTML","CSS","JavaScript","PHP","MySQL","Git & GitHub"],
  "experience": [
    {"title":"Target 20 Judiciary","role":"Content Head","period":"Current","description":"Educational content planning, student counselling and YouTube SEO."},
    {"title":"Usha Martin University","role":"BCA","period":"Education","description":"Bachelor of Computer Applications."}
  ],
  "projects": [
    {"title":"Course & Exam Communication","category":"Education content","description":"Structuring communication around exam preparation, batch launches, class schedules, mock tests and student updates.","tags":["Batch launches","Exam updates","Student communication"],"url":""},
    {"title":"YouTube Content & SEO","category":"Digital publishing","description":"Educational video publishing through titles, descriptions, search metadata, thumbnail direction and captions.","tags":["YouTube SEO","Titles & descriptions","Thumbnails"],"url":""},
    {"title":"Learning Resources & Student Support","category":"Learner support","description":"Presenting mock tests, MCQ sessions, study resources and preparation information in a clear format.","tags":["Mock tests","MCQ sessions","Learning resources"],"url":""}
  ],
  "social": {"linkedin":"","github":"","instagram":"","youtube":""},
  "customSections": []
}'::jsonb, true)
on conflict (id) do nothing;

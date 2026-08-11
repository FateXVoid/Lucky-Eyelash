-- Run this AFTER creating the two Auth users in Supabase Authentication > Users.
-- Emails expected by the website login:
-- FateXVoid  -> fatexvoid@staff.luckyeyelash.com
-- LuckyStaff -> luckystaff@staff.luckyeyelash.com

insert into public.profiles (id, username, display_name, role)
select id, 'FateXVoid', 'Lucky Owner', 'manager'
from auth.users
where lower(email) = 'fatexvoid@staff.luckyeyelash.com'
on conflict (id) do update set
  username = excluded.username,
  display_name = excluded.display_name,
  role = excluded.role;

insert into public.profiles (id, username, display_name, role)
select id, 'LuckyStaff', 'Lucky Staff', 'staff'
from auth.users
where lower(email) = 'luckystaff@staff.luckyeyelash.com'
on conflict (id) do update set
  username = excluded.username,
  display_name = excluded.display_name,
  role = excluded.role;

select id, username, display_name, role
from public.profiles
order by role, username;

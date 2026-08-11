-- Quick database check. Run in Supabase SQL Editor.
select table_name
from information_schema.tables
where table_schema='public'
  and table_name in ('bookings','profiles')
order by table_name;

select column_name, data_type
from information_schema.columns
where table_schema='public'
  and table_name='bookings'
order by ordinal_position;

select username, display_name, role
from public.profiles
order by username;

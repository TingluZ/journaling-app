-- Newer Supabase projects no longer give the API roles access to new tables
-- automatically. Grant signed-in users access explicitly; Row Level Security
-- still limits every row to its owner. Signed-out visitors (anon) get nothing.
grant usage on schema public to authenticated;

grant select, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.journal_entries to authenticated;
grant select, insert, update, delete on table public.schedule_items to authenticated;

revoke all on table public.profiles, public.journal_entries, public.schedule_items from anon;

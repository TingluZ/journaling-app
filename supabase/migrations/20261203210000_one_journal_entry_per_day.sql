-- The journal is one entry per day: writing again on the same day edits that
-- day's entry. Lets the app save with a single upsert.
alter table public.journal_entries
  add constraint journal_entries_user_date_key unique (user_id, entry_date);

-- The unique constraint's index covers lookups by (user_id, entry_date).
drop index if exists public.journal_entries_user_date_idx;

-- Required for Realtime filters on non-PK columns (e.g. job_id=eq.xxx)
alter table public.leads replica identity full;

-- Job status updates in the dashboard
alter publication supabase_realtime add table public.scrape_jobs;

alter table public.scrape_jobs replica identity full;

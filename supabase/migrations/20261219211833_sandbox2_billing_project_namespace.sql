-- Shared databases must never infer project identity from Supabase ref alone.
-- Only the S2-verified server admin client emits this extra project marker.
create or replace function public.dydd_s2_billing_request_scope() returns boolean language sql stable security invoker set search_path='' as $$
 select current_user='service_role' and coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'x-dydd-app','')='sandbox2'
 and coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'x-dydd-billing-project','')='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH';
$$;

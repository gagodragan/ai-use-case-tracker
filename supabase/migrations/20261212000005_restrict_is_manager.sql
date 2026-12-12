-- is_manager() only tells the caller about their own role, but anon never needs it.
-- authenticated keeps EXECUTE because the RLS policies call it as the signed-in user.
-- (Remaining Supabase advisor warning for authenticated is expected.)
revoke execute on function public.is_manager() from public, anon;
grant execute on function public.is_manager() to authenticated;

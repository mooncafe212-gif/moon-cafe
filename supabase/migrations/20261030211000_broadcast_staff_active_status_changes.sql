drop trigger if exists moon_staff_access_version on public.profiles;
create trigger moon_staff_access_version
  after insert or delete or update of role, email, display_name, is_active
  on public.profiles
  for each row execute function private.bump_staff_access_version();

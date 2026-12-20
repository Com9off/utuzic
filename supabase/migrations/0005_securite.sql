-- Les fonctions de déclencheurs ne s'appellent pas depuis l'API (les déclencheurs continuent de marcher).
-- taken_slots (créneaux pris, sans le client) et sponsor_stats (ses propres chiffres) restent appelables exprès.
revoke execute on function public.on_follow_insert(), public.on_follow_delete(), public.on_like_change(),
  public.on_message_insert(), public.on_repost_change() from public, anon, authenticated;

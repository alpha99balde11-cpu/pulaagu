-- ============================================================================
-- PULAAGU — 003 : gestion des comptes administrateurs depuis l'admin
-- ----------------------------------------------------------------------------
-- Les comptes administrateurs sont stockés à deux endroits :
--   • public.administrateurs : donne accès aux données de la boutique (RLS) ;
--   • neon_auth."user".role = 'admin' : autorise les opérations de compte
--     Neon Auth (/admin/create-user, /admin/set-user-password, /admin/remove-user…).
-- Ce fichier :
--   1. permet aux administrateurs de lire toute la table administrateurs ;
--   2. retire toute écriture directe via l'API (pas de politique insert/update/
--      delete) : les modifications passent uniquement par les fonctions
--      promouvoir_admin() et retirer_admin(), qui gardent les deux endroits
--      synchronisés et empêchent de retirer ses propres droits.
-- ============================================================================

-- 1. Lecture -----------------------------------------------------------------
drop policy if exists administrateurs_lecture_soi on public.administrateurs;
drop policy if exists administrateurs_lecture on public.administrateurs;
create policy administrateurs_lecture on public.administrateurs
  for select to authenticated
  using (user_id = auth.user_id() or (select public.est_admin()));

-- (Aucune politique d'insert / update / delete : écritures via les fonctions.)

-- 2. Promouvoir un compte Neon Auth existant (ajout + rôle technique admin) --
create or replace function public.promouvoir_admin(p_email text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_user_id uuid;
  v_user_email text;
begin
  if not public.est_admin() then
    raise exception 'Accès réservé à l''administrateur.' using errcode = '42501';
  end if;
  if v_email = '' or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Adresse e-mail invalide.';
  end if;

  select u.id, u.email into v_user_id, v_user_email
    from neon_auth."user" u
   where lower(u.email) = v_email
   limit 1;
  if v_user_id is null then
    raise exception 'Aucun compte ne correspond à cet e-mail. Créez d''abord le compte administrateur (avec un mot de passe) puis réessayez.';
  end if;

  insert into public.administrateurs (user_id, email)
  values (v_user_id::text, v_user_email)
  on conflict (user_id) do update set email = excluded.email;

  update neon_auth."user" set role = 'admin' where id = v_user_id;

  return jsonb_build_object('user_id', v_user_id, 'email', v_user_email);
end;
$$;

-- 3. Retirer les droits d'administrateur (sans supprimer le compte Neon Auth) -
create or replace function public.retirer_admin(p_user_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id text := btrim(coalesce(p_user_id, ''));
begin
  if not public.est_admin() then
    raise exception 'Accès réservé à l''administrateur.' using errcode = '42501';
  end if;
  if v_user_id = '' then
    raise exception 'Identifiant administrateur manquant.';
  end if;
  if v_user_id = auth.user_id() then
    raise exception 'Vous ne pouvez pas retirer vos propres droits d''administrateur.';
  end if;

  delete from public.administrateurs where user_id = v_user_id;
  if not found then
    raise exception 'Administrateur introuvable.';
  end if;

  -- Le compte Neon Auth reste, mais sans le rôle technique « admin ».
  update neon_auth."user" set role = 'user' where id::text = v_user_id;

  return true;
end;
$$;

revoke all on function public.promouvoir_admin(text) from public;
revoke all on function public.promouvoir_admin(text) from anonymous;
revoke all on function public.retirer_admin(text) from public;
revoke all on function public.retirer_admin(text) from anonymous;
grant execute on function public.promouvoir_admin(text) to authenticated;
grant execute on function public.retirer_admin(text) to authenticated;

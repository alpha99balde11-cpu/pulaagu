-- ============================================================================
-- PULAAGU — Boutique en ligne : schéma de base de données (Neon Postgres)
-- À exécuter une seule fois sur un projet vide :  node neon/scripts/sql.mjs neon/sql/001_schema.sql
--
-- Sécurité : le site public et l'espace d'administration passent par la Data API
-- (PostgREST) avec un JWT. Tout est contrôlé par GRANT + Row Level Security.
--   * rôle "anonymous"      : lecture seule du catalogue actif + création de commande (RPC)
--   * rôle "authenticated"  : mêmes droits + droits admin SI le user_id est dans administrateurs
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 0. Fonctions utilitaires
-- ---------------------------------------------------------------------------

-- Met à jour automatiquement la date de modification.
create or replace function public.maj_horodatage()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.maj_le := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

create table public.administrateurs (
  user_id text primary key,
  email text,
  cree_le timestamptz not null default now()
);
comment on table public.administrateurs is 'Comptes autorisés à gérer la boutique (user_id = neon_auth.user.id)';

create table public.reglages (
  cle text primary key,
  valeur jsonb not null,
  maj_le timestamptz not null default now()
);
comment on table public.reglages is 'Réglages publics de la boutique : contact, zones de livraison…';

create table public.produits (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nom text not null check (char_length(nom) between 1 and 120),
  sous_titre text not null default '',
  categorie text not null check (categorie in ('montres', 'parfums', 'coffrets', 'soins')),
  prix integer not null check (prix >= 0),
  prix_barre integer check (prix_barre is null or prix_barre >= 0),
  badge text,
  vedette boolean not null default false,
  image text not null default '',
  description text not null default '',
  details jsonb not null default '[]'::jsonb check (jsonb_typeof(details) = 'array'),
  stock integer not null default 0 check (stock >= 0),
  actif boolean not null default true,
  ordre integer not null default 0,
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now()
);
comment on table public.produits is 'Catalogue. stock = stock global pour les produits SANS variantes (sinon le stock est porté par variantes)';

create table public.variantes (
  id bigint generated always as identity primary key,
  produit_id text not null references public.produits(id) on delete cascade,
  nom text not null check (char_length(nom) between 1 and 60),
  stock integer not null default 0 check (stock >= 0),
  ordre integer not null default 0,
  unique (produit_id, nom)
);
comment on table public.variantes is 'Coloris / options d''un produit, chacun avec son propre stock';

create sequence public.commande_numero_seq;

create table public.commandes (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique
    default ('CMD-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.commande_numero_seq')::text, 4, '0')),
  statut text not null default 'nouvelle'
    check (statut in ('nouvelle', 'confirmee', 'expediee', 'livree', 'annulee')),
  paiement text not null check (paiement in ('especes', 'orange_money')),
  paiement_statut text not null default 'non_paye'
    check (paiement_statut in ('non_paye', 'a_verifier', 'paye', 'refuse')),
  reference_paiement text,
  client_nom text not null check (char_length(client_nom) between 2 and 120),
  client_telephone text not null check (char_length(client_telephone) between 8 and 30),
  zone text not null,
  adresse text not null default '',
  note text not null default '',
  sous_total integer not null check (sous_total >= 0),
  frais_livraison integer not null check (frais_livraison >= 0),
  total integer not null check (total >= 0),
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now()
);
comment on table public.commandes is 'Commandes invité (nom + téléphone). Créées uniquement par la fonction creer_commande()';

create table public.lignes_commande (
  id bigint generated always as identity primary key,
  commande_id uuid not null references public.commandes(id) on delete cascade,
  produit_id text references public.produits(id) on delete set null,
  nom_produit text not null,
  variante text not null default '',
  prix_unitaire integer not null check (prix_unitaire >= 0),
  quantite integer not null check (quantite > 0),
  sous_total integer not null check (sous_total >= 0)
);
comment on table public.lignes_commande is 'Instantané des articles commandés (nom et prix figés au moment de la commande)';

create index lignes_commande_commande_id_idx on public.lignes_commande (commande_id);
create index variantes_produit_id_idx on public.variantes (produit_id);
create index commandes_cree_le_idx on public.commandes (cree_le desc);
create index commandes_statut_idx on public.commandes (statut);

-- Vrai si l'utilisateur connecté (JWT) fait partie des administrateurs.
-- (security definer : lit administrateurs sans être soumis à sa RLS)
create or replace function public.est_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.administrateurs a
    where a.user_id = auth.user_id()
  );
$$;

-- ---------------------------------------------------------------------------
-- 2. Triggers
-- ---------------------------------------------------------------------------

create trigger produits_maj_le before update on public.produits
  for each row execute function public.maj_horodatage();
create trigger commandes_maj_le before update on public.commandes
  for each row execute function public.maj_horodatage();
create trigger reglages_maj_le before update on public.reglages
  for each row execute function public.maj_horodatage();

-- Attribue automatiquement un ordre d'affichage en fin de liste si ordre = 0.
create or replace function public.produits_avant_insertion()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.ordre is null or new.ordre = 0 then
    select coalesce(max(ordre), 0) + 1 into new.ordre from public.produits;
  end if;
  return new;
end;
$$;

create trigger produits_avant_insertion before insert on public.produits
  for each row execute function public.produits_avant_insertion();

-- ---------------------------------------------------------------------------
-- 3. Row Level Security
-- ---------------------------------------------------------------------------

alter table public.administrateurs enable row level security;
alter table public.reglages enable row level security;
alter table public.produits enable row level security;
alter table public.variantes enable row level security;
alter table public.commandes enable row level security;
alter table public.lignes_commande enable row level security;

-- administrateurs : chacun ne voit que sa propre ligne (lecture seule via API).
create policy administrateurs_lecture_soi on public.administrateurs
  for select to authenticated
  using (user_id = auth.user_id());

-- reglages : lecture publique, écriture admin.
create policy reglages_lecture_publique on public.reglages
  for select to anonymous, authenticated
  using (true);
create policy reglages_admin on public.reglages
  for all to authenticated
  using ((select public.est_admin()))
  with check ((select public.est_admin()));

-- produits : le public ne voit que les produits actifs ; l'admin voit et gère tout.
create policy produits_lecture_publique on public.produits
  for select to anonymous, authenticated
  using (actif = true);
create policy produits_admin on public.produits
  for all to authenticated
  using ((select public.est_admin()))
  with check ((select public.est_admin()));

-- variantes : visibles si le produit parent est actif ; l'admin gère tout.
create policy variantes_lecture_publique on public.variantes
  for select to anonymous, authenticated
  using (exists (
    select 1 from public.produits p where p.id = variantes.produit_id and p.actif = true
  ));
create policy variantes_admin on public.variantes
  for all to authenticated
  using ((select public.est_admin()))
  with check ((select public.est_admin()));

-- commandes et lignes : uniquement l'admin (création via la fonction creer_commande).
create policy commandes_admin on public.commandes
  for all to authenticated
  using ((select public.est_admin()))
  with check ((select public.est_admin()));
create policy lignes_commande_admin on public.lignes_commande
  for all to authenticated
  using ((select public.est_admin()))
  with check ((select public.est_admin()));

-- ---------------------------------------------------------------------------
-- 4. Fonctions appelables par l'application (RPC)
-- ---------------------------------------------------------------------------

-- 4.1 Créer une commande invité (public). Calcule les prix, vérifie et décrémente
--     le stock de façon atomique, puis renvoie le récapitulatif de la commande.
create or replace function public.creer_commande(p_commande jsonb, p_lignes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nom text;
  v_tel text;
  v_zone text;
  v_paiement text;
  v_adresse text;
  v_note text;
  v_ref text;
  v_zones jsonb;
  v_zone_obj jsonb;
  v_zone_label text;
  v_frais integer := 0;
  v_lignes_agregees jsonb;
  v_ligne jsonb;
  v_prod public.produits%rowtype;
  v_var public.variantes%rowtype;
  v_pid text;
  v_variante text;
  v_qte integer;
  v_nb_variantes integer;
  v_nb_maj integer;
  v_sous_total integer := 0;
  v_total integer;
  v_id uuid;
  v_numero text;
  v_paiement_statut text;
  v_cree_le timestamptz;
  v_lignes jsonb := '[]'::jsonb;
begin
  -- Validation de la structure ------------------------------------------------
  if p_commande is null or jsonb_typeof(p_commande) <> 'object' then
    raise exception 'Commande invalide.';
  end if;
  if p_lignes is null or jsonb_typeof(p_lignes) <> 'array' or jsonb_array_length(p_lignes) = 0 then
    raise exception 'Votre panier est vide.';
  end if;
  if jsonb_array_length(p_lignes) > 100 then
    raise exception 'Trop d''articles dans la commande.';
  end if;

  v_nom := btrim(coalesce(p_commande->>'client_nom', ''));
  v_tel := btrim(coalesce(p_commande->>'client_telephone', ''));
  v_zone := btrim(coalesce(p_commande->>'zone', ''));
  v_paiement := btrim(coalesce(p_commande->>'paiement', ''));
  v_adresse := btrim(coalesce(p_commande->>'adresse', ''));
  v_note := btrim(coalesce(p_commande->>'note', ''));
  v_ref := nullif(btrim(coalesce(p_commande->>'reference_paiement', '')), '');

  if char_length(v_nom) < 2 then
    raise exception 'Merci d''indiquer votre nom complet.';
  end if;
  if char_length(v_tel) > 30 or char_length(regexp_replace(v_tel, '[^0-9]', '', 'g')) < 8 then
    raise exception 'Merci d''indiquer un numéro de téléphone valide.';
  end if;
  if char_length(v_adresse) > 500 or char_length(v_note) > 500 then
    raise exception 'Adresse ou note trop longue (500 caractères maximum).';
  end if;
  if v_paiement not in ('especes', 'orange_money') then
    raise exception 'Mode de paiement invalide.';
  end if;
  if v_paiement = 'orange_money' then
    if v_ref is null or char_length(v_ref) < 4 or char_length(v_ref) > 60 then
      raise exception 'Merci d''indiquer la référence de votre paiement Orange Money.';
    end if;
    v_paiement_statut := 'a_verifier';
  else
    v_ref := null;
    v_paiement_statut := 'non_paye';
  end if;

  -- Zone de livraison et frais (côté serveur, depuis les réglages) ------------
  select valeur into v_zones from public.reglages where cle = 'zones';
  if v_zones is null then
    raise exception 'Les zones de livraison ne sont pas configurées.';
  end if;
  select z into v_zone_obj
  from jsonb_array_elements(v_zones) z
  where z->>'id' = v_zone
  limit 1;
  if v_zone_obj is null then
    raise exception 'Merci de choisir une zone de livraison valide.';
  end if;
  v_zone_label := coalesce(v_zone_obj->>'label', v_zone);
  v_frais := greatest(0, coalesce((v_zone_obj->>'frais')::integer, 0));
  if v_zone = 'retrait' and v_adresse = '' then
    v_adresse := 'Retrait sur rendez-vous';
  end if;

  -- Validation des lignes ----------------------------------------------------
  if exists (
    select 1
    from jsonb_array_elements(p_lignes) e
    where jsonb_typeof(e) <> 'object'
       or coalesce(e->>'produit_id', '') !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
       or coalesce(e->>'quantite', '') !~ '^[0-9]{1,3}$'
  ) then
    raise exception 'Ligne de commande invalide.';
  end if;

  -- Regroupement des lignes identiques (même produit + même variante), trié
  -- pour verrouiller les produits toujours dans le même ordre.
  select jsonb_agg(jsonb_build_object('pid', pid, 'var', var, 'qte', qte) order by pid, var)
  into v_lignes_agregees
  from (
    select e->>'produit_id' as pid,
           coalesce(e->>'variante', '') as var,
           sum((e->>'quantite')::integer) as qte
    from jsonb_array_elements(p_lignes) e
    group by 1, 2
  ) s;

  if v_lignes_agregees is null then
    raise exception 'Votre panier est vide.';
  end if;

  -- Contrôle du stock et décrément atomique ----------------------------------
  for v_ligne in select value from jsonb_array_elements(v_lignes_agregees) loop
    v_pid := v_ligne->>'pid';
    v_variante := coalesce(v_ligne->>'var', '');
    v_qte := (v_ligne->>'qte')::integer;

    if v_qte < 1 then
      raise exception 'Quantité invalide.';
    end if;
    if v_qte > 99 then
      raise exception 'Quantité maximale : 99 exemplaires par article.';
    end if;

    select * into v_prod from public.produits where id = v_pid for update;
    if not found or not v_prod.actif then
      raise exception 'Un article de votre panier n''est plus disponible. Retirez-le et réessayez.';
    end if;

    select count(*) into v_nb_variantes from public.variantes where produit_id = v_pid;

    if v_nb_variantes > 0 then
      if v_variante = '' then
        raise exception 'Merci de choisir une option pour « % ».', v_prod.nom;
      end if;
      select * into v_var
      from public.variantes
      where produit_id = v_pid and nom = v_variante
      for update;
      if not found then
        raise exception 'L''option « % » de « % » n''est plus proposée. Retirez l''article et réessayez.', v_variante, v_prod.nom;
      end if;
      if v_var.stock < v_qte then
        if v_var.stock = 0 then
          raise exception 'Rupture de stock : « % » (%).', v_prod.nom, v_variante;
        end if;
        raise exception 'Stock insuffisant : « % » (%) — il ne reste que % exemplaire(s).', v_prod.nom, v_variante, v_var.stock;
      end if;
      update public.variantes set stock = stock - v_qte where id = v_var.id;
    else
      v_variante := '';
      if v_prod.stock < v_qte then
        if v_prod.stock = 0 then
          raise exception 'Rupture de stock : « % ».', v_prod.nom;
        end if;
        raise exception 'Stock insuffisant : « % » — il ne reste que % exemplaire(s).', v_prod.nom, v_prod.stock;
      end if;
      update public.produits set stock = stock - v_qte where id = v_prod.id;
    end if;

    v_lignes := v_lignes || jsonb_build_array(jsonb_build_object(
      'produit_id', v_prod.id,
      'nom_produit', v_prod.nom,
      'variante', v_variante,
      'prix_unitaire', v_prod.prix,
      'quantite', v_qte,
      'sous_total', v_prod.prix * v_qte
    ));
    v_sous_total := v_sous_total + v_prod.prix * v_qte;
  end loop;

  v_total := v_sous_total + v_frais;

  -- Enregistrement de la commande et de ses lignes ----------------------------
  insert into public.commandes (
    client_nom, client_telephone, zone, adresse, note,
    paiement, paiement_statut, reference_paiement,
    sous_total, frais_livraison, total
  ) values (
    v_nom, v_tel, v_zone, v_adresse, v_note,
    v_paiement, v_paiement_statut, v_ref,
    v_sous_total, v_frais, v_total
  )
  returning id, numero, cree_le into v_id, v_numero, v_cree_le;

  insert into public.lignes_commande (commande_id, produit_id, nom_produit, variante, prix_unitaire, quantite, sous_total)
  select v_id, l->>'produit_id', l->>'nom_produit', l->>'variante',
         (l->>'prix_unitaire')::integer, (l->>'quantite')::integer, (l->>'sous_total')::integer
  from jsonb_array_elements(v_lignes) l;

  return jsonb_build_object(
    'id', v_id,
    'numero', v_numero,
    'statut', 'nouvelle',
    'paiement', v_paiement,
    'paiement_statut', v_paiement_statut,
    'reference_paiement', v_ref,
    'client_nom', v_nom,
    'client_telephone', v_tel,
    'zone', v_zone,
    'zone_label', v_zone_label,
    'adresse', v_adresse,
    'note', v_note,
    'sous_total', v_sous_total,
    'frais_livraison', v_frais,
    'total', v_total,
    'cree_le', v_cree_le,
    'lignes', v_lignes
  );
end;
$$;

-- 4.2 Changer le statut d'une commande (admin). Annuler remet le stock ;
--     réactiver une commande annulée redécrémente le stock (si disponible).
create or replace function public.changer_statut_commande(p_id uuid, p_statut text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cmd public.commandes%rowtype;
  v_l public.lignes_commande%rowtype;
  v_nb_variantes integer;
  v_nb_maj integer;
  v_stock integer;
  v_prod_nom text;
begin
  if not public.est_admin() then
    raise exception 'Accès réservé à l''administrateur.' using errcode = '42501';
  end if;
  if p_statut not in ('nouvelle', 'confirmee', 'expediee', 'livree', 'annulee') then
    raise exception 'Statut invalide.';
  end if;

  select * into v_cmd from public.commandes where id = p_id for update;
  if not found then
    raise exception 'Commande introuvable.';
  end if;
  if v_cmd.statut = p_statut then
    return to_jsonb(v_cmd);
  end if;

  if p_statut = 'annulee' and v_cmd.statut <> 'annulee' then
    -- Restitution du stock.
    for v_l in select * from public.lignes_commande where commande_id = p_id order by produit_id loop
      if v_l.produit_id is not null then
        select count(*) into v_nb_variantes from public.variantes where produit_id = v_l.produit_id;
        if v_nb_variantes > 0 then
          update public.variantes set stock = stock + v_l.quantite
          where produit_id = v_l.produit_id and nom = v_l.variante;
        else
          update public.produits set stock = stock + v_l.quantite where id = v_l.produit_id;
        end if;
      end if;
    end loop;
  elsif v_cmd.statut = 'annulee' and p_statut <> 'annulee' then
    -- Réactivation : reprendre la quantité sur le stock, si possible.
    for v_l in select * from public.lignes_commande where commande_id = p_id order by produit_id loop
      if v_l.produit_id is not null then
        select nom into v_prod_nom from public.produits where id = v_l.produit_id;
        select count(*) into v_nb_variantes from public.variantes where produit_id = v_l.produit_id;
        if v_nb_variantes > 0 then
          select stock into v_stock from public.variantes
          where produit_id = v_l.produit_id and nom = v_l.variante for update;
          if v_stock is null or v_stock < v_l.quantite then
            raise exception 'Impossible de réactiver la commande : stock insuffisant pour « % » (%).', coalesce(v_prod_nom, v_l.nom_produit), v_l.variante;
          end if;
          update public.variantes set stock = stock - v_l.quantite
          where produit_id = v_l.produit_id and nom = v_l.variante;
        else
          select stock into v_stock from public.produits where id = v_l.produit_id for update;
          if v_stock is null or v_stock < v_l.quantite then
            raise exception 'Impossible de réactiver la commande : stock insuffisant pour « % ».', coalesce(v_prod_nom, v_l.nom_produit);
          end if;
          update public.produits set stock = stock - v_l.quantite where id = v_l.produit_id;
        end if;
      end if;
    end loop;
  end if;

  update public.commandes set statut = p_statut where id = p_id
  returning * into v_cmd;
  return to_jsonb(v_cmd);
end;
$$;

-- 4.3 Changer le statut de paiement d'une commande (admin).
create or replace function public.changer_paiement_commande(p_id uuid, p_paiement_statut text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cmd public.commandes%rowtype;
begin
  if not public.est_admin() then
    raise exception 'Accès réservé à l''administrateur.' using errcode = '42501';
  end if;
  if p_paiement_statut not in ('non_paye', 'a_verifier', 'paye', 'refuse') then
    raise exception 'Statut de paiement invalide.';
  end if;
  update public.commandes set paiement_statut = p_paiement_statut where id = p_id
  returning * into v_cmd;
  if not found then
    raise exception 'Commande introuvable.';
  end if;
  return to_jsonb(v_cmd);
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. Privileges (GRANT) pour la Data API
-- ---------------------------------------------------------------------------

grant usage on schema public to anonymous, authenticated;

-- Lecture publique du catalogue et des réglages.
grant select on public.produits, public.variantes, public.reglages to anonymous;

-- Utilisateur connecté : accès complet aux tables, filtré par RLS (admin uniquement).
grant select, insert, update, delete on public.produits, public.variantes, public.reglages to authenticated;
grant select on public.administrateurs to authenticated;
grant select on public.commandes, public.lignes_commande to authenticated;
-- (Les mutations de commandes passent par les fonctions changer_* ci-dessous.)
grant usage, select on all sequences in schema public to authenticated;

-- Fonctions RPC.
grant execute on function public.creer_commande(jsonb, jsonb) to anonymous, authenticated;
grant execute on function public.changer_statut_commande(uuid, text) to authenticated;
grant execute on function public.changer_paiement_commande(uuid, text) to authenticated;
grant execute on function public.est_admin() to anonymous, authenticated;

-- Par sécurité, personne d'autre n'a de droit par défaut sur les nouvelles tables.
alter default privileges in schema public revoke all on tables from public;

-- ============================================================================
-- PULAAGU — 002 : négociation / modification de facture
-- ----------------------------------------------------------------------------
-- Permet à l'administrateur d'ajuster une facture déjà enregistrée :
--   • le prix unitaire d'une ou plusieurs lignes ;
--   • une remise globale (montant en GNF) avec un motif ;
--   • les frais de livraison.
-- Le serveur recalcule toujours sous-total, remise et total : aucun montant
-- n'est accepté tel quel venant du navigateur.
--
-- Colonnes ajoutées à public.commandes :
--   remise             montant de la remise accordée (GNF, 0 par défaut)
--   remise_note        motif de la remise / de l'ajustement
--   total_initial      total de la commande avant la première modification
--   facture_modifiee_le date/heure du dernier changement de montant
--
-- Total de la commande : total = sous_total - remise + frais_livraison
-- (pour les commandes non modifiées, remise = 0 : le total ne change pas).
-- ============================================================================

alter table public.commandes
  add column if not exists remise integer not null default 0,
  add column if not exists remise_note text not null default '',
  add column if not exists total_initial integer,
  add column if not exists facture_modifiee_le timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'commandes_remise_check') then
    alter table public.commandes
      add constraint commandes_remise_check check (remise >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'commandes_total_initial_check') then
    alter table public.commandes
      add constraint commandes_total_initial_check check (total_initial is null or total_initial >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'commandes_remise_note_check') then
    alter table public.commandes
      add constraint commandes_remise_note_check check (char_length(remise_note) <= 200);
  end if;
end
$$;

-- Modifie la facture d'une commande (administrateur uniquement).
--   p_lignes          : [{ "id": <ligne_id>, "prix_unitaire": <entier GNF> }, …] ou null
--   p_frais_livraison : nouveaux frais de livraison (GNF) ou null (inchangé)
--   p_remise          : remise globale en GNF ou null (inchangée)
--   p_remise_note     : motif (200 caractères max.) ou null (inchangé)
-- Renvoie la commande mise à jour (ligne de public.commandes).
create or replace function public.modifier_facture_commande(
  p_id uuid,
  p_lignes jsonb default null,
  p_frais_livraison integer default null,
  p_remise integer default null,
  p_remise_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cmd public.commandes%rowtype;
  v_l public.lignes_commande%rowtype;
  v_item jsonb;
  v_ligne_id bigint;
  v_prix integer;
  v_ids bigint[] := array[]::bigint[];
  v_sous_total integer := 0;
  v_frais integer;
  v_remise integer;
  v_note text;
  v_total integer;
  v_ancien_total integer;
  v_paiement_statut text;
  v_lignes_modifiees boolean := false;
  v_montants_modifies boolean := false;
begin
  if not public.est_admin() then
    raise exception 'Accès réservé à l''administrateur.' using errcode = '42501';
  end if;

  select * into v_cmd from public.commandes where id = p_id for update;
  if not found then
    raise exception 'Commande introuvable.';
  end if;
  if v_cmd.statut = 'annulee' then
    raise exception 'Cette commande est annulée : réactivez-la avant de modifier la facture.';
  end if;

  -- 1. Prix unitaires des lignes ---------------------------------------------
  if p_lignes is not null then
    if jsonb_typeof(p_lignes) <> 'array' then
      raise exception 'Liste des lignes invalide.';
    end if;
    for v_item in select * from jsonb_array_elements(p_lignes) loop
      if jsonb_typeof(v_item) <> 'object'
         or jsonb_typeof(v_item->'id') <> 'number'
         or jsonb_typeof(v_item->'prix_unitaire') <> 'number' then
        raise exception 'Chaque ligne doit contenir un identifiant et un prix unitaire.';
      end if;
      v_ligne_id := (v_item->>'id')::bigint;
      v_prix := (v_item->>'prix_unitaire')::integer;
      if v_ligne_id is null or v_ligne_id <= 0 then
        raise exception 'Ligne de commande invalide.';
      end if;
      if v_ligne_id = any(v_ids) then
        raise exception 'La même ligne de commande est présente deux fois.';
      end if;
      v_ids := array_append(v_ids, v_ligne_id);
      if v_prix is null or v_prix < 0 or v_prix > 100000000 then
        raise exception 'Prix unitaire invalide : indiquez un montant en GNF entre 0 et 100 000 000.';
      end if;
      select * into v_l from public.lignes_commande
        where id = v_ligne_id and commande_id = p_id;
      if not found then
        raise exception 'Ligne de commande introuvable dans cette commande.';
      end if;
      if v_l.prix_unitaire <> v_prix then
        update public.lignes_commande
          set prix_unitaire = v_prix, sous_total = v_prix * quantite
          where id = v_ligne_id;
        v_lignes_modifiees := true;
      end if;
    end loop;
  end if;

  select coalesce(sum(sous_total), 0)::integer into v_sous_total
    from public.lignes_commande where commande_id = p_id;

  -- 2. Frais de livraison, remise et motif -----------------------------------
  v_frais := coalesce(p_frais_livraison, v_cmd.frais_livraison);
  if v_frais < 0 or v_frais > 100000000 then
    raise exception 'Frais de livraison invalides : indiquez un montant en GNF entre 0 et 100 000 000.';
  end if;
  v_remise := coalesce(p_remise, v_cmd.remise);
  if v_remise < 0 then
    raise exception 'La remise ne peut pas être négative.';
  end if;
  if v_remise > v_sous_total then
    raise exception 'La remise (%) dépasse le sous-total des articles (%).', v_remise, v_sous_total;
  end if;
  v_note := btrim(coalesce(p_remise_note, v_cmd.remise_note));
  if char_length(v_note) > 200 then
    raise exception 'Le motif est trop long (200 caractères maximum).';
  end if;

  v_total := v_sous_total - v_remise + v_frais;
  v_ancien_total := v_cmd.total;
  v_montants_modifies := v_total <> v_ancien_total
    or v_sous_total <> v_cmd.sous_total
    or v_remise <> v_cmd.remise
    or v_frais <> v_cmd.frais_livraison;

  -- 3. Paiement : si le montant change alors que la commande était payée,
  --    elle repasse à vérifier (Orange Money) ou non payée (espèces).
  v_paiement_statut := v_cmd.paiement_statut;
  if v_total <> v_ancien_total and v_paiement_statut = 'paye' then
    v_paiement_statut := case when v_cmd.paiement = 'orange_money' then 'a_verifier' else 'non_paye' end;
  end if;

  -- 4. Mise à jour de la commande --------------------------------------------
  if v_montants_modifies or v_lignes_modifiees or v_note <> v_cmd.remise_note
     or v_paiement_statut <> v_cmd.paiement_statut
     or (v_cmd.total_initial is null) then
    update public.commandes set
      sous_total = v_sous_total,
      remise = v_remise,
      remise_note = v_note,
      frais_livraison = v_frais,
      total = v_total,
      paiement_statut = v_paiement_statut,
      total_initial = coalesce(total_initial, v_ancien_total),
      facture_modifiee_le = case when v_montants_modifies then now() else facture_modifiee_le end
    where id = p_id
    returning * into v_cmd;
  end if;

  return to_jsonb(v_cmd);
end;
$$;

revoke all on function public.modifier_facture_commande(uuid, jsonb, integer, integer, text) from public;
grant execute on function public.modifier_facture_commande(uuid, jsonb, integer, integer, text) to authenticated;

-- Les colonnes ajoutées restent soumises à la RLS existante de public.commandes
-- (lecture seule pour authenticated, mutations via les fonctions de ce fichier).

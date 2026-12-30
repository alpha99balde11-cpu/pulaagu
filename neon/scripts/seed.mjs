// Remplit (ou met à jour) le catalogue et les réglages dans Neon.
// Usage : node neon/scripts/seed.mjs
//   --reset-catalogue : supprime d'abord les produits/variantes existants (attention : les commandes gardent leurs lignes).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";

const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.resolve(ici, "..", "..");

function chargerEnvLocal() {
  const fichier = path.join(racine, ".env.local");
  if (!fs.existsSync(fichier)) return;
  for (const ligne of fs.readFileSync(fichier, "utf8").split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(ligne.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
}
chargerEnvLocal();

const produits = JSON.parse(fs.readFileSync(path.join(ici, "..", "seed", "produits.json"), "utf8"));
const reglages = JSON.parse(fs.readFileSync(path.join(ici, "..", "seed", "reglages.json"), "utf8"));
const reset = process.argv.includes("--reset-catalogue");

const client = new Client({
  connectionString: (process.env.DATABASE_URL || "").replace("sslmode=require", "sslmode=verify-full"),
  ssl: { rejectUnauthorized: true }
});

await client.connect();
try {
  await client.query("begin");

  if (reset) {
    await client.query("delete from public.produits");
    await client.query("select setval('public.commande_numero_seq', coalesce((select max(substring(numero from '[0-9]+$')::int) from public.commandes), 0) + 1, false)");
  }

  for (const p of produits) {
    const existe = await client.query("select 1 from public.produits where id = $1", [p.id]);
    if (existe.rowCount) {
      // Mise à jour du contenu sans écraser le stock ni le statut actif gérés par l'admin.
      await client.query(
        `update public.produits set
           nom = $2, sous_titre = $3, categorie = $4, prix = $5, prix_barre = $6, badge = $7,
           vedette = $8, image = $9, description = $10, details = $11::jsonb, ordre = $12
         where id = $1`,
        [p.id, p.nom, p.sous_titre, p.categorie, p.prix, p.prix_barre, p.badge, p.vedette, p.image, p.description, JSON.stringify(p.details), p.ordre]
      );
    } else {
      await client.query(
        `insert into public.produits
           (id, nom, sous_titre, categorie, prix, prix_barre, badge, vedette, image, description, details, stock, actif, ordre)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12,true,$13)`,
        [p.id, p.nom, p.sous_titre, p.categorie, p.prix, p.prix_barre, p.badge, p.vedette, p.image, p.description, JSON.stringify(p.details), p.stock, p.ordre]
      );
    }

    if (p.variantes.length) {
      const noms = p.variantes.map((v) => v.nom);
      await client.query("delete from public.variantes where produit_id = $1 and nom <> all($2::text[])", [p.id, noms]);
      for (const v of p.variantes) {
        const r = await client.query("update public.variantes set ordre = $3 where produit_id = $1 and nom = $2", [p.id, v.nom, v.ordre]);
        if (!r.rowCount) {
          await client.query("insert into public.variantes (produit_id, nom, stock, ordre) values ($1,$2,$3,$4)", [p.id, v.nom, v.stock, v.ordre]);
        }
      }
    } else if (!existe.rowCount || reset) {
      await client.query("delete from public.variantes where produit_id = $1", [p.id]);
    }
  }

  for (const [cle, valeur] of Object.entries(reglages)) {
    await client.query(
      `insert into public.reglages (cle, valeur) values ($1, $2::jsonb)
       on conflict (cle) do update set valeur = excluded.valeur
       where public.reglages.valeur is distinct from excluded.valeur`,
      [cle, JSON.stringify(valeur)]
    );
  }

  await client.query("commit");

  const stats = await client.query(`
    select
      (select count(*)::int from public.produits) as produits,
      (select count(*)::int from public.variantes) as variantes,
      (select count(*)::int from public.reglages) as reglages,
      (select coalesce(sum(stock), 0)::int from public.produits p where not exists (select 1 from public.variantes v where v.produit_id = p.id)) as stock_simples,
      (select coalesce(sum(stock), 0)::int from public.variantes) as stock_variantes
  `);
  console.log("Base remplie :", JSON.stringify(stats.rows[0]));
} catch (e) {
  await client.query("rollback").catch(() => {});
  console.error("ERREUR :", e.message);
  process.exitCode = 1;
} finally {
  await client.end();
}

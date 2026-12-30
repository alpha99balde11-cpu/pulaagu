// Gère le compte administrateur de la boutique (Neon Auth + table administrateurs).
// Usage :
//   node neon/scripts/admin.mjs create [email] [mot-de-passe]   (mot de passe généré s'il est omis)
//   node neon/scripts/admin.mjs list
//   node neon/scripts/admin.mjs promote <email>                 (ajoute un compte existant aux administrateurs)
//   node neon/scripts/admin.mjs demote <email>
import crypto from "node:crypto";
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

const AUTH = (process.env.NEON_AUTH_BASE_URL || "").replace(/\/$/, "");
const ORIGINE = "https://alpha99balde11-cpu.github.io";
if (!AUTH || !process.env.DATABASE_URL) {
  console.error("NEON_AUTH_BASE_URL ou DATABASE_URL manquant (.env.local).");
  process.exit(1);
}

const [commande, arg1, arg2] = process.argv.slice(2);

function genererMotDePasse() {
  // 20 caractères, sans caractères ambigus
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#%*-_";
  return Array.from(crypto.randomBytes(20), (b) => alphabet[b % alphabet.length]).join("");
}

async function appelAuth(chemin, corps) {
  const r = await fetch(AUTH + chemin, {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGINE },
    body: JSON.stringify(corps)
  });
  let data = null;
  try { data = await r.json(); } catch { data = null; }
  return { status: r.status, ok: r.ok, data };
}

const client = new Client({
  connectionString: (process.env.DATABASE_URL || "").replace("sslmode=require", "sslmode=verify-full"),
  ssl: { rejectUnauthorized: true }
});

try {
  await client.connect();

  if (commande === "create") {
    const email = (arg1 || "alpha99.balde11@gmail.com").trim().toLowerCase();
    const motDePasse = arg2 || genererMotDePasse();
    const nom = "Administrateur PULAAGU";

    let r = await appelAuth("/sign-up/email", { email, password: motDePasse, name: nom });
    if (!r.ok) {
      // Le compte existe peut-être déjà : on tente la connexion avec le mot de passe fourni.
      const c = await appelAuth("/sign-in/email", { email, password: motDePasse });
      if (!c.ok) {
        console.error("Échec de création :", JSON.stringify(r.data));
        console.error("Le compte existe déjà avec un autre mot de passe. Utilisez `promote` ou recréez le compte. Détail connexion :", JSON.stringify(c.data));
        process.exit(1);
      }
      r = c;
    }
    const userId = r.data?.user?.id;
    if (!userId) {
      console.error("Réponse inattendue :", JSON.stringify(r.data));
      process.exit(1);
    }
    await client.query(
      `insert into public.administrateurs (user_id, email) values ($1, $2)
       on conflict (user_id) do update set email = excluded.email`,
      [userId, email]
    );
    // S'assure qu'il n'y a pas d'autres administrateurs non voulus.
    const autres = await client.query("select email from public.administrateurs where user_id <> $1", [userId]);

    const fichier = path.join(racine, "ADMIN-LOGIN.local.txt");
    fs.writeFileSync(
      fichier,
      [
        "PULAAGU — accès administrateur (fichier PRIVÉ, ne pas publier)",
        "Adresse de connexion : https://alpha99balde11-cpu.github.io/pulaagu/detail/admin/",
        "E-mail : " + email,
        "Mot de passe : " + motDePasse,
        "Identifiant utilisateur : " + userId,
        "",
        "Pour changer le mot de passe : espace Neon Console → Auth → utilisateurs, ou recréer le compte."
      ].join("\r\n") + "\r\n",
      { encoding: "utf8", mode: 0o600 }
    );
    console.log("Administrateur prêt :", email, "| user_id:", userId, "| autres admins :", autres.rowCount);
    console.log("Identifiants enregistrés dans ADMIN-LOGIN.local.txt (ignoré par git).");
  } else if (commande === "list") {
    const r = await client.query(
      `select a.user_id, a.email, a.cree_le, u.email as email_auth, u.name
       from public.administrateurs a
       left join neon_auth."user" u on u.id = a.user_id
       order by a.cree_le`
    );
    console.log(JSON.stringify(r.rows, null, 2));
  } else if (commande === "promote") {
    const email = (arg1 || "").trim().toLowerCase();
    const r = await client.query(`select id, email from neon_auth."user" where lower(email) = $1`, [email]);
    if (!r.rowCount) { console.error("Aucun compte avec cet e-mail."); process.exit(1); }
    await client.query(
      `insert into public.administrateurs (user_id, email) values ($1, $2) on conflict (user_id) do nothing`,
      [r.rows[0].id, email]
    );
    console.log("Administrateur ajouté :", email);
  } else if (commande === "demote") {
    const email = (arg1 || "").trim().toLowerCase();
    const r = await client.query("delete from public.administrateurs where lower(email) = $1", [email]);
    console.log("Administrateurs retirés :", r.rowCount);
  } else {
    console.error("Commande inconnue. Utilisez : create | list | promote | demote");
    process.exit(1);
  }
} catch (e) {
  console.error("ERREUR :", e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}

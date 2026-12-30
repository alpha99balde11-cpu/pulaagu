// Envoie une photo de produit dans le stockage Neon (bucket public « produits »)
// et affiche son adresse à coller dans l'espace admin (champ Photo).
//
// Usage :
//   node neon/scripts/image.mjs <fichier-image> [nom-sur-le-site.jpg]
//   node neon/scripts/image.mjs list
//   node neon/scripts/image.mjs delete <nom-sur-le-site.jpg>
//
// Prérequis : être connecté à Neon (neon auth) et avoir lié le projet (fichier .neon).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.resolve(ici, "..", "..");
const BUCKET = "produits";
const TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif"
};

function chargerEnvLocal() {
  const fichier = path.join(racine, ".env.local");
  if (!fs.existsSync(fichier)) return;
  for (const ligne of fs.readFileSync(fichier, "utf8").split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(ligne.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
}
chargerEnvLocal();

/* Adresse publique : https://<branch-id>.storage.<région>/produits/<clé> */
function adressePublique(cle) {
  const branche = process.env.NEON_BRANCH_ID || "";
  const data = process.env.NEON_DATA_API_URL || "";
  const region = /\.apirest\.([^/]+)\//.exec(data)?.[1] || "c-9.eu-central-1.aws.neon.tech";
  if (!branche) return "";
  return "https://" + branche + ".storage." + region + "/" + BUCKET + "/" + cle;
}

/* Lance la commande Neon. On passe par le script JS de l'outil quand on le trouve,
   pour ne pas dépendre du shell (les chemins de fichiers peuvent contenir des espaces). */
function neon(args) {
  const candidats = [
    process.env.NEON_CLI_PATH,
    path.join(path.dirname(process.execPath), "node_modules", "neon", "dist", "cli.js"),
    path.join(process.env.APPDATA || "", "npm", "node_modules", "neon", "dist", "cli.js"),
    path.join(process.env.APPDATA || "", "npm", "node_modules", "@neondatabase", "cli", "dist", "cli.js")
  ].filter(Boolean);
  const cli = candidats.find((p) => fs.existsSync(p));
  const r = cli
    ? spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" })
    : spawnSync("neon", args, { encoding: "utf8", shell: process.platform === "win32" });
  return { ok: r.status === 0, sortie: (r.stdout || "").trim(), erreur: (r.stderr || "").trim() || (r.error ? r.error.message : "") };
}

function slug(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

const [commande, arg1, arg2] = process.argv.slice(2);

if (!commande || commande === "aide" || commande === "--help" || commande === "-h") {
  console.log(
    [
      "Envoi d'une photo de produit vers le stockage Neon (bucket public « produits »).",
      "",
      "  npm run image -- <fichier-image> [nom-sur-le-site.jpg]",
      "  npm run image -- list",
      "  npm run image -- delete <nom-sur-le-site.jpg>",
      "",
      "Exemples :",
      "  npm run image -- \"C:\\Photos\\montre or rose.jpg\" montre-or-rose.jpg",
      "  npm run image -- photo.png",
      "",
      "La commande affiche l'adresse publique de l'image. Copiez-la dans",
      "l'espace admin → Produits & stocks → Modifier → champ « Photo (URL) ».",
      "Formats acceptés : jpg, jpeg, png, webp, avif, gif — 100 Mio maximum."
    ].join("\n")
  );
  process.exit(0);
}

if (commande === "list") {
  const r = neon(["buckets", "object", "list", BUCKET, "--recursive"]);
  if (!r.ok) {
    console.error("Impossible de lister le stockage :", r.erreur || r.sortie);
    console.error("Vérifiez que vous êtes connecté : neon auth");
    process.exit(1);
  }
  console.log(r.sortie || "(stockage vide)");
  console.log("\nAdresse publique d'un objet : https://<branche>.storage.<région>/" + BUCKET + "/<clé>");
} else if (commande === "delete") {
  const cle = String(arg1 || "").replace(/^\/+/, "");
  if (!cle) {
    console.error("Indiquez le nom de l'image à supprimer (voir : npm run image -- list).");
    process.exit(1);
  }
  const r = neon(["buckets", "object", "delete", BUCKET + "/" + cle]);
  if (!r.ok) {
    console.error("Suppression impossible :", r.erreur || r.sortie);
    process.exit(1);
  }
  console.log("Image supprimée du stockage :", cle);
} else {
  const fichier = path.resolve(process.cwd(), commande);
  if (!fs.existsSync(fichier) || !fs.statSync(fichier).isFile()) {
    console.error("Fichier introuvable :", fichier);
    process.exit(1);
  }
  const taille = fs.statSync(fichier).size;
  if (taille > 100 * 1024 * 1024) {
    console.error("Image trop lourde (maximum 100 Mio).");
    process.exit(1);
  }
  const ext = path.extname(fichier).toLowerCase();
  const type = TYPES[ext];
  if (!type) {
    console.error("Format non reconnu (" + (ext || "sans extension") + "). Utilisez jpg, jpeg, png, webp, avif ou gif.");
    process.exit(1);
  }
  let cle;
  if (arg1) {
    cle = arg1.trim().replace(/^\/+/, "");
    if (!/\.[a-z0-9]+$/i.test(cle)) cle += ext;
  } else {
    cle = slug(path.basename(fichier)) + ext;
  }
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(cle) || cle.includes("..")) {
    console.error("Nom d'image invalide : utilisez lettres, chiffres, tirets, points (sans espaces ni accents).");
    process.exit(1);
  }

  console.log("Envoi de", path.basename(fichier), "(" + Math.round(taille / 1024) + " Ko) vers " + BUCKET + "/" + cle + "…");
  const r = neon(["buckets", "object", "put", BUCKET + "/" + cle, "--file", fichier, "--content-type", type]);
  if (!r.ok) {
    console.error("Envoi impossible :", r.erreur || r.sortie);
    console.error("Vérifiez la connexion Neon (neon auth) et le lien du projet (.neon).");
    process.exit(1);
  }
  const url = adressePublique(cle);
  console.log("Image envoyée.");
  if (url) {
    console.log("\nAdresse à copier dans l'admin (champ Photo) :\n" + url);
  } else {
    console.log("Clé :", cle);
    console.log("Adresse publique : https://<branche>.storage.<région>/" + BUCKET + "/" + cle);
  }
}

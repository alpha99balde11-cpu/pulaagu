// Exécute un fichier SQL (ou le SQL envoyé sur l'entrée standard) sur la base Neon.
// Usage : node neon/scripts/sql.mjs neon/sql/001_schema.sql
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

function chargerEnvLocal() {
  const fichier = path.join(racine, ".env.local");
  if (!fs.existsSync(fichier)) return;
  for (const ligne of fs.readFileSync(fichier, "utf8").split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(ligne.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
}

chargerEnvLocal();

const fichierSql = process.argv[2];
const sql = fichierSql ? fs.readFileSync(path.resolve(fichierSql), "utf8") : fs.readFileSync(0, "utf8");
const client = new Client({
  connectionString: (process.env.DATABASE_URL || "").replace("sslmode=require", "sslmode=verify-full"),
  ssl: { rejectUnauthorized: true }
});

await client.connect();
try {
  const res = await client.query(sql);
  const dernier = Array.isArray(res) ? res[res.length - 1] : res;
  if (dernier && dernier.rows && dernier.rows.length) {
    console.log(JSON.stringify(dernier.rows, null, 2));
  } else {
    console.log("SQL exécuté.");
  }
} catch (e) {
  console.error("ERREUR SQL :", e.message, e.position ? "(position " + e.position + ")" : "");
  process.exitCode = 1;
} finally {
  await client.end();
}

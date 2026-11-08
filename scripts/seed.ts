import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { runSeed } from "../src/lib/seed";

function loadEnvFiles() {
  for (const file of [".env.local", ".env"]) {
    const fullPath = path.resolve(process.cwd(), file);
    if (!fs.existsSync(fullPath)) continue;
    const content = fs.readFileSync(fullPath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      let val = trimmed.slice(eqIndex + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

async function main() {
  loadEnvFiles();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Error: MONGODB_URI is not set in .env or .env.local");
    process.exit(1);
  }

  const force = process.argv.includes("--force") || !process.argv.includes("--if-empty");
  await mongoose.connect(uri);
  const result = await runSeed({ force });
  console.log(
    result.seeded
      ? "Seeded Foundation database successfully:"
      : "Database already seeded:",
    result.counts
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});


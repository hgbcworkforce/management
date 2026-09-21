import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Manually parse .env.local if dotenv is not available
function loadEnv() {
  const envPath = path.resolve(__dirname, "../.env.local");
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf-8").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx !== -1) {
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        process.env[key] = val;
      }
    }
  }
}

loadEnv();

const TARGET_R2_BASE = process.env.R2_PUBLIC_URL || "https://pub-ffec17e2b77647918e19dcfc4391efb3.r2.dev";

async function runMigration() {
  console.log("=================================================");
  console.log("Starting Database Migration: Legacy Media -> R2");
  console.log(`Target R2 Base URL: ${TARGET_R2_BASE}`);
  console.log(`DB Host: ${process.env.DB_HOST}, DB Name: ${process.env.DB_NAME}`);
  console.log("=================================================\n");

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: parseInt(process.env.DB_PORT || "3306", 10),
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  });

  try {
    const legacyPatterns = [
      "https://www.media.hgbcinfluencers.org/",
      "https://media.hgbcinfluencers.org/",
      "http://www.media.hgbcinfluencers.org/",
      "http://media.hgbcinfluencers.org/",
    ];

    const targetUrl = TARGET_R2_BASE.endsWith("/") ? TARGET_R2_BASE : `${TARGET_R2_BASE}/`;

    console.log("Updating 'sermons' table...");
    for (const pattern of legacyPatterns) {
      const [resCover] = await connection.execute(
        `UPDATE sermons SET coverPhoto = REPLACE(coverPhoto, ?, ?) WHERE coverPhoto LIKE ?`,
        [pattern, targetUrl, `%${pattern.replace(/^https?:\/\//, "")}%`]
      );
      if (resCover.affectedRows > 0) {
        console.log(`- Replaced ${pattern} in coverPhoto (${resCover.affectedRows} rows updated)`);
      }

      const [resAudio] = await connection.execute(
        `UPDATE sermons SET audioSource = REPLACE(audioSource, ?, ?) WHERE audioSource LIKE ?`,
        [pattern, targetUrl, `%${pattern.replace(/^https?:\/\//, "")}%`]
      );
      if (resAudio.affectedRows > 0) {
        console.log(`- Replaced ${pattern} in audioSource (${resAudio.affectedRows} rows updated)`);
      }
    }

    console.log("\nChecking 'featured_series' table...");
    const [tables] = await connection.execute(`SHOW TABLES LIKE 'featured_series'`);
    if (tables.length > 0) {
      for (const pattern of legacyPatterns) {
        const [resFeatured] = await connection.execute(
          `UPDATE featured_series SET coverPhoto = REPLACE(coverPhoto, ?, ?) WHERE coverPhoto LIKE ?`,
          [pattern, targetUrl, `%${pattern.replace(/^https?:\/\//, "")}%`]
        );
        if (resFeatured.affectedRows > 0) {
          console.log(`- Replaced ${pattern} in featured_series coverPhoto (${resFeatured.affectedRows} rows updated)`);
        }
      }
    }

    console.log("\n--- Verification Check ---");
    const [sermonCheck] = await connection.execute(
      `SELECT id, title, coverPhoto, audioSource FROM sermons WHERE coverPhoto LIKE '%media.hgbcinfluencers.org%' OR audioSource LIKE '%media.hgbcinfluencers.org%'`
    );
    console.log(`Remaining legacy sermons in DB: ${sermonCheck.length}`);

    if (tables.length > 0) {
      const [featuredCheck] = await connection.execute(
        `SELECT id, title, coverPhoto FROM featured_series WHERE coverPhoto LIKE '%media.hgbcinfluencers.org%'`
      );
      console.log(`Remaining legacy featured series in DB: ${featuredCheck.length}`);
    }

    // Display sample updated rows
    const [sample] = await connection.execute(`SELECT id, title, coverPhoto, audioSource FROM sermons LIMIT 3`);
    console.log("\nSample Sermon Records in Database:");
    console.log(JSON.stringify(sample, null, 2));

    console.log("\n=================================================");
    console.log("Migration completed successfully!");
    console.log("=================================================");
  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await connection.end();
  }
}

runMigration();

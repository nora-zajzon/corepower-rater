import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new (PrismaClient as any)({ adapter });

async function main() {
  const csvPath = path.join(__dirname, "..", "Corepower Data - Sheet1.csv");
  const csv = fs.readFileSync(csvPath, "utf-8");

  const locations = csv
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const [name, state, area] = line.split(",").map((s) => s.trim());
      return { name, state, city: area };
    })
    // Skip all-caps section headers
    .filter((loc) => loc.name !== loc.name.toUpperCase());

  console.log(`Seeding ${locations.length} locations...`);

  let created = 0;
  let skipped = 0;

  for (const loc of locations) {
    try {
      await prisma.location.upsert({
        where: { name: loc.name },
        update: { state: loc.state, city: loc.city },
        create: { name: loc.name, state: loc.state, city: loc.city },
      });
      created++;
    } catch (e: any) {
      console.error(`Failed to upsert "${loc.name}":`, e.message);
      skipped++;
    }
  }

  console.log(`Done! ${created} locations upserted, ${skipped} failed.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

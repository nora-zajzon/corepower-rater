-- CreateTable: locations
CREATE TABLE "locations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT,
    "state" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "locations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "locations_name_key" ON "locations"("name");

-- Migrate instructors: add location_id column (nullable initially)
ALTER TABLE "instructors" ADD COLUMN "location_id" TEXT;

-- Insert unique locations from existing instructors (using gym + location as name)
INSERT INTO "locations" ("id", "name")
SELECT gen_random_uuid(), DISTINCT_LOC."loc_name"
FROM (SELECT DISTINCT "location" AS "loc_name" FROM "instructors" WHERE "location" IS NOT NULL AND "location" != '') AS DISTINCT_LOC
ON CONFLICT ("name") DO NOTHING;

-- Update instructors to reference locations
UPDATE "instructors" SET "location_id" = "locations"."id"
FROM "locations"
WHERE "instructors"."location" = "locations"."name";

-- For any instructors without a matching location, create a default
INSERT INTO "locations" ("id", "name")
SELECT gen_random_uuid(), 'Unknown'
WHERE NOT EXISTS (SELECT 1 FROM "locations" WHERE "name" = 'Unknown')
AND EXISTS (SELECT 1 FROM "instructors" WHERE "location_id" IS NULL);

UPDATE "instructors" SET "location_id" = (SELECT "id" FROM "locations" WHERE "name" = 'Unknown')
WHERE "location_id" IS NULL;

-- Now make location_id NOT NULL
ALTER TABLE "instructors" ALTER COLUMN "location_id" SET NOT NULL;

-- Drop old columns from instructors
ALTER TABLE "instructors" DROP COLUMN "gym";
ALTER TABLE "instructors" DROP COLUMN "location";

-- Add foreign key
ALTER TABLE "instructors" ADD CONSTRAINT "instructors_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Add unique constraint on instructor name + location
CREATE UNIQUE INDEX "instructors_name_location_id_key" ON "instructors"("name", "location_id");

-- Modify reviews table
-- Add new columns
ALTER TABLE "reviews" ADD COLUMN "class_type" TEXT NOT NULL DEFAULT 'C1';
ALTER TABLE "reviews" ADD COLUMN "is_heated" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "reviews" ADD COLUMN "heat_rating" INTEGER;
ALTER TABLE "reviews" ADD COLUMN "too_hot_reason" TEXT;

-- Remove default after adding
ALTER TABLE "reviews" ALTER COLUMN "class_type" DROP DEFAULT;
ALTER TABLE "reviews" ALTER COLUMN "is_heated" DROP DEFAULT;

-- Drop old columns and constraints
DROP INDEX IF EXISTS "reviews_user_id_instructor_id_key";
ALTER TABLE "reviews" DROP COLUMN IF EXISTS "would_recommend";
ALTER TABLE "reviews" DROP COLUMN IF EXISTS "fitness_type";
ALTER TABLE "reviews" DROP COLUMN IF EXISTS "type_specific";

-- Step 1: Create the instructor_locations join table
CREATE TABLE "instructor_locations" (
    "id" TEXT NOT NULL,
    "instructor_id" TEXT NOT NULL,
    "location_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "instructor_locations_pkey" PRIMARY KEY ("id")
);

-- Step 2: Add optional location_id to reviews
ALTER TABLE "reviews" ADD COLUMN "location_id" TEXT;

-- Step 3: Backfill reviews.location_id from instructor's current location
UPDATE "reviews" r
SET "location_id" = i."location_id"
FROM "instructors" i
WHERE r."instructor_id" = i."id";

-- Step 4: Populate the join table from existing instructor-location relationships
INSERT INTO "instructor_locations" ("id", "instructor_id", "location_id")
SELECT gen_random_uuid(), i."id", i."location_id"
FROM "instructors" i
ON CONFLICT DO NOTHING;

-- Step 5: Merge duplicate instructors (same name, case-insensitive)
-- For each group of same-name instructors, keep the earliest one (canonical)

-- 5a: Add all duplicate locations to the canonical instructor's join table entries
INSERT INTO "instructor_locations" ("id", "instructor_id", "location_id")
SELECT gen_random_uuid(), canonical.id, dup."location_id"
FROM "instructors" dup
JOIN (
    SELECT LOWER(name) AS lower_name, MIN(created_at) AS min_created
    FROM "instructors"
    GROUP BY LOWER(name)
    HAVING COUNT(*) > 1
) grouped ON LOWER(dup.name) = grouped.lower_name
JOIN "instructors" canonical ON LOWER(canonical.name) = grouped.lower_name AND canonical.created_at = grouped.min_created
WHERE dup.id != canonical.id
ON CONFLICT DO NOTHING;

-- 5b: Re-point reviews from duplicate instructors to canonical ones
UPDATE "reviews" r
SET "instructor_id" = canonical.id
FROM "instructors" dup
JOIN (
    SELECT LOWER(name) AS lower_name, MIN(created_at) AS min_created
    FROM "instructors"
    GROUP BY LOWER(name)
    HAVING COUNT(*) > 1
) grouped ON LOWER(dup.name) = grouped.lower_name
JOIN "instructors" canonical ON LOWER(canonical.name) = grouped.lower_name AND canonical.created_at = grouped.min_created
WHERE r."instructor_id" = dup.id AND dup.id != canonical.id;

-- 5c: Delete duplicate instructor_locations that reference duplicates
DELETE FROM "instructor_locations" il
USING "instructors" dup,
(
    SELECT LOWER(name) AS lower_name, MIN(created_at) AS min_created
    FROM "instructors"
    GROUP BY LOWER(name)
    HAVING COUNT(*) > 1
) grouped,
"instructors" canonical
WHERE il."instructor_id" = dup.id
  AND LOWER(dup.name) = grouped.lower_name
  AND LOWER(canonical.name) = grouped.lower_name
  AND canonical.created_at = grouped.min_created
  AND dup.id != canonical.id;

-- 5d: Delete duplicate instructor records
DELETE FROM "instructors" dup
USING (
    SELECT LOWER(name) AS lower_name, MIN(created_at) AS min_created
    FROM "instructors"
    GROUP BY LOWER(name)
    HAVING COUNT(*) > 1
) grouped,
"instructors" canonical
WHERE LOWER(dup.name) = grouped.lower_name
  AND LOWER(canonical.name) = grouped.lower_name
  AND canonical.created_at = grouped.min_created
  AND dup.id != canonical.id;

-- Step 6: Drop old columns and constraints from instructors
DROP INDEX IF EXISTS "instructors_name_location_id_key";
ALTER TABLE "instructors" DROP CONSTRAINT IF EXISTS "instructors_location_id_fkey";
ALTER TABLE "instructors" DROP COLUMN "location_id";

-- Step 7: Add indexes and foreign keys
CREATE UNIQUE INDEX "instructor_locations_instructor_id_location_id_key" ON "instructor_locations"("instructor_id", "location_id");

ALTER TABLE "instructor_locations" ADD CONSTRAINT "instructor_locations_instructor_id_fkey" FOREIGN KEY ("instructor_id") REFERENCES "instructors"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "instructor_locations" ADD CONSTRAINT "instructor_locations_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "reviews" ADD CONSTRAINT "reviews_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

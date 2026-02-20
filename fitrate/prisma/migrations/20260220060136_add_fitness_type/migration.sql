-- AlterTable
ALTER TABLE "reviews" ADD COLUMN "fitness_type" TEXT NOT NULL DEFAULT 'other',
ADD COLUMN "type_specific" JSONB;

-- Remove the default after backfilling
ALTER TABLE "reviews" ALTER COLUMN "fitness_type" DROP DEFAULT;

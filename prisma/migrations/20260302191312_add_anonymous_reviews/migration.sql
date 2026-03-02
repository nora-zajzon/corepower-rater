-- AlterTable
ALTER TABLE "reviews" ADD COLUMN     "is_anonymous" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "is_heated" SET DEFAULT false;

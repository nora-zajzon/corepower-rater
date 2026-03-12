-- AlterTable
ALTER TABLE "location_reviews" ADD COLUMN     "cleanliness_rating" INTEGER,
ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];

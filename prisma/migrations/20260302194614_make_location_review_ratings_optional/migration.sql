-- AlterTable
ALTER TABLE "location_reviews" ALTER COLUMN "parking_rating" DROP NOT NULL,
ALTER COLUMN "shower_rating" DROP NOT NULL,
ALTER COLUMN "soap_stocked" DROP NOT NULL,
ALTER COLUMN "toilet_rating" DROP NOT NULL,
ALTER COLUMN "amenities_stocked" DROP NOT NULL,
ALTER COLUMN "changing_area_rating" DROP NOT NULL,
ALTER COLUMN "flooring_rating" DROP NOT NULL,
ALTER COLUMN "mirrors_rating" DROP NOT NULL,
ALTER COLUMN "weights_organization" DROP NOT NULL,
ALTER COLUMN "weights_quality" DROP NOT NULL,
ALTER COLUMN "blocks_cleanliness" DROP NOT NULL,
ALTER COLUMN "blocks_quality" DROP NOT NULL,
ALTER COLUMN "studio_room_count" DROP NOT NULL;

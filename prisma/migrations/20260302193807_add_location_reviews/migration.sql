-- CreateTable
CREATE TABLE "location_reviews" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "location_id" TEXT NOT NULL,
    "parking_rating" INTEGER NOT NULL,
    "shower_rating" INTEGER NOT NULL,
    "soap_stocked" BOOLEAN NOT NULL,
    "toilet_rating" INTEGER NOT NULL,
    "amenities_stocked" BOOLEAN NOT NULL,
    "changing_area_rating" INTEGER NOT NULL,
    "flooring_rating" INTEGER NOT NULL,
    "mirrors_rating" INTEGER NOT NULL,
    "weights_organization" INTEGER NOT NULL,
    "weights_quality" INTEGER NOT NULL,
    "blocks_cleanliness" INTEGER NOT NULL,
    "blocks_quality" INTEGER NOT NULL,
    "studio_room_count" INTEGER NOT NULL,
    "rented_mat" BOOLEAN NOT NULL DEFAULT false,
    "mat_quality" INTEGER,
    "mat_cleanliness" INTEGER,
    "rented_towel" BOOLEAN NOT NULL DEFAULT false,
    "towel_quality" INTEGER,
    "towel_cleanliness" INTEGER,
    "review_text" TEXT,
    "is_anonymous" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "location_reviews_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "location_reviews" ADD CONSTRAINT "location_reviews_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "location_reviews" ADD CONSTRAINT "location_reviews_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

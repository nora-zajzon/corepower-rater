"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

function StarPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">{label}</label>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star === value ? 0 : star)}
            className={`text-2xl transition-colors ${
              value > 0 && star <= value ? "text-warm" : "text-card-border"
            }`}
          >
            &#9733;
          </button>
        ))}
        {value > 0 && (
          <span className="text-xs text-muted self-center ml-1">
            {value}/5
          </span>
        )}
      </div>
    </div>
  );
}

function YesNoToggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | null;
  onChange: (v: boolean | null) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">{label}</label>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onChange(value === true ? null : true)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            value === true
              ? "bg-accent text-accent-fg"
              : "bg-accent-light text-muted hover:text-foreground"
          }`}
        >
          Yes
        </button>
        <button
          type="button"
          onClick={() => onChange(value === false ? null : false)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            value === false
              ? "bg-accent text-accent-fg"
              : "bg-accent-light text-muted hover:text-foreground"
          }`}
        >
          No
        </button>
      </div>
    </div>
  );
}

export default function LocationReviewForm({
  locationId,
  onSuccess,
}: {
  locationId: string;
  onSuccess?: () => void;
}) {
  const { data: session } = useSession();
  const router = useRouter();

  const [parkingRating, setParkingRating] = useState(0);

  const [showerRating, setShowerRating] = useState(0);
  const [soapStocked, setSoapStocked] = useState<boolean | null>(null);
  const [toiletRating, setToiletRating] = useState(0);
  const [amenitiesStocked, setAmenitiesStocked] = useState<boolean | null>(
    null
  );
  const [changingAreaRating, setChangingAreaRating] = useState(0);

  const [flooringRating, setFlooringRating] = useState(0);
  const [mirrorsRating, setMirrorsRating] = useState(0);

  const [weightsOrganization, setWeightsOrganization] = useState(0);
  const [weightsQuality, setWeightsQuality] = useState(0);

  const [blocksCleanliness, setBlocksCleanliness] = useState(0);
  const [blocksQuality, setBlocksQuality] = useState(0);

  const [studioRoomCount, setStudioRoomCount] = useState<number | null>(null);

  const [rentedMat, setRentedMat] = useState(false);
  const [matQuality, setMatQuality] = useState(0);
  const [matCleanliness, setMatCleanliness] = useState(0);

  const [rentedTowel, setRentedTowel] = useState(false);
  const [towelQuality, setTowelQuality] = useState(0);
  const [towelCleanliness, setTowelCleanliness] = useState(0);

  const [reviewText, setReviewText] = useState("");
  const [showName, setShowName] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!session) {
    return (
      <div className="border border-card-border rounded-xl p-6 bg-card-bg text-center">
        <p className="text-sm text-muted">
          <Link
            href="/login"
            className="text-accent underline underline-offset-2 font-medium"
          >
            Log in
          </Link>{" "}
          to leave a location review.
        </p>
      </div>
    );
  }

  const toNullable = (v: number) => (v > 0 ? v : null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    if (reviewText.trim().length < 50) {
      setError("Review must be at least 50 characters");
      setSubmitting(false);
      return;
    }

    if (reviewText.trim().length > 500) {
      setError("Review must be at most 500 characters");
      setSubmitting(false);
      return;
    }

    const res = await fetch("/api/location-reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        locationId,
        parkingRating: toNullable(parkingRating),
        showerRating: toNullable(showerRating),
        soapStocked,
        toiletRating: toNullable(toiletRating),
        amenitiesStocked,
        changingAreaRating: toNullable(changingAreaRating),
        flooringRating: toNullable(flooringRating),
        mirrorsRating: toNullable(mirrorsRating),
        weightsOrganization: toNullable(weightsOrganization),
        weightsQuality: toNullable(weightsQuality),
        blocksCleanliness: toNullable(blocksCleanliness),
        blocksQuality: toNullable(blocksQuality),
        studioRoomCount: studioRoomCount || null,
        rentedMat,
        matQuality: rentedMat ? toNullable(matQuality) : null,
        matCleanliness: rentedMat ? toNullable(matCleanliness) : null,
        rentedTowel,
        towelQuality: rentedTowel ? toNullable(towelQuality) : null,
        towelCleanliness: rentedTowel ? toNullable(towelCleanliness) : null,
        reviewText: reviewText.trim() || null,
        isAnonymous: !showName,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      setSubmitting(false);
      return;
    }

    setParkingRating(0);
    setShowerRating(0);
    setSoapStocked(null);
    setToiletRating(0);
    setAmenitiesStocked(null);
    setChangingAreaRating(0);
    setFlooringRating(0);
    setMirrorsRating(0);
    setWeightsOrganization(0);
    setWeightsQuality(0);
    setBlocksCleanliness(0);
    setBlocksQuality(0);
    setStudioRoomCount(null);
    setRentedMat(false);
    setMatQuality(0);
    setMatCleanliness(0);
    setRentedTowel(false);
    setTowelQuality(0);
    setTowelCleanliness(0);
    setReviewText("");
    setShowName(false);
    setSubmitting(false);
    router.refresh();
    onSuccess?.();
  };

  const inputClass =
    "w-full border border-input-border bg-surface rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/50 transition-all placeholder:text-muted";

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-card-border rounded-xl p-6 bg-card-bg space-y-5"
    >
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
        Review This Location
      </h3>

      {error && (
        <p className="text-badge-red-text text-sm bg-badge-red-bg px-3 py-2.5 rounded-lg">
          {error}
        </p>
      )}

      {/* Parking */}
      <div className="space-y-3">
        <h4 className="text-xs font-medium text-muted uppercase tracking-widest">
          Parking
        </h4>
        <StarPicker
          label="Parking"
          value={parkingRating}
          onChange={setParkingRating}
        />
      </div>

      {/* Bathroom */}
      <div className="space-y-3">
        <h4 className="text-xs font-medium text-muted uppercase tracking-widest">
          Bathroom
        </h4>
        <StarPicker
          label="Showers"
          value={showerRating}
          onChange={setShowerRating}
        />
        <YesNoToggle
          label="Soap stocked?"
          value={soapStocked}
          onChange={setSoapStocked}
        />
        <StarPicker
          label="Toilets"
          value={toiletRating}
          onChange={setToiletRating}
        />
        <YesNoToggle
          label="Amenities stocked?"
          value={amenitiesStocked}
          onChange={setAmenitiesStocked}
        />
        <StarPicker
          label="Changing Area"
          value={changingAreaRating}
          onChange={setChangingAreaRating}
        />
      </div>

      {/* Studio */}
      <div className="space-y-3">
        <h4 className="text-xs font-medium text-muted uppercase tracking-widest">
          Studio
        </h4>
        <StarPicker
          label="Flooring"
          value={flooringRating}
          onChange={setFlooringRating}
        />
        <StarPicker
          label="Mirrors"
          value={mirrorsRating}
          onChange={setMirrorsRating}
        />
      </div>

      {/* Weights */}
      <div className="space-y-3">
        <h4 className="text-xs font-medium text-muted uppercase tracking-widest">
          Weights
        </h4>
        <StarPicker
          label="Organization"
          value={weightsOrganization}
          onChange={setWeightsOrganization}
        />
        <StarPicker
          label="Quality"
          value={weightsQuality}
          onChange={setWeightsQuality}
        />
      </div>

      {/* Blocks */}
      <div className="space-y-3">
        <h4 className="text-xs font-medium text-muted uppercase tracking-widest">
          Blocks
        </h4>
        <StarPicker
          label="Cleanliness"
          value={blocksCleanliness}
          onChange={setBlocksCleanliness}
        />
        <StarPicker
          label="Quality"
          value={blocksQuality}
          onChange={setBlocksQuality}
        />
      </div>

      {/* Studio Room Count */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Number of Studio Rooms (optional)
        </label>
        <input
          type="number"
          min={1}
          value={studioRoomCount ?? ""}
          onChange={(e) => {
            const val = parseInt(e.target.value);
            setStudioRoomCount(isNaN(val) ? null : Math.max(1, val));
          }}
          className={inputClass}
          placeholder="e.g. 2"
        />
      </div>

      {/* Mat Rental */}
      <div className="space-y-3">
        <YesNoToggle
          label="Did you rent a mat?"
          value={rentedMat}
          onChange={(v) => setRentedMat(v ?? false)}
        />
        {rentedMat && (
          <div className="space-y-3 pl-4 border-l-2 border-accent/30">
            <StarPicker
              label="Mat Quality"
              value={matQuality}
              onChange={setMatQuality}
            />
            <StarPicker
              label="Mat Cleanliness"
              value={matCleanliness}
              onChange={setMatCleanliness}
            />
          </div>
        )}
      </div>

      {/* Towel Rental */}
      <div className="space-y-3">
        <YesNoToggle
          label="Did you rent a towel?"
          value={rentedTowel}
          onChange={(v) => setRentedTowel(v ?? false)}
        />
        {rentedTowel && (
          <div className="space-y-3 pl-4 border-l-2 border-accent/30">
            <StarPicker
              label="Towel Quality"
              value={towelQuality}
              onChange={setTowelQuality}
            />
            <StarPicker
              label="Towel Cleanliness"
              value={towelCleanliness}
              onChange={setTowelCleanliness}
            />
          </div>
        )}
      </div>

      {/* Review */}
      <div>
        <label className="block text-sm font-medium mb-2">Review</label>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          required
          minLength={50}
          maxLength={500}
          rows={4}
          className={inputClass}
          placeholder="Share your thoughts about this location..."
        />
        <p className={`text-xs mt-1.5 ${reviewText.trim().length >= 50 ? "text-muted" : "text-badge-red-text"}`}>
          {reviewText.trim().length}/500 characters (min 50)
        </p>
      </div>

      {/* Anonymous */}
      <label className="flex items-center gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={showName}
          onChange={(e) => setShowName(e.target.checked)}
          className="w-4 h-4 rounded border-input-border accent-accent"
        />
        <span className="text-sm text-muted">
          Show my name on this review{" "}
          <span className="text-xs">(anonymous by default)</span>
        </span>
      </label>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-accent hover:bg-accent-hover text-accent-fg py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors"
      >
        {submitting ? "Submitting..." : "Submit Location Review"}
      </button>
    </form>
  );
}

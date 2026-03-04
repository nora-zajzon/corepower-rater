"use client";

import { useState } from "react";
import InstructorCard from "@/components/InstructorCard";

interface Instructor {
  id: string;
  name: string;
  locations: string[];
  avgRating: number;
  reviewCount: number;
}

export default function LocationInstructorList({
  instructors,
}: {
  instructors: Instructor[];
}) {
  const [filter, setFilter] = useState("");

  const filtered = filter
    ? instructors.filter((inst) =>
        inst.name.toLowerCase().includes(filter.toLowerCase())
      )
    : instructors;

  return (
    <div className="space-y-6">
      {instructors.length > 3 && (
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter instructors..."
          className="w-full max-w-sm border border-input-border bg-surface rounded-full px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/50 transition-all placeholder:text-muted"
        />
      )}

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((inst) => (
            <InstructorCard key={inst.id} {...inst} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted py-8 text-center">
          {filter
            ? `No instructors matching "${filter}"`
            : "No instructors at this location yet."}
        </p>
      )}
    </div>
  );
}

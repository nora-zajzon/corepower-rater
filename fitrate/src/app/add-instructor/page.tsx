"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function AddInstructorPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [gym, setGym] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Gym suggestions
  const [allGyms, setAllGyms] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const gymRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/gyms")
      .then((res) => res.json())
      .then((data) => setAllGyms(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (gymRef.current && !gymRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredGyms = allGyms.filter(
    (g) =>
      gym.length > 0 &&
      g.toLowerCase().includes(gym.toLowerCase()) &&
      g.toLowerCase() !== gym.toLowerCase()
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const res = await fetch("/api/instructors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, gym, location }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      setSubmitting(false);
      return;
    }

    const instructor = await res.json();
    router.push(`/instructor/${instructor.id}`);
  };

  const inputClass =
    "w-full border border-input-border bg-card-bg rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <div className="max-w-md mx-auto mt-12">
      <h1 className="text-2xl font-bold mb-6 text-center">Add an Instructor</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="text-badge-red-text text-sm bg-badge-red-bg p-2 rounded">
            {error}
          </p>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">
            Instructor Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={inputClass}
          />
        </div>

        <div ref={gymRef} className="relative">
          <label className="block text-sm font-medium mb-1">
            Gym / Studio
          </label>
          <input
            type="text"
            value={gym}
            onChange={(e) => {
              setGym(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            required
            className={inputClass}
            autoComplete="off"
          />
          {showSuggestions && filteredGyms.length > 0 && (
            <ul className="absolute z-10 w-full mt-1 border border-card-border bg-card-bg rounded-lg shadow-lg max-h-40 overflow-auto">
              {filteredGyms.map((g) => (
                <li
                  key={g}
                  onClick={() => {
                    setGym(g);
                    setShowSuggestions(false);
                  }}
                  className="px-3 py-2 hover:bg-accent-light cursor-pointer text-sm"
                >
                  {g}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
            className={inputClass}
            placeholder="e.g. San Diego, CA"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-accent hover:bg-accent-hover text-white py-2 rounded-lg disabled:opacity-50"
        >
          {submitting ? "Adding..." : "Add Instructor"}
        </button>
      </form>
    </div>
  );
}

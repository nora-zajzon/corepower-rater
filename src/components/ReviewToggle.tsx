"use client";

import React, { useState } from "react";

export default function ReviewToggle({
  heading,
  children,
}: {
  heading: React.ReactNode;
  children: React.ReactElement<{ onSuccess?: () => void }>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between">
        {heading}
        {!open && (
          <button
            onClick={() => setOpen(true)}
            className="text-xs font-medium text-accent hover:text-accent/80 transition-colors"
          >
            + Submit a review
          </button>
        )}
      </div>
      {open && React.cloneElement(children, { onSuccess: () => setOpen(false) })}
    </>
  );
}

interface MatchResult {
  id: string;
  name: string;
  locations: string[];
  reviewCount: number;
  sameRegion: boolean;
  alreadyAtLocation: boolean;
}

interface InstructorMatchPanelProps {
  matches: MatchResult[];
  onSelect: (instructorId: string) => void;
  onDismiss: () => void;
}

export default function InstructorMatchPanel({
  matches,
  onSelect,
  onDismiss,
}: InstructorMatchPanelProps) {
  if (matches.length === 0) return null;

  return (
    <div className="border border-accent/30 rounded-lg bg-accent-light p-4 space-y-3">
      <p className="text-sm font-medium">
        An instructor with this name already exists. Is this the same person?
      </p>
      {matches.map((match) => (
        <div
          key={match.id}
          className="flex items-center justify-between gap-3 bg-surface border border-card-border rounded-lg p-3"
        >
          <div className="min-w-0">
            <p className="text-sm font-medium">{match.name}</p>
            <p className="text-xs text-muted truncate">
              Teaches at {match.locations.join(", ")}
            </p>
            <div className="flex gap-2 mt-1">
              {match.sameRegion && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-badge-green-bg text-badge-green-text">
                  Same area
                </span>
              )}
              {match.reviewCount > 0 && (
                <span className="text-xs text-muted">
                  {match.reviewCount} {match.reviewCount === 1 ? "review" : "reviews"}
                </span>
              )}
            </div>
          </div>
          {match.alreadyAtLocation ? (
            <span className="text-xs text-muted shrink-0">Already here</span>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(match.id)}
              className="shrink-0 text-xs px-3 py-1.5 rounded-lg bg-accent text-accent-fg hover:bg-accent-hover transition-colors font-medium"
            >
              This is them
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={onDismiss}
        className="text-xs text-muted hover:text-foreground transition-colors"
      >
        Not the same person — create new instructor
      </button>
    </div>
  );
}

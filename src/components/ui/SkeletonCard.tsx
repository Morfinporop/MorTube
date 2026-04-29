export default function SkeletonCard() {
  return (
    <div
      className="group rounded-xl overflow-hidden animate-pulse"
      style={{ background: "rgba(255,255,255,0.03)" }}
      aria-hidden="true"
    >
      {/* Thumbnail */}
      <div
        className="w-full aspect-video"
        style={{ background: "rgba(255,255,255,0.06)" }}
      />
      {/* Content */}
      <div className="p-3 space-y-2">
        <div className="flex gap-3">
          {/* Avatar */}
          <div
            className="w-8 h-8 rounded-full flex-shrink-0 mt-0.5"
            style={{ background: "rgba(255,255,255,0.08)" }}
          />
          <div className="flex-1 space-y-2">
            {/* Title line 1 */}
            <div
              className="h-3.5 rounded-full w-full"
              style={{ background: "rgba(255,255,255,0.07)" }}
            />
            {/* Title line 2 */}
            <div
              className="h-3.5 rounded-full w-3/4"
              style={{ background: "rgba(255,255,255,0.05)" }}
            />
            {/* Author */}
            <div
              className="h-3 rounded-full w-1/2 mt-1"
              style={{ background: "rgba(255,255,255,0.04)" }}
            />
            {/* Meta */}
            <div
              className="h-3 rounded-full w-2/3"
              style={{ background: "rgba(255,255,255,0.04)" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </>
  );
}

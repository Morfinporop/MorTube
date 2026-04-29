import { memo } from "react";
import type { SortOption } from "@/types";
import { IconChevronDown } from "./Icons";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "most_viewed", label: "Most Viewed" },
  { value: "most_liked", label: "Most Liked" },
];

interface SortSelectProps {
  value: SortOption;
  onChange: (sort: SortOption) => void;
}

const SortSelect = memo(function SortSelect({ value, onChange }: SortSelectProps) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        className="appearance-none pl-3 pr-8 py-1.5 rounded-lg text-sm cursor-pointer outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-white/20"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.08)",
          color: "#9ca3af",
        }}
        aria-label="Sort videos by"
      >
        {SORT_OPTIONS.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            style={{ background: "#111111", color: "#e5e7eb" }}
          >
            {opt.label}
          </option>
        ))}
      </select>
      <span
        className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ color: "#6b7280" }}
      >
        <IconChevronDown size={13} />
      </span>
    </div>
  );
});

export default SortSelect;

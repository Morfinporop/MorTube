import { memo } from "react";
import { motion } from "framer-motion";

export const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "Технологии", label: "Technology" },
  { id: "Дизайн", label: "Design" },
  { id: "DevOps", label: "DevOps" },
  { id: "Безопасность", label: "Security" },
];

interface CategoryFilterProps {
  active: string;
  onChange: (category: string) => void;
}

const CategoryFilter = memo(function CategoryFilter({
  active,
  onChange,
}: CategoryFilterProps) {
  return (
    <nav
      className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide"
      aria-label="Filter by category"
      style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
    >
      {CATEGORIES.map((cat) => {
        const isActive = active === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onChange(cat.id)}
            className="relative flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
            style={{
              background: isActive
                ? "rgba(255,255,255,0.12)"
                : "rgba(255,255,255,0.04)",
              color: isActive ? "#ffffff" : "#6b7280",
              border: isActive
                ? "1px solid rgba(255,255,255,0.18)"
                : "1px solid rgba(255,255,255,0.06)",
            }}
            aria-pressed={isActive}
            aria-label={`Filter: ${cat.label}`}
          >
            {isActive && (
              <motion.span
                layoutId="category-active"
                className="absolute inset-0 rounded-full"
                style={{ background: "rgba(255,255,255,0.06)" }}
                transition={{ type: "spring", stiffness: 400, damping: 35 }}
              />
            )}
            <span className="relative">{cat.label}</span>
          </button>
        );
      })}
    </nav>
  );
});

export default CategoryFilter;

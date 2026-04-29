import { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useVideoStore } from "@/store/videoStore";
import VideoCard from "@/components/ui/VideoCard";
import { SkeletonGrid } from "@/components/ui/SkeletonCard";
import CategoryFilter from "@/components/ui/CategoryFilter";
import SortSelect from "@/components/ui/SortSelect";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { IconVideo, IconLoader } from "@/components/ui/Icons";
import type { SortOption } from "@/types";

export default function HomePage() {
  const {
    feedVideos,
    feedHasMore,
    feedLoading,
    loadFeedPage,
    resetFeed,
    filters,
    setFilters,
    videos,
  } = useVideoStore();

  const { targetRef, isIntersecting } = useIntersectionObserver({
    rootMargin: "300px",
    enabled: feedHasMore && !feedLoading,
  });

  // Initial load
  useEffect(() => {
    if (feedVideos.length === 0) {
      loadFeedPage();
    }
  }, []); // eslint-disable-line

  // Infinite scroll trigger
  useEffect(() => {
    if (isIntersecting && feedHasMore && !feedLoading) {
      loadFeedPage();
    }
  }, [isIntersecting, feedHasMore, feedLoading, loadFeedPage]);

  const handleCategoryChange = useCallback(
    (category: string) => {
      setFilters({ category });
      resetFeed();
      // Trigger first page load after reset
      setTimeout(() => {
        useVideoStore.getState().loadFeedPage();
      }, 0);
    },
    [setFilters, resetFeed]
  );

  const handleSortChange = useCallback(
    (sort: SortOption) => {
      setFilters({ sort });
      resetFeed();
      setTimeout(() => {
        useVideoStore.getState().loadFeedPage();
      }, 0);
    },
    [setFilters, resetFeed]
  );

  const isEmpty = !feedLoading && feedVideos.length === 0;
  const totalCount = videos.length;

  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h1
              className="text-xl font-bold tracking-tight"
              style={{ color: "#f3f4f6", letterSpacing: "-0.02em" }}
            >
              Discover Videos
            </h1>
            <p className="text-sm mt-0.5" style={{ color: "#4b5563" }}>
              {totalCount} videos available
            </p>
          </div>
          <SortSelect value={filters.sort} onChange={handleSortChange} />
        </div>

        {/* Category filters */}
        <CategoryFilter
          active={filters.category}
          onChange={handleCategoryChange}
        />
      </motion.div>

      {/* Video grid */}
      <AnimatePresence mode="wait">
        {isEmpty ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              <IconVideo size={28} className="text-gray-600" />
            </div>
            <p
              className="text-base font-medium mb-1"
              style={{ color: "#6b7280" }}
            >
              No videos found
            </p>
            <p className="text-sm" style={{ color: "#374151" }}>
              Try changing the category or sort order
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div
              className="grid gap-4 sm:gap-5"
              style={{
                gridTemplateColumns:
                  "repeat(auto-fill, minmax(min(100%, 300px), 1fr))",
              }}
            >
              {feedVideos.map((video, i) => (
                <VideoCard key={video.id} video={video} index={i} />
              ))}

              {/* Loading skeletons at bottom */}
              {feedLoading && <SkeletonGrid count={4} />}
            </div>

            {/* Infinite scroll sentinel */}
            <div ref={targetRef} className="h-4 mt-4" aria-hidden="true" />

            {/* Load more indicator */}
            {feedLoading && (
              <div className="flex justify-center py-8">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="text-gray-600"
                >
                  <IconLoader size={20} />
                </motion.div>
              </div>
            )}

            {/* End of feed */}
            {!feedHasMore && feedVideos.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-center py-10"
              >
                <p className="text-sm" style={{ color: "#374151" }}>
                  You have reached the end
                </p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

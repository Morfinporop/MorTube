import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Video, SearchFilters, SortOption } from "@/types";
import { DEMO_VIDEOS } from "@/data/demo-videos";

const PAGE_SIZE = 8;

interface VideoStore {
  // All videos (demo + user-uploaded)
  videos: Video[];
  // Displayed feed
  feedVideos: Video[];
  feedPage: number;
  feedHasMore: boolean;
  feedLoading: boolean;
  // Search state
  filters: SearchFilters;
  searchResults: Video[];
  searchLoading: boolean;
  // Current video
  currentVideo: Video | null;
  // Actions
  addVideo: (video: Video) => void;
  loadFeedPage: () => Promise<void>;
  resetFeed: () => void;
  setFilters: (filters: Partial<SearchFilters>) => void;
  runSearch: () => void;
  setCurrentVideo: (video: Video | null) => void;
  incrementViews: (videoId: string) => void;
  getSortedVideos: (sort: SortOption, source?: Video[]) => Video[];
}

function sortVideos(videos: Video[], sort: SortOption): Video[] {
  const copy = [...videos];
  switch (sort) {
    case "newest":
      return copy.sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    case "oldest":
      return copy.sort(
        (a, b) =>
          new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
      );
    case "most_viewed":
      return copy.sort((a, b) => b.views - a.views);
    case "most_liked":
      return copy.sort((a, b) => b.likes - a.likes);
    default:
      return copy;
  }
}

export const useVideoStore = create<VideoStore>()(
  persist(
    (set, get) => ({
      videos: DEMO_VIDEOS,
      feedVideos: [],
      feedPage: 0,
      feedHasMore: true,
      feedLoading: false,
      filters: {
        query: "",
        category: "all",
        sort: "newest",
      },
      searchResults: [],
      searchLoading: false,
      currentVideo: null,

      getSortedVideos: (sort, source) => {
        const { videos } = get();
        return sortVideos(source ?? videos, sort);
      },

      addVideo: (video) => {
        set((state) => {
          const updated = [video, ...state.videos];
          return {
            videos: updated,
            feedVideos: [],
            feedPage: 0,
            feedHasMore: true,
          };
        });
      },

      loadFeedPage: async () => {
        const { feedLoading, feedHasMore, feedPage, videos, filters } = get();
        if (feedLoading || !feedHasMore) return;

        set({ feedLoading: true });

        // Simulate network latency for realistic feel
        await new Promise((resolve) =>
          setTimeout(resolve, 300 + Math.random() * 200)
        );

        const sorted = sortVideos(videos, filters.sort);
        const start = feedPage * PAGE_SIZE;
        const slice = sorted.slice(start, start + PAGE_SIZE);
        const hasMore = start + PAGE_SIZE < sorted.length;

        set((state) => ({
          feedVideos: [...state.feedVideos, ...slice],
          feedPage: state.feedPage + 1,
          feedHasMore: hasMore,
          feedLoading: false,
        }));
      },

      resetFeed: () => {
        set({
          feedVideos: [],
          feedPage: 0,
          feedHasMore: true,
          feedLoading: false,
        });
      },

      setFilters: (partial) => {
        set((state) => ({
          filters: { ...state.filters, ...partial },
        }));
      },

      runSearch: () => {
        const { videos, filters } = get();
        set({ searchLoading: true });

        const q = filters.query.toLowerCase().trim();
        const cat = filters.category;

        let results = videos;

        if (q) {
          results = results.filter(
            (v) =>
              v.title.toLowerCase().includes(q) ||
              v.description.toLowerCase().includes(q) ||
              v.author.name.toLowerCase().includes(q) ||
              v.tags.some((t) => t.toLowerCase().includes(q))
          );
        }

        if (cat && cat !== "all") {
          results = results.filter((v) => v.category === cat);
        }

        results = sortVideos(results, filters.sort);

        set({ searchResults: results, searchLoading: false });
      },

      setCurrentVideo: (video) => {
        set({ currentVideo: video });
      },

      incrementViews: (videoId) => {
        set((state) => ({
          videos: state.videos.map((v) =>
            v.id === videoId ? { ...v, views: v.views + 1 } : v
          ),
          feedVideos: state.feedVideos.map((v) =>
            v.id === videoId ? { ...v, views: v.views + 1 } : v
          ),
        }));
      },
    }),
    {
      name: "mortube-storage",
      partialize: (state) => ({
        videos: state.videos,
      }),
    }
  )
);

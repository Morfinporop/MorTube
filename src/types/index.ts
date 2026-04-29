export interface Video {
  id: string;
  title: string;
  description: string;
  author: Author;
  duration: number; // seconds
  views: number;
  likes: number;
  thumbnail: string;
  videoUrl: string;
  category: string;
  tags: string[];
  publishedAt: string; // ISO date string
  resolution: string;
  fileSize: number; // bytes
}

export interface Author {
  id: string;
  name: string;
  avatar: string;
  subscribers: number;
  verified: boolean;
}

export interface UploadFormData {
  title: string;
  description: string;
  category: string;
  tags: string;
  videoUrl: string;
  thumbnail: string;
  duration: number;
  authorName: string;
}

export type SortOption = "newest" | "oldest" | "most_viewed" | "most_liked";

export interface SearchFilters {
  query: string;
  category: string;
  sort: SortOption;
}

export interface PaginationState {
  page: number;
  hasMore: boolean;
  isLoading: boolean;
}

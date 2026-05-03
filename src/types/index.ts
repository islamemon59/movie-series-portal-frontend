// ─── Media Types ──────────────────────────────────────────────

export interface Media {
  id: string;
  title: string;
  synopsis: string;
  type: "MOVIE" | "SERIES";
  genres: string[];
  releaseYear: number;
  director: string;
  cast: string[];
  streamingPlatforms: string[];
  posterUrl: string | null;
  trailerUrl: string | null;
  pricing: "FREE" | "PREMIUM";
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  avgRating: number;
  _count: {
    reviews: number;
    watchlistItems: number;
  };
}

export interface MediaDetail extends Media {
  reviews: ReviewWithUser[];
}

export interface RecommendedMedia extends Media {
  recommendationReason: string;
}

export interface SearchSuggestion {
  id: string;
  title: string;
  subtitle: string;
  posterUrl: string | null;
}

// ─── Review Types ─────────────────────────────────────────────

export interface Review {
  id: string;
  rating: number;
  content: string;
  tags: string[];
  hasSpoiler: boolean;
  status: "PENDING" | "PUBLISHED" | "UNPUBLISHED";
  userId: string;
  mediaId: string;
  createdAt: string;
  updatedAt: string;
  _count: {
    likes: number;
    comments: number;
  };
}

export interface ReviewWithUser extends Review {
  user: UserPreview;
}

export interface ReviewWithMedia extends Review {
  media: { id: string; title: string; posterUrl: string | null; type?: string };
}

export interface ReviewDetail extends ReviewWithUser {
  media: { id: string; title: string; posterUrl: string | null };
  comments: CommentWithReplies[];
}

// ─── Comment Types ────────────────────────────────────────────

export interface Comment {
  id: string;
  content: string;
  userId: string;
  reviewId: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  user: UserPreview;
}

export interface CommentWithReplies extends Comment {
  replies: Comment[];
}

// ─── User Types ───────────────────────────────────────────────

export interface UserPreview {
  id: string;
  name: string;
  image: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile extends User {
  _count: {
    reviews: number;
    comments: number;
    watchlist: number;
    subscriptions: number;
  };
}

// ─── Subscription Types ───────────────────────────────────────

export interface Subscription {
  id: string;
  userId: string;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  plan: "MONTHLY" | "YEARLY";
  status: "ACTIVE" | "CANCELLED" | "EXPIRED";
  currentPeriodStart: string;
  currentPeriodEnd: string;
  createdAt: string;
  updatedAt: string;
}

// ─── API Response Types ───────────────────────────────────────

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// ─── Dashboard Stats ─────────────────────────────────────────

export interface DashboardStats {
  totalUsers: number;
  totalMedia: number;
  totalMovies: number;
  totalSeries: number;
  totalReviews: number;
  pendingReviews: number;
  publishedReviews: number;
  totalComments: number;
  activeSubscriptions: number;
}

export interface SubscriptionAnalytics {
  monthly: number;
  yearly: number;
  active: number;
  cancelled: number;
  expired: number;
}

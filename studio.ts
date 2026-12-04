export type StudioTab = 'dashboard' | 'content' | 'analytics' | 'community' | 'earn';

export type VideoFormat = 'short' | 'video';
export type VideoVisibility = 'Public' | 'Unlisted' | 'Private';
export type TrendDirection = 'up' | 'down' | 'neutral';

export interface ChannelProfile {
  name: string;
  handle: string;
  subscribers: string;
  subscribersLabel: string;
  avatarText: string;
  avatarBgColor: string;
  logoUrl: string; // Data URL or empty for letter avatar
  isMonetized: boolean;
}

export interface ChannelAnalytics {
  periodLabel: string;
  views: string;
  viewsDelta: string;
  viewsTrend: TrendDirection;
  watchTimeHours: string;
  watchTimeDelta: string;
  watchTimeTrend: TrendDirection;
  subscribersGained: string;
  subscribersDelta: string;
  subscribersTrend: TrendDirection;
  currencySymbol: string;
  estimatedRevenue: string;
  revenueDelta: string;
  revenueTrend: TrendDirection;
  showRevenueOnDashboard: boolean;
  rpm: string;
  cpm: string;
  realtime48hViews: string;
  chartPoints: number[];
}

export interface VideoItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  thumbnailPalette: string;
  format: VideoFormat;
  publishedLabel: string;
  publishedDate: string;
  notices: string;
  rankingText: string;
  views: string;
  viewsTrend: TrendDirection;
  likes: string;
  likesTrend: TrendDirection;
  commentsCount: string;
  revenue: string;
  watchTimeHours: string;
  avgViewDuration: string;
  avgPctViewed: string;
  avgPctTrend: TrendDirection;
  ctrPercent: string;
  visibility: VideoVisibility;
}

export interface CommentItem {
  id: string;
  authorName: string;
  authorInitial: string;
  authorColor: string;
  videoTitle: string;
  text: string;
  timeAgo: string;
  likes: string;
  hearted: boolean;
  replyText: string;
}

export interface MonthlyRevenueItem {
  id: string;
  month: string;
  amount: string;
}

export interface EarnData {
  monetizationStatus: 'Active Partner' | 'Eligible' | 'Growing';
  nextPayoutAmount: string;
  nextPayoutDate: string;
  paymentThreshold: string;
  earningsProgress: number;
  subscribersGoalText: string;
  watchHoursGoalText: string;
  shortsViewsGoalText: string;
  subscribersProgress: number;
  watchHoursProgress: number;
  shortsProgress: number;
  monthlyBreakdown: MonthlyRevenueItem[];
}

export interface StudioState {
  channel: ChannelProfile;
  analytics: ChannelAnalytics;
  videos: VideoItem[];
  comments: CommentItem[];
  earn: EarnData;
  notificationsCount: number;
}

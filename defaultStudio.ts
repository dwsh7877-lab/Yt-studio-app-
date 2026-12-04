import { StudioState } from '../types/studio';

export const AVATAR_COLOR_PRESETS = [
  '#0B57D0',
  '#D93025',
  '#188038',
  '#8430CE',
  '#E37400',
  '#007B83',
  '#C5221F',
  '#3C4043',
];

export const THUMBNAIL_PALETTES = [
  'from-emerald-700 via-teal-900 to-zinc-950',
  'from-indigo-700 via-purple-900 to-zinc-950',
  'from-sky-700 via-blue-900 to-zinc-950',
  'from-rose-700 via-red-900 to-zinc-950',
  'from-amber-600 via-orange-900 to-zinc-950',
  'from-zinc-700 via-neutral-800 to-zinc-950',
];

export const CURRENCY_OPTIONS = ['$', '₹', '€', '£'];

export const PERIOD_OPTIONS = [
  'Last 7 days',
  'Last 28 days',
  'Last 90 days',
  'Last 365 days',
  'Lifetime',
];

export const STARTER_STUDIO_STATE: StudioState = {
  channel: {
    name: 'Parthk',
    handle: '@parthk',
    subscribers: '4',
    subscribersLabel: 'Total subscribers',
    avatarText: 'P',
    avatarBgColor: '#0B57D0',
    logoUrl: '',
    isMonetized: false,
  },
  analytics: {
    periodLabel: 'Last 28 days',
    views: '1.5K',
    viewsDelta: '+18%',
    viewsTrend: 'up',
    watchTimeHours: '11.7',
    watchTimeDelta: '+12%',
    watchTimeTrend: 'up',
    subscribersGained: '+4',
    subscribersDelta: '+25%',
    subscribersTrend: 'up',
    currencySymbol: '$',
    estimatedRevenue: '4.25',
    revenueDelta: '+8%',
    revenueTrend: 'up',
    showRevenueOnDashboard: true,
    rpm: '2.83',
    cpm: '4.90',
    realtime48hViews: '184',
    chartPoints: [45, 72, 60, 110, 95, 160, 142, 210, 190, 265, 240, 310, 285, 340],
  },
  videos: [
    {
      id: 'vid-1',
      title: '😳 Simran ke naye friends aa gaye',
      thumbnailUrl: '',
      thumbnailPalette: THUMBNAIL_PALETTES[0],
      format: 'short',
      publishedLabel: 'First 11 minutes',
      publishedDate: 'December 3, 2026',
      notices: '—',
      rankingText: '3 of 10',
      views: '0',
      viewsTrend: 'neutral',
      likes: '0',
      likesTrend: 'neutral',
      commentsCount: '0',
      revenue: '0.00',
      watchTimeHours: '0.0',
      avgViewDuration: '0:49',
      avgPctViewed: '87.7%',
      avgPctTrend: 'up',
      ctrPercent: '5.4%',
      visibility: 'Public',
    },
    {
      id: 'vid-2',
      title: '#tweening',
      thumbnailUrl: '',
      thumbnailPalette: THUMBNAIL_PALETTES[1],
      format: 'short',
      publishedLabel: 'First 2 days 21 hours',
      publishedDate: 'December 1, 2026',
      notices: '—',
      rankingText: '6 of 10',
      views: '0',
      viewsTrend: 'down',
      likes: '0',
      likesTrend: 'down',
      commentsCount: '0',
      revenue: '0.00',
      watchTimeHours: '0.0',
      avgViewDuration: '0:52',
      avgPctViewed: '64.2%',
      avgPctTrend: 'up',
      ctrPercent: '4.2%',
      visibility: 'Public',
    },
    {
      id: 'vid-3',
      title: '#tweening part 2',
      thumbnailUrl: '',
      thumbnailPalette: THUMBNAIL_PALETTES[2],
      format: 'short',
      publishedLabel: 'First 5 days 2 hours',
      publishedDate: 'November 28, 2026',
      notices: '—',
      rankingText: '9 of 10',
      views: '0',
      viewsTrend: 'down',
      likes: '0',
      likesTrend: 'down',
      commentsCount: '0',
      revenue: '0.00',
      watchTimeHours: '0.0',
      avgViewDuration: '1:12',
      avgPctViewed: '71.5%',
      avgPctTrend: 'up',
      ctrPercent: '4.8%',
      visibility: 'Public',
    },
  ],
  comments: [
    {
      id: 'cmt-1',
      authorName: 'Aarav Verma',
      authorInitial: 'A',
      authorColor: '#188038',
      videoTitle: '😳 Simran ke naye friends aa gaye',
      text: 'Editing bohot smooth hai bhai, next part jaldi lao!',
      timeAgo: '2 hours ago',
      likes: '12',
      hearted: true,
      replyText: 'Thank you bhai, kal hi aayega!',
    },
    {
      id: 'cmt-2',
      authorName: 'Riya Sharma',
      authorInitial: 'R',
      authorColor: '#8430CE',
      videoTitle: '#tweening',
      text: 'Which app did you use for this tweening transition?',
      timeAgo: '1 day ago',
      likes: '5',
      hearted: false,
      replyText: '',
    },
  ],
  earn: {
    monetizationStatus: 'Active Partner',
    nextPayoutAmount: '42.80',
    nextPayoutDate: '21 Dec 2026',
    paymentThreshold: '100.00',
    earningsProgress: 43,
    subscribersGoalText: '4 / 1,000',
    watchHoursGoalText: '11.7 / 4,000',
    shortsViewsGoalText: '1.5K / 10M',
    subscribersProgress: 18,
    watchHoursProgress: 12,
    shortsProgress: 8,
    monthlyBreakdown: [
      { id: 'm-1', month: 'December (est.)', amount: '4.25' },
      { id: 'm-2', month: 'November', amount: '38.60' },
      { id: 'm-3', month: 'October', amount: '69.55' },
    ],
  },
  notificationsCount: 2,
};

export const VIRAL_PRESET_STATE: StudioState = {
  channel: {
    name: 'Parthk Studio',
    handle: '@parthk_official',
    subscribers: '148.5K',
    subscribersLabel: 'Total subscribers',
    avatarText: 'P',
    avatarBgColor: '#D93025',
    logoUrl: '',
    isMonetized: true,
  },
  analytics: {
    periodLabel: 'Last 28 days',
    views: '2.4M',
    viewsDelta: '+142%',
    viewsTrend: 'up',
    watchTimeHours: '84.2K',
    watchTimeDelta: '+96%',
    watchTimeTrend: 'up',
    subscribersGained: '+18.4K',
    subscribersDelta: '+88%',
    subscribersTrend: 'up',
    currencySymbol: '₹',
    estimatedRevenue: '1,42,850',
    revenueDelta: '+64%',
    revenueTrend: 'up',
    showRevenueOnDashboard: true,
    rpm: '59.50',
    cpm: '118.20',
    realtime48hViews: '312.4K',
    chartPoints: [180, 240, 290, 260, 410, 520, 490, 680, 740, 890, 820, 960, 1120, 1280],
  },
  videos: [
    {
      id: 'vid-p1',
      title: '😳 Simran ke naye friends aa gaye | Full Episode',
      thumbnailUrl: '',
      thumbnailPalette: THUMBNAIL_PALETTES[0],
      format: 'short',
      publishedLabel: 'First 18 hours',
      publishedDate: 'December 3, 2026',
      notices: '—',
      rankingText: '1 of 10',
      views: '428.5K',
      viewsTrend: 'up',
      likes: '34.2K',
      likesTrend: 'up',
      commentsCount: '1,240',
      revenue: '24,600',
      watchTimeHours: '12.4K',
      avgViewDuration: '0:48',
      avgPctViewed: '94.3%',
      avgPctTrend: 'up',
      ctrPercent: '9.8%',
      visibility: 'Public',
    },
    {
      id: 'vid-p2',
      title: 'Smooth Tweening Tutorial in 60 Seconds #tweening',
      thumbnailUrl: '',
      thumbnailPalette: THUMBNAIL_PALETTES[1],
      format: 'short',
      publishedLabel: '2 days ago',
      publishedDate: 'December 1, 2026',
      notices: '—',
      rankingText: '2 of 10',
      views: '892K',
      viewsTrend: 'up',
      likes: '71.4K',
      likesTrend: 'up',
      commentsCount: '2,890',
      revenue: '48,920',
      watchTimeHours: '26.1K',
      avgViewDuration: '0:52',
      avgPctViewed: '98.1%',
      avgPctTrend: 'up',
      ctrPercent: '11.2%',
      visibility: 'Public',
    },
    {
      id: 'vid-p3',
      title: 'How I Built My Creator Setup From Scratch',
      thumbnailUrl: '',
      thumbnailPalette: THUMBNAIL_PALETTES[3],
      format: 'video',
      publishedLabel: '5 days ago',
      publishedDate: 'November 28, 2026',
      notices: '—',
      rankingText: '4 of 10',
      views: '185K',
      viewsTrend: 'up',
      likes: '14.8K',
      likesTrend: 'up',
      commentsCount: '942',
      revenue: '31,400',
      watchTimeHours: '18.9K',
      avgViewDuration: '6:24',
      avgPctViewed: '62.4%',
      avgPctTrend: 'up',
      ctrPercent: '8.4%',
      visibility: 'Public',
    },
  ],
  comments: [
    {
      id: 'cmt-p1',
      authorName: 'Kabir Edits',
      authorInitial: 'K',
      authorColor: '#0B57D0',
      videoTitle: '😳 Simran ke naye friends aa gaye | Full Episode',
      text: 'Bhai 400K cross ho gaya 18 hours me! Congratulations!',
      timeAgo: '24 minutes ago',
      likes: '418',
      hearted: true,
      replyText: 'Sab aap logo ka support hai!',
    },
    {
      id: 'cmt-p2',
      authorName: 'Neha Motion',
      authorInitial: 'N',
      authorColor: '#E37400',
      videoTitle: 'Smooth Tweening Tutorial in 60 Seconds #tweening',
      text: 'Best breakdown ever, graph editor step saved me hours.',
      timeAgo: '3 hours ago',
      likes: '192',
      hearted: true,
      replyText: '',
    },
  ],
  earn: {
    monetizationStatus: 'Active Partner',
    nextPayoutAmount: '1,42,850',
    nextPayoutDate: '21 Dec 2026',
    paymentThreshold: '8,400',
    earningsProgress: 100,
    subscribersGoalText: '148.5K / 1,000',
    watchHoursGoalText: '84.2K / 4,000',
    shortsViewsGoalText: '2.4M / 10M',
    subscribersProgress: 100,
    watchHoursProgress: 100,
    shortsProgress: 100,
    monthlyBreakdown: [
      { id: 'mp-1', month: 'December (est.)', amount: '1,42,850' },
      { id: 'mp-2', month: 'November', amount: '1,18,400' },
      { id: 'mp-3', month: 'October', amount: '94,200' },
    ],
  },
  notificationsCount: 9,
};

const STORAGE_KEY = 'creator_studio_customizer_v1';

export function loadStudioState(): StudioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return STARTER_STUDIO_STATE;
    const parsed = JSON.parse(raw) as Partial<StudioState>;
    return {
      ...STARTER_STUDIO_STATE,
      ...parsed,
      channel: { ...STARTER_STUDIO_STATE.channel, ...parsed.channel },
      analytics: { ...STARTER_STUDIO_STATE.analytics, ...parsed.analytics },
      earn: {
        ...STARTER_STUDIO_STATE.earn,
        ...parsed.earn,
        paymentThreshold: parsed.earn?.paymentThreshold ?? '100.00',
        earningsProgress: parsed.earn?.earningsProgress ?? 43,
      },
      videos: Array.isArray(parsed.videos)
        ? parsed.videos.map((v, idx) => ({
            ...v,
            publishedDate: v.publishedDate ?? 'December 3, 2026',
            notices: v.notices ?? '—',
            rankingText: v.rankingText ?? `${Math.min(idx + 1, 10)} of 10`,
            viewsTrend: v.viewsTrend ?? ('down' as const),
            likesTrend: v.likesTrend ?? ('down' as const),
            avgPctViewed: v.avgPctViewed ?? '87.7%',
            avgPctTrend: v.avgPctTrend ?? ('up' as const),
          }))
        : STARTER_STUDIO_STATE.videos,
      comments: Array.isArray(parsed.comments) ? parsed.comments : STARTER_STUDIO_STATE.comments,
    };
  } catch {
    return STARTER_STUDIO_STATE;
  }
}

export function saveStudioState(state: StudioState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function readImageAsDataUrl(file: File, maxSize = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const result = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

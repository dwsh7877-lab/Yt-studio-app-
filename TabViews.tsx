import React, { useState, useMemo, useRef } from 'react';
import {
  BarChart2,
  ThumbsUp,
  MessageSquare,
  Search,
  Heart,
  SlidersHorizontal,
  ChevronDown,
  Globe,
  Lock,
  Link2,
  MoreVertical,
  Info,
  ChevronRight,
  Calendar,
  ShoppingBag,
  Star,
  ShieldCheck,
  Copyright,
  Clapperboard,
  HelpCircle,
  PlaySquare,
  X,
  CircleDollarSign,
  HandCoins,
  MessagesSquare,
  MonitorPlay,
} from 'lucide-react';
import { StudioState, VideoFormat, VideoVisibility } from '../types/studio';
import { ChannelAvatar, VideoThumbnail } from './StudioIcons';

interface SharedViewProps {
  studio: StudioState;
  onToggleCommentHeart: (id: string) => void;
  onSelectVideo: (videoId: string) => void;
  contentSearchOpen?: boolean;
  onCloseContentSearch?: () => void;
}

function parseViewsNum(raw: string): number {
  const s = (raw || '').replace(/,/g, '').trim().toUpperCase();
  const m = s.match(/^([\d.]+)\s*([KMB])?$/);
  if (!m) return Number(s.replace(/[^\d]/g, '')) || 0;
  const n = Number(m[1]) || 0;
  if (m[2] === 'B') return n * 1_000_000_000;
  if (m[2] === 'M') return n * 1_000_000;
  if (m[2] === 'K') return n * 1_000;
  return n;
}

function splitGoal(goalText: string, fallbackRight: string): { left: string; right: string } {
  if (!goalText) return { left: '0', right: fallbackRight };
  const parts = goalText.split('/');
  if (parts.length >= 2) {
    return { left: parts[0].trim(), right: parts[1].trim() };
  }
  return { left: goalText.trim(), right: fallbackRight };
}

/* ============================================================================
 * 1. DASHBOARD VIEW (matches 00:00 – 00:04 + Subscribers directly under Views)
 * ========================================================================== */
export const DashboardView: React.FC<SharedViewProps> = ({ studio, onSelectVideo }) => {
  const { channel, analytics, videos } = studio;
  const isMonetized = channel.isMonetized;

  return (
    <div className="space-y-6 pt-2">
      {/* Channel Header */}
      <section aria-label="Channel summary" className="flex items-center gap-4">
        <ChannelAvatar
          name={channel.name}
          avatarText={channel.avatarText}
          avatarBgColor={channel.avatarBgColor}
          logoUrl={channel.logoUrl}
          sizeClass="w-[82px] h-[82px]"
          textSizeClass="text-[36px]"
        />

        <div className="flex-1 min-w-0">
          <h1 className="text-[20px] font-display font-bold text-white truncate leading-snug">
            {channel.name}
          </h1>
          <p className="text-[26px] font-display font-bold text-white tabular-nums leading-tight mt-0.5">
            {channel.subscribers}
          </p>
          <p className="text-[14px] text-[#AAAAAA] mt-0.5 truncate">
            {channel.subscribersLabel}
          </p>
        </div>
      </section>

      {/* Channel Analytics (Last 28 days) */}
      <section aria-label="Channel analytics" className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[19px] font-display font-bold text-white tracking-tight">
            Channel analytics
          </h2>
          <span className="text-[13px] text-[#AAAAAA] whitespace-nowrap">
            {analytics.periodLabel}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Row 1 Col 1: Views */}
          <div className="bg-[#1D1D1D] rounded-2xl px-4 py-4">
            <p className="text-[13px] text-[#AAAAAA] truncate">Views</p>
            <p className="mt-1.5 text-[24px] font-display font-bold text-white tabular-nums leading-tight">
              {analytics.views}
            </p>
          </div>

          {/* Row 1 Col 2: Watch time (hours) */}
          <div className="bg-[#1D1D1D] rounded-2xl px-4 py-4">
            <p className="text-[13px] text-[#AAAAAA] truncate">Watch time (hours)</p>
            <p className="mt-1.5 text-[24px] font-display font-bold text-white tabular-nums leading-tight">
              {analytics.watchTimeHours}
            </p>
          </div>

          {/* Row 2 Col 1: Subscribers (only on monetized channels, right below Views) */}
          {isMonetized && (
            <div className="bg-[#1D1D1D] rounded-2xl px-4 py-4">
              <p className="text-[13px] text-[#AAAAAA] truncate">Subscribers</p>
              <p className="mt-1.5 text-[24px] font-display font-bold text-white tabular-nums leading-tight">
                {analytics.subscribersGained}
              </p>
            </div>
          )}

          {/* Row 2 Col 2: Estimated revenue (when channel is monetized) */}
          {isMonetized && analytics.showRevenueOnDashboard && (
            <div className="bg-[#1D1D1D] rounded-2xl px-4 py-4">
              <p className="text-[13px] text-[#AAAAAA] truncate">Estimated revenue</p>
              <p className="mt-1.5 text-[24px] font-display font-bold text-white tabular-nums leading-tight">
                {analytics.currencySymbol}
                {analytics.estimatedRevenue}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Latest published content */}
      <section aria-label="Latest published content" className="space-y-3.5">
        <h2 className="text-[19px] font-display font-bold text-white tracking-tight">
          Latest published content
        </h2>

        {videos.length === 0 ? (
          <div className="bg-[#1D1D1D] rounded-2xl p-8 text-center">
            <p className="text-sm text-[#AAAAAA]">No published content</p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {videos.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => onSelectVideo(video.id)}
                className="w-full bg-[#1D1D1D] hover:bg-[#242424] active:scale-[0.995] rounded-2xl overflow-hidden text-left transition-all block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                <div className="px-4 pt-3.5 pb-3 flex items-center gap-3.5">
                  <VideoThumbnail
                    title={video.title}
                    thumbnailUrl={video.thumbnailUrl}
                    thumbnailPalette={video.thumbnailPalette}
                    format={video.format}
                    className="w-[82px] h-[58px]"
                  />

                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-medium text-[#F1F1F1] truncate">
                      {video.title}
                    </p>
                    <p className="text-[13.5px] text-[#AAAAAA] mt-1 truncate">
                      {video.publishedLabel}
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/[0.1] mx-4" />

                <div className="px-4 py-3 flex items-center gap-5 text-[13.5px] font-medium text-[#F1F1F1] tabular-nums">
                  {isMonetized && (
                    <span className="inline-flex items-center text-[#2BA640]" title="Monetized">
                      <CircleDollarSign size={17} strokeWidth={1.9} />
                    </span>
                  )}
                  <span className="inline-flex items-center gap-2">
                    <BarChart2 size={17} strokeWidth={1.7} className="text-[#F1F1F1]" />
                    <span>{video.views}</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <ThumbsUp size={16} strokeWidth={1.7} className="text-[#F1F1F1]" />
                    <span>{video.likes}</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MessageSquare size={16} strokeWidth={1.7} className="text-[#F1F1F1]" />
                    <span>{video.commentsCount}</span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

/* ============================================================================
 * 2. CONTENT VIEW (matches 00:05 – 00:07 exact horizontal filter + flat rows)
 * ========================================================================== */
export const ContentView: React.FC<SharedViewProps> = ({
  studio,
  onSelectVideo,
  contentSearchOpen,
  onCloseContentSearch,
}) => {
  const isMonetized = studio.channel.isMonetized;
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'views'>('recent');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | VideoVisibility>('all');
  const [formatFilter, setFormatFilter] = useState<'all' | VideoFormat>('all');

  const cycleSort = () => setSortBy((prev) => (prev === 'recent' ? 'views' : 'recent'));
  const cycleVisibility = () =>
    setVisibilityFilter((prev) =>
      prev === 'all' ? 'Public' : prev === 'Public' ? 'Unlisted' : prev === 'Unlisted' ? 'Private' : 'all'
    );
  const cycleFormat = () =>
    setFormatFilter((prev) => (prev === 'all' ? 'short' : prev === 'short' ? 'video' : 'all'));

  const resetFilters = () => {
    setSortBy('recent');
    setVisibilityFilter('all');
    setFormatFilter('all');
    setSearch('');
  };

  const filtered = useMemo(() => {
    const base = studio.videos.filter((v) => {
      const matchVis = visibilityFilter === 'all' || v.visibility === visibilityFilter;
      const matchFmt = formatFilter === 'all' || v.format === formatFilter;
      const matchSearch =
        !search.trim() || v.title.toLowerCase().includes(search.toLowerCase());
      return matchVis && matchFmt && matchSearch;
    });
    if (sortBy === 'views') {
      return [...base].sort((a, b) => parseViewsNum(b.views) - parseViewsNum(a.views));
    }
    return base;
  }, [studio.videos, search, sortBy, visibilityFilter, formatFilter]);

  const VisibilityIcon: React.FC<{ visibility: VideoVisibility }> = ({ visibility }) => {
    if (visibility === 'Private') return <Lock size={14} className="text-[#AAAAAA]" />;
    if (visibility === 'Unlisted') return <Link2 size={14} className="text-[#AAAAAA]" />;
    return <Globe size={14} className="text-[#AAAAAA]" />;
  };

  return (
    <div className="space-y-4">
      {/* Optional search bar when top bar search icon tapped (or always available on desktop) */}
      {(contentSearchOpen || search) && (
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#AAAAAA]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos"
              autoFocus
              className="w-full min-h-[42px] pl-10 pr-9 rounded-xl bg-[#212121] text-sm text-white placeholder-[#888888] focus:outline-none focus:ring-1 focus:ring-white/30"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#AAAAAA] hover:text-white p-1"
              >
                <X size={15} />
              </button>
            )}
          </div>
          {onCloseContentSearch && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                onCloseContentSearch();
              }}
              className="min-h-[40px] px-2.5 text-xs font-medium text-[#AAAAAA] hover:text-white"
            >
              Cancel
            </button>
          )}
        </div>
      )}

      {/* Horizontal filter bar matching 00:05 */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={resetFilters}
          aria-label="Reset filters"
          className="min-w-[40px] min-h-[36px] rounded-lg bg-[#212121] hover:bg-[#2C2C2C] text-white flex items-center justify-center shrink-0 transition-colors"
        >
          <SlidersHorizontal size={16} />
        </button>

        <button
          type="button"
          onClick={cycleSort}
          className={`min-h-[36px] px-3 rounded-lg text-[13px] font-medium flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors ${
            sortBy !== 'recent'
              ? 'bg-white text-[#0F0F0F]'
              : 'bg-[#212121] text-[#F1F1F1] hover:bg-[#2C2C2C]'
          }`}
        >
          <span>{sortBy === 'recent' ? 'Sort by' : 'Most viewed'}</span>
          <ChevronDown size={15} />
        </button>

        <button
          type="button"
          onClick={cycleVisibility}
          className={`min-h-[36px] px-3 rounded-lg text-[13px] font-medium flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors ${
            visibilityFilter !== 'all'
              ? 'bg-white text-[#0F0F0F]'
              : 'bg-[#212121] text-[#F1F1F1] hover:bg-[#2C2C2C]'
          }`}
        >
          <span>{visibilityFilter === 'all' ? 'Visibility' : visibilityFilter}</span>
          <ChevronDown size={15} />
        </button>

        <button
          type="button"
          onClick={cycleFormat}
          className={`min-h-[36px] px-3 rounded-lg text-[13px] font-medium flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors ${
            formatFilter !== 'all'
              ? 'bg-white text-[#0F0F0F]'
              : 'bg-[#212121] text-[#F1F1F1] hover:bg-[#2C2C2C]'
          }`}
        >
          <span>
            {formatFilter === 'all' ? 'Views' : formatFilter === 'short' ? 'Shorts' : 'Videos'}
          </span>
          <ChevronDown size={15} />
        </button>
      </div>

      {/* Flat Video List matching 00:05 – 00:07 */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-sm text-[#AAAAAA]">No videos found</p>
        </div>
      ) : (
        <div className="space-y-4 pt-1">
          {filtered.map((video) => (
            <button
              key={video.id}
              type="button"
              onClick={() => onSelectVideo(video.id)}
              className="w-full flex items-start gap-3 text-left rounded-xl hover:bg-white/[0.03] active:opacity-90 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
            >
              {/* Thumbnail with bottom-right duration overlay */}
              <div className="relative shrink-0">
                <VideoThumbnail
                  title={video.title}
                  thumbnailUrl={video.thumbnailUrl}
                  thumbnailPalette={video.thumbnailPalette}
                  format={video.format}
                  className="w-[132px] h-[74px] rounded-xl"
                />
                {video.avgViewDuration && (
                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[11px] font-semibold text-white tabular-nums leading-none">
                    {video.avgViewDuration}
                  </span>
                )}
              </div>

              {/* Metadata stack */}
              <div className="flex-1 min-w-0 pt-0.5">
                <p className="text-[14.5px] font-medium text-[#F1F1F1] leading-snug line-clamp-2">
                  {video.title}
                </p>

                <div className="flex items-center gap-1.5 text-[12.5px] text-[#AAAAAA] tabular-nums mt-1">
                  <BarChart2 size={14} strokeWidth={1.7} className="shrink-0 text-[#CCCCCC]" />
                  <span>{video.views}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{video.publishedLabel}</span>
                </div>

                <div className="flex items-center gap-2.5 text-[12.5px] text-[#AAAAAA] tabular-nums mt-1.5">
                  <VisibilityIcon visibility={video.visibility} />
                  {isMonetized && (
                    <span
                      className="inline-flex items-center justify-center text-[#2BA640]"
                      title="Monetized"
                    >
                      <CircleDollarSign size={14.5} strokeWidth={2} />
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp size={13.5} strokeWidth={1.7} className="text-[#CCCCCC]" />
                    <span>{video.likes}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare size={13.5} strokeWidth={1.7} className="text-[#CCCCCC]" />
                    <span>{video.commentsCount}</span>
                  </span>
                </div>
              </div>

              {/* Native three-dot indicator */}
              <div
                aria-hidden="true"
                className="w-6 h-8 flex items-center justify-center text-[#AAAAAA] shrink-0"
              >
                <MoreVertical size={17} />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. ANALYTICS VIEW (matches 00:10 – 00:12 exact sub-tabs + swipeable graph)
 * ========================================================================== */
type AnalyticsSubTab = 'overview' | 'content' | 'audience' | 'trends';

export const AnalyticsView: React.FC<SharedViewProps> = ({ studio, onSelectVideo }) => {
  const { analytics, videos, channel } = studio;
  const isMonetized = channel.isMonetized;
  const [subTab, setSubTab] = useState<AnalyticsSubTab>('overview');
  const [activeSlide, setActiveSlide] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const metricSlides = useMemo(() => {
    const base = [
      {
        key: 'views',
        label: 'Views',
        value: analytics.views,
        color: '#29B6F6',
        ticks: ['1.5K', '1.0K', '500', '0'],
      },
      {
        key: 'watchTime',
        label: 'Watch time (hours)',
        value: analytics.watchTimeHours,
        color: '#29B6F6',
        ticks: ['15', '10', '5', '0'],
      },
      {
        key: 'subscribers',
        label: 'Subscribers',
        value: analytics.subscribersGained,
        color: '#29B6F6',
        ticks: ['+6', '+4', '+2', '0'],
      },
    ];
    if (isMonetized) {
      base.push({
        key: 'revenue',
        label: 'Estimated revenue',
        value: `${analytics.currencySymbol}${analytics.estimatedRevenue}`,
        color: '#2BA640',
        ticks: [
          `${analytics.currencySymbol}10`,
          `${analytics.currencySymbol}6`,
          `${analytics.currencySymbol}3`,
          `${analytics.currencySymbol}0`,
        ],
      });
    }
    return base;
  }, [analytics, isMonetized]);

  const points =
    analytics.chartPoints.length >= 2 ? analytics.chartPoints : [0, 0, 0, 12, 85, 24, 14];
  const maxVal = Math.max(...points, 1);
  const minVal = Math.min(...points, 0);
  const range = Math.max(maxVal - minVal, 1);

  const svgWidth = 520;
  const svgHeight = 132;
  const coords = points.map((val, idx) => {
    const x = (idx / (points.length - 1)) * svgWidth;
    const y = svgHeight - 10 - ((val - minVal) / range) * (svgHeight - 24);
    return { x, y };
  });
  const linePath = coords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${svgWidth} ${svgHeight} L 0 ${svgHeight} Z`;

  const scrollToSlide = (idx: number) => {
    setActiveSlide(idx);
    const el = carouselRef.current;
    if (!el) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({ left: child.offsetLeft, behavior: 'smooth' });
    }
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const cardWidth = el.clientWidth * 0.88;
    const idx = Math.round(el.scrollLeft / Math.max(1, cardWidth));
    setActiveSlide(Math.max(0, Math.min(metricSlides.length - 1, idx)));
  };

  const topVideos = useMemo(
    () => [...videos].sort((a, b) => parseViewsNum(b.views) - parseViewsNum(a.views)).slice(0, 5),
    [videos]
  );

  const realtimeBars = [4, 2, 6, 3, 5, 9, 4, 8, 12, 7, 14, 10, 6, 15, 11, 18, 9, 13, 16, 8, 12, 19, 14, 22];

  return (
    <div className="space-y-4">
      {/* Sub-tabs underline bar matching 00:10 */}
      <div className="-mx-4 px-4 sm:mx-0 sm:px-0 border-b border-white/[0.1] flex items-center gap-6 overflow-x-auto no-scrollbar">
        {(['overview', 'content', 'audience', 'trends'] as AnalyticsSubTab[]).map((tab) => {
          const active = subTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setSubTab(tab)}
              className={`relative py-2.5 text-[14.5px] font-medium capitalize whitespace-nowrap shrink-0 transition-colors ${
                active ? 'text-white' : 'text-[#AAAAAA] hover:text-white/80'
              }`}
            >
              {tab}
              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-white rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {subTab === 'overview' && (
        <div className="space-y-4 pt-1">
          {/* Horizontal Swipeable Chart Cards matching 00:10 */}
          <div>
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0"
            >
              {metricSlides.map((slide) => (
                <div
                  key={slide.key}
                  className="snap-start shrink-0 w-[90%] sm:w-[78%] lg:w-[48%] bg-[#1D1D1D] rounded-2xl p-4 space-y-3"
                >
                  <div>
                    <p className="text-[13.5px] text-[#CCCCCC]">{slide.label}</p>
                    <p className="text-[26px] font-display font-bold text-white tabular-nums mt-0.5 leading-tight">
                      {slide.value}
                    </p>
                  </div>

                  {/* Line Chart with left Y ticks & bottom dates */}
                  <div className="flex gap-2.5 items-stretch pt-1">
                    <div className="flex flex-col justify-between text-[11px] text-[#888888] tabular-nums pb-5 shrink-0">
                      {slide.ticks.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                    <div className="flex-1 min-w-0">
                      <svg
                        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                        className="w-full h-[126px]"
                        preserveAspectRatio="none"
                        aria-label={`${slide.label} graph`}
                      >
                        <defs>
                          <linearGradient id={`grad-${slide.key}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={slide.color} stopOpacity="0.22" />
                            <stop offset="100%" stopColor={slide.color} stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        <line x1="0" y1="14" x2={svgWidth} y2="14" stroke="rgba(255,255,255,0.08)" />
                        <line x1="0" y1="50" x2={svgWidth} y2="50" stroke="rgba(255,255,255,0.08)" />
                        <line x1="0" y1="86" x2={svgWidth} y2="86" stroke="rgba(255,255,255,0.08)" />
                        <line
                          x1="0"
                          y1="122"
                          x2={svgWidth}
                          y2="122"
                          stroke="rgba(255,255,255,0.12)"
                        />
                        <path d={areaPath} fill={`url(#grad-${slide.key})`} />
                        <path
                          d={linePath}
                          fill="none"
                          stroke={slide.color}
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="flex justify-between text-[11px] text-[#888888] mt-1 tabular-nums">
                        <span>Nov 5</span>
                        <span>Dec 2</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination dots matching 00:10 */}
            <div className="flex items-center justify-center gap-2 pt-3">
              {metricSlides.map((s, idx) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`Show ${s.label}`}
                  className={`h-1.5 rounded-full transition-all ${
                    activeSlide === idx ? 'w-1.5 bg-white' : 'w-1.5 bg-white/30'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Monthly Recap Banner matching 00:10 – 00:11 */}
          <div className="bg-[#1D1D1D] rounded-2xl px-4 py-4 flex items-center justify-between gap-4">
            <p className="text-[15.5px] font-medium text-white">Your November recap is here</p>
            <div className="w-11 h-11 rounded-xl bg-[#29B6F6]/20 border border-[#29B6F6]/40 flex items-center justify-center text-[#81D4FA] shrink-0">
              <Calendar size={21} />
            </div>
          </div>

          {/* Top content card matching 00:11 */}
          <div className="bg-[#1D1D1D] rounded-2xl p-4 space-y-3.5">
            <div>
              <h2 className="text-[17px] font-display font-bold text-white">Top content</h2>
              <p className="text-[12.5px] text-[#AAAAAA] mt-0.5">
                Views · {analytics.periodLabel}
              </p>
            </div>

            <div className="space-y-3">
              {topVideos.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onSelectVideo(v.id)}
                  className="w-full flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] rounded-lg p-1 -m-1 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <VideoThumbnail
                      title={v.title}
                      thumbnailUrl={v.thumbnailUrl}
                      thumbnailPalette={v.thumbnailPalette}
                      format={v.format}
                      className="w-[54px] h-[36px] rounded-md"
                    />
                    <p className="text-[14px] text-[#F1F1F1] truncate">{v.title}</p>
                  </div>
                  <span className="text-[14px] font-medium text-white tabular-nums shrink-0">
                    {v.views}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Realtime card matching 00:11 */}
          <div className="bg-[#1D1D1D] rounded-2xl p-4 space-y-3">
            <h2 className="text-[17px] font-display font-bold text-white">Realtime</h2>
            <div>
              <p className="text-[24px] font-display font-bold text-white tabular-nums leading-tight">
                {analytics.realtime48hViews}
              </p>
              <p className="text-[12.5px] text-[#AAAAAA] mt-0.5">Views · 48 hours</p>
            </div>

            <div className="h-10 flex items-end gap-[3px] pt-1">
              {realtimeBars.map((bar, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-[2px] bg-[#29B6F6]/85"
                  style={{ height: `${Math.max(12, Math.round((bar / 22) * 100))}%` }}
                />
              ))}
            </div>

            {videos.length > 0 && (
              <div className="pt-2 space-y-2.5 border-t border-white/[0.08]">
                {videos.slice(0, 3).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onSelectVideo(v.id)}
                    className="w-full flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] rounded-lg p-1 -m-1 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <VideoThumbnail
                        title={v.title}
                        thumbnailUrl={v.thumbnailUrl}
                        thumbnailPalette={v.thumbnailPalette}
                        format={v.format}
                        className="w-[50px] h-[34px] rounded-md"
                      />
                      <p className="text-[13.5px] text-[#F1F1F1] truncate">{v.title}</p>
                    </div>
                    <span className="text-[13.5px] text-white tabular-nums shrink-0">
                      {v.views}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'content' && (
        <div className="space-y-3.5 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#1D1D1D] rounded-2xl p-4">
              <p className="text-xs text-[#AAAAAA]">Views</p>
              <p className="text-2xl font-display font-bold text-white tabular-nums mt-1">
                {analytics.views}
              </p>
            </div>
            <div className="bg-[#1D1D1D] rounded-2xl p-4">
              <p className="text-xs text-[#AAAAAA]">RPM</p>
              <p className="text-2xl font-display font-bold text-white tabular-nums mt-1">
                {analytics.currencySymbol}
                {analytics.rpm}
              </p>
            </div>
          </div>

          <div className="bg-[#1D1D1D] rounded-2xl p-4 space-y-3">
            <h2 className="text-base font-display font-bold text-white">
              How viewers find your content
            </h2>
            <div className="space-y-2.5 text-sm">
              {[
                { label: 'Shorts feed', pct: 68 },
                { label: 'YouTube search', pct: 18 },
                { label: 'Browse features', pct: 9 },
                { label: 'Channel pages', pct: 5 },
              ].map((src) => (
                <div key={src.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#E5E5E5]">{src.label}</span>
                    <span className="text-[#AAAAAA] tabular-nums">{src.pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#29B6F6]"
                      style={{ width: `${src.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'audience' && (
        <div className="space-y-3.5 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#1D1D1D] rounded-2xl p-4">
              <p className="text-xs text-[#AAAAAA]">Subscribers ({analytics.periodLabel})</p>
              <p className="text-2xl font-display font-bold text-white tabular-nums mt-1">
                {analytics.subscribersGained}
              </p>
            </div>
            <div className="bg-[#1D1D1D] rounded-2xl p-4">
              <p className="text-xs text-[#AAAAAA]">Playback-based CPM</p>
              <p className="text-2xl font-display font-bold text-white tabular-nums mt-1">
                {analytics.currencySymbol}
                {analytics.cpm}
              </p>
            </div>
          </div>

          <div className="bg-[#1D1D1D] rounded-2xl p-4 space-y-2.5">
            <h2 className="text-base font-display font-bold text-white">Watch time from subscribers</h2>
            <div className="flex justify-between text-xs text-[#CCCCCC] pt-1">
              <span>Not subscribed</span>
              <span className="tabular-nums">86.4%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full rounded-full bg-[#29B6F6] w-[86%]" />
            </div>
            <div className="flex justify-between text-xs text-[#CCCCCC] pt-2">
              <span>Subscribed</span>
              <span className="tabular-nums">13.6%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full rounded-full bg-[#A855F7] w-[14%]" />
            </div>
          </div>
        </div>
      )}

      {subTab === 'trends' && (
        <div className="bg-[#1D1D1D] rounded-2xl p-5 space-y-2.5">
          <h2 className="text-base font-display font-bold text-white">Top searches</h2>
          <p className="text-xs text-[#AAAAAA]">
            Topics related to {studio.channel.name} viewers
          </p>
          <div className="divide-y divide-white/[0.08] pt-1">
            {['Short editing transitions', 'Smooth tweening tutorial', 'Trending audio reels'].map(
              (topic) => (
                <div key={topic} className="py-3 flex items-center justify-between text-sm text-white">
                  <span>{topic}</span>
                  <ChevronRight size={16} className="text-[#AAAAAA]" />
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 4. COMMUNITY VIEW (matches 00:16 – 00:17 exact top stats, comments, moderation)
 * ========================================================================== */
export const CommunityView: React.FC<SharedViewProps> = ({ studio, onToggleCommentHeart }) => {
  const [showAll, setShowAll] = useState(false);
  const visibleComments = showAll ? studio.comments : studio.comments.slice(0, 3);

  return (
    <div className="space-y-6 pt-1">
      {/* Top 2 summary cards matching 00:16 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#1D1D1D] rounded-2xl p-4">
          <p className="text-[12.5px] text-[#AAAAAA] truncate">Comments 28D</p>
          <p className="text-[22px] font-display font-bold text-white tabular-nums mt-1">
            {studio.comments.length}
          </p>
        </div>
        <div className="bg-[#1D1D1D] rounded-2xl p-4">
          <p className="text-[12.5px] text-[#AAAAAA] truncate">Monthly audience 28D</p>
          <p className="text-[22px] font-display font-bold text-white tabular-nums mt-1">
            {studio.analytics.views}
          </p>
        </div>
      </div>

      {/* Comments Section matching 00:16 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-[18px] font-display font-bold text-white">Comments</h1>
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="min-h-[34px] px-3.5 rounded-full bg-[#242424] hover:bg-[#303030] text-[12.5px] font-medium text-white transition-colors"
          >
            {showAll ? 'Show less' : 'View all'}
          </button>
        </div>

        {visibleComments.length === 0 ? (
          <div className="bg-[#1D1D1D] rounded-2xl p-4">
            <div className="bg-[#262626] rounded-xl px-4 py-4">
              <p className="text-[13.5px] text-[#AAAAAA]">No unresponded comments</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleComments.map((cmt) => (
              <article key={cmt.id} className="bg-[#1D1D1D] rounded-2xl p-4 space-y-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-sm font-bold text-white"
                    style={{ backgroundColor: cmt.authorColor }}
                  >
                    {cmt.authorInitial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center flex-wrap gap-1.5 text-xs text-[#AAAAAA]">
                      <span className="font-semibold text-white">{cmt.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{cmt.timeAgo}</span>
                    </div>
                    <p className="text-xs text-[#888888] truncate mt-0.5">{cmt.videoTitle}</p>
                    <p className="text-[14px] text-[#F1F1F1] mt-1.5 leading-relaxed">{cmt.text}</p>
                  </div>
                </div>

                {cmt.replyText && (
                  <div className="ml-12 p-3 rounded-xl bg-[#141414] border border-white/[0.06] flex items-start gap-2.5">
                    <ChannelAvatar
                      name={studio.channel.name}
                      avatarText={studio.channel.avatarText}
                      avatarBgColor={studio.channel.avatarBgColor}
                      logoUrl={studio.channel.logoUrl}
                      sizeClass="w-6 h-6"
                      textSizeClass="text-[11px]"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">{studio.channel.name}</p>
                      <p className="text-xs text-[#E5E5E5] mt-0.5">{cmt.replyText}</p>
                    </div>
                  </div>
                )}

                <div className="ml-12 flex items-center gap-4 text-xs text-[#AAAAAA] tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <ThumbsUp size={13} />
                    <span>{cmt.likes}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleCommentHeart(cmt.id)}
                    aria-label="Heart comment"
                    className={`inline-flex items-center gap-1.5 min-h-[34px] px-2 rounded-lg transition-colors ${
                      cmt.hearted ? 'text-[#FF4E45]' : 'text-[#AAAAAA] hover:text-white'
                    }`}
                  >
                    <Heart size={14} className={cmt.hearted ? 'fill-[#FF4E45]' : ''} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Moderation section matching 00:16 */}
      <section className="space-y-3">
        <h2 className="text-[18px] font-display font-bold text-white">Moderation</h2>
        <div className="bg-[#1D1D1D] rounded-2xl divide-y divide-white/[0.08]">
          <div className="px-4 py-4 flex items-center gap-3.5 text-[14.5px] font-medium text-white">
            <SlidersHorizontal size={18} className="text-[#CCCCCC] shrink-0" />
            <span>Content controls</span>
          </div>
          <div className="px-4 py-4 flex items-center gap-3.5 text-[14.5px] font-medium text-white">
            <Info size={18} className="text-[#CCCCCC] shrink-0" />
            <span>Learn about comment settings</span>
          </div>
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
 * 5. EARN VIEW
 *    - Monetized: exact match to attached IMG-20261204-WA0005 screenshot
 *    - Non-Monetized: exact match to recording (Become a YouTube Partner)
 * ========================================================================== */
const WaysToEarnBadge: React.FC<{
  type: 'watch' | 'shorts' | 'gifts' | 'supers' | 'partnerships' | 'shopping';
}> = ({ type }) => {
  if (type === 'watch') {
    // Orange popcorn bucket icon
    return (
      <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M11 14C9.5 14 8.5 12.6 9 11.2C9.5 9.8 11.2 9.2 12.5 10C13 8.2 15.2 7.5 16.8 8.6C18.2 7.2 21 7.8 21.5 9.8C23.2 9.2 25 10.6 24.7 12.4C26 12.8 26.2 14.4 25 15"
          fill="#FF7A00"
          stroke="#1A0A00"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M9 14H26L23.5 30H11.5L9 14Z"
          fill="#FF6D00"
          stroke="#1A0A00"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M14 14L15 30M21 14L20 30" stroke="#FFB74D" strokeWidth="2.2" />
      </svg>
    );
  }
  if (type === 'shorts') {
    // Yellow lightning bolt icon
    return (
      <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M19.5 5L8 19.5H16.5L13.5 31L27.5 15H18.8L19.5 5Z"
          fill="#FFD600"
          stroke="#2A1F00"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (type === 'gifts') {
    // Mint/teal gift box icon
    return (
      <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect
          x="7"
          y="15"
          width="22"
          height="15"
          rx="2.5"
          fill="#2CE5A7"
          stroke="#052E22"
          strokeWidth="1.5"
        />
        <rect
          x="6"
          y="11"
          width="24"
          height="5"
          rx="1.5"
          fill="#1FD196"
          stroke="#052E22"
          strokeWidth="1.5"
        />
        <path d="M18 11V30" stroke="#052E22" strokeWidth="2" />
        <path
          d="M18 11C18 8 15 6 12.8 7.5C11.2 8.6 12.2 11 15 11H18ZM18 11C18 8 21 6 23.2 7.5C24.8 8.6 23.8 11 21 11H18Z"
          fill="#5FF5C2"
          stroke="#052E22"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (type === 'supers') {
    // Purple flower/smiley icon
    return (
      <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M18 22V30M18 26C18 26 22 26 24 23.5"
          stroke="#A78BFA"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M18 23C12 23 8 18.5 8 13.5C8 10.2 10.5 8 13.5 8C15.5 8 17 9 18 10.4C19 9 20.5 8 22.5 8C25.5 8 28 10.2 28 13.5C28 18.5 24 23 18 23Z"
          fill="#B794F6"
          stroke="#21123A"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="14.5" cy="14" r="1.2" fill="#21123A" />
        <circle cx="21.5" cy="14" r="1.2" fill="#21123A" />
        <path
          d="M14.8 17C15.8 18.3 20.2 18.3 21.2 17"
          stroke="#21123A"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (type === 'partnerships') {
    // Blue clapping/joined hands icon
    return (
      <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M10 19L15 9.5C15.7 8.4 17.2 8.6 17.6 9.8L19.5 16L22.5 10.5C23.2 9.4 24.8 9.8 25 11.1L27 21C27.5 25.2 24.2 28.5 20 28.5H15.5C11.5 28.5 8.5 24.5 10 19Z"
          fill="#60A5FA"
          stroke="#0A1F44"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M14 14L17 21M20 14L21.5 21" stroke="#0A1F44" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  // Cyan shopping bag icon
  return (
    <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M13 13V10.5C13 7.8 15.2 6 18 6C20.8 6 23 7.8 23 10.5V13"
        stroke="#29B6F6"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect
        x="8"
        y="12.5"
        width="20"
        height="17.5"
        rx="3"
        fill="#29D3FF"
        stroke="#062838"
        strokeWidth="1.5"
      />
    </svg>
  );
};

export const EarnView: React.FC<SharedViewProps> = ({ studio }) => {
  const { earn, analytics, videos, channel } = studio;
  const [showPaymentHistory, setShowPaymentHistory] = useState(false);
  const moreWaysRef = useRef<HTMLElement>(null);

  const subParts = splitGoal(earn.subscribersGoalText, '1,000');
  const watchParts = splitGoal(earn.watchHoursGoalText, '4,000');
  const shortsParts = splitGoal(earn.shortsViewsGoalText, '10M');
  const isPartner = channel.isMonetized;

  // MONETIZED EARN LAYOUT (matches attached screenshot IMG-20261204-WA0005)
  if (isPartner) {
    const progressPct = Math.min(100, Math.max(0, earn.earningsProgress ?? 43));
    const threshold = earn.paymentThreshold || '100.00';

    return (
      <div className="space-y-6 pt-1 pb-6">
        {/* Top Heading: Earn */}
        <h1 className="text-[30px] font-display font-bold text-white tracking-tight leading-none">
          Earn
        </h1>

        {/* Earnings progress card */}
        <section className="bg-[#1D1D1D] rounded-2xl p-5 space-y-3">
          <div>
            <h2 className="text-[16.5px] font-display font-bold text-white">Earnings progress</h2>
            <p className="text-[13.5px] text-[#AAAAAA] mt-0.5 tabular-nums">
              Reach {analytics.currencySymbol}
              {threshold} to unlock next payment
            </p>
          </div>

          <p className="text-[26px] font-display font-bold text-white tabular-nums leading-tight pt-1">
            {analytics.currencySymbol}
            {earn.nextPayoutAmount}
          </p>

          <div className="h-[7px] rounded-full bg-[#333333] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#3EA6FF] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </section>

        {/* Ways you're earning */}
        <section className="space-y-2">
          <h2 className="text-[19px] font-display font-bold text-white pb-1">
            Ways you&apos;re earning
          </h2>

          <div className="space-y-1">
            {(
              [
                { label: 'Watch Page Ads', type: 'watch' },
                { label: 'Shorts Feed Ads', type: 'shorts' },
                { label: 'Gifts', type: 'gifts' },
                { label: 'Supers', type: 'supers' },
                { label: 'Partnerships', type: 'partnerships' },
                { label: 'Shopping', type: 'shopping' },
              ] as const
            ).map((item) => (
              <div
                key={item.label}
                className="py-2.5 flex items-center justify-between gap-3 rounded-xl"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-9 h-9 flex items-center justify-center shrink-0">
                    <WaysToEarnBadge type={item.type} />
                  </div>
                  <span className="text-[15.5px] font-medium text-white truncate">
                    {item.label}
                  </span>
                </div>
                <ChevronRight size={19} className="text-[#CCCCCC] shrink-0" />
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() =>
                moreWaysRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="w-full min-h-[42px] rounded-full bg-[#272727] hover:bg-[#323232] text-white text-[14px] font-medium flex items-center justify-center transition-colors"
            >
              More ways to earn
            </button>
          </div>
        </section>

        {/* Creator resources & tools */}
        <section className="space-y-1.5 pt-1">
          <h2 className="text-[19px] font-display font-bold text-white pb-1.5">
            Creator resources &amp; tools
          </h2>

          {/* Your payment activity (expandable to show edited monthly breakdown) */}
          <div>
            <button
              type="button"
              onClick={() => setShowPaymentHistory((prev) => !prev)}
              className="w-full py-3.5 flex items-center justify-between text-[15px] font-medium text-white text-left"
            >
              <span className="inline-flex items-center gap-4">
                <HandCoins size={21} strokeWidth={1.7} className="text-white shrink-0" />
                <span>Your payment activity</span>
              </span>
              <ChevronRight
                size={19}
                className={`text-[#CCCCCC] shrink-0 transition-transform ${
                  showPaymentHistory ? 'rotate-90' : ''
                }`}
              />
            </button>

            {showPaymentHistory && earn.monthlyBreakdown.length > 0 && (
              <div className="mb-2 bg-[#1D1D1D] rounded-2xl px-4 py-2 divide-y divide-white/[0.08]">
                {earn.monthlyBreakdown.map((m) => (
                  <div
                    key={m.id}
                    className="py-2.5 flex items-center justify-between text-sm tabular-nums"
                  >
                    <span className="text-[#CCCCCC]">{m.month}</span>
                    <span className="font-semibold text-white">
                      {analytics.currencySymbol}
                      {m.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="py-3.5 flex items-center justify-between text-[15px] font-medium text-white">
            <span className="inline-flex items-center gap-4">
              <MessagesSquare size={21} strokeWidth={1.7} className="text-white shrink-0" />
              <span>YouTube Creator Support</span>
            </span>
            <ChevronRight size={19} className="text-[#CCCCCC] shrink-0" />
          </div>

          <div className="py-3.5 flex items-center justify-between text-[15px] font-medium text-white">
            <span className="inline-flex items-center gap-4">
              <Copyright size={21} strokeWidth={1.7} className="text-white shrink-0" />
              <span>Copyright Match Tool</span>
            </span>
            <ChevronRight size={19} className="text-[#CCCCCC] shrink-0" />
          </div>

          <div className="py-3.5 flex items-center justify-between text-[15px] font-medium text-white">
            <span className="inline-flex items-center gap-4">
              <MonitorPlay size={21} strokeWidth={1.7} className="text-white shrink-0" />
              <span>Video end screens</span>
            </span>
            <ChevronRight size={19} className="text-[#CCCCCC] shrink-0" />
          </div>
        </section>

        {/* More ways to earn (Memberships card matching bottom of screenshot) */}
        <section ref={moreWaysRef} className="space-y-3 pt-1">
          <h2 className="text-[19px] font-display font-bold text-white">More ways to earn</h2>

          <div className="w-[215px] sm:w-[240px] bg-[#1D1D1D] rounded-2xl px-5 py-6 flex flex-col items-center text-center gap-3">
            {/* Green star badge matching screenshot */}
            <svg width="78" height="78" viewBox="0 0 80 80" fill="none" aria-hidden="true">
              <circle cx="40" cy="40" r="32" fill="#0B3B17" opacity="0.55" />
              <path
                d="M40 12L47.8 28.4L65.8 30.8L52.6 43.4L56 61.2L40 52.5L24 61.2L27.4 43.4L14.2 30.8L32.2 28.4L40 12Z"
                fill="#16D83D"
                stroke="#05260C"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle cx="35" cy="38" r="1.8" fill="#05260C" />
              <circle cx="45" cy="38" r="1.8" fill="#05260C" />
              <path
                d="M36 44C37.8 46.2 42.2 46.2 44 44"
                stroke="#05260C"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="22" cy="24" r="2.2" fill="#4ADE80" />
              <circle cx="60" cy="22" r="1.8" fill="#86EFAC" />
              <circle cx="58" cy="54" r="2.2" fill="#4ADE80" />
            </svg>

            <div>
              <p className="text-[16px] font-display font-bold text-white">Memberships</p>
              <p className="text-[12.5px] text-[#AAAAAA] mt-1.5 leading-snug">
                Create a fan club of members paying monthly for access to exclusive perks
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // NON-MONETIZED EARN LAYOUT (matches screen recording)
  return (
    <div className="space-y-6 pt-1 pb-4">
      {/* Hero Headline matching 00:24 */}
      <section className="space-y-2">
        <h1 className="text-[28px] font-display font-bold text-white leading-[1.15] tracking-tight">
          Become a YouTube Partner
        </h1>
      </section>

      {/* Next milestone horizontal cards matching 00:24 – 00:25 */}
      <section className="space-y-3">
        <div>
          <p className="text-xs text-[#AAAAAA]">Next milestone</p>
          <h2 className="text-[18px] font-display font-bold text-white mt-0.5">
            Start your earning journey
          </h2>
          <p className="text-[13px] text-[#AAAAAA] mt-1 leading-relaxed">
            Earn income while connecting with your fans and gain access to support forums and creator tools
          </p>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          {[
            {
              title: 'Memberships',
              desc: 'Create a fan club of members paying monthly for access to exclusive perks',
              color: 'bg-[#2BA640]/20 text-[#4ADE80]',
              icon: Star,
            },
            {
              title: 'Supers',
              desc: 'Engage with fans who show support through one-time, interactive purchases',
              color: 'bg-[#A855F7]/20 text-[#C084FC]',
              icon: Heart,
            },
            {
              title: 'Shopping',
              desc: 'Share products you love and help viewers shop directly from your channel',
              color: 'bg-[#29B6F6]/20 text-[#38BDF8]',
              icon: ShoppingBag,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="shrink-0 w-[190px] bg-[#1D1D1D] rounded-2xl p-4 flex flex-col items-center text-center gap-3"
              >
                <div
                  className={`w-16 h-16 rounded-2xl ${card.color} flex items-center justify-center`}
                >
                  <Icon size={28} strokeWidth={2} />
                </div>
                <div>
                  <p className="text-[15px] font-display font-bold text-white">{card.title}</p>
                  <p className="text-[12px] text-[#AAAAAA] mt-1 leading-snug">{card.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Eligibility Section matching 00:21 & 00:27 */}
      <section className="space-y-4">
        <h2 className="text-[18px] font-display font-bold text-white">Eligibility</h2>

        <div className="flex items-start gap-2.5 text-[13px] text-[#CCCCCC]">
          <Info size={17} className="text-[#CCCCCC] shrink-0 mt-0.5" />
          <span>Showing data as of: Dec 3, 2026</span>
        </div>

        <div className="space-y-4">
          {/* Subscribers bar */}
          <div className="space-y-1.5">
            <div className="h-[7px] rounded-full bg-[#2E2E2E] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#3EA6FF] transition-all"
                style={{ width: `${Math.min(100, Math.max(0, earn.subscribersProgress))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[13.5px] tabular-nums">
              <span className="font-medium text-white">{subParts.left} subscribers</span>
              <span className="text-[#AAAAAA]">{subParts.right}</span>
            </div>
          </div>

          {/* Video uploads bar */}
          <div className="space-y-1.5">
            <div className="h-[7px] rounded-full bg-[#2E2E2E] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#3EA6FF] transition-all"
                style={{ width: `${Math.min(100, Math.round((videos.length / 3) * 100))}%` }}
              />
            </div>
            <div className="flex items-start justify-between text-[13.5px] tabular-nums">
              <div>
                <p className="font-medium text-white">{videos.length} video uploads</p>
                <p className="text-[12px] text-[#AAAAAA]">last 90 days</p>
              </div>
              <span className="text-[#AAAAAA]">3</span>
            </div>
          </div>

          {/* Centered divider matching 00:21 & 00:27 */}
          <div className="flex items-center gap-3 py-1">
            <div className="flex-1 h-px bg-white/[0.12]" />
            <span className="text-[12px] font-medium text-[#CCCCCC] whitespace-nowrap">
              and one of the following
            </span>
            <div className="flex-1 h-px bg-white/[0.12]" />
          </div>

          {/* Watch hours bar */}
          <div className="space-y-1.5">
            <div className="h-[7px] rounded-full bg-[#2E2E2E] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#3EA6FF] transition-all"
                style={{ width: `${Math.min(100, Math.max(0, earn.watchHoursProgress))}%` }}
              />
            </div>
            <div className="flex items-start justify-between text-[13.5px] tabular-nums">
              <div>
                <p className="font-medium text-white">{watchParts.left} qualified watch hours</p>
                <p className="text-[12px] text-[#AAAAAA]">last 365 days</p>
              </div>
              <span className="text-[#AAAAAA]">{watchParts.right}</span>
            </div>
          </div>

          {/* Shorts views bar */}
          <div className="space-y-1.5">
            <div className="h-[7px] rounded-full bg-[#2E2E2E] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#3EA6FF] transition-all"
                style={{ width: `${Math.min(100, Math.max(0, earn.shortsProgress))}%` }}
              />
            </div>
            <div className="flex items-start justify-between text-[13.5px] tabular-nums">
              <div>
                <p className="font-medium text-white">{shortsParts.left} qualified Shorts views</p>
                <p className="text-[12px] text-[#AAAAAA]">last 90 days</p>
              </div>
              <span className="text-[#AAAAAA]">{shortsParts.right}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Monthly revenue history (shown only when Monetized) */}
      {isPartner && earn.monthlyBreakdown.length > 0 && (
        <section className="bg-[#1D1D1D] rounded-2xl p-4 space-y-2">
          <h2 className="text-[16px] font-display font-bold text-white">Monthly revenue</h2>
          <div className="divide-y divide-white/[0.08]">
            {earn.monthlyBreakdown.map((item) => (
              <div
                key={item.id}
                className="py-2.5 flex items-center justify-between text-sm tabular-nums"
              >
                <span className="text-[#E5E5E5]">{item.month}</span>
                <span className="font-semibold text-white">
                  {analytics.currencySymbol}
                  {item.amount}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Next steps matching 00:22 */}
      <section className="space-y-3">
        <h2 className="text-[18px] font-display font-bold text-white">Next steps</h2>
        <div className="py-2 flex items-center justify-between text-[14.5px] font-medium text-white">
          <span className="inline-flex items-center gap-3">
            <ShieldCheck size={19} className="text-[#CCCCCC]" />
            <span>2-Step Verification</span>
          </span>
          <ChevronRight size={18} className="text-[#AAAAAA]" />
        </div>
        <div className="w-full min-h-[42px] rounded-full bg-[#272727] text-white text-[13.5px] font-medium flex items-center justify-center">
          Learn more about applying
        </div>
      </section>

      {/* Future milestone horizontal cards matching 00:22 */}
      <section className="space-y-3">
        <div>
          <p className="text-xs text-[#AAAAAA]">Future milestone</p>
          <h2 className="text-[18px] font-display font-bold text-white mt-0.5">
            Continue to grow
          </h2>
          <p className="text-[13px] text-[#AAAAAA] mt-1">
            Unlock even more ways to earn — including the option to show ads on videos
          </p>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="shrink-0 w-[195px] bg-[#1D1D1D] rounded-2xl p-4 flex flex-col items-center text-center gap-2.5">
            <div className="w-14 h-14 rounded-2xl bg-[#FF6D00]/20 text-[#FF9E40] flex items-center justify-center">
              <PlaySquare size={26} />
            </div>
            <p className="text-[15px] font-display font-bold text-white">Watch Page Ads</p>
            <p className="text-[12px] text-[#AAAAAA] leading-snug">
              Earn from ads and YouTube Premium on the Watch Page
            </p>
          </div>
          <div className="shrink-0 w-[195px] bg-[#1D1D1D] rounded-2xl p-4 flex flex-col items-center text-center gap-2.5">
            <div className="w-14 h-14 rounded-2xl bg-[#FACC15]/20 text-[#FDE047] flex items-center justify-center">
              <Clapperboard size={26} />
            </div>
            <p className="text-[15px] font-display font-bold text-white">Shorts Feed Ads</p>
            <p className="text-[12px] text-[#AAAAAA] leading-snug">
              Earn from ads and YouTube Premium in the Shorts Feed
            </p>
          </div>
        </div>
      </section>

      {/* Creator resources & tools matching 00:27 */}
      <section className="space-y-2 pt-1">
        <h2 className="text-[18px] font-display font-bold text-white pb-1">
          Creator resources &amp; tools
        </h2>
        {[
          { label: 'YouTube Creator Support', icon: HelpCircle },
          { label: 'Copyright Match Tool', icon: Copyright },
          { label: 'Video end screens', icon: Clapperboard },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="py-3 flex items-center justify-between text-[14.5px] font-medium text-white"
            >
              <span className="inline-flex items-center gap-3.5">
                <Icon size={19} className="text-[#CCCCCC]" />
                <span>{item.label}</span>
              </span>
              <ChevronRight size={18} className="text-[#AAAAAA]" />
            </div>
          );
        })}
      </section>
    </div>
  );
};

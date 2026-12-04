import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Pencil,
  Forward,
  Youtube,
  Globe,
  Lock,
  Link2,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  Minus,
  CircleDollarSign,
  Play,
} from 'lucide-react';
import { TrendDirection, VideoItem } from '../types/studio';

interface VideoDetailViewProps {
  video: VideoItem;
  isMonetized: boolean;
  currencySymbol: string;
  onBack: () => void;
}

const FourPointStar: React.FC<{ size?: number }> = ({ size = 21 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C12.9 7.4 16.6 11.1 22 12C16.6 12.9 12.9 16.6 12 22C11.1 16.6 7.4 12.9 2 12C7.4 11.1 11.1 7.4 12 2Z" />
  </svg>
);

const MetricTrendCircle: React.FC<{ trend: TrendDirection }> = ({ trend }) => {
  if (trend === 'up') {
    return (
      <span
        className="w-[22px] h-[22px] rounded-full bg-[#2BA640] text-[#0F0F0F] inline-flex items-center justify-center shrink-0"
        aria-label="Trending up"
      >
        <ArrowUp size={13} strokeWidth={3} />
      </span>
    );
  }
  if (trend === 'down') {
    return (
      <span
        className="w-[22px] h-[22px] rounded-full bg-[#B5B5B5] text-[#0F0F0F] inline-flex items-center justify-center shrink-0"
        aria-label="Trending down"
      >
        <ArrowDown size={13} strokeWidth={3} />
      </span>
    );
  }
  return (
    <span
      className="w-[22px] h-[22px] rounded-full bg-[#3A3A3A] text-[#CCCCCC] inline-flex items-center justify-center shrink-0"
      aria-label="Typical"
    >
      <Minus size={12} strokeWidth={2.5} />
    </span>
  );
};

export const VideoDetailView: React.FC<VideoDetailViewProps> = ({
  video,
  isMonetized,
  currencySymbol,
  onBack,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [video.thumbnailUrl]);

  const isShort = video.format === 'short';

  const VisibilityIcon = () => {
    if (video.visibility === 'Private') return <Lock size={18} className="text-white shrink-0" />;
    if (video.visibility === 'Unlisted') return <Link2 size={18} className="text-white shrink-0" />;
    return <Globe size={18} strokeWidth={1.7} className="text-white shrink-0" />;
  };

  return (
    <div className="min-h-full bg-[#0F0F0F] text-[#F1F1F1] pb-6">
      {/* Native Video Detail Top App Bar (matches screenshot exactly) */}
      <header className="sticky top-0 z-30 h-[56px] bg-[#0F0F0F] -mx-4 px-2 sm:-mx-6 sm:px-4 lg:-mx-8 lg:px-6 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-all"
        >
          <ArrowLeft size={23} strokeWidth={1.9} />
        </button>

        {/* Native header action icons (non-editing so Studio logo remains the sole editor trigger) */}
        <div className="flex items-center gap-1 text-white" aria-hidden="true">
          <span className="w-[42px] h-[44px] flex items-center justify-center">
            <FourPointStar size={20} />
          </span>
          <span className="w-[42px] h-[44px] flex items-center justify-center">
            <Pencil size={20} strokeWidth={1.7} />
          </span>
          <span className="w-[42px] h-[44px] flex items-center justify-center">
            <Forward size={22} strokeWidth={1.7} />
          </span>
          <span className="w-[42px] h-[44px] flex items-center justify-center">
            <Youtube size={22} strokeWidth={1.7} />
          </span>
        </div>
      </header>

      <div className="space-y-5 pt-2">
        {/* 16:9 Hero Thumbnail Card (matches screenshot with purple/ambient side mattes for Shorts) */}
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#1D1D1D] flex items-center justify-center">
          {video.thumbnailUrl && !imgFailed ? (
            isShort ? (
              <>
                {/* Soft ambient blurred background filling the sidebars */}
                <img
                  src={video.thumbnailUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl brightness-75 saturate-150"
                />
                <div className="absolute inset-0 bg-[#6B1D7B]/35" aria-hidden="true" />
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="relative z-10 h-full w-[42%] sm:w-[36%] object-cover shadow-lg"
                />
              </>
            ) : (
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            )
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${
                video.thumbnailPalette || 'from-purple-800 via-fuchsia-900 to-zinc-950'
              } flex items-center justify-center`}
            >
              <div
                className={`${
                  isShort ? 'h-full w-[42%] bg-black/25' : 'w-full h-full'
                } flex items-center justify-center`}
              >
                <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center">
                  <Play size={22} className="text-white fill-white ml-0.5" />
                </div>
              </div>
            </div>
          )}

          {video.avgViewDuration && (
            <span className="absolute bottom-2.5 right-2.5 z-20 px-2 py-1 rounded-md bg-black/80 text-[12px] font-semibold text-white tabular-nums leading-none">
              {video.avgViewDuration}
            </span>
          )}
        </div>

        {/* Title & Publish Date */}
        <div className="space-y-1.5">
          <h1 className="text-[22px] sm:text-[24px] font-display font-bold text-white leading-[1.25] tracking-tight">
            {video.title}
          </h1>
          <p className="text-[13.5px] text-[#AAAAAA]">
            {video.publishedDate || 'December 3, 2026'} · Published
          </p>
        </div>

        {/* Visibility / Monetization / Notices Card (matches screenshot) */}
        <div className="bg-[#1D1D1D] rounded-2xl px-4 divide-y divide-white/[0.1]">
          <div className="py-4 flex items-center">
            <span className="w-32 text-[14.5px] text-[#AAAAAA] shrink-0">Visibility</span>
            <span className="inline-flex items-center gap-2.5 text-[15px] font-medium text-white">
              <VisibilityIcon />
              <span>{video.visibility}</span>
            </span>
          </div>

          {isMonetized && (
            <div className="py-4 flex items-center">
              <span className="w-32 text-[14.5px] text-[#AAAAAA] shrink-0">Monetization</span>
              <span className="inline-flex items-center gap-2.5 text-[15px] font-medium text-white">
                <CircleDollarSign size={18} strokeWidth={2} className="text-[#2BA640] shrink-0" />
                <span>On</span>
              </span>
            </div>
          )}

          <div className="py-4 flex items-center">
            <span className="w-32 text-[14.5px] text-[#AAAAAA] shrink-0">Notices</span>
            <span className="text-[15px] text-white">{video.notices || '—'}</span>
          </div>
        </div>

        {/* Video performance Card (matches screenshot) */}
        <div className="bg-[#1D1D1D] rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="text-[20px] font-display font-bold text-white leading-snug">
              Video performance
            </h2>
            <p className="text-[13.5px] text-[#AAAAAA] mt-0.5">{video.publishedLabel}</p>
          </div>

          <div className="space-y-4 pt-1">
            {/* Ranking by views */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[15px] text-[#F1F1F1]">Ranking by views</span>
              <span className="inline-flex items-center gap-2.5 text-[15px] font-medium text-white tabular-nums shrink-0">
                <span>{video.rankingText || '9 of 10'}</span>
                <ChevronRight size={18} className="text-[#AAAAAA]" />
              </span>
            </div>

            {/* Views */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[15px] text-[#F1F1F1]">Views</span>
              <span className="inline-flex items-center gap-2.5 text-[15px] font-medium text-white tabular-nums shrink-0">
                <span>{video.views}</span>
                <MetricTrendCircle trend={video.viewsTrend || 'down'} />
              </span>
            </div>

            {/* Average percentage viewed */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[15px] text-[#F1F1F1]">Average percentage viewed</span>
              <span className="inline-flex items-center gap-2.5 text-[15px] font-medium text-white tabular-nums shrink-0">
                <span>{video.avgPctViewed || '87.7%'}</span>
                <MetricTrendCircle trend={video.avgPctTrend || 'up'} />
              </span>
            </div>

            {/* Likes */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[15px] text-[#F1F1F1]">Likes</span>
              <span className="inline-flex items-center gap-2.5 text-[15px] font-medium text-white tabular-nums shrink-0">
                <span>{video.likes}</span>
                <MetricTrendCircle trend={video.likesTrend || 'down'} />
              </span>
            </div>

            {/* Comments */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[15px] text-[#F1F1F1]">Comments</span>
              <span className="inline-flex items-center gap-2.5 text-[15px] font-medium text-white tabular-nums shrink-0 pr-[30px]">
                <span>{video.commentsCount}</span>
              </span>
            </div>

            {/* Watch time (hours) */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[15px] text-[#F1F1F1]">Watch time (hours)</span>
              <span className="inline-flex items-center gap-2.5 text-[15px] font-medium text-white tabular-nums shrink-0 pr-[30px]">
                <span>{video.watchTimeHours}</span>
              </span>
            </div>

            {/* Estimated revenue (only when channel is Monetized) */}
            {isMonetized && (
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/[0.08]">
                <span className="text-[15px] text-[#F1F1F1]">Estimated revenue</span>
                <span className="inline-flex items-center gap-2.5 text-[15px] font-medium text-white tabular-nums shrink-0">
                  <span>
                    {currencySymbol}
                    {video.revenue || '0.00'}
                  </span>
                  <CircleDollarSign size={19} strokeWidth={2} className="text-[#2BA640] shrink-0" />
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Link2, Loader2, CheckCircle2, AlertCircle, PlaySquare } from 'lucide-react';
import { EditorSheet } from './EditorSheet';
import { ChannelAvatar, VideoThumbnail } from './StudioIcons';
import { VideoItem } from '../types/studio';
import { THUMBNAIL_PALETTES } from "./defaultStudio"

export interface ImportedYouTubeResult {
  channel: {
    channelId: string;
    name: string;
    handle: string;
    subscribers: string;
    logoUrl: string;
    avatarText: string;
    sourceUrl: string;
  };
  analytics: {
    views: string;
    realtime48hViews: string;
  };
  videos: Array<{
    id: string;
    videoId: string;
    title: string;
    thumbnailUrl: string;
    format: 'short' | 'video';
    publishedLabel: string;
    publishedAtMs: number;
    views: string;
    viewsNum: number;
    likes: string;
    commentsCount: string;
    durationText: string;
  }>;
  importedCount: number;
}

interface ImportChannelSheetProps {
  open: boolean;
  onClose: () => void;
  onApplyImport: (data: ImportedYouTubeResult, replaceViewsWithRecentSum: boolean) => void;
}

export function mapImportedVideosToStudio(
  videos: ImportedYouTubeResult['videos']
): VideoItem[] {
  const total = Math.min(Math.max(videos.length, 1), 10);
  return videos.map((v, idx) => {
    const formattedDate = v.publishedAtMs
      ? new Date(v.publishedAtMs).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })
      : 'December 3, 2026';

    return {
      id: v.id || `yt-${v.videoId}-${idx}`,
      title: v.title,
      thumbnailUrl: v.thumbnailUrl,
      thumbnailPalette: THUMBNAIL_PALETTES[idx % THUMBNAIL_PALETTES.length],
      format: v.format,
      publishedLabel: v.publishedLabel,
      publishedDate: formattedDate,
      notices: '—',
      rankingText: `${Math.min(idx + 1, total)} of ${total}`,
      views: v.views || '0',
      viewsTrend: idx < 2 ? 'up' : 'down',
      likes: v.likes || '0',
      likesTrend: idx < 2 ? 'up' : 'down',
      commentsCount: v.commentsCount || '0',
      revenue: '0.00',
      watchTimeHours: '0.0',
      avgViewDuration: v.durationText || (v.format === 'short' ? '0:25' : '3:45'),
      avgPctViewed: v.format === 'short' ? '87.7%' : '54.2%',
      avgPctTrend: 'up',
      ctrPercent: '6.2%',
      visibility: 'Public',
    };
  });
}

export const ImportChannelSheet: React.FC<ImportChannelSheetProps> = ({
  open,
  onClose,
  onApplyImport,
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<ImportedYouTubeResult | null>(null);
  const [syncViews, setSyncViews] = useState(true);

  useEffect(() => {
    if (open) {
      setError('');
      setPreview(null);
      setLoading(false);
    }
  }, [open]);

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = urlInput.trim();
    if (!cleaned) {
      setError('YouTube channel ka link ya @handle paste karein.');
      return;
    }

    setLoading(true);
    setError('');
    setPreview(null);

    try {
      const res = await fetch('https://yt-studio-backend.onrender.com/api/youtube/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: cleaned }),
      });

      const payload = (await res.json()) as ImportedYouTubeResult & { error?: string };
      if (!res.ok) {
        setError(payload.error || 'Channel load nahi ho paya. Link check karke phir try karein.');
        return;
      }

      setPreview(payload);
    } catch {
      setError('Server se connect nahi ho paya. Thodi der baad dobara try karein.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmApply = () => {
    if (!preview) return;
    onApplyImport(preview, syncViews);
    onClose();
  };

  return (
    <EditorSheet
      open={open}
      onClose={onClose}
      title="Import YouTube Channel"
      subtitle="Link ya @handle daalein — logo, naam, subscribers aur public videos load honge"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-[#AAAAAA] hover:text-white hover:bg-white/10 transition-colors"
          >
            Cancel
          </button>
          {preview ? (
            <button
              type="button"
              onClick={handleConfirmApply}
              className="min-h-[44px] px-5 rounded-xl text-sm font-semibold bg-[#3EA6FF] text-[#0F0F0F] hover:bg-[#65B8FF] transition-colors"
            >
              Load into Studio
            </button>
          ) : (
            <button
              type="submit"
              form="yt-import-form"
              disabled={loading}
              className="min-h-[44px] px-5 rounded-xl text-sm font-semibold bg-white text-[#0F0F0F] hover:bg-white/90 disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Fetching...</span>
                </>
              ) : (
                <span>Fetch Channel</span>
              )}
            </button>
          )}
        </>
      }
    >
      <form id="yt-import-form" onSubmit={handleFetch} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
            YouTube Channel Link ya @handle
          </label>
          <div className="relative">
            <Link2
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#AAAAAA]"
            />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (preview) setPreview(null);
                if (error) setError('');
              }}
              placeholder="https://youtube.com/@channelname ya @handle"
              autoFocus
              className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white placeholder-[#717171] focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
          <p className="text-[11px] text-[#888888] mt-1.5">
            Supported: youtube.com/@handle, /channel/UC..., /c/name, video/Short link, ya seedha @handle.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-[#FF4E45]/10 border border-[#FF4E45]/30 flex items-start gap-2.5 text-xs text-[#FF8A84]">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="p-5 rounded-2xl bg-[#242424] border border-white/[0.06] flex flex-col items-center justify-center text-center gap-2.5">
            <Loader2 size={24} className="text-[#3EA6FF] animate-spin" />
            <div>
              <p className="text-sm font-medium text-white">YouTube se public data load ho raha hai...</p>
              <p className="text-xs text-[#AAAAAA] mt-0.5">
                Channel logo, subscribers, latest videos aur Shorts fetch kiye ja rahe hain
              </p>
            </div>
          </div>
        )}

        {preview && (
          <div className="space-y-3.5">
            <div className="p-4 rounded-2xl bg-[#242424] border border-[#2BA640]/35 space-y-3">
              <div className="flex items-center gap-3.5">
                <ChannelAvatar
                  name={preview.channel.name}
                  avatarText={preview.channel.avatarText}
                  avatarBgColor="#0B57D0"
                  logoUrl={preview.channel.logoUrl}
                  sizeClass="w-14 h-14"
                  textSizeClass="text-xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-base font-display font-bold text-white truncate">
                      {preview.channel.name}
                    </p>
                    <CheckCircle2 size={15} className="text-[#2BA640] shrink-0" />
                  </div>
                  <p className="text-xs text-[#AAAAAA] truncate">
                    {preview.channel.handle} · {preview.channel.subscribers} subscribers
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.08] text-xs text-[#CCCCCC]">
                <span className="inline-flex items-center gap-1.5">
                  <PlaySquare size={14} className="text-[#3EA6FF]" />
                  <span>{preview.importedCount} latest public videos/Shorts mile</span>
                </span>
                <span className="font-semibold text-white tabular-nums">
                  {preview.analytics.views} views
                </span>
              </div>
            </div>

            {preview.videos.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#AAAAAA]">Latest uploads preview</p>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {preview.videos.slice(0, 5).map((v) => (
                    <div
                      key={v.videoId}
                      className="p-2 rounded-xl bg-[#181818] border border-white/[0.06] flex items-center gap-2.5"
                    >
                      <VideoThumbnail
                        title={v.title}
                        thumbnailUrl={v.thumbnailUrl}
                        thumbnailPalette={THUMBNAIL_PALETTES[0]}
                        format={v.format}
                        className="w-14 h-10"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-white truncate">{v.title}</p>
                        <p className="text-[11px] text-[#AAAAAA] tabular-nums">
                          {v.views} views · {v.likes} likes · {v.publishedLabel}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#1E1E1E] border border-white/[0.06] text-xs text-[#CCCCCC] cursor-pointer">
              <input
                type="checkbox"
                checked={syncViews}
                onChange={(e) => setSyncViews(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-[#3EA6FF] rounded shrink-0"
              />
              <span>
                In latest public videos ke total views ({preview.analytics.views}) ko analytics Views me set karein. Baaki Watch time, Subscribers aur Revenue aap khud edit kar sakte hain.
              </span>
            </label>
          </div>
        )}
      </form>
    </EditorSheet>
  );
};

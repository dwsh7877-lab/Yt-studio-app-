import React, { useState, useEffect, useRef } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import { TrendDirection, VideoFormat, VideoItem, VideoVisibility } from '../types/studio';
import { THUMBNAIL_PALETTES, readImageAsDataUrl } from '../data/defaultStudio';
import { VideoThumbnail } from './StudioIcons';
import { EditorSheet } from './EditorSheet';

interface VideoEditorSheetProps {
  open: boolean;
  onClose: () => void;
  video: VideoItem | null; // null means adding a new video
  currencySymbol: string;
  onSave: (video: VideoItem, isNew: boolean) => void;
  onDelete?: (id: string) => void;
}

const createEmptyVideo = (): VideoItem => ({
  id: `vid-${Date.now()}`,
  title: 'New Creator Video',
  thumbnailUrl: '',
  thumbnailPalette: THUMBNAIL_PALETTES[0],
  format: 'short',
  publishedLabel: 'First 15 minutes',
  publishedDate: 'December 3, 2026',
  notices: '—',
  rankingText: '1 of 10',
  views: '0',
  viewsTrend: 'up',
  likes: '0',
  likesTrend: 'up',
  commentsCount: '0',
  revenue: '0.00',
  watchTimeHours: '0.0',
  avgViewDuration: '0:24',
  avgPctViewed: '87.7%',
  avgPctTrend: 'up',
  ctrPercent: '6.2%',
  visibility: 'Public',
});

export const VideoEditorSheet: React.FC<VideoEditorSheetProps> = ({
  open,
  onClose,
  video,
  currencySymbol,
  onSave,
  onDelete,
}) => {
  const isNew = video === null;
  const [form, setForm] = useState<VideoItem>(createEmptyVideo());
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setForm(video ? { ...video } : createEmptyVideo());
      setUploadError('');
    }
  }, [open, video]);

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadError('');
      const dataUrl = await readImageAsDataUrl(file, 720);
      setForm((prev) => ({ ...prev, thumbnailUrl: dataUrl }));
    } catch {
      setUploadError('Could not load image. Try PNG or JPG.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        ...form,
        title: form.title.trim() || 'Untitled Video',
        publishedLabel: form.publishedLabel.trim() || 'Just now',
        views: form.views.trim() || '0',
        likes: form.likes.trim() || '0',
        commentsCount: form.commentsCount.trim() || '0',
      },
      isNew
    );
    onClose();
  };

  return (
    <EditorSheet
      open={open}
      onClose={onClose}
      title={isNew ? 'Add New Video / Short' : 'Edit Video Metrics & Details'}
      subtitle="Edit thumbnail, title, views, likes, comments, and video revenue"
      footer={
        <div className="w-full flex items-center justify-between gap-2">
          <div>
            {!isNew && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(form.id);
                  onClose();
                }}
                className="min-h-[44px] px-3.5 rounded-xl text-xs font-semibold text-[#FF6B6B] hover:bg-[#FF6B6B]/10 flex items-center gap-1.5 transition-colors"
              >
                <Trash2 size={15} />
                <span>Delete</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-[#AAAAAA] hover:text-white hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="video-editor-form"
              className="min-h-[44px] px-5 rounded-xl text-sm font-semibold bg-white text-[#0F0F0F] hover:bg-white/90 transition-colors"
            >
              {isNew ? 'Add Video' : 'Save Video'}
            </button>
          </div>
        </div>
      }
    >
      <form id="video-editor-form" onSubmit={handleSubmit} className="space-y-4">
        {/* Thumbnail Preview & Upload */}
        <div className="p-3.5 rounded-2xl bg-[#242424] border border-white/[0.06] space-y-3">
          <div className="flex items-center gap-3.5">
            <VideoThumbnail
              title={form.title}
              thumbnailUrl={form.thumbnailUrl}
              thumbnailPalette={form.thumbnailPalette}
              format={form.format}
              className="w-[92px] h-[68px]"
            />

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleThumbUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#3EA6FF] text-[#0F0F0F] hover:bg-[#65B8FF] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Upload size={14} />
                  <span>Upload Thumbnail</span>
                </button>
                {form.thumbnailUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, thumbnailUrl: '' }))}
                    className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors whitespace-nowrap"
                  >
                    Clear
                  </button>
                )}
              </div>
              {uploadError ? (
                <p className="text-xs text-[#FF6B6B]">{uploadError}</p>
              ) : (
                <p className="text-[11px] text-[#AAAAAA]">
                  Pick a thumbnail photo or choose a gradient theme below.
                </p>
              )}
            </div>
          </div>

          {!form.thumbnailUrl && (
            <div className="flex items-center gap-2 pt-1">
              {THUMBNAIL_PALETTES.map((palette) => (
                <button
                  key={palette}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, thumbnailPalette: palette }))}
                  aria-label="Select thumbnail gradient"
                  className={`w-8 h-6 rounded-md bg-gradient-to-br ${palette} border-2 transition-transform ${
                    form.thumbnailPalette === palette ? 'border-white scale-110' : 'border-transparent'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
            Video Title
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="Enter video or Short title"
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white placeholder-[#717171] focus:outline-none focus:border-[#3EA6FF]"
          />
        </div>

        {/* Format, Visibility, Time label */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">Format</label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#121212] border border-white/15 rounded-xl">
              {(['short', 'video'] as VideoFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, format: fmt }))}
                  className={`min-h-[34px] rounded-lg text-xs font-medium capitalize transition-colors ${
                    form.format === fmt
                      ? 'bg-[#2E2E2E] text-white'
                      : 'text-[#AAAAAA] hover:text-white'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">Visibility</label>
            <select
              value={form.visibility}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, visibility: e.target.value as VideoVisibility }))
              }
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#121212] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3EA6FF]"
            >
              <option value="Public">Public</option>
              <option value="Unlisted">Unlisted</option>
              <option value="Private">Private</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">Time Text</label>
            <input
              type="text"
              value={form.publishedLabel}
              onChange={(e) => setForm((prev) => ({ ...prev, publishedLabel: e.target.value }))}
              placeholder="First 11 minutes"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#121212] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
        </div>

        {/* Core Engagement Metrics: Views, Likes, Comments */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">Views</label>
            <input
              type="text"
              value={form.views}
              onChange={(e) => setForm((prev) => ({ ...prev, views: e.target.value }))}
              placeholder="0 or 45.2K"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#121212] border border-white/15 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">Likes</label>
            <input
              type="text"
              value={form.likes}
              onChange={(e) => setForm((prev) => ({ ...prev, likes: e.target.value }))}
              placeholder="0 or 3.1K"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#121212] border border-white/15 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">Comments</label>
            <input
              type="text"
              value={form.commentsCount}
              onChange={(e) => setForm((prev) => ({ ...prev, commentsCount: e.target.value }))}
              placeholder="0 or 184"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#121212] border border-white/15 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
        </div>

        {/* Deep Video Analytics: Revenue, Watch Time, Duration, CTR */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-medium text-[#AAAAAA] mb-1">
              Revenue ({currencySymbol})
            </label>
            <input
              type="text"
              value={form.revenue}
              onChange={(e) => setForm((prev) => ({ ...prev, revenue: e.target.value }))}
              className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-white/10 text-xs font-semibold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#AAAAAA] mb-1">
              Watch time (h)
            </label>
            <input
              type="text"
              value={form.watchTimeHours}
              onChange={(e) => setForm((prev) => ({ ...prev, watchTimeHours: e.target.value }))}
              className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-white/10 text-xs font-semibold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#AAAAAA] mb-1">
              Duration Badge
            </label>
            <input
              type="text"
              value={form.avgViewDuration}
              onChange={(e) => setForm((prev) => ({ ...prev, avgViewDuration: e.target.value }))}
              placeholder="0:17"
              className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-white/10 text-xs font-semibold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#AAAAAA] mb-1">
              Avg % viewed
            </label>
            <input
              type="text"
              value={form.avgPctViewed}
              onChange={(e) => setForm((prev) => ({ ...prev, avgPctViewed: e.target.value }))}
              placeholder="87.7%"
              className="w-full min-h-[40px] px-3 rounded-xl bg-[#121212] border border-white/10 text-xs font-semibold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
        </div>

        {/* Video Detail Screen Fields */}
        <div className="p-3.5 rounded-2xl bg-[#242424] space-y-3">
          <p className="text-xs font-semibold text-white">Video Performance Screen Details</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] text-[#AAAAAA] mb-1">Published Date</label>
              <input
                type="text"
                value={form.publishedDate}
                onChange={(e) => setForm((prev) => ({ ...prev, publishedDate: e.target.value }))}
                placeholder="December 3, 2026"
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#121212] border border-white/10 text-xs text-white focus:outline-none focus:border-[#3EA6FF]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#AAAAAA] mb-1">Ranking by views</label>
              <input
                type="text"
                value={form.rankingText}
                onChange={(e) => setForm((prev) => ({ ...prev, rankingText: e.target.value }))}
                placeholder="9 of 10"
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#121212] border border-white/10 text-xs text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#AAAAAA] mb-1">Notices</label>
              <input
                type="text"
                value={form.notices}
                onChange={(e) => setForm((prev) => ({ ...prev, notices: e.target.value }))}
                placeholder="—"
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#121212] border border-white/10 text-xs text-white focus:outline-none focus:border-[#3EA6FF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] text-[#AAAAAA] mb-1">Views Arrow</label>
              <select
                value={form.viewsTrend}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, viewsTrend: e.target.value as TrendDirection }))
                }
                className="w-full min-h-[36px] px-2 rounded-lg bg-[#121212] border border-white/10 text-xs text-white"
              >
                <option value="up">↑ Green Up</option>
                <option value="down">↓ Gray Down</option>
                <option value="neutral">— Neutral</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#AAAAAA] mb-1">Avg % Arrow</label>
              <select
                value={form.avgPctTrend}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, avgPctTrend: e.target.value as TrendDirection }))
                }
                className="w-full min-h-[36px] px-2 rounded-lg bg-[#121212] border border-white/10 text-xs text-white"
              >
                <option value="up">↑ Green Up</option>
                <option value="down">↓ Gray Down</option>
                <option value="neutral">— Neutral</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#AAAAAA] mb-1">Likes Arrow</label>
              <select
                value={form.likesTrend}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, likesTrend: e.target.value as TrendDirection }))
                }
                className="w-full min-h-[36px] px-2 rounded-lg bg-[#121212] border border-white/10 text-xs text-white"
              >
                <option value="up">↑ Green Up</option>
                <option value="down">↓ Gray Down</option>
                <option value="neutral">— Neutral</option>
              </select>
            </div>
          </div>
        </div>
      </form>
    </EditorSheet>
  );
};

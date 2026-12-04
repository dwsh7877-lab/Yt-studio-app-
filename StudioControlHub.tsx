import React from 'react';
import {
  Link2,
  UserCircle2,
  BarChart3,
  Plus,
  CircleDollarSign,
  MessageSquarePlus,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  RotateCcw,
  Sparkles,
  DollarSign,
} from 'lucide-react';
import { CommentItem, StudioState, VideoItem } from '../types/studio';
import { EditorSheet } from './EditorSheet';
import { ChannelAvatar, VideoThumbnail } from './StudioIcons';

interface StudioControlHubProps {
  open: boolean;
  onClose: () => void;
  studio: StudioState;
  onSetMonetized: (isMonetized: boolean) => void;
  onOpenImportChannel: () => void;
  onOpenChannelEditor: () => void;
  onOpenAnalyticsEditor: () => void;
  onOpenVideoEditor: (video: VideoItem | null) => void;
  onMoveVideo: (index: number, direction: -1 | 1) => void;
  onOpenCommentEditor: (comment: CommentItem | null) => void;
  onOpenEarnEditor: () => void;
  onApplyPreset: (preset: 'starter' | 'viral') => void;
}

export const StudioControlHub: React.FC<StudioControlHubProps> = ({
  open,
  onClose,
  studio,
  onSetMonetized,
  onOpenImportChannel,
  onOpenChannelEditor,
  onOpenAnalyticsEditor,
  onOpenVideoEditor,
  onMoveVideo,
  onOpenCommentEditor,
  onOpenEarnEditor,
  onApplyPreset,
}) => {
  const launch = (fn: () => void) => {
    onClose();
    fn();
  };

  return (
    <EditorSheet
      open={open}
      onClose={onClose}
      title="Studio Editor"
      subtitle="Yahan se channel link import aur sab kuch edit karein"
    >
      <div className="space-y-5">
        {/* 1. Import from YouTube Link */}
        <button
          type="button"
          onClick={() => launch(onOpenImportChannel)}
          className="w-full p-3.5 rounded-2xl bg-[#3EA6FF] hover:bg-[#65B8FF] text-[#0F0F0F] flex items-center justify-between gap-3 text-left transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-black/10 flex items-center justify-center shrink-0">
              <Link2 size={20} strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-display font-bold truncate">
                Import YouTube Channel Link
              </p>
              <p className="text-xs text-black/75 truncate">
                Link ya @handle se logo, naam aur latest videos load karein
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="shrink-0" />
        </button>

        {/* 1.5 Channel Type: Monetized ($) vs Non-Monetized */}
        <div className="p-3.5 rounded-2xl bg-[#242424] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-white">Channel Type</p>
            <span
              className={`text-[11px] font-medium ${
                studio.channel.isMonetized ? 'text-[#2BA640]' : 'text-[#AAAAAA]'
              }`}
            >
              {studio.channel.isMonetized ? '$ Symbol On' : 'No $ Symbol'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#141414] rounded-xl border border-white/[0.08]">
            <button
              type="button"
              onClick={() => onSetMonetized(false)}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                !studio.channel.isMonetized
                  ? 'bg-white text-[#0F0F0F]'
                  : 'text-[#AAAAAA] hover:text-white'
              }`}
            >
              Non-Monetized
            </button>
            <button
              type="button"
              onClick={() => onSetMonetized(true)}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
                studio.channel.isMonetized
                  ? 'bg-[#2BA640] text-white'
                  : 'text-[#AAAAAA] hover:text-white'
              }`}
            >
              <DollarSign size={14} strokeWidth={2.6} />
              <span>Monetized</span>
            </button>
          </div>
          <p className="text-[11px] text-[#AAAAAA]">
            Monetized select karne par har video par green $ icon aur revenue cards dikhenge.
          </p>
        </div>

        {/* 2. Core Channel & Analytics Editors */}
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-[#AAAAAA]">Edit Sections</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => launch(onOpenChannelEditor)}
              className="p-3.5 rounded-2xl bg-[#242424] hover:bg-[#2C2C2C] text-left space-y-2 transition-colors"
            >
              <div className="flex items-center justify-between">
                <ChannelAvatar
                  name={studio.channel.name}
                  avatarText={studio.channel.avatarText}
                  avatarBgColor={studio.channel.avatarBgColor}
                  logoUrl={studio.channel.logoUrl}
                  sizeClass="w-8 h-8"
                  textSizeClass="text-xs"
                />
                <UserCircle2 size={16} className="text-[#AAAAAA]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white truncate">Channel & Logo</p>
                <p className="text-[11px] text-[#AAAAAA] truncate">
                  {studio.channel.name} · {studio.channel.subscribers} subs
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => launch(onOpenAnalyticsEditor)}
              className="p-3.5 rounded-2xl bg-[#242424] hover:bg-[#2C2C2C] text-left space-y-2 transition-colors"
            >
              <div className="w-8 h-8 rounded-xl bg-[#3EA6FF]/15 text-[#3EA6FF] flex items-center justify-center">
                <BarChart3 size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white truncate">Analytics & Revenue</p>
                <p className="text-[11px] text-[#AAAAAA] truncate tabular-nums">
                  {studio.analytics.views} · {studio.analytics.watchTimeHours}h ·{' '}
                  {studio.analytics.currencySymbol}
                  {studio.analytics.estimatedRevenue}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => launch(onOpenEarnEditor)}
              className="p-3.5 rounded-2xl bg-[#242424] hover:bg-[#2C2C2C] text-left space-y-2 transition-colors"
            >
              <div className="w-8 h-8 rounded-xl bg-[#2BA640]/15 text-[#2BA640] flex items-center justify-center">
                <CircleDollarSign size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white truncate">Earn & Payouts</p>
                <p className="text-[11px] text-[#AAAAAA] truncate">
                  {studio.earn.monetizationStatus}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => launch(() => onOpenCommentEditor(null))}
              className="p-3.5 rounded-2xl bg-[#242424] hover:bg-[#2C2C2C] text-left space-y-2 transition-colors"
            >
              <div className="w-8 h-8 rounded-xl bg-[#A855F7]/15 text-[#C084FC] flex items-center justify-center">
                <MessageSquarePlus size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white truncate">Add Comment</p>
                <p className="text-[11px] text-[#AAAAAA] truncate tabular-nums">
                  {studio.comments.length} total comments
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* 3. Videos & Shorts Manager */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#AAAAAA]">
              Videos & Shorts ({studio.videos.length})
            </p>
            <button
              type="button"
              onClick={() => launch(() => onOpenVideoEditor(null))}
              className="min-h-[34px] px-3 rounded-lg bg-white text-[#0F0F0F] hover:bg-white/90 text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <Plus size={13} />
              <span>Add Video</span>
            </button>
          </div>

          {studio.videos.length === 0 ? (
            <p className="text-xs text-[#888888] bg-[#242424] rounded-xl p-3.5 text-center">
              No videos yet. Tap Add Video or Import a YouTube link.
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {studio.videos.map((video, idx) => (
                <div
                  key={video.id}
                  className="p-2 rounded-xl bg-[#242424] hover:bg-[#2B2B2B] flex items-center gap-2.5 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => launch(() => onOpenVideoEditor(video))}
                    className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                  >
                    <VideoThumbnail
                      title={video.title}
                      thumbnailUrl={video.thumbnailUrl}
                      thumbnailPalette={video.thumbnailPalette}
                      format={video.format}
                      className="w-12 h-9"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-white truncate">{video.title}</p>
                      <p className="text-[11px] text-[#AAAAAA] tabular-nums truncate">
                        {video.views} views · {video.likes} likes · {video.commentsCount} cmts
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMoveVideo(idx, -1)}
                      aria-label="Move video up"
                      className="w-8 h-8 rounded-lg bg-[#1A1A1A] disabled:opacity-30 text-white flex items-center justify-center hover:bg-white/15"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === studio.videos.length - 1}
                      onClick={() => onMoveVideo(idx, 1)}
                      aria-label="Move video down"
                      className="w-8 h-8 rounded-lg bg-[#1A1A1A] disabled:opacity-30 text-white flex items-center justify-center hover:bg-white/15"
                    >
                      <ArrowDown size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. Existing Comments quick list */}
        {studio.comments.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#AAAAAA]">Edit Comments</p>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {studio.comments.map((cmt) => (
                <button
                  key={cmt.id}
                  type="button"
                  onClick={() => launch(() => onOpenCommentEditor(cmt))}
                  className="w-full p-2.5 rounded-xl bg-[#242424] hover:bg-[#2C2C2C] flex items-center justify-between gap-2 text-left transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{cmt.authorName}</p>
                    <p className="text-[11px] text-[#AAAAAA] truncate">{cmt.text}</p>
                  </div>
                  <ChevronRight size={14} className="text-[#AAAAAA] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 5. Quick Presets */}
        <div className="pt-2 border-t border-white/[0.08] grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onApplyPreset('starter');
              onClose();
            }}
            className="min-h-[40px] px-3 rounded-xl bg-[#242424] hover:bg-[#2E2E2E] text-xs font-medium text-[#CCCCCC] hover:text-white flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw size={13} />
            <span>Reset Starter</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onApplyPreset('viral');
              onClose();
            }}
            className="min-h-[40px] px-3 rounded-xl bg-[#242424] hover:bg-[#2E2E2E] text-xs font-medium text-[#3EA6FF] flex items-center justify-center gap-1.5 transition-colors"
          >
            <Sparkles size={13} />
            <span>Pro Sample</span>
          </button>
        </div>
      </div>
    </EditorSheet>
  );
};

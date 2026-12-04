/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { CommentItem, StudioState, StudioTab, VideoItem } from './types/studio';
import {
  STARTER_STUDIO_STATE,
  VIRAL_PRESET_STATE,
  loadStudioState,
  saveStudioState,
} from './data/defaultStudio';
import {
  DesktopSidebar,
  MobileBottomNav,
  MobileTopBar,
} from './components/StudioHeaderAndNav';
import {
  AnalyticsView,
  CommunityView,
  ContentView,
  DashboardView,
  EarnView,
} from './components/TabViews';
import { StudioControlHub } from './components/StudioControlHub';
import { ChannelEditorSheet } from './components/ChannelEditorSheet';
import { AnalyticsEditorSheet } from './components/AnalyticsEditorSheet';
import { VideoEditorSheet } from './components/VideoEditorSheet';
import { CommentEditorSheet } from './components/CommentEditorSheet';
import { EarnEditorSheet } from './components/EarnEditorSheet';
import {
  ImportChannelSheet,
  ImportedYouTubeResult,
  mapImportedVideosToStudio,
} from './components/ImportChannelSheet';
import { VideoDetailView } from './components/VideoDetailView';

export default function App() {
  const [studio, setStudio] = useState<StudioState>(() => loadStudioState());
  const [activeTab, setActiveTab] = useState<StudioTab>('dashboard');
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [contentSearchOpen, setContentSearchOpen] = useState(false);

  // Single-entry Control Hub (opened only by tapping the red Studio logo)
  const [controlHubOpen, setControlHubOpen] = useState(false);

  // Sub-editor sheets launched from inside StudioControlHub
  const [channelEditorOpen, setChannelEditorOpen] = useState(false);
  const [importSheetOpen, setImportSheetOpen] = useState(false);
  const [analyticsEditorOpen, setAnalyticsEditorOpen] = useState(false);
  const [earnEditorOpen, setEarnEditorOpen] = useState(false);
  const [videoEditorState, setVideoEditorState] = useState<{
    open: boolean;
    video: VideoItem | null;
  }>({ open: false, video: null });
  const [commentEditorState, setCommentEditorState] = useState<{
    open: boolean;
    comment: CommentItem | null;
  }>({ open: false, comment: null });

  useEffect(() => {
    saveStudioState(studio);
  }, [studio]);

  const handleApplyPreset = useCallback((preset: 'starter' | 'viral') => {
    setStudio(preset === 'starter' ? STARTER_STUDIO_STATE : VIRAL_PRESET_STATE);
  }, []);

  const handleCycleNotifications = useCallback(() => {
    setStudio((prev) => ({
      ...prev,
      notificationsCount:
        prev.notificationsCount === 0 ? 2 : prev.notificationsCount === 2 ? 9 : 0,
    }));
  }, []);

  const handleSaveVideo = useCallback((saved: VideoItem, isNew: boolean) => {
    setStudio((prev) => ({
      ...prev,
      videos: isNew
        ? [saved, ...prev.videos]
        : prev.videos.map((v) => (v.id === saved.id ? saved : v)),
    }));
  }, []);

  const handleDeleteVideo = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      videos: prev.videos.filter((v) => v.id !== id),
    }));
    setSelectedVideoId((curr) => (curr === id ? null : curr));
  }, []);

  const handleSetMonetized = useCallback((isMonetized: boolean) => {
    setStudio((prev) => ({
      ...prev,
      channel: { ...prev.channel, isMonetized },
      analytics: { ...prev.analytics, showRevenueOnDashboard: isMonetized },
      earn: {
        ...prev.earn,
        monetizationStatus: isMonetized ? 'Active Partner' : 'Growing',
      },
    }));
  }, []);

  const handleMoveVideo = useCallback((index: number, direction: -1 | 1) => {
    setStudio((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.videos.length) return prev;
      const next = [...prev.videos];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return { ...prev, videos: next };
    });
  }, []);

  const handleSaveComment = useCallback((saved: CommentItem, isNew: boolean) => {
    setStudio((prev) => ({
      ...prev,
      comments: isNew
        ? [saved, ...prev.comments]
        : prev.comments.map((c) => (c.id === saved.id ? saved : c)),
    }));
  }, []);

  const handleDeleteComment = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      comments: prev.comments.filter((c) => c.id !== id),
    }));
  }, []);

  const handleToggleCommentHeart = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      comments: prev.comments.map((c) =>
        c.id === id ? { ...c, hearted: !c.hearted } : c
      ),
    }));
  }, []);

  const handleApplyImport = useCallback(
    (data: ImportedYouTubeResult, replaceViewsWithRecentSum: boolean) => {
      const importedVideos = mapImportedVideosToStudio(data.videos);
      setStudio((prev) => ({
        ...prev,
        channel: {
          ...prev.channel,
          name: data.channel.name,
          handle: data.channel.handle,
          subscribers: data.channel.subscribers,
          logoUrl: data.channel.logoUrl,
          avatarText: data.channel.avatarText,
        },
        analytics: replaceViewsWithRecentSum
          ? {
              ...prev.analytics,
              views: data.analytics.views,
              realtime48hViews: data.analytics.realtime48hViews,
            }
          : prev.analytics,
        videos: importedVideos.length > 0 ? importedVideos : prev.videos,
      }));
      setActiveTab('dashboard');
    },
    []
  );

  const selectedVideo = selectedVideoId
    ? studio.videos.find((v) => v.id === selectedVideoId) || null
    : null;

  const handleSelectTab = (tab: StudioTab) => {
    setActiveTab(tab);
    setSelectedVideoId(null);
    if (tab !== 'content') setContentSearchOpen(false);
  };

  const sharedViewProps = {
    studio,
    onToggleCommentHeart: handleToggleCommentHeart,
    onSelectVideo: (videoId: string) => {
      setSelectedVideoId(videoId);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    contentSearchOpen,
    onCloseContentSearch: () => setContentSearchOpen(false),
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-[#F1F1F1] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <DesktopSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        studio={studio}
        onOpenControlHub={() => setControlHubOpen(true)}
        onCycleNotifications={handleCycleNotifications}
      />

      {/* Mobile Top Bar (hidden when inside VideoDetailView which has its own back-arrow bar) */}
      {!selectedVideo && (
        <MobileTopBar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          studio={studio}
          onOpenControlHub={() => setControlHubOpen(true)}
          onCycleNotifications={handleCycleNotifications}
          onToggleContentSearch={() => setContentSearchOpen((o) => !o)}
        />
      )}

      {/* Main Content Viewport — 100% clean, zero visible edit controls */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-10">
        <div
          className={`max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 ${
            selectedVideo ? 'pt-0 lg:pt-3' : 'pt-3 sm:pt-6'
          }`}
        >
          {selectedVideo ? (
            <VideoDetailView
              video={selectedVideo}
              isMonetized={studio.channel.isMonetized}
              currencySymbol={studio.analytics.currencySymbol}
              onBack={() => setSelectedVideoId(null)}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && <DashboardView {...sharedViewProps} />}
              {activeTab === 'content' && <ContentView {...sharedViewProps} />}
              {activeTab === 'analytics' && <AnalyticsView {...sharedViewProps} />}
              {activeTab === 'community' && <CommunityView {...sharedViewProps} />}
              {activeTab === 'earn' && <EarnView {...sharedViewProps} />}
            </>
          )}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <MobileBottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />

      {/* Unified Studio Control Hub (opened ONLY by tapping red Studio logo) */}
      <StudioControlHub
        open={controlHubOpen}
        onClose={() => setControlHubOpen(false)}
        studio={studio}
        onSetMonetized={handleSetMonetized}
        onOpenImportChannel={() => setImportSheetOpen(true)}
        onOpenChannelEditor={() => setChannelEditorOpen(true)}
        onOpenAnalyticsEditor={() => setAnalyticsEditorOpen(true)}
        onOpenVideoEditor={(video) => setVideoEditorState({ open: true, video })}
        onMoveVideo={handleMoveVideo}
        onOpenCommentEditor={(comment) => setCommentEditorState({ open: true, comment })}
        onOpenEarnEditor={() => setEarnEditorOpen(true)}
        onApplyPreset={handleApplyPreset}
      />

      {/* Individual Editor Bottom Sheets / Modals */}
      <ChannelEditorSheet
        open={channelEditorOpen}
        onClose={() => setChannelEditorOpen(false)}
        channel={studio.channel}
        onSave={(channel) =>
          setStudio((prev) => ({
            ...prev,
            channel,
            analytics: {
              ...prev.analytics,
              showRevenueOnDashboard: channel.isMonetized,
            },
            earn: {
              ...prev.earn,
              monetizationStatus: channel.isMonetized ? 'Active Partner' : 'Growing',
            },
          }))
        }
        onApplyPreset={handleApplyPreset}
      />

      <AnalyticsEditorSheet
        open={analyticsEditorOpen}
        onClose={() => setAnalyticsEditorOpen(false)}
        analytics={studio.analytics}
        onSave={(analytics) => setStudio((prev) => ({ ...prev, analytics }))}
      />

      <VideoEditorSheet
        open={videoEditorState.open}
        onClose={() => setVideoEditorState({ open: false, video: null })}
        video={videoEditorState.video}
        currencySymbol={studio.analytics.currencySymbol}
        onSave={handleSaveVideo}
        onDelete={handleDeleteVideo}
      />

      <CommentEditorSheet
        open={commentEditorState.open}
        onClose={() => setCommentEditorState({ open: false, comment: null })}
        comment={commentEditorState.comment}
        videoTitles={studio.videos.map((v) => v.title)}
        onSave={handleSaveComment}
        onDelete={handleDeleteComment}
      />

      <EarnEditorSheet
        open={earnEditorOpen}
        onClose={() => setEarnEditorOpen(false)}
        earn={studio.earn}
        currencySymbol={studio.analytics.currencySymbol}
        onSave={(earn) => setStudio((prev) => ({ ...prev, earn }))}
      />

      <ImportChannelSheet
        open={importSheetOpen}
        onClose={() => setImportSheetOpen(false)}
        onApplyImport={handleApplyImport}
      />
    </div>
  );
}

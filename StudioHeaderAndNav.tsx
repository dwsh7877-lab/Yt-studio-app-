import React from 'react';
import {
  LayoutGrid,
  PlaySquare,
  BarChart3,
  Users,
  CircleDollarSign,
  Plus,
  Bell,
  Search,
} from 'lucide-react';
import { StudioState, StudioTab } from '../types/studio';
import { ChannelAvatar, StudioBrandMark } from './StudioIcons';

interface NavigationProps {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
  studio: StudioState;
  onOpenControlHub: () => void;
  onCycleNotifications: () => void;
  onToggleContentSearch?: () => void;
}

const FourPointStar: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M12 2C12.9 7.4 16.6 11.1 22 12C16.6 12.9 12.9 16.6 12 22C11.1 16.6 7.4 12.9 2 12C7.4 11.1 11.1 7.4 12 2Z" />
  </svg>
);

const NAV_ITEMS: Array<{
  id: StudioTab;
  label: string;
  icon: React.FC<{ size?: number; className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'content', label: 'Content', icon: PlaySquare },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'earn', label: 'Earn', icon: CircleDollarSign },
];

export const MobileTopBar: React.FC<NavigationProps> = ({
  activeTab,
  studio,
  onOpenControlHub,
  onCycleNotifications,
  onToggleContentSearch,
}) => {
  return (
    <header className="lg:hidden sticky top-0 z-30 h-[56px] bg-[#0F0F0F] px-3.5 flex items-center justify-between">
      {/* ONLY editor entry point: tapping the red Studio logo */}
      <button
        type="button"
        onClick={onOpenControlHub}
        aria-label="Studio"
        className="min-h-[44px] -ml-1 px-1 rounded-xl flex items-center active:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
      >
        <StudioBrandMark size="md" />
      </button>

      {/* Native-matching right icons from recording */}
      <div className="flex items-center gap-0.5 shrink-0">
        {activeTab === 'content' && onToggleContentSearch && (
          <button
            type="button"
            onClick={onToggleContentSearch}
            aria-label="Search content"
            className="min-w-[40px] min-h-[44px] flex items-center justify-center rounded-full text-white hover:bg-white/10 active:scale-95 transition-all"
          >
            <Search size={20} strokeWidth={1.9} />
          </button>
        )}

        <div
          aria-hidden="true"
          className="min-w-[40px] min-h-[44px] flex items-center justify-center text-white"
        >
          <span className="w-[22px] h-[22px] rounded-full border-[1.7px] border-white flex items-center justify-center">
            <Plus size={14} strokeWidth={2.2} />
          </span>
        </div>

        <button
          type="button"
          onClick={onCycleNotifications}
          aria-label="Notifications"
          className="min-w-[40px] min-h-[44px] flex items-center justify-center rounded-full text-white hover:bg-white/10 active:scale-95 transition-all relative"
        >
          <Bell size={20} strokeWidth={1.8} />
          {studio.notificationsCount > 0 && (
            <span className="absolute top-2.5 right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#FF0000] text-white text-[10px] font-bold flex items-center justify-center tabular-nums leading-none">
              {studio.notificationsCount > 9 ? '9+' : studio.notificationsCount}
            </span>
          )}
        </button>

        <div
          aria-hidden="true"
          className="min-w-[40px] min-h-[44px] flex items-center justify-center text-white"
        >
          <FourPointStar size={20} />
        </div>

        <div className="min-w-[38px] min-h-[44px] flex items-center justify-center">
          <ChannelAvatar
            name={studio.channel.name}
            avatarText={studio.channel.avatarText}
            avatarBgColor={studio.channel.avatarBgColor}
            logoUrl={studio.channel.logoUrl}
            sizeClass="w-[26px] h-[26px]"
            textSizeClass="text-[11px]"
          />
        </div>
      </div>
    </header>
  );
};

export const MobileBottomNav: React.FC<{
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
}> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Studio navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0F0F0F] border-t border-white/[0.1] pb-safe"
    >
      <div className="grid grid-cols-5 h-[58px] items-center">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 px-1 transition-colors ${
                isActive ? 'text-white' : 'text-[#AAAAAA] hover:text-white/80'
              }`}
            >
              <Icon
                size={21}
                className={
                  isActive
                    ? 'text-white stroke-[2.2] fill-white/15'
                    : 'text-[#AAAAAA] stroke-[1.6]'
                }
              />
              <span className="text-[10.5px] font-medium tracking-tight truncate max-w-[68px] whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const DesktopSidebar: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  studio,
  onOpenControlHub,
}) => {
  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-[248px] lg:shrink-0 border-r border-white/[0.08] bg-[#0F0F0F] min-h-screen sticky top-0 h-screen">
      <div className="px-5 h-16 flex items-center justify-between border-b border-white/[0.06]">
        {/* ONLY editor entry point: tapping the red Studio logo */}
        <button
          type="button"
          onClick={onOpenControlHub}
          aria-label="Studio"
          className="min-h-[44px] -ml-1.5 px-1.5 rounded-xl flex items-center hover:opacity-90 active:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
        >
          <StudioBrandMark size="md" />
        </button>
      </div>

      {/* Clean Channel Profile */}
      <div className="px-4 py-6 flex flex-col items-center text-center border-b border-white/[0.06]">
        <ChannelAvatar
          name={studio.channel.name}
          avatarText={studio.channel.avatarText}
          avatarBgColor={studio.channel.avatarBgColor}
          logoUrl={studio.channel.logoUrl}
          sizeClass="w-24 h-24"
          textSizeClass="text-4xl"
        />
        <p className="mt-3 text-sm font-semibold text-white truncate max-w-full">
          Your channel
        </p>
        <p className="text-xs text-[#AAAAAA] truncate max-w-full mt-0.5">
          {studio.channel.name}
        </p>
      </div>

      {/* Nav Links */}
      <nav
        aria-label="Desktop Studio navigation"
        className="flex-1 px-3 py-3 space-y-1 overflow-y-auto"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3.5 text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#272727] text-white'
                  : 'text-[#AAAAAA] hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <Icon size={19} className={isActive ? 'text-[#FF4E45]' : 'text-[#AAAAAA]'} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

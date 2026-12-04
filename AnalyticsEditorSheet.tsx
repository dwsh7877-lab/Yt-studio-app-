import React, { useState, useEffect } from 'react';
import { ChannelAnalytics, TrendDirection } from '../types/studio';
import { CURRENCY_OPTIONS, PERIOD_OPTIONS } from '../data/defaultStudio';
import { EditorSheet } from './EditorSheet';

interface AnalyticsEditorSheetProps {
  open: boolean;
  onClose: () => void;
  analytics: ChannelAnalytics;
  onSave: (updated: ChannelAnalytics) => void;
}

export const AnalyticsEditorSheet: React.FC<AnalyticsEditorSheetProps> = ({
  open,
  onClose,
  analytics,
  onSave,
}) => {
  const [form, setForm] = useState<ChannelAnalytics>(analytics);

  useEffect(() => {
    if (open) setForm(analytics);
  }, [open, analytics]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  const applyCurvePreset = (mode: 'rising' | 'viralSpike' | 'steady') => {
    if (mode === 'rising') {
      setForm((prev) => ({
        ...prev,
        chartPoints: [40, 65, 78, 95, 110, 145, 165, 195, 220, 250, 275, 310, 345, 390],
      }));
    } else if (mode === 'viralSpike') {
      setForm((prev) => ({
        ...prev,
        chartPoints: [30, 42, 38, 55, 120, 480, 920, 1240, 1080, 960, 1180, 1340, 1420, 1580],
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        chartPoints: [210, 225, 215, 230, 222, 240, 235, 248, 242, 255, 250, 262, 258, 270],
      }));
    }
  };

  return (
    <EditorSheet
      open={open}
      onClose={onClose}
      title="Edit Channel Analytics & Revenue"
      subtitle="Customize views, watch time, revenue, currency, and chart trend"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-[#AAAAAA] hover:text-white hover:bg-white/10 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="analytics-editor-form"
            className="min-h-[44px] px-5 rounded-xl text-sm font-semibold bg-white text-[#0F0F0F] hover:bg-white/90 transition-colors"
          >
            Save Analytics
          </button>
        </>
      }
    >
      <form id="analytics-editor-form" onSubmit={handleSubmit} className="space-y-4">
        {/* Timeframe */}
        <div>
          <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
            Date Range Label
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, periodLabel: opt }))}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  form.periodLabel === opt
                    ? 'bg-white text-[#0F0F0F]'
                    : 'bg-[#242424] text-[#CCCCCC] hover:bg-[#2E2E2E]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={form.periodLabel}
            onChange={(e) => setForm((prev) => ({ ...prev, periodLabel: e.target.value }))}
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3EA6FF]"
          />
        </div>

        {/* Views & Watch time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-3.5 rounded-2xl bg-[#242424] space-y-2.5">
            <label className="block text-xs font-medium text-[#CCCCCC]">Total Views</label>
            <input
              type="text"
              value={form.views}
              onChange={(e) => setForm((prev) => ({ ...prev, views: e.target.value }))}
              placeholder="e.g. 1.5K or 2.4M"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#121212] border border-white/15 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={form.viewsDelta}
                onChange={(e) => setForm((prev) => ({ ...prev, viewsDelta: e.target.value }))}
                placeholder="+18%"
                className="min-h-[38px] px-2.5 rounded-lg bg-[#121212] border border-white/10 text-xs text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
              />
              <select
                value={form.viewsTrend}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, viewsTrend: e.target.value as TrendDirection }))
                }
                className="min-h-[38px] px-2 rounded-lg bg-[#121212] border border-white/10 text-xs text-white focus:outline-none focus:border-[#3EA6FF]"
              >
                <option value="up">Up</option>
                <option value="neutral">Flat</option>
                <option value="down">Down</option>
              </select>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#242424] space-y-2.5">
            <label className="block text-xs font-medium text-[#CCCCCC]">Watch time (hours)</label>
            <input
              type="text"
              value={form.watchTimeHours}
              onChange={(e) => setForm((prev) => ({ ...prev, watchTimeHours: e.target.value }))}
              placeholder="e.g. 11.7 or 84.2K"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#121212] border border-white/15 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={form.watchTimeDelta}
                onChange={(e) => setForm((prev) => ({ ...prev, watchTimeDelta: e.target.value }))}
                placeholder="+12%"
                className="min-h-[38px] px-2.5 rounded-lg bg-[#121212] border border-white/10 text-xs text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
              />
              <select
                value={form.watchTimeTrend}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, watchTimeTrend: e.target.value as TrendDirection }))
                }
                className="min-h-[38px] px-2 rounded-lg bg-[#121212] border border-white/10 text-xs text-white focus:outline-none focus:border-[#3EA6FF]"
              >
                <option value="up">Up</option>
                <option value="neutral">Flat</option>
                <option value="down">Down</option>
              </select>
            </div>
          </div>
        </div>

        {/* Subscribers (period) */}
        <div className="p-3.5 rounded-2xl bg-[#242424] space-y-2.5">
          <label className="block text-xs font-medium text-[#CCCCCC]">
            Subscribers ({form.periodLabel})
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={form.subscribersGained}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, subscribersGained: e.target.value }))
              }
              placeholder="e.g. +4 or +18.4K"
              className="min-h-[42px] px-3 rounded-xl bg-[#121212] border border-white/15 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
            <input
              type="text"
              value={form.subscribersDelta}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, subscribersDelta: e.target.value }))
              }
              placeholder="+25%"
              className="min-h-[42px] px-3 rounded-xl bg-[#121212] border border-white/10 text-xs text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
            <select
              value={form.subscribersTrend}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  subscribersTrend: e.target.value as TrendDirection,
                }))
              }
              className="min-h-[42px] px-2.5 rounded-xl bg-[#121212] border border-white/10 text-xs text-white focus:outline-none focus:border-[#3EA6FF]"
            >
              <option value="up">Up</option>
              <option value="neutral">Flat</option>
              <option value="down">Down</option>
            </select>
          </div>
        </div>

        {/* Estimated Revenue & Currency */}
        <div className="p-3.5 rounded-2xl bg-[#242424] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-[#CCCCCC]">Estimated Revenue</label>
            <label className="flex items-center gap-2 text-xs text-[#CCCCCC] cursor-pointer">
              <input
                type="checkbox"
                checked={form.showRevenueOnDashboard}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, showRevenueOnDashboard: e.target.checked }))
                }
                className="w-4 h-4 accent-[#3EA6FF] rounded"
              />
              <span>Show on Dashboard</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#121212] border border-white/15 rounded-xl p-1 shrink-0">
              {CURRENCY_OPTIONS.map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, currencySymbol: curr }))}
                  className={`min-w-[34px] min-h-[34px] rounded-lg text-sm font-semibold transition-colors ${
                    form.currencySymbol === curr
                      ? 'bg-[#3EA6FF] text-[#0F0F0F]'
                      : 'text-[#AAAAAA] hover:text-white'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={form.estimatedRevenue}
              onChange={(e) => setForm((prev) => ({ ...prev, estimatedRevenue: e.target.value }))}
              placeholder="e.g. 42.80 or 1,42,850"
              className="flex-1 min-w-0 min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] text-[#AAAAAA] mb-1">Revenue Delta</label>
              <input
                type="text"
                value={form.revenueDelta}
                onChange={(e) => setForm((prev) => ({ ...prev, revenueDelta: e.target.value }))}
                placeholder="+8%"
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#121212] border border-white/10 text-xs text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#AAAAAA] mb-1">RPM</label>
              <input
                type="text"
                value={form.rpm}
                onChange={(e) => setForm((prev) => ({ ...prev, rpm: e.target.value }))}
                placeholder="2.85"
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#121212] border border-white/10 text-xs text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#AAAAAA] mb-1">CPM</label>
              <input
                type="text"
                value={form.cpm}
                onChange={(e) => setForm((prev) => ({ ...prev, cpm: e.target.value }))}
                placeholder="4.90"
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#121212] border border-white/10 text-xs text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
              />
            </div>
          </div>
        </div>

        {/* Realtime 48h & Chart Curve */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
              Realtime 48h Views
            </label>
            <input
              type="text"
              value={form.realtime48hViews}
              onChange={(e) => setForm((prev) => ({ ...prev, realtime48hViews: e.target.value }))}
              placeholder="e.g. 184 or 312.4K"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
              Analytics Graph Shape
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => applyCurvePreset('rising')}
                className="min-h-[44px] px-2 rounded-xl bg-[#242424] hover:bg-[#2E2E2E] text-xs font-medium text-white transition-colors"
              >
                Rising
              </button>
              <button
                type="button"
                onClick={() => applyCurvePreset('viralSpike')}
                className="min-h-[44px] px-2 rounded-xl bg-[#242424] hover:bg-[#2E2E2E] text-xs font-medium text-white transition-colors"
              >
                Viral
              </button>
              <button
                type="button"
                onClick={() => applyCurvePreset('steady')}
                className="min-h-[44px] px-2 rounded-xl bg-[#242424] hover:bg-[#2E2E2E] text-xs font-medium text-white transition-colors"
              >
                Steady
              </button>
            </div>
          </div>
        </div>
      </form>
    </EditorSheet>
  );
};

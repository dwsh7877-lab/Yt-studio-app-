import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { EarnData } from '../types/studio';
import { EditorSheet } from './EditorSheet';

interface EarnEditorSheetProps {
  open: boolean;
  onClose: () => void;
  earn: EarnData;
  currencySymbol: string;
  onSave: (updated: EarnData) => void;
}

export const EarnEditorSheet: React.FC<EarnEditorSheetProps> = ({
  open,
  onClose,
  earn,
  currencySymbol,
  onSave,
}) => {
  const [form, setForm] = useState<EarnData>(earn);

  useEffect(() => {
    if (open) setForm(earn);
  }, [open, earn]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  const addMonthRow = () => {
    setForm((prev) => ({
      ...prev,
      monthlyBreakdown: [
        { id: `m-${Date.now()}`, month: 'New Month', amount: '0.00' },
        ...prev.monthlyBreakdown,
      ],
    }));
  };

  return (
    <EditorSheet
      open={open}
      onClose={onClose}
      title="Edit Monetization & Payouts"
      subtitle="Customize partner status, next payout, milestones, and monthly earnings"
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
            form="earn-editor-form"
            className="min-h-[44px] px-5 rounded-xl text-sm font-semibold bg-white text-[#0F0F0F] hover:bg-white/90 transition-colors"
          >
            Save Earnings
          </button>
        </>
      }
    >
      <form id="earn-editor-form" onSubmit={handleSubmit} className="space-y-4">
        {/* Status */}
        <div>
          <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
            Partner Program Status
          </label>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#121212] border border-white/15 rounded-xl">
            {(['Active Partner', 'Eligible', 'Growing'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, monetizationStatus: status }))}
                className={`min-h-[38px] px-2 rounded-lg text-xs font-medium transition-colors ${
                  form.monetizationStatus === status
                    ? 'bg-[#2E2E2E] text-white'
                    : 'text-[#AAAAAA] hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Next Payout */}
        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
              Next Payout ({currencySymbol})
            </label>
            <input
              type="text"
              value={form.nextPayoutAmount}
              onChange={(e) => setForm((prev) => ({ ...prev, nextPayoutAmount: e.target.value }))}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
              Payout Date
            </label>
            <input
              type="text"
              value={form.nextPayoutDate}
              onChange={(e) => setForm((prev) => ({ ...prev, nextPayoutDate: e.target.value }))}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
        </div>

        {/* Earnings Progress Card (Monetized) */}
        <div className="p-3.5 rounded-2xl bg-[#242424] space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">Earnings Progress Bar</span>
            <span className="text-[#3EA6FF] font-semibold tabular-nums">
              {form.earningsProgress ?? 43}%
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
            <div>
              <label className="block text-[11px] text-[#AAAAAA] mb-1">
                Threshold ({currencySymbol})
              </label>
              <input
                type="text"
                value={form.paymentThreshold ?? '100.00'}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, paymentThreshold: e.target.value }))
                }
                placeholder="100.00"
                className="w-full min-h-[38px] px-3 rounded-lg bg-[#121212] border border-white/10 text-xs text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#AAAAAA] mb-1">Bar Fill %</label>
              <input
                type="range"
                min={0}
                max={100}
                value={form.earningsProgress ?? 43}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, earningsProgress: Number(e.target.value) }))
                }
                className="w-full accent-[#3EA6FF]"
              />
            </div>
          </div>
        </div>

        {/* Eligibility Milestones */}
        <div className="p-3.5 rounded-2xl bg-[#242424] space-y-3">
          <p className="text-xs font-semibold text-white">Eligibility Progress Bars</p>

          <div className="grid grid-cols-2 gap-2.5 items-center">
            <input
              type="text"
              value={form.subscribersGoalText}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, subscribersGoalText: e.target.value }))
              }
              placeholder="1,000 / 1,000"
              className="min-h-[38px] px-3 rounded-lg bg-[#121212] border border-white/10 text-xs text-white tabular-nums"
            />
            <input
              type="range"
              min={0}
              max={100}
              value={form.subscribersProgress}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, subscribersProgress: Number(e.target.value) }))
              }
              className="accent-[#3EA6FF]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 items-center">
            <input
              type="text"
              value={form.watchHoursGoalText}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, watchHoursGoalText: e.target.value }))
              }
              placeholder="4,000 / 4,000"
              className="min-h-[38px] px-3 rounded-lg bg-[#121212] border border-white/10 text-xs text-white tabular-nums"
            />
            <input
              type="range"
              min={0}
              max={100}
              value={form.watchHoursProgress}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, watchHoursProgress: Number(e.target.value) }))
              }
              className="accent-[#3EA6FF]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 items-center">
            <input
              type="text"
              value={form.shortsViewsGoalText}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, shortsViewsGoalText: e.target.value }))
              }
              placeholder="10M / 10M"
              className="min-h-[38px] px-3 rounded-lg bg-[#121212] border border-white/10 text-xs text-white tabular-nums"
            />
            <input
              type="range"
              min={0}
              max={100}
              value={form.shortsProgress}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, shortsProgress: Number(e.target.value) }))
              }
              className="accent-[#3EA6FF]"
            />
          </div>
        </div>

        {/* Monthly Breakdown */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#CCCCCC]">Monthly Earnings History</label>
            <button
              type="button"
              onClick={addMonthRow}
              className="min-h-[34px] px-3 rounded-lg bg-[#242424] hover:bg-[#2E2E2E] text-xs font-medium text-[#3EA6FF] flex items-center gap-1"
            >
              <Plus size={13} />
              <span>Add Month</span>
            </button>
          </div>
          <div className="space-y-2">
            {form.monthlyBreakdown.map((row) => (
              <div key={row.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={row.month}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      monthlyBreakdown: prev.monthlyBreakdown.map((m) =>
                        m.id === row.id ? { ...m, month: e.target.value } : m
                      ),
                    }))
                  }
                  className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#121212] border border-white/10 text-xs text-white"
                />
                <input
                  type="text"
                  value={row.amount}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      monthlyBreakdown: prev.monthlyBreakdown.map((m) =>
                        m.id === row.id ? { ...m, amount: e.target.value } : m
                      ),
                    }))
                  }
                  className="w-28 min-h-[40px] px-3 rounded-xl bg-[#121212] border border-white/10 text-xs font-bold text-white tabular-nums"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      monthlyBreakdown: prev.monthlyBreakdown.filter((m) => m.id !== row.id),
                    }))
                  }
                  aria-label="Remove month"
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-[#242424] hover:bg-[#FF6B6B]/15 text-[#AAAAAA] hover:text-[#FF6B6B] flex items-center justify-center"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </form>
    </EditorSheet>
  );
};

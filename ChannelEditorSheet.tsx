import React, { useState, useEffect, useRef } from 'react';
import { Upload, Trash2, RotateCcw } from 'lucide-react';
import { ChannelProfile } from '../types/studio';
import { AVATAR_COLOR_PRESETS, readImageAsDataUrl } from '../data/defaultStudio';
import { ChannelAvatar } from './StudioIcons';
import { EditorSheet } from './EditorSheet';

interface ChannelEditorSheetProps {
  open: boolean;
  onClose: () => void;
  channel: ChannelProfile;
  onSave: (updated: ChannelProfile) => void;
  onApplyPreset: (preset: 'starter' | 'viral') => void;
}

export const ChannelEditorSheet: React.FC<ChannelEditorSheetProps> = ({
  open,
  onClose,
  channel,
  onSave,
  onApplyPreset,
}) => {
  const [form, setForm] = useState<ChannelProfile>(channel);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setForm(channel);
      setUploadError('');
    }
  }, [open, channel]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadError('');
      const dataUrl = await readImageAsDataUrl(file, 400);
      setForm((prev) => ({ ...prev, logoUrl: dataUrl }));
    } catch {
      setUploadError('Could not load this image file. Try PNG or JPG.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      name: form.name.trim() || 'My Channel',
      avatarText: (form.avatarText || form.name || 'C').trim().charAt(0).toUpperCase(),
      subscribers: form.subscribers.trim() || '0',
      subscribersLabel: form.subscribersLabel.trim() || 'Total subscribers',
    });
    onClose();
  };

  return (
    <EditorSheet
      open={open}
      onClose={onClose}
      title="Edit Channel & Logo"
      subtitle="Customize channel identity, avatar photo, and subscriber count"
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
            form="channel-editor-form"
            className="min-h-[44px] px-5 rounded-xl text-sm font-semibold bg-white text-[#0F0F0F] hover:bg-white/90 transition-colors"
          >
            Save Changes
          </button>
        </>
      }
    >
      <form id="channel-editor-form" onSubmit={handleSubmit} className="space-y-5">
        {/* Live Logo Preview + Upload */}
        <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-[#242424] border border-white/[0.06]">
          <ChannelAvatar
            name={form.name}
            avatarText={form.avatarText}
            avatarBgColor={form.avatarBgColor}
            logoUrl={form.logoUrl}
            sizeClass="w-16 h-16"
            textSizeClass="text-2xl"
          />

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#3EA6FF] text-[#0F0F0F] hover:bg-[#65B8FF] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Upload size={14} />
                <span>Upload Logo</span>
              </button>

              {form.logoUrl && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, logoUrl: '' }))}
                  className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              )}
            </div>
            {uploadError ? (
              <p className="text-xs text-[#FF6B6B]">{uploadError}</p>
            ) : (
              <p className="text-xs text-[#AAAAAA]">
                Upload any channel image or customize the letter badge below.
              </p>
            )}
          </div>
        </div>

        {/* Channel Type: Non-Monetized vs Monetized */}
        <div>
          <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
            Channel Type
          </label>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#121212] border border-white/15 rounded-xl">
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, isMonetized: false }))}
              className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                !form.isMonetized
                  ? 'bg-white text-[#0F0F0F]'
                  : 'text-[#AAAAAA] hover:text-white'
              }`}
            >
              Non-Monetized
            </button>
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, isMonetized: true }))}
              className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                form.isMonetized
                  ? 'bg-[#2BA640] text-white'
                  : 'text-[#AAAAAA] hover:text-white'
              }`}
            >
              $ Monetized
            </button>
          </div>
        </div>

        {/* Channel Name & Handle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
              Channel Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  name: e.target.value,
                  avatarText: e.target.value ? e.target.value.charAt(0).toUpperCase() : prev.avatarText,
                }))
              }
              placeholder="e.g. Parthk"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white placeholder-[#717171] focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
              Channel Handle
            </label>
            <input
              type="text"
              value={form.handle}
              onChange={(e) => setForm((prev) => ({ ...prev, handle: e.target.value }))}
              placeholder="e.g. @parthk"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white placeholder-[#717171] focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
        </div>

        {/* Subscribers & Sublabel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
              Subscribers Count
            </label>
            <input
              type="text"
              value={form.subscribers}
              onChange={(e) => setForm((prev) => ({ ...prev, subscribers: e.target.value }))}
              placeholder="e.g. 4 or 125K or 1.2M"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white tabular-nums placeholder-[#717171] focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
              Subscribers Caption
            </label>
            <input
              type="text"
              value={form.subscribersLabel}
              onChange={(e) => setForm((prev) => ({ ...prev, subscribersLabel: e.target.value }))}
              placeholder="Total subscribers"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white placeholder-[#717171] focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
        </div>

        {/* Fallback Letter & Color Picker */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#CCCCCC]">
              Badge Initial & Color
            </label>
            <input
              type="text"
              maxLength={2}
              value={form.avatarText}
              onChange={(e) => setForm((prev) => ({ ...prev, avatarText: e.target.value.toUpperCase() }))}
              className="w-16 min-h-[36px] px-2 text-center rounded-lg bg-[#121212] border border-white/15 text-sm font-bold text-white focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {AVATAR_COLOR_PRESETS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, avatarBgColor: color }))}
                aria-label={`Select color ${color}`}
                className={`w-9 h-9 rounded-full border-2 transition-transform ${
                  form.avatarBgColor === color ? 'border-white scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
            <label className="min-h-[36px] px-3 rounded-lg bg-[#242424] border border-white/10 text-xs text-[#CCCCCC] flex items-center gap-2 cursor-pointer">
              <span>Custom</span>
              <input
                type="color"
                value={form.avatarBgColor}
                onChange={(e) => setForm((prev) => ({ ...prev, avatarBgColor: e.target.value }))}
                className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Quick Templates */}
        <div className="pt-2 border-t border-white/[0.08]">
          <p className="text-xs font-medium text-[#AAAAAA] mb-2.5">Quick Channel Templates</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onApplyPreset('starter');
                onClose();
              }}
              className="min-h-[44px] px-3 rounded-xl bg-[#242424] hover:bg-[#2E2E2E] text-xs font-medium text-white flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw size={14} />
              <span>Reset to Starter</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyPreset('viral');
                onClose();
              }}
              className="min-h-[44px] px-3 rounded-xl bg-[#242424] hover:bg-[#2E2E2E] text-xs font-medium text-[#3EA6FF] flex items-center justify-center transition-colors"
            >
              Load Pro Channel Sample
            </button>
          </div>
        </div>
      </form>
    </EditorSheet>
  );
};

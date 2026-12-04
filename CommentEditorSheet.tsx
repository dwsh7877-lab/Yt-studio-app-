import React, { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { CommentItem } from '../types/studio';
import { AVATAR_COLOR_PRESETS } from '../data/defaultStudio';
import { EditorSheet } from './EditorSheet';

interface CommentEditorSheetProps {
  open: boolean;
  onClose: () => void;
  comment: CommentItem | null;
  videoTitles: string[];
  onSave: (comment: CommentItem, isNew: boolean) => void;
  onDelete?: (id: string) => void;
}

const createEmptyComment = (defaultVideoTitle: string): CommentItem => ({
  id: `cmt-${Date.now()}`,
  authorName: 'New Viewer',
  authorInitial: 'N',
  authorColor: AVATAR_COLOR_PRESETS[2],
  videoTitle: defaultVideoTitle || 'Latest Video',
  text: 'Great video! Keep going!',
  timeAgo: '10 minutes ago',
  likes: '1',
  hearted: false,
  replyText: '',
});

export const CommentEditorSheet: React.FC<CommentEditorSheetProps> = ({
  open,
  onClose,
  comment,
  videoTitles,
  onSave,
  onDelete,
}) => {
  const isNew = comment === null;
  const [form, setForm] = useState<CommentItem>(createEmptyComment(videoTitles[0] || ''));

  useEffect(() => {
    if (open) {
      setForm(comment ? { ...comment } : createEmptyComment(videoTitles[0] || ''));
    }
  }, [open, comment, videoTitles]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        ...form,
        authorName: form.authorName.trim() || 'Viewer',
        authorInitial: (form.authorInitial || form.authorName || 'V').charAt(0).toUpperCase(),
        text: form.text.trim() || 'Nice!',
      },
      isNew
    );
    onClose();
  };

  return (
    <EditorSheet
      open={open}
      onClose={onClose}
      title={isNew ? 'Add Custom Comment' : 'Edit Comment'}
      subtitle="Customize commenter name, message, likes, heart, and creator reply"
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
              form="comment-editor-form"
              className="min-h-[44px] px-5 rounded-xl text-sm font-semibold bg-white text-[#0F0F0F] hover:bg-white/90 transition-colors"
            >
              {isNew ? 'Add Comment' : 'Save Comment'}
            </button>
          </div>
        </div>
      }
    >
      <form id="comment-editor-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
              Commenter Name
            </label>
            <input
              type="text"
              value={form.authorName}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  authorName: e.target.value,
                  authorInitial: e.target.value
                    ? e.target.value.charAt(0).toUpperCase()
                    : prev.authorInitial,
                }))
              }
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
              Time Ago
            </label>
            <input
              type="text"
              value={form.timeAgo}
              onChange={(e) => setForm((prev) => ({ ...prev, timeAgo: e.target.value }))}
              placeholder="e.g. 2 hours ago"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
            On Video
          </label>
          <input
            type="text"
            list="studio-video-titles"
            value={form.videoTitle}
            onChange={(e) => setForm((prev) => ({ ...prev, videoTitle: e.target.value }))}
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3EA6FF]"
          />
          <datalist id="studio-video-titles">
            {videoTitles.map((t, idx) => (
              <option key={idx} value={t} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
            Comment Text
          </label>
          <textarea
            rows={3}
            value={form.text}
            onChange={(e) => setForm((prev) => ({ ...prev, text: e.target.value }))}
            className="w-full p-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3EA6FF]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3.5 items-end">
          <div>
            <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
              Comment Likes
            </label>
            <input
              type="text"
              value={form.likes}
              onChange={(e) => setForm((prev) => ({ ...prev, likes: e.target.value }))}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white tabular-nums focus:outline-none focus:border-[#3EA6FF]"
            />
          </div>

          <label className="min-h-[44px] px-3.5 rounded-xl bg-[#242424] flex items-center gap-2.5 text-sm text-white cursor-pointer">
            <input
              type="checkbox"
              checked={form.hearted}
              onChange={(e) => setForm((prev) => ({ ...prev, hearted: e.target.checked }))}
              className="w-4 h-4 accent-[#FF0000]"
            />
            <span>Creator Heart</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#CCCCCC] mb-1.5">
            Creator Reply (optional)
          </label>
          <input
            type="text"
            value={form.replyText}
            onChange={(e) => setForm((prev) => ({ ...prev, replyText: e.target.value }))}
            placeholder="Write your reply as channel owner"
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#121212] border border-white/15 text-sm text-white placeholder-[#717171] focus:outline-none focus:border-[#3EA6FF]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#CCCCCC] mb-2">Avatar Color</label>
          <div className="flex flex-wrap gap-2">
            {AVATAR_COLOR_PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, authorColor: c }))}
                className={`w-8 h-8 rounded-full border-2 ${
                  form.authorColor === c ? 'border-white scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
        </div>
      </form>
    </EditorSheet>
  );
};

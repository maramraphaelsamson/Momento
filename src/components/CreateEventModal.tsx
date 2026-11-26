import React, { useState } from "react";
import { X, Plus, Calendar, MapPin, AlignLeft, Loader2 } from "lucide-react";

interface CreateEventModalProps {
  onClose: () => void;
  onCreate: (eventData: {
    title: string;
    slug: string;
    date: string;
    location: string;
    description: string;
    cover_url: string;
  }) => Promise<void>;
}

export const CreateEventModal: React.FC<CreateEventModalProps> = ({ onClose, onCreate }) => {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsSubmitting(true);

    // Automatic slug generation from title
    const autoSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || `event-${Date.now().toString(36)}`;

    // Automatic stylish default cover
    const defaultCover = "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80";

    try {
      await onCreate({
        title: title.trim(),
        slug: autoSlug,
        date: date.trim() || "Today",
        location: location.trim(),
        description: description.trim(),
        cover_url: defaultCover,
      });
      onClose();
    } catch (err) {
      console.error("Create event error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-white">
          <div>
            <span className="text-[10px] font-bold tracking-[0.15em] text-[#B47D49] uppercase">
              NEW EVENT ALBUM
            </span>
            <h3 className="font-serif-heading text-2xl font-normal text-slate-950 tracking-tight">
              Create Event Album
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAF9F6]">
          {/* Event Title */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-900">
              Event Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Annual Church Conference, Graduation 2026, Wedding"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white border border-slate-300 focus:border-[#B47D49] rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs transition"
            />
          </div>

          {/* Date & Location Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-900 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#B47D49]" />
                <span>Date (Optional)</span>
              </label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="e.g. October 12-14, 2026"
                className="w-full bg-white border border-slate-300 focus:border-[#B47D49] rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-900 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#B47D49]" />
                <span>Location (Optional)</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Grace Cathedral / Ballroom"
                className="w-full bg-white border border-slate-300 focus:border-[#B47D49] rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-900 flex items-center gap-1">
              <AlignLeft className="w-3.5 h-3.5 text-[#B47D49]" />
              <span>Description / Welcome Note (Optional)</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A short welcome note for attendees viewing this gallery..."
              className="w-full bg-white border border-slate-300 focus:border-[#B47D49] rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs resize-none"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-3">
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full text-xs font-bold bg-slate-950 hover:bg-slate-800 text-white transition disabled:opacity-40 shadow-md cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Album...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Create Album</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

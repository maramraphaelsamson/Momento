import React, { useState } from "react";
import {
  Plus,
  Upload,
  Share2,
  Trash2,
  Calendar,
  MapPin,
  Camera,
  Users,
  ExternalLink,
  Layers,
} from "lucide-react";
import { EventItem } from "../types";
import { ConfirmModal } from "./ConfirmModal";

interface PhotographerDashboardProps {
  events: EventItem[];
  currentEvent: EventItem | null;
  onSelectEvent: (event: EventItem) => void;
  onOpenCreateEvent: () => void;
  onOpenUploadModal: () => void;
  onOpenShareModal: (event: EventItem) => void;
  onDeleteEvent: (eventId: string) => void;
  onViewAsAttendee: (event: EventItem) => void;
}

export const PhotographerDashboard: React.FC<PhotographerDashboardProps> = ({
  events,
  currentEvent,
  onSelectEvent,
  onOpenCreateEvent,
  onOpenUploadModal,
  onOpenShareModal,
  onDeleteEvent,
  onViewAsAttendee,
}) => {
  const [eventToDelete, setEventToDelete] = useState<EventItem | null>(null);

  const totalPhotosAllEvents = events.reduce((sum, e) => sum + (e.total_photos || 0), 0);
  const totalFacesAllEvents = events.reduce((sum, e) => sum + (e.detected_faces_count || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* Header Studio Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <div className="text-[11px] font-bold tracking-[0.15em] text-[#B47D49] uppercase">
            PHOTOGRAPHER STUDIO
          </div>
          <h1 className="font-serif-heading text-3xl sm:text-4xl text-slate-950 font-normal">
            Live Album Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Upload high-resolution event albums, generate QR codes, and provide instant attendee face matching.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenCreateEvent}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-slate-950 hover:bg-slate-800 text-white shadow-md transition cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Create New Event</span>
          </button>
        </div>
      </div>

      {/* Metric Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B47D49]">Total Albums</span>
            <Layers className="w-4 h-4 text-[#B47D49]" />
          </div>
          <div className="font-serif-heading text-3xl sm:text-4xl font-normal text-slate-950">
            {events.length}
          </div>
          <div className="text-xs text-slate-500">Active event collections</div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B47D49]">Photographs Indexed</span>
            <Camera className="w-4 h-4 text-[#B47D49]" />
          </div>
          <div className="font-serif-heading text-3xl sm:text-4xl font-normal text-slate-950">
            {totalPhotosAllEvents.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500">{totalFacesAllEvents.toLocaleString()} detected faces indexed</div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B47D49]">Guest Access</span>
            <Users className="w-4 h-4 text-[#B47D49]" />
          </div>
          <div className="font-serif-heading text-3xl sm:text-4xl font-normal text-slate-950">
            Zero-Login
          </div>
          <div className="text-xs text-slate-500">Instant web link and QR code access</div>
        </div>
      </div>

      {/* Events Table / Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-serif-heading text-xl font-normal text-slate-950">
            Your Event Collections
          </h3>
          <span className="text-xs text-slate-500 font-medium">
            {events.length} total {events.length === 1 ? "event" : "events"}
          </span>
        </div>

        {events.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#FAF9F6] border border-slate-200 text-[#B47D49] flex items-center justify-center mx-auto shadow-inner">
              <Camera className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif-heading text-xl text-slate-950 font-normal">No events yet</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Create your first event collection, upload photographs, and share the link with guests.
              </p>
            </div>
            <button
              onClick={onOpenCreateEvent}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold bg-slate-950 hover:bg-slate-800 text-white transition shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Event</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-slate-50/70 transition"
              >
                {/* Event Info */}
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200 shadow-xs">
                    <img
                      src={ev.cover_url || "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=300&q=80"}
                      alt={ev.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-1 min-w-0">
                    <h4 className="font-serif-heading text-lg font-medium text-slate-950 truncate">
                      {ev.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      {ev.date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#B47D49]" />
                          <span>{ev.date}</span>
                        </span>
                      )}
                      {ev.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#B47D49]" />
                          <span>{ev.location}</span>
                        </span>
                      )}
                      <span className="text-[#B47D49] font-bold">
                        {ev.total_photos || 0} photos ({ev.detected_faces_count || 0} faces)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => onViewAsAttendee(ev)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-slate-950 hover:bg-slate-800 text-white transition shadow-xs cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Guest Gallery</span>
                  </button>

                  <button
                    onClick={() => {
                      onSelectEvent(ev);
                      onOpenUploadModal();
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 transition shadow-2xs cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#B47D49]" />
                    <span>Upload Photos</span>
                  </button>

                  <button
                    onClick={() => onOpenShareModal(ev)}
                    className="p-2 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                    title="Share guest link or QR code"
                  >
                    <Share2 className="w-4 h-4 text-[#B47D49]" />
                  </button>

                  <button
                    onClick={() => setEventToDelete(ev)}
                    className="p-2 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    title="Delete event collection"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!eventToDelete}
        title="Delete Event Collection"
        message={`Are you sure you want to permanently delete "${eventToDelete?.title}"? All photographs and biometric face records associated with this event will be removed.`}
        confirmLabel="Delete Collection"
        isDestructive={true}
        onConfirm={() => {
          if (eventToDelete) {
            onDeleteEvent(eventToDelete.id);
            setEventToDelete(null);
          }
        }}
        onCancel={() => setEventToDelete(null)}
      />
    </div>
  );
};

import React, { useState } from "react";
import {
  Search,
  Users,
  User,
  Calendar,
  MapPin,
  Camera,
  Grid3X3,
  LayoutGrid,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { EventItem, PhotoItem } from "../types";
import { ConfirmModal } from "./ConfirmModal";

interface AttendeeGalleryProps {
  event: EventItem;
  onOpenPhotoLightbox: (photo: PhotoItem, index: number) => void;
  onOpenFacePicker: (photo: PhotoItem) => void;
  onOpenSelfieSearch: () => void;
  onOpenShareModal: () => void;
  onDeletePhoto?: (photo: PhotoItem) => void;
}

export const AttendeeGallery: React.FC<AttendeeGalleryProps> = ({
  event,
  onOpenPhotoLightbox,
  onOpenFacePicker,
  onOpenSelfieSearch,
  onOpenShareModal,
  onDeletePhoto,
}) => {
  const [filterType, setFilterType] = useState<"all" | "group" | "single">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [gridDensity, setGridDensity] = useState<"compact" | "spacious">("spacious");
  const [photoToDelete, setPhotoToDelete] = useState<PhotoItem | null>(null);

  const photos = event.photos || [];

  // Filter photos
  const filteredPhotos = photos.filter((p) => {
    const facesCount = (p.faces || []).length;
    if (filterType === "group" && facesCount <= 1) return false;
    if (filterType === "single" && facesCount > 1) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchFilename = p.filename.toLowerCase().includes(q);
      const matchFaces = (p.faces || []).some((f) => f.label.toLowerCase().includes(q));
      if (!matchFilename && !matchFaces) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* Event Header Banner (Warm Editorial Styling) */}
      <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/80 shadow-sm p-6 sm:p-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold tracking-[0.15em] text-[#B47D49] uppercase">
                EVENT GALLERY
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-xs font-semibold text-slate-500">
                {event.total_photos || photos.length} Photographs
              </span>
            </div>

            <h1 className="font-serif-heading text-3xl sm:text-4xl md:text-5xl font-normal text-slate-950 tracking-tight leading-tight">
              {event.title}
            </h1>

            {event.description && (
              <p className="text-sm text-slate-600 font-normal leading-relaxed">
                {event.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 pt-1">
              {event.date && (
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#B47D49]" />
                  <span>{event.date}</span>
                </div>
              )}
              {event.location && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#B47D49]" />
                  <span>{event.location}</span>
                </div>
              )}
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenSelfieSearch}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-slate-950 hover:bg-slate-800 text-white transition shadow-sm cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#B47D49]" />
              <span>Find by Selfie</span>
            </button>

            <button
              onClick={onOpenShareModal}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 transition shadow-2xs cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-[#B47D49]" />
              <span>Share Event Link</span>
            </button>
          </div>
        </div>
      </div>

      {/* How To Find Photos Helper Card */}
      <div className="rounded-2xl bg-slate-950 text-white p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#B47D49] flex-shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Looking for your photos?
            </h3>
            <p className="text-xs text-slate-300">
              Take a quick selfie or tap any picture you appear in to automatically gather all your moments from this event.
            </p>
          </div>
        </div>

        <button
          onClick={onOpenSelfieSearch}
          className="flex-shrink-0 px-4 py-2.5 rounded-xl bg-[#B47D49] hover:bg-[#a06d3e] text-white font-bold text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Search by Selfie</span>
        </button>
      </div>

      {/* Filter and Search Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search photos or attendee names..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 focus:border-[#B47D49] focus:bg-white rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none transition"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setFilterType("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              filterType === "all"
                ? "bg-slate-950 text-white shadow-xs"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            All Photos ({photos.length})
          </button>
          <button
            onClick={() => setFilterType("group")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              filterType === "group"
                ? "bg-slate-950 text-white shadow-xs"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Group Photos</span>
          </button>
          <button
            onClick={() => setFilterType("single")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              filterType === "single"
                ? "bg-slate-950 text-white shadow-xs"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Portraits</span>
          </button>
        </div>

        {/* Density Toggle */}
        <div className="hidden md:flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setGridDensity("spacious")}
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              gridDensity === "spacious"
                ? "bg-white text-slate-950 shadow-2xs border border-slate-200"
                : "text-slate-400 hover:text-slate-700"
            }`}
            title="Spacious grid"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setGridDensity("compact")}
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              gridDensity === "compact"
                ? "bg-white text-slate-950 shadow-2xs border border-slate-200"
                : "text-slate-400 hover:text-slate-700"
            }`}
            title="Compact grid"
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Photos Gallery Grid */}
      {filteredPhotos.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3 shadow-xs">
          <Camera className="w-10 h-10 mx-auto text-slate-300" />
          <h4 className="text-base font-bold text-slate-900">No Photographs Found</h4>
          <p className="text-xs text-slate-500">
            No photos matched your current filter or search criteria.
          </p>
        </div>
      ) : (
        <div
          className={`grid gap-4 ${
            gridDensity === "spacious"
              ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
              : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          }`}
        >
          {filteredPhotos.map((photo, index) => {
            const faces = photo.faces || [];
            return (
              <div
                key={photo.id}
                className="group relative rounded-3xl overflow-hidden bg-white border border-slate-200/80 hover:border-[#B47D49]/60 transition-all duration-300 shadow-2xs hover:shadow-lg flex flex-col"
              >
                {/* Photo Thumbnail */}
                <div
                  onClick={() => onOpenPhotoLightbox(photo, index)}
                  className="aspect-[4/3] bg-slate-100 cursor-pointer overflow-hidden relative"
                >
                  <img
                    src={photo.url}
                    alt={photo.filename}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Faces count tag */}
                  {faces.length > 0 && (
                    <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/95 backdrop-blur-xs text-slate-900 border border-slate-200 flex items-center gap-1 shadow-xs">
                      <Users className="w-3 h-3 text-[#B47D49]" />
                      <span>{faces.length} {faces.length === 1 ? "person" : "people"}</span>
                    </div>
                  )}

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-3.5 py-1.5 rounded-full bg-white text-slate-950 text-xs font-bold shadow-md">
                      View Moment
                    </span>
                  </div>
                </div>

                {/* Bottom Quick Action: "Find Me" & Delete */}
                <div className="p-3 bg-white flex items-center justify-between gap-2 border-t border-slate-100">
                  <span className="text-[11px] font-medium text-slate-500 truncate max-w-[90px]">
                    {photo.filename.replace(/^DSC_|^WED_|^photo-/, "")}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {onDeletePhoto && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setPhotoToDelete(photo);
                        }}
                        className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Delete photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => onOpenFacePicker(photo)}
                      className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#FAF9F6] hover:bg-slate-950 text-slate-900 hover:text-white border border-slate-200 hover:border-slate-950 transition flex items-center gap-1 shadow-2xs cursor-pointer"
                      title="Find more photos of you from this picture"
                    >
                      <span>Find Me</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {onDeletePhoto && (
        <ConfirmModal
          isOpen={!!photoToDelete}
          title="Delete Photograph"
          message={`Are you sure you want to delete "${photoToDelete?.filename}"? This photo and its indexed faces will be removed from the event.`}
          confirmLabel="Delete Photo"
          isDestructive={true}
          onConfirm={() => {
            if (photoToDelete) {
              onDeletePhoto(photoToDelete);
              setPhotoToDelete(null);
            }
          }}
          onCancel={() => setPhotoToDelete(null)}
        />
      )}
    </div>
  );
};

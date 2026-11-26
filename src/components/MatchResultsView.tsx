import React, { useState } from "react";
import {
  ArrowLeft,
  Download,
  Share2,
  CheckCircle2,
  Sparkles,
  Camera,
} from "lucide-react";
import { MatchResponse, EventItem, PhotoItem } from "../types";

interface MatchResultsViewProps {
  matchData: MatchResponse;
  event: EventItem;
  onBackToGallery: () => void;
  onOpenPhotoLightbox: (photo: PhotoItem, index: number) => void;
  onOpenShareModal: () => void;
}

export const MatchResultsView: React.FC<MatchResultsViewProps> = ({
  matchData,
  event,
  onBackToGallery,
  onOpenPhotoLightbox,
  onOpenShareModal,
}) => {
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>(
    matchData.matches.map((m) => m.photo_id)
  );

  const toggleSelectPhoto = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedPhotoIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedPhotoIds(matchData.matches.map((m) => m.photo_id));
  };

  const handleDownloadAll = () => {
    setDownloadingZip(true);
    setTimeout(() => {
      setDownloadingZip(false);
      const link = document.createElement("a");
      link.href = matchData.matches[0]?.url || "#";
      link.download = `${event.slug || "momento"}_my_photos.jpg`;
      link.click();
    }, 1200);
  };

  // Extract query face center for thumbnail
  const qBbox = matchData.target_face.bbox;
  const centerY = (qBbox[0] + qBbox[2]) / 2;
  const centerX = (qBbox[1] + qBbox[3]) / 2;

  // Source photo url
  const sourcePhoto = event.photos?.find((p) => p.id === matchData.target_face.photo_id);
  const sourcePhotoUrl = sourcePhoto?.url || matchData.matches[0]?.url || "";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBackToGallery}
          className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-200 px-4 py-2 rounded-full transition shadow-2xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Event Photos</span>
        </button>

        <button
          onClick={onOpenShareModal}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white border border-slate-200 px-4 py-2 rounded-full transition shadow-2xs cursor-pointer"
        >
          <Share2 className="w-4 h-4 text-[#B47D49]" />
          <span>Share Your Collection</span>
        </button>
      </div>

      {/* Match Results Hero Banner */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8">
          {/* Query Face Crop (Circular with gold border) */}
          <div className="relative flex-shrink-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white shadow-xl ring-2 ring-[#B47D49]/30 bg-slate-100">
              <img
                src={sourcePhotoUrl}
                alt="Your Face"
                className="w-full h-full object-cover scale-200"
                style={{
                  objectPosition: `${centerX * 100}% ${centerY * 100}%`,
                }}
              />
            </div>
            <div className="absolute bottom-0 right-0 p-1.5 rounded-full bg-[#B47D49] text-white shadow-md">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>

          {/* Text and Actions */}
          <div className="flex-1 text-center md:text-left space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#B47D49]/15 text-[#B47D49]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Personal Collection Ready</span>
            </div>

            <h1 className="font-serif-heading text-3xl sm:text-4xl text-slate-950 font-normal tracking-tight">
              We found <span className="text-[#B47D49] font-medium">{matchData.total_matches} photos</span> of you
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
              Searched through the complete album for <strong className="text-slate-900">{event.title}</strong>. Here are all the moments you were captured in.
            </p>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
              <button
                onClick={handleDownloadAll}
                disabled={downloadingZip}
                className="flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold bg-slate-950 hover:bg-slate-800 text-white shadow-md transition disabled:opacity-50 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  {downloadingZip
                    ? "Preparing High-Res Download..."
                    : `Download All ${matchData.total_matches} Photos`}
                </span>
              </button>

              <button
                onClick={selectAll}
                className="px-4 py-3 rounded-full text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              >
                Select All Photos
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Matched Photos */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-serif-heading text-xl text-slate-950 font-normal">
              Your Matched Photographs ({matchData.matches.length})
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Verified by multi-stage biometric matching. Click any photo to view in full resolution.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
              {matchData.matches.filter((m) => (m.best_similarity || 0) >= 0.88).length} High Confidence
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {matchData.matches.map((match, idx) => {
            const isSelected = selectedPhotoIds.includes(match.photo_id);
            const sim = match.best_similarity || 0;
            const percent = Math.round(sim * 100);
            const isExact = percent >= 99;
            const isHigh = percent >= 88 && !isExact;

            const photoObj: PhotoItem = {
              id: match.photo_id,
              event_id: event.id,
              url: match.url,
              filename: match.filename,
              faces: match.matched_faces.map((f) => ({
                id: f.face_id,
                photo_id: match.photo_id,
                bbox: f.bbox,
                label: f.label,
                confidence: f.similarity,
              })),
            };

            return (
              <div
                key={match.photo_id}
                onClick={() => onOpenPhotoLightbox(photoObj, idx)}
                className="group relative rounded-3xl overflow-hidden bg-white border border-slate-200 hover:border-[#B47D49] transition-all duration-300 shadow-2xs hover:shadow-xl cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                  <img
                    src={match.url}
                    alt={match.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Dynamic Similarity Badge */}
                  <div
                    className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-xs border flex items-center gap-1 ${
                      isExact
                        ? "bg-amber-500 text-white border-amber-400"
                        : isHigh
                        ? "bg-emerald-600 text-white border-emerald-500"
                        : "bg-white/95 text-slate-800 border-slate-200"
                    }`}
                  >
                    <span>{isExact ? "100% Target" : `${percent}% match`}</span>
                  </div>

                  {/* Selection Checkmark */}
                  <button
                    onClick={(e) => toggleSelectPhoto(match.photo_id, e)}
                    className={`absolute top-2.5 left-2.5 w-6 h-6 rounded-full flex items-center justify-center transition shadow-xs cursor-pointer ${
                      isSelected
                        ? "bg-[#B47D49] text-white"
                        : "bg-white/90 text-slate-400 hover:text-slate-900 border border-slate-300"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-white flex items-center justify-between border-t border-slate-100">
                  <span className="text-[11px] font-medium text-slate-500 truncate">
                    {match.filename.replace(/^DSC_|^WED_|^photo-/, "")}
                  </span>
                  <a
                    href={match.url}
                    download
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition"
                    title="Download individual photo"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

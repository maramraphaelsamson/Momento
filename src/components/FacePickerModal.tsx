import React, { useState } from "react";
import { X, Search, Check } from "lucide-react";
import { PhotoItem, DetectedFace } from "../types";
import { getBBoxStyles } from "../utils/faceUtils";

interface FacePickerModalProps {
  photo: PhotoItem;
  eventId: string;
  onClose: () => void;
  onSelectFaceAndSearch: (face: DetectedFace, photo: PhotoItem) => void;
  isSearching: boolean;
}

export const FacePickerModal: React.FC<FacePickerModalProps> = ({
  photo,
  onClose,
  onSelectFaceAndSearch,
  isSearching,
}) => {
  const faces = photo.faces || [];
  const [selectedFaceId, setSelectedFaceId] = useState<string>(
    faces.length > 0 ? faces[0].id : ""
  );

  const selectedFace = faces.find((f) => f.id === selectedFaceId);

  const handleConfirmSearch = () => {
    if (selectedFace) {
      onSelectFaceAndSearch(selectedFace, photo);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-white">
          <div>
            <span className="text-[10px] font-bold tracking-[0.15em] text-[#B47D49] uppercase">
              SELECT YOURSELF
            </span>
            <h3 className="font-serif-heading text-2xl font-normal text-slate-950 tracking-tight">
              Which person are you?
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {faces.length > 1
                ? `Choose your face below to gather every moment you appear in:`
                : "Select your face below to discover all matching photos from this event:"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 bg-[#FAF9F6]">
          {/* Main Photo with Interactive Clickable Bounding Boxes */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 mx-auto max-h-72 flex items-center justify-center shadow-inner">
            <img
              src={photo.url}
              alt="Select yourself"
              className="max-h-72 w-auto object-contain select-none"
            />

            {/* Interactive bounding boxes */}
            {faces.map((f, idx) => {
              const isSelected = f.id === selectedFaceId;
              const bboxStyle = getBBoxStyles(f.bbox);

              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFaceId(f.id)}
                  style={{
                    position: "absolute",
                    top: bboxStyle.top,
                    left: bboxStyle.left,
                    width: bboxStyle.width,
                    height: bboxStyle.height,
                  }}
                  className={`border-2 rounded-lg transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "border-[#B47D49] bg-[#B47D49]/20 ring-4 ring-[#B47D49]/30 shadow-lg"
                      : "border-white/90 bg-black/15 hover:border-[#B47D49] hover:bg-[#B47D49]/20"
                  }`}
                >
                  <span
                    className={`absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap shadow-sm transition ${
                      isSelected
                        ? "bg-[#B47D49] text-white"
                        : "bg-slate-900/90 text-white"
                    }`}
                  >
                    {f.label || `Person ${idx + 1}`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Cropped Face Selector Chips */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
              <span>Choose Your Face:</span>
              <span className="text-slate-500 font-normal text-[11px]">
                {faces.length} {faces.length === 1 ? "person detected" : "people detected"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {faces.map((f, idx) => {
                const isSelected = f.id === selectedFaceId;
                const centerY = (f.bbox[0] + f.bbox[2]) / 2;
                const centerX = (f.bbox[1] + f.bbox[3]) / 2;

                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFaceId(f.id)}
                    className={`relative p-3 rounded-2xl border text-left transition-all duration-200 flex flex-col items-center gap-2 cursor-pointer ${
                      isSelected
                        ? "bg-white border-[#B47D49] ring-2 ring-[#B47D49]/30 shadow-md"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {/* Face avatar crop */}
                    <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-md relative bg-slate-200">
                      <img
                        src={photo.url}
                        alt={f.label}
                        className="w-full h-full object-cover scale-200"
                        style={{
                          objectPosition: `${centerX * 100}% ${centerY * 100}%`,
                        }}
                      />
                    </div>

                    <div className="text-center min-w-0 w-full">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {f.label || `Person ${idx + 1}`}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {isSelected ? "Selected" : "Tap to select"}
                      </div>
                    </div>

                    {isSelected && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#B47D49] text-white flex items-center justify-center shadow-2xs">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:px-6 py-4 bg-white border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!selectedFace || isSearching}
            onClick={handleConfirmSearch}
            className="flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold bg-slate-950 hover:bg-slate-800 text-white shadow-md transition disabled:opacity-50 cursor-pointer"
          >
            <Search className="w-4 h-4 stroke-[2.5]" />
            <span>
              {isSearching
                ? "Searching all event albums..."
                : `Find All Photos of ${selectedFace?.label || "Me"}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

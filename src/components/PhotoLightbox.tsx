import React, { useEffect, useState, useRef } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  ScanFace,
  ZoomIn,
  ZoomOut,
  Sparkles,
  User,
  Trash2,
  Move,
  Pencil,
  Check,
  Plus,
  RotateCcw,
} from "lucide-react";
import { PhotoItem, DetectedFace } from "../types";
import { getBBoxStyles } from "../utils/faceUtils";
import { ConfirmModal } from "./ConfirmModal";

interface PhotoLightboxProps {
  photo: PhotoItem;
  photos: PhotoItem[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
  onOpenFacePicker: (photo: PhotoItem) => void;
  onSelectFaceAndSearch: (face: DetectedFace, photo: PhotoItem) => void;
  onDeletePhoto?: (photo: PhotoItem) => void;
  onUpdatePhotoFaces?: (photoId: string, faces: DetectedFace[]) => void;
}

type ResizeHandle = "move" | "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

interface DragState {
  faceId: string;
  handle: ResizeHandle;
  startPointerX: number;
  startPointerY: number;
  initialBBox: [number, number, number, number];
  containerRect: DOMRect;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photo,
  photos,
  currentIndex,
  onClose,
  onNavigate,
  onOpenFacePicker,
  onSelectFaceAndSearch,
  onDeletePhoto,
  onUpdatePhotoFaces,
}) => {
  const [showFaceBoxes, setShowFaceBoxes] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Local state of faces for direct interactive dragging, resizing, and renaming
  const [faces, setFaces] = useState<DetectedFace[]>(photo.faces || []);
  const [activeFaceId, setActiveFaceId] = useState<string | null>(
    photo.faces && photo.faces.length > 0 ? photo.faces[0].id : null
  );

  // Inline editing state for "Find Guest" badge
  const [editingFaceId, setEditingFaceId] = useState<string | null>(null);
  const [editingLabelText, setEditingLabelText] = useState<string>("");
  const editInputRef = useRef<HTMLInputElement>(null);

  // Dragging and resizing reference
  const dragStateRef = useRef<DragState | null>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // Synchronize when photo changes
  useEffect(() => {
    setFaces(photo.faces || []);
    setActiveFaceId(photo.faces && photo.faces.length > 0 ? photo.faces[0].id : null);
    setEditingFaceId(null);
  }, [photo.id, photo.faces]);

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < photos.length - 1;

  // Focus input when editing starts
  useEffect(() => {
    if (editingFaceId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingFaceId]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If user is currently typing in the label input, don't trigger navigation
      if (editingFaceId) {
        if (e.key === "Escape") {
          setEditingFaceId(null);
        } else if (e.key === "Enter") {
          handleSaveLabel(editingFaceId);
        }
        return;
      }

      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onNavigate(currentIndex - 1);
      if (e.key === "ArrowRight" && hasNext) onNavigate(currentIndex + 1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, hasNext, hasPrev, onClose, onNavigate, editingFaceId]);

  // Pointer drag & resize listeners on window for fluid tracking
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag) return;

      const rect = drag.containerRect;
      if (!rect || rect.width === 0 || rect.height === 0) return;

      const deltaX = (e.clientX - drag.startPointerX) / rect.width;
      const deltaY = (e.clientY - drag.startPointerY) / rect.height;

      const [initYmin, initXmin, initYmax, initXmax] = drag.initialBBox;
      const minSize = 0.04; // minimum 4% width/height

      let newYmin = initYmin;
      let newXmin = initXmin;
      let newYmax = initYmax;
      let newXmax = initXmax;

      if (drag.handle === "move") {
        const boxWidth = initXmax - initXmin;
        const boxHeight = initYmax - initYmin;

        newXmin = Math.max(0, Math.min(1 - boxWidth, initXmin + deltaX));
        newYmin = Math.max(0, Math.min(1 - boxHeight, initYmin + deltaY));
        newXmax = newXmin + boxWidth;
        newYmax = newYmin + boxHeight;
      } else {
        // Handle resizing from each direction
        if (drag.handle.includes("n")) {
          newYmin = Math.max(0, Math.min(initYmax - minSize, initYmin + deltaY));
        }
        if (drag.handle.includes("s")) {
          newYmax = Math.min(1, Math.max(initYmin + minSize, initYmax + deltaY));
        }
        if (drag.handle.includes("w")) {
          newXmin = Math.max(0, Math.min(initXmax - minSize, initXmin + deltaX));
        }
        if (drag.handle.includes("e")) {
          newXmax = Math.min(1, Math.max(initXmin + minSize, initXmax + deltaX));
        }
      }

      setFaces((prevFaces) =>
        prevFaces.map((f) => {
          if (f.id === drag.faceId) {
            return {
              ...f,
              bbox: [newYmin, newXmin, newYmax, newXmax],
            };
          }
          return f;
        })
      );
    };

    const handlePointerUp = () => {
      if (dragStateRef.current) {
        const updatedFaceId = dragStateRef.current.faceId;
        dragStateRef.current = null;

        // Persist updated faces to parent and backend
        setFaces((latest) => {
          if (onUpdatePhotoFaces) {
            onUpdatePhotoFaces(photo.id, latest);
          }
          return latest;
        });
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [photo.id, onUpdatePhotoFaces]);

  const handleStartDrag = (
    e: React.PointerEvent,
    faceId: string,
    handle: ResizeHandle,
    currentBBox: [number, number, number, number]
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (!imgRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();

    setActiveFaceId(faceId);
    dragStateRef.current = {
      faceId,
      handle,
      startPointerX: e.clientX,
      startPointerY: e.clientY,
      initialBBox: [...currentBBox] as [number, number, number, number],
      containerRect: rect,
    };
  };

  const handleStartEditLabel = (face: DetectedFace, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingFaceId(face.id);
    setEditingLabelText(face.label || "Guest");
    setActiveFaceId(face.id);
  };

  const handleSaveLabel = (faceId: string) => {
    const trimmed = editingLabelText.trim() || "Guest";
    const updated = faces.map((f) => (f.id === faceId ? { ...f, label: trimmed } : f));
    setFaces(updated);
    setEditingFaceId(null);
    if (onUpdatePhotoFaces) {
      onUpdatePhotoFaces(photo.id, updated);
    }
  };

  const handleDeleteFace = (faceId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = faces.filter((f) => f.id !== faceId);
    setFaces(updated);
    if (activeFaceId === faceId) {
      setActiveFaceId(updated.length > 0 ? updated[0].id : null);
    }
    if (onUpdatePhotoFaces) {
      onUpdatePhotoFaces(photo.id, updated);
    }
  };

  const handleAddFaceBox = () => {
    const newId = `face_manual_${Date.now()}`;
    const newFace: DetectedFace = {
      id: newId,
      photo_id: photo.id,
      bbox: [0.25, 0.35, 0.65, 0.65],
      label: `Guest ${faces.length + 1}`,
      confidence: 1.0,
    };
    const updated = [...faces, newFace];
    setFaces(updated);
    setActiveFaceId(newId);
    if (onUpdatePhotoFaces) {
      onUpdatePhotoFaces(photo.id, updated);
    }
  };

  const handleResetBoxes = () => {
    setFaces(photo.faces || []);
    if (photo.faces && photo.faces.length > 0) {
      setActiveFaceId(photo.faces[0].id);
    }
    if (onUpdatePhotoFaces) {
      onUpdatePhotoFaces(photo.id, photo.faces || []);
    }
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = photo.url;
    link.download = photo.filename;
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md animate-fadeIn select-none">
      {/* Top Header Bar */}
      <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between px-4 sm:px-6 z-30 text-white">
        <div className="flex items-center gap-3">
          <span className="font-script-logo text-2xl text-white">Momento</span>
          <span className="text-white/40">|</span>
          <span className="text-xs font-medium text-white/80 truncate max-w-[200px] sm:max-w-md">
            {photo.filename} ({currentIndex + 1} of {photos.length})
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Zoom controls */}
          <button
            onClick={() => setZoomLevel((z) => Math.max(1, z - 0.25))}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          {/* Toggle face detection boxes */}
          <button
            onClick={() => setShowFaceBoxes((prev) => !prev)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              showFaceBoxes
                ? "bg-[#B47D49] text-white shadow-md shadow-[#B47D49]/30"
                : "bg-white/10 hover:bg-white/20 text-white"
            }`}
          >
            <ScanFace className="w-4 h-4" />
            <span className="hidden sm:inline">Highlight People</span>
          </button>

          {/* Add Manual Face Box Button */}
          <button
            onClick={handleAddFaceBox}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            title="Add a new moveable person box"
          >
            <Plus className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden md:inline">Add Box</span>
          </button>

          {/* Download */}
          <button
            onClick={handleDownload}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            title="Download photograph"
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Delete Photo */}
          {onDeletePhoto && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 rounded-full bg-white/10 hover:bg-rose-600/80 text-white transition cursor-pointer"
              title="Delete this photograph"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}

          {/* Close */}
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition cursor-pointer"
            title="Close viewer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div className="relative w-full h-full flex items-center justify-center p-4 sm:p-12 overflow-hidden">
        {/* Navigation arrows */}
        {hasPrev && (
          <button
            onClick={() => onNavigate(currentIndex - 1)}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 hover:bg-black/80 text-white transition z-20 backdrop-blur-xs cursor-pointer shadow-lg"
            title="Previous photograph"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}
        {hasNext && (
          <button
            onClick={() => onNavigate(currentIndex + 1)}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 hover:bg-black/80 text-white transition z-20 backdrop-blur-xs cursor-pointer shadow-lg"
            title="Next photograph"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}

        {/* Photo Container */}
        <div
          ref={imageContainerRef}
          className="relative max-w-full max-h-full flex items-center justify-center transition-transform duration-200"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          <img
            ref={imgRef}
            src={photo.url}
            alt={photo.filename}
            draggable={false}
            className="max-h-[78vh] sm:max-h-[82vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl select-none block"
          />

          {/* Bounding box overlays on the image: MOVEABLE & ADJUSTABLE with EDITABLE "Find Guest" badge */}
          {showFaceBoxes &&
            faces.map((face) => {
              const bboxStyle = getBBoxStyles(face.bbox);
              const isActive = face.id === activeFaceId;
              const isEditing = face.id === editingFaceId;

              return (
                <div
                  key={face.id}
                  style={{
                    position: "absolute",
                    top: bboxStyle.top,
                    left: bboxStyle.left,
                    width: bboxStyle.width,
                    height: bboxStyle.height,
                  }}
                  onPointerDown={(e) => handleStartDrag(e, face.id, "move", face.bbox)}
                  className={`border-2 rounded-xl group transition-colors cursor-move ${
                    isActive
                      ? "border-amber-400 bg-amber-400/20 shadow-xl ring-2 ring-amber-400/50 z-20"
                      : "border-[#B47D49] bg-[#B47D49]/15 hover:border-amber-300 hover:bg-amber-400/25 z-10"
                  }`}
                >
                  {/* Top-Left Drag Movement Icon Indicator */}
                  <div
                    className={`absolute top-1 left-1 p-1 rounded-md bg-black/60 text-white backdrop-blur-xs transition ${
                      isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    }`}
                    title="Drag anywhere inside box to move"
                  >
                    <Move className="w-3 h-3 text-amber-300" />
                  </div>

                  {/* Delete Face Box Button (Top Right) */}
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => handleDeleteFace(face.id, e)}
                    className={`absolute top-1 right-1 p-1 rounded-md bg-black/60 hover:bg-rose-600 text-white backdrop-blur-xs transition cursor-pointer ${
                      isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    }`}
                    title="Remove this detection box"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>

                  {/* 8 ADJUSTABLE RESIZE HANDLES (Corner & Edge Grippers) */}
                  {/* Top-Left (NW) */}
                  <div
                    onPointerDown={(e) => handleStartDrag(e, face.id, "nw", face.bbox)}
                    className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full cursor-nwse-resize shadow-md hover:scale-125 transition-transform z-30"
                    title="Adjust top-left corner"
                  />
                  {/* Top (N) */}
                  <div
                    onPointerDown={(e) => handleStartDrag(e, face.id, "n", face.bbox)}
                    className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full cursor-ns-resize shadow-md hover:scale-125 transition-transform z-30"
                    title="Adjust top height"
                  />
                  {/* Top-Right (NE) */}
                  <div
                    onPointerDown={(e) => handleStartDrag(e, face.id, "ne", face.bbox)}
                    className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full cursor-nesw-resize shadow-md hover:scale-125 transition-transform z-30"
                    title="Adjust top-right corner"
                  />
                  {/* Right (E) */}
                  <div
                    onPointerDown={(e) => handleStartDrag(e, face.id, "e", face.bbox)}
                    className="absolute top-1/2 -translate-y-1/2 -right-1.5 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full cursor-ew-resize shadow-md hover:scale-125 transition-transform z-30"
                    title="Adjust width"
                  />
                  {/* Bottom-Right (SE) */}
                  <div
                    onPointerDown={(e) => handleStartDrag(e, face.id, "se", face.bbox)}
                    className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full cursor-nwse-resize shadow-md hover:scale-125 transition-transform z-30"
                    title="Adjust bottom-right corner"
                  />
                  {/* Bottom (S) */}
                  <div
                    onPointerDown={(e) => handleStartDrag(e, face.id, "s", face.bbox)}
                    className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full cursor-ns-resize shadow-md hover:scale-125 transition-transform z-30"
                    title="Adjust bottom height"
                  />
                  {/* Bottom-Left (SW) */}
                  <div
                    onPointerDown={(e) => handleStartDrag(e, face.id, "sw", face.bbox)}
                    className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full cursor-nesw-resize shadow-md hover:scale-125 transition-transform z-30"
                    title="Adjust bottom-left corner"
                  />
                  {/* Left (W) */}
                  <div
                    onPointerDown={(e) => handleStartDrag(e, face.id, "w", face.bbox)}
                    className="absolute top-1/2 -translate-y-1/2 -left-1.5 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full cursor-ew-resize shadow-md hover:scale-125 transition-transform z-30"
                    title="Adjust width"
                  />

                  {/* EDITABLE "FIND GUEST" PILL BADGE */}
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className="absolute -bottom-10 left-1/2 -translate-x-1/2 z-30 flex items-center shadow-xl rounded-full bg-white border border-slate-200 text-slate-900 text-[11px] font-extrabold whitespace-nowrap overflow-hidden transition-all hover:scale-105"
                  >
                    {isEditing ? (
                      /* Inline Text Editor for "Find Guest" / Person Name */
                      <div className="flex items-center px-1.5 py-0.5 bg-white">
                        <span className="text-[10px] text-[#B47D49] font-bold pl-1 pr-1">Find</span>
                        <input
                          ref={editInputRef}
                          type="text"
                          value={editingLabelText}
                          onChange={(e) => setEditingLabelText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveLabel(face.id);
                            if (e.key === "Escape") setEditingFaceId(null);
                          }}
                          placeholder="Guest name..."
                          className="w-24 px-1.5 py-0.5 text-[11px] font-bold text-slate-900 bg-amber-50 rounded border border-amber-300 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveLabel(face.id)}
                          className="p-1 text-emerald-600 hover:bg-emerald-50 rounded ml-1 transition cursor-pointer"
                          title="Save name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingFaceId(null)}
                          className="p-1 text-slate-400 hover:bg-slate-100 rounded transition cursor-pointer"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      /* Display Pill with One-Click Search + Inline Edit Trigger */
                      <div className="flex items-center">
                        <button
                          type="button"
                          onClick={() => onSelectFaceAndSearch(face, photo)}
                          className="px-2.5 py-1 flex items-center gap-1.5 hover:bg-slate-950 hover:text-white transition cursor-pointer group/btn"
                          title="Find all photos of this guest in the event"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#B47D49] group-hover/btn:text-amber-300" />
                          <span>Find {face.label || "Guest"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleStartEditLabel(face, e)}
                          className="px-1.5 py-1 text-slate-400 hover:text-[#B47D49] hover:bg-amber-50 transition border-l border-slate-100 cursor-pointer"
                          title="Edit label name (e.g. Find Sarah, Find Bride)"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Bottom Floating Action Bar with Quick Instructions */}
      <div className="absolute bottom-6 inset-x-0 flex flex-col items-center justify-center z-20 px-4 gap-2 pointer-events-none">
        {/* Interactive Helper Badge */}
        {showFaceBoxes && (
          <div className="bg-black/70 backdrop-blur-md px-3.5 py-1 rounded-full text-[11px] font-medium text-amber-200/90 shadow-md border border-white/10 flex items-center gap-2 pointer-events-auto">
            <span>✨ Drag box to move • Drag corners to adjust • Click pencil on &quot;Find Guest&quot; to rename</span>
            {faces.length !== (photo.faces || []).length && (
              <button
                onClick={handleResetBoxes}
                className="text-[10px] text-white hover:text-amber-300 underline font-semibold cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        )}

        <div className="bg-white/95 backdrop-blur-md rounded-full px-5 py-2.5 sm:py-3 shadow-2xl border border-slate-200 flex items-center gap-4 text-slate-900 pointer-events-auto">
          <div className="flex items-center gap-2 text-xs font-bold">
            <User className="w-4 h-4 text-[#B47D49]" />
            <span>
              {faces.length > 0
                ? `${faces.length} ${faces.length === 1 ? "person" : "people"} identified`
                : "No people identified"}
            </span>
          </div>

          <div className="h-4 w-px bg-slate-200" />

          {/* Primary Action */}
          <button
            onClick={() => onOpenFacePicker(photo)}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <ScanFace className="w-3.5 h-3.5" />
            <span>Find All Photos of Me</span>
          </button>
        </div>
      </div>

      {onDeletePhoto && (
        <ConfirmModal
          isOpen={showDeleteConfirm}
          title="Delete Photograph"
          message={`Are you sure you want to delete "${photo.filename}"? This photograph and its detected face vectors will be removed.`}
          confirmLabel="Delete Photo"
          isDestructive={true}
          onConfirm={() => {
            setShowDeleteConfirm(false);
            onDeletePhoto(photo);
          }}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
};

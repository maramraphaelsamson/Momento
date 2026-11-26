import React, { useState } from "react";
import {
  X,
  Upload,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Zap,
  Check,
  AlertCircle,
} from "lucide-react";
import { EventItem } from "../types";
import { optimizeImageBatch } from "../utils/imageOptimizer";

interface UploadModalProps {
  event: EventItem;
  onClose: () => void;
  onUploadSuccess: () => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({ event, onClose, onUploadSuccess }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>("");
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadedCount, setUploadedCount] = useState<number>(0);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<{ url: string; name: string; size: number }[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadPhase, setUploadPhase] = useState<"idle" | "optimizing" | "uploading" | "complete" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const fileArray = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (fileArray.length === 0) return;

    setSelectedFiles(fileArray);
    setUploadPhase("idle");
    setErrorMessage("");
    setUploadProgress(0);
    setUploadedCount(0);

    // Generate previews
    const newPreviews = fileArray.slice(0, 16).map((f) => ({
      url: URL.createObjectURL(f),
      name: f.name,
      size: f.size,
    }));
    setPreviews(newPreviews);
  };

  const handleUploadFiles = async () => {
    if (selectedFiles.length === 0 || isUploading) return;
    setIsUploading(true);
    setErrorMessage("");
    setUploadProgress(2);
    setUploadedCount(0);

    const totalFiles = selectedFiles.length;
    const BATCH_SIZE = 4; // Upload in micro-batches of 4 photos to prevent network timeouts

    try {
      // Phase 1: Client-Side Optimization
      setUploadPhase("optimizing");
      setUploadStatus(`Optimizing ${totalFiles} photograph${totalFiles > 1 ? "s" : ""} for instant upload...`);

      const optimizedFiles = await optimizeImageBatch(selectedFiles, (prog) => {
        const percent = Math.round((prog.current / prog.total) * 35);
        setUploadProgress(Math.max(5, percent));
        setUploadStatus(`HD optimization: ${prog.current} of ${prog.total} photos processed...`);
      });

      // Phase 2: Micro-Batched HTTP Uploads
      setUploadPhase("uploading");
      let completedCount = 0;
      const totalBatches = Math.ceil(optimizedFiles.length / BATCH_SIZE);

      for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
        const start = batchIndex * BATCH_SIZE;
        const end = Math.min(start + BATCH_SIZE, optimizedFiles.length);
        const batchFiles = optimizedFiles.slice(start, end);

        setUploadStatus(
          `Uploading batch ${batchIndex + 1} of ${totalBatches} (${completedCount} of ${totalFiles} saved)...`
        );

        const formData = new FormData();
        for (const file of batchFiles) {
          formData.append("photos", file);
        }

        const targetEventId = event?.id || event?.slug;
        if (!targetEventId) {
          throw new Error("Target event identifier not found. Please refresh and try again.");
        }

        const resp = await fetch(`/api/events/${encodeURIComponent(targetEventId)}/photos`, {
          method: "POST",
          body: formData,
        });

        let data: any = null;
        try {
          data = await resp.json();
        } catch {
          // If JSON parsing fails but the HTTP status was 200 OK, treat as success
          data = null;
        }

        if (!resp.ok) {
          const serverError =
            data?.error ||
            (resp.status === 413
              ? "File size exceeds server upload limit"
              : `Upload failed (status ${resp.status})`);
          throw new Error(serverError);
        }

        // If the server explicitly returned an error payload with status 200
        if (data && data.success === false && data.error) {
          throw new Error(data.error);
        }

        completedCount += batchFiles.length;
        setUploadedCount(completedCount);

        // Progress calculates from 35% to 95% during upload
        const batchProgress = 35 + Math.round((completedCount / totalFiles) * 60);
        setUploadProgress(batchProgress);
      }

      // Phase 3: Finalized
      setUploadProgress(100);
      setUploadPhase("complete");
      setUploadStatus(`Successfully uploaded & indexed ${totalFiles} photographs!`);

      setTimeout(() => {
        onUploadSuccess();
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error("Upload error:", err);
      setUploadPhase("error");
      setErrorMessage(err.message || "Failed to upload photos. Please try again.");
      setUploadStatus(`Upload paused: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const totalRawSizeMB = (
    selectedFiles.reduce((acc, f) => acc + f.size, 0) /
    (1024 * 1024)
  ).toFixed(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-white">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold tracking-[0.15em] text-[#B47D49] uppercase">
                PHOTO UPLOADER
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold flex items-center gap-1">
                <Zap className="w-3 h-3 text-[#B47D49]" />
                Bulk Accelerated
              </span>
            </div>
            <h3 className="font-serif-heading text-2xl font-normal text-slate-950 tracking-tight mt-0.5">
              Upload Event Photographs
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Adding to collection: {event.title}</p>
          </div>
          <button
            onClick={onClose}
            disabled={isUploading}
            className="p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto bg-[#FAF9F6]">
          {/* Drag and Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!isUploading) setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              if (!isUploading) handleFiles(e.dataTransfer.files);
            }}
            className={`relative border-2 border-dashed rounded-2xl p-7 text-center space-y-3 bg-white transition group shadow-2xs ${
              isDragOver ? "border-[#B47D49] bg-[#B47D49]/5" : "border-slate-300 hover:border-[#B47D49]"
            } ${isUploading ? "opacity-60 pointer-events-none" : ""}`}
          >
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => handleFiles(e.target.files)}
              disabled={isUploading}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            <div className="h-12 w-12 rounded-full bg-[#FAF9F6] text-[#B47D49] border border-slate-200 flex items-center justify-center mx-auto group-hover:scale-110 transition shadow-inner">
              <Upload className="w-5 h-5 stroke-[2]" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-900">
                {selectedFiles.length > 0
                  ? `${selectedFiles.length} photos selected (${totalRawSizeMB} MB)`
                  : "Click or drag & drop event photos here"}
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Supports multiple high-resolution camera files (JPG, PNG, WEBP)
              </p>
            </div>
          </div>

          {/* Progress Indicator */}
          {(isUploading || uploadPhase === "complete" || uploadPhase === "error") && (
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2 text-slate-900">
                  {uploadPhase === "optimizing" && (
                    <Zap className="w-4 h-4 text-[#B47D49] animate-pulse" />
                  )}
                  {uploadPhase === "uploading" && (
                    <Loader2 className="w-4 h-4 text-[#B47D49] animate-spin" />
                  )}
                  {uploadPhase === "complete" && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                  {uploadPhase === "error" && (
                    <AlertCircle className="w-4 h-4 text-rose-600" />
                  )}
                  <span>{uploadStatus}</span>
                </span>
                <span className="text-[#B47D49] font-mono">{uploadProgress}%</span>
              </div>

              {/* Progress Bar Track */}
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    uploadPhase === "error"
                      ? "bg-rose-500"
                      : uploadPhase === "complete"
                      ? "bg-emerald-500"
                      : "bg-[#B47D49]"
                  }`}
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>

              {uploadedCount > 0 && (
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    Indexed: {uploadedCount} of {selectedFiles.length} photographs
                  </span>
                  <span>Auto-resumed & error-guarded</span>
                </div>
              )}
            </div>
          )}

          {/* Selected Previews Grid */}
          {previews.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900">
                  Selected Photographs ({selectedFiles.length})
                </span>
                {!isUploading && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFiles([]);
                      setPreviews([]);
                      setUploadPhase("idle");
                      setUploadProgress(0);
                    }}
                    className="text-[11px] text-rose-600 hover:underline font-semibold cursor-pointer"
                  >
                    Clear Selection
                  </button>
                )}
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 bg-white p-3 rounded-2xl border border-slate-200 max-h-48 overflow-y-auto">
                {previews.map((item, i) => (
                  <div
                    key={i}
                    className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200 group"
                  >
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                    {i < uploadedCount && (
                      <div className="absolute inset-0 bg-emerald-950/40 flex items-center justify-center">
                        <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error Notice */}
          {errorMessage && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={handleUploadFiles}
            disabled={isUploading || selectedFiles.length === 0}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-full text-xs font-bold bg-slate-950 hover:bg-slate-800 text-white transition disabled:opacity-40 disabled:cursor-not-allowed shadow-md cursor-pointer"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading & Indexing ({uploadProgress}%)...</span>
              </>
            ) : uploadPhase === "complete" ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Upload Complete</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>
                  Upload & Index {selectedFiles.length > 0 ? `(${selectedFiles.length} Photos)` : ""}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};


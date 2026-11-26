import React, { useState, useRef, useEffect } from "react";
import {
  Camera,
  Upload,
  X,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Lock,
  ArrowRight,
  SwitchCamera,
} from "lucide-react";
import { EventItem, MatchResponse } from "../types";

interface SelfieSearchModalProps {
  isOpen: boolean;
  event: EventItem;
  onClose: () => void;
  onSearchResults: (data: MatchResponse) => void;
}

export const SelfieSearchModal: React.FC<SelfieSearchModalProps> = ({
  isOpen,
  event,
  onClose,
  onSearchResults,
}) => {
  const [activeTab, setActiveTab] = useState<"camera" | "upload">("camera");
  const [isCapturing, setIsCapturing] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Stop camera tracks cleanly
  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  // Start webcam with selected facing mode
  const startCamera = async (mode: "user" | "environment" = facingMode) => {
    stopCameraStream();
    setCameraError(null);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError("Camera access is not supported by this browser. Please use photo upload.");
        setActiveTab("upload");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 1080 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      console.warn("Camera init failed:", err);
      setCameraError(
        err.name === "NotAllowedError" || err.name === "PermissionDeniedError"
          ? "Camera permission was denied. You can upload a selfie from your photo library instead."
          : "Unable to start camera. Please upload a photo from your device."
      );
      setActiveTab("upload");
    }
  };

  // Camera stream lifecycle
  useEffect(() => {
    if (isOpen && activeTab === "camera" && !capturedImage) {
      startCamera(facingMode);
    } else {
      stopCameraStream();
    }

    return () => {
      stopCameraStream();
    };
  }, [isOpen, activeTab, capturedImage, facingMode]);

  // Handle Capture snapshot from video stream
  const handleSnap = () => {
    if (!videoRef.current) return;
    setIsCapturing(true);

    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement("canvas");
    canvasRef.current = canvas;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Flip horizontally if front camera for natural mirror feel
      if (facingMode === "user") {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      setCapturedImage(dataUrl);
      stopCameraStream();
    }
    setIsCapturing(false);
  };

  // Toggle front/back camera
  const handleToggleCamera = () => {
    const nextMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  // Handle local file upload
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setCapturedImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Perform the actual search request
  const handlePerformSearch = async () => {
    if (!capturedImage) return;

    setIsSearching(true);
    try {
      const resp = await fetch("/api/search-by-selfie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id,
          imageBase64: capturedImage,
        }),
      });

      const data = await resp.json();
      if (data.success) {
        onSearchResults(data);
        handleClose();
      } else {
        alert(data.error || "No matching photos found for this selfie. Try another photo.");
      }
    } catch (err) {
      console.error("Selfie match request error:", err);
      alert("Failed to search photos. Please check your connection and try again.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    if (activeTab === "camera") {
      startCamera(facingMode);
    }
  };

  const handleClose = () => {
    stopCameraStream();
    setCapturedImage(null);
    setCameraError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 pb-3 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#B47D49]/15 flex items-center justify-center text-[#B47D49]">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-950">Find by Selfie</h3>
              <p className="text-[11px] text-slate-500 font-medium truncate max-w-[220px]">
                {event.title}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input Switcher Tabs */}
        {!capturedImage && (
          <div className="p-3 bg-slate-50 border-b border-slate-200/80 flex gap-2">
            <button
              onClick={() => {
                setActiveTab("camera");
                setCameraError(null);
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "camera"
                  ? "bg-slate-950 text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Take Selfie</span>
            </button>
            <button
              onClick={() => {
                setActiveTab("upload");
                stopCameraStream();
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "upload"
                  ? "bg-slate-950 text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
            </button>
          </div>
        )}

        {/* Viewfinder / Upload Body */}
        <div className="p-5 flex-1 overflow-y-auto flex flex-col items-center justify-center min-h-[300px]">
          {/* 1. Captured State Preview */}
          {capturedImage ? (
            <div className="w-full flex flex-col items-center space-y-4">
              <div className="relative w-56 h-56 rounded-full overflow-hidden border-4 border-[#B47D49] shadow-lg bg-slate-100">
                <img
                  src={capturedImage}
                  alt="Your Selfie"
                  className="w-full h-full object-cover"
                />
                {isSearching && (
                  <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex flex-col items-center justify-center text-white space-y-2">
                    <RefreshCw className="w-8 h-8 text-[#B47D49] animate-spin" />
                    <span className="text-xs font-bold">Scanning Event Album...</span>
                  </div>
                )}
              </div>

              <div className="text-center space-y-1">
                <h4 className="text-sm font-bold text-slate-900">Photo Ready</h4>
                <p className="text-xs text-slate-500">
                  Ready to search across {event.total_photos || "all"} event photographs.
                </p>
              </div>

              <div className="flex gap-2 w-full pt-2">
                <button
                  type="button"
                  disabled={isSearching}
                  onClick={handleRetake}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
                >
                  Retake / Choose Another
                </button>
                <button
                  type="button"
                  disabled={isSearching}
                  onClick={handlePerformSearch}
                  className="flex-1 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#B47D49]" />
                  <span>Find My Moments</span>
                </button>
              </div>
            </div>
          ) : activeTab === "camera" ? (
            /* 2. Live Camera Viewfinder */
            <div className="w-full flex flex-col items-center space-y-4">
              {cameraError ? (
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs space-y-2 text-center w-full">
                  <AlertCircle className="w-6 h-6 mx-auto text-amber-700" />
                  <p className="font-semibold">{cameraError}</p>
                  <button
                    onClick={() => setActiveTab("upload")}
                    className="mt-2 px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold transition"
                  >
                    Switch to Photo Upload
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full overflow-hidden bg-slate-900 border-4 border-slate-200 shadow-inner flex items-center justify-center">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      autoPlay
                      className={`w-full h-full object-cover ${
                        facingMode === "user" ? "scale-x-[-1]" : ""
                      }`}
                    />

                    {/* Circular Face Guide Overlay */}
                    <div className="absolute inset-0 border-2 border-dashed border-white/60 rounded-full m-4 pointer-events-none" />

                    {/* Flip Camera Button */}
                    <button
                      type="button"
                      onClick={handleToggleCamera}
                      className="absolute bottom-3 right-3 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white transition backdrop-blur-md cursor-pointer"
                      title="Flip camera"
                    >
                      <SwitchCamera className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 text-center font-medium">
                    Position your face within the circle and snap a clear photo.
                  </p>

                  <button
                    type="button"
                    disabled={isCapturing}
                    onClick={handleSnap}
                    className="w-full py-3 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-md cursor-pointer active:scale-98"
                  >
                    <Camera className="w-4 h-4 text-[#B47D49]" />
                    <span>Take Snapshot</span>
                  </button>
                </>
              )}
            </div>
          ) : (
            /* 3. File Upload Dropzone */
            <div className="w-full flex flex-col items-center space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-300 hover:border-[#B47D49] rounded-3xl p-8 text-center cursor-pointer transition bg-slate-50 hover:bg-white flex flex-col items-center justify-center space-y-3"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#B47D49]/15 flex items-center justify-center text-[#B47D49]">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-900">Choose a photo from your device</h4>
                  <p className="text-xs text-slate-500">
                    PNG, JPG, or HEIC format. A clear portrait with good lighting works best.
                  </p>
                </div>
                <span className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs">
                  Browse Files
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Privacy Note */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-center gap-2 text-slate-500 text-[11px] font-medium">
          <Lock className="w-3 h-3 text-emerald-600" />
          <span>Private & Encrypted. Your selfie is only used to find your photos in this event.</span>
        </div>
      </div>
    </div>
  );
};

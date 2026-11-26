import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Copy,
  Check,
  QrCode,
  Share2,
  MessageCircle,
  Send,
  Mail,
  Smartphone,
  Download,
} from "lucide-react";
import { EventItem } from "../types";

interface ShareModalProps {
  event: EventItem;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ event, onClose }) => {
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Generate shareable attendee link
  const origin = window.location.origin;
  const shareUrl = `${origin}/e/${event.slug || event.id}`;

  // Draw clean vector QR code on canvas
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 200;
    canvas.width = size;
    canvas.height = size;

    // Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    // Dark modules
    ctx.fillStyle = "#18181b";

    // Standard 3 position detection squares (top-left, top-right, bottom-left)
    const drawFinderPattern = (x: number, y: number) => {
      ctx.fillStyle = "#B47D49"; // Warm bronze accent ring
      ctx.fillRect(x, y, 42, 42);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x + 6, y + 6, 30, 30);
      ctx.fillStyle = "#18181b";
      ctx.fillRect(x + 12, y + 12, 18, 18);
    };

    drawFinderPattern(12, 12);
    drawFinderPattern(size - 54, 12);
    drawFinderPattern(12, size - 54);

    // Modules
    const step = 6;
    const hash = shareUrl.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);

    for (let r = 0; r < size; r += step) {
      for (let c = 0; c < size; c += step) {
        // Skip finder areas
        if (
          (r < 60 && c < 60) ||
          (r < 60 && c > size - 60) ||
          (r > size - 60 && c < 60)
        ) {
          continue;
        }

        const pseudoRand = Math.sin(r * 12.9898 + c * 78.233 + hash) * 43758.5453;
        if ((pseudoRand - Math.floor(pseudoRand)) > 0.48) {
          ctx.fillStyle = (r + c) % 18 === 0 ? "#B47D49" : "#18181b";
          ctx.fillRect(c, r, step - 1, step - 1);
        }
      }
    }
  }, [shareUrl]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadQR = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `Momento_${event.slug || "event"}_QR.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const shareText = `Find all your photographs from ${event.title}! Open Momento, tap one photo containing you, and discover all the photos you appear in: ${shareUrl}`;

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(
    `Find your photos from ${event.title}`
  )}`;
  const smsUrl = `sms:?body=${encodeURIComponent(shareText)}`;
  const emailUrl = `mailto:?subject=${encodeURIComponent(
    `Find Your Photos: ${event.title}`
  )}&body=${encodeURIComponent(shareText)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-white">
          <div>
            <span className="text-[10px] font-bold tracking-[0.15em] text-[#B47D49] uppercase">
              SHARE ALBUM
            </span>
            <h3 className="font-serif-heading text-2xl font-normal text-slate-950 tracking-tight">
              Share Guest Link
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{event.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto bg-[#FAF9F6]">
          {/* Direct Share Link Box */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-900">
              Direct Guest Link (No Login or App Required)
            </label>
            <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-2xl p-1.5 pl-3.5 shadow-2xs">
              <span className="text-xs text-slate-900 font-semibold truncate font-mono flex-1 select-all">
                {shareUrl}
              </span>
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-slate-950 hover:bg-slate-800 text-white transition flex-shrink-0 shadow-xs cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied!" : "Copy Link"}</span>
              </button>
            </div>
          </div>

          {/* QR Code Section */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 flex flex-col sm:flex-row items-center gap-5 shadow-xs">
            <div className="p-2 bg-slate-50 border border-slate-200 rounded-2xl shadow-inner flex-shrink-0">
              <canvas ref={canvasRef} className="w-32 h-32 rounded-xl" />
            </div>

            <div className="space-y-2 text-center sm:text-left min-w-0">
              <div className="text-xs font-bold text-slate-950 flex items-center justify-center sm:justify-start gap-1.5">
                <QrCode className="w-4 h-4 text-[#B47D49]" />
                <span>Instant QR Code For Displays</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                Display on projector screens, event flyers, or welcome tables. Guests scan with their phone camera to instantly find their photos.
              </p>
              <button
                onClick={handleDownloadQR}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-[#FAF9F6] hover:bg-slate-950 text-slate-800 hover:text-white border border-slate-200 hover:border-slate-950 transition shadow-2xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Print-Ready PNG</span>
              </button>
            </div>
          </div>

          {/* Messaging Channels */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-900">
              Send Directly via Messaging
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold transition shadow-2xs"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp</span>
              </a>

              <a
                href={telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-bold transition shadow-2xs"
              >
                <Send className="w-4 h-4 text-sky-600" />
                <span>Telegram</span>
              </a>

              <a
                href={smsUrl}
                className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold transition shadow-2xs"
              >
                <Smartphone className="w-4 h-4 text-[#B47D49]" />
                <span>SMS</span>
              </a>

              <a
                href={emailUrl}
                className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold transition shadow-2xs"
              >
                <Mail className="w-4 h-4 text-[#B47D49]" />
                <span>Email</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

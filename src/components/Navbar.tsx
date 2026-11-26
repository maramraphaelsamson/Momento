import React from "react";
import { ChevronDown, Share2, Plus, ArrowLeft } from "lucide-react";
import { EventItem } from "../types";

interface NavbarProps {
  currentEvent: EventItem | null;
  events: EventItem[];
  activeView: "landing" | "attendee" | "photographer";
  onViewChange: (view: "landing" | "attendee" | "photographer") => void;
  onSelectEvent: (event: EventItem) => void;
  onOpenCreateEvent: () => void;
  onOpenShareModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentEvent,
  events,
  activeView,
  onViewChange,
  onSelectEvent,
  onOpenCreateEvent,
  onOpenShareModal,
}) => {
  // If on the Landing Page, render the exact navigation bar from the screenshot
  if (activeView === "landing") {
    return (
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          {/* Brand Name in Script Typography */}
          <button
            onClick={() => onViewChange("landing")}
            className="font-script-logo text-3xl sm:text-4xl text-slate-950 hover:opacity-80 transition cursor-pointer select-none"
          >
            Momento
          </button>

          {/* Navigation Links from Screenshot */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-600">
            <button
              onClick={() => onViewChange("landing")}
              className="text-slate-950 font-bold relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:right-0 after:h-0.5 after:bg-slate-950 cursor-pointer"
            >
              Home
            </button>
            <button
              onClick={() => {
                const el = document.getElementById("how-it-works");
                if (el) el.scrollIntoView({ behavior: "smooth" });
                else onViewChange("landing");
              }}
              className="hover:text-slate-950 transition cursor-pointer"
            >
              How It Works
            </button>
            <button
              onClick={() => onViewChange("attendee")}
              className="hover:text-slate-950 transition cursor-pointer"
            >
              Features
            </button>
            <button
              onClick={() => onViewChange("photographer")}
              className="hover:text-slate-950 transition cursor-pointer"
            >
              For Photographers
            </button>
            <button
              onClick={() => onViewChange("photographer")}
              className="hover:text-slate-950 transition cursor-pointer"
            >
              Pricing
            </button>
            <button
              onClick={() => onViewChange("photographer")}
              className="hover:text-slate-950 transition cursor-pointer"
            >
              Contact
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => onViewChange("photographer")}
              className="text-xs font-bold text-slate-700 hover:text-slate-950 transition hidden sm:inline cursor-pointer"
            >
              Log in
            </button>
            <button
              onClick={onOpenCreateEvent}
              className="px-5 py-2.5 rounded-xl bg-[#B47D49] hover:bg-[#A36D39] text-white text-xs font-bold transition shadow-sm cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>
    );
  }

  // When inside the Application (Gallery or Photographer view), keep it strictly minimal: ONLY Momento + Dropdown as requested!
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Momento Script Name + Event Dropdown (Minimal, elegant, non-robotic) */}
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => onViewChange("landing")}
            className="font-script-logo text-3xl sm:text-4xl text-slate-950 hover:opacity-80 transition cursor-pointer select-none"
            title="Return to Momento Home"
          >
            Momento
          </button>

          {/* Dropdown Selector */}
          {events.length > 0 && currentEvent && (
            <div className="relative flex items-center">
              <div className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 transition">
                <select
                  value={currentEvent.id}
                  onChange={(e) => {
                    const found = events.find((ev) => ev.id === e.target.value);
                    if (found) onSelectEvent(found);
                  }}
                  className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer pr-4 appearance-none"
                >
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id} className="bg-white text-slate-900 font-medium">
                      {ev.title}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none -ml-3" />
              </div>
            </div>
          )}
        </div>

        {/* Right: Clean View Switcher and Share */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Share Event Link */}
          {currentEvent && (
            <button
              onClick={onOpenShareModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 transition shadow-2xs cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#B47D49]" />
              <span className="hidden sm:inline">Share Link</span>
            </button>
          )}

          {/* Clean View Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-medium">
            <button
              onClick={() => onViewChange("attendee")}
              className={`px-3 py-1.5 rounded-lg transition font-semibold cursor-pointer ${
                activeView === "attendee"
                  ? "bg-white text-slate-950 shadow-xs border border-slate-200/80"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Guest Gallery
            </button>
            <button
              onClick={() => onViewChange("photographer")}
              className={`px-3 py-1.5 rounded-lg transition font-semibold cursor-pointer ${
                activeView === "photographer"
                  ? "bg-white text-slate-950 shadow-xs border border-slate-200/80"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Photographer Studio
            </button>
          </div>

          {/* Quick Home link */}
          <button
            onClick={() => onViewChange("landing")}
            className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
        </div>
      </div>
    </header>
  );
};

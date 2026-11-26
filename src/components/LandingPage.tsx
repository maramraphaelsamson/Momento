import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Search,
  Play,
  Star,
  Upload,
  Link as LinkIcon,
  ScanFace,
  Image as ImageIcon,
  Camera,
  ArrowRight,
  X,
} from "lucide-react";
import { EventItem } from "../types";

interface LandingPageProps {
  events: EventItem[];
  onExploreEvent: (event: EventItem) => void;
  onOpenCreateEvent: () => void;
  onNavigateToGallery: () => void;
  onNavigateToStudio: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  events,
  onExploreEvent,
  onOpenCreateEvent,
  onNavigateToGallery,
  onNavigateToStudio,
}) => {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  const featuredEvent = events.length > 0 ? events[0] : null;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 overflow-x-hidden">
      {/* Top Hero Section */}
      <section className="relative pt-6 pb-16 md:pt-10 md:pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Hero Text & Actions */}
          <div className="lg:col-span-5 space-y-6 sm:space-y-8 z-10">
            {/* Eyebrow */}
            <div className="text-[11px] sm:text-xs font-bold tracking-[0.2em] text-[#B47D49] uppercase">
              EVENT PHOTOS, MADE EASY
            </div>

            {/* Main Editorial Headline */}
            <h1 className="font-serif-heading text-4xl sm:text-5xl md:text-6xl lg:text-[64px] leading-[1.08] tracking-tight text-slate-950 font-normal">
              Find every moment{" "}
              <span className="italic font-normal text-[#B47D49]">
                you&apos;re in.
              </span>
            </h1>

            {/* Subtitle with natural human tone */}
            <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed max-w-md">
              Photographers upload. Guests find themselves. AI helps you find all the photos you appear in from any event.
            </p>

            {/* Call To Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onNavigateToGallery}
                className="flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-slate-950/10 hover:shadow-xl transition-all duration-200 cursor-pointer"
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
                <span>Find Your Photos</span>
              </button>

              <button
                onClick={() => setIsVideoModalOpen(true)}
                className="flex items-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs sm:text-sm font-semibold shadow-2xs transition-all duration-200 cursor-pointer"
              >
                <Play className="w-4 h-4 text-slate-700 fill-slate-700" />
                <span>Watch Video</span>
              </button>
            </div>

            {/* Social Proof Stack */}
            <div className="flex items-center gap-4 pt-4 border-t border-slate-200/60 max-w-md">
              <div className="flex -space-x-2 overflow-hidden">
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-white object-cover"
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                  alt="Guest"
                />
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-white object-cover"
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
                  alt="Guest"
                />
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-white object-cover"
                  src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80"
                  alt="Guest"
                />
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-white object-cover"
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80"
                  alt="Guest"
                />
              </div>

              <div>
                <div className="flex items-center gap-0.5 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Trusted by photographers and events around the world.
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Graphic Product Showcase */}
          <div className="lg:col-span-7 relative min-h-[480px] sm:min-h-[540px] flex items-center justify-end">
            {/* Main Atmosphere Portrait Card */}
            <div className="relative w-full max-w-[580px] h-[460px] sm:h-[500px] rounded-3xl overflow-hidden shadow-2xl bg-slate-900">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85"
                alt="Event Guest"
                className="w-full h-full object-cover object-top select-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Floating Card 1: Event Gallery Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="absolute left-0 sm:-left-6 top-6 sm:top-8 w-[270px] sm:w-[310px] bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 shadow-2xl border border-slate-200/90 z-20"
            >
              {/* Event Info Header */}
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {featuredEvent ? featuredEvent.title : "Annual Global Summit 2026"}
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#B47D49]/15 text-[#B47D49] flex-shrink-0">
                  {featuredEvent ? `${featuredEvent.total_photos || 5482} Photos` : "5,482 Photos"}
                </span>
              </div>

              {/* 3x3 Mini Grid */}
              <div className="grid grid-cols-3 gap-1.5 rounded-xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=200&q=80"
                  alt="Conference"
                  className="aspect-[4/3] object-cover rounded-md"
                />
                <img
                  src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=200&q=80"
                  alt="Crowd"
                  className="aspect-[4/3] object-cover rounded-md"
                />
                <img
                  src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=200&q=80"
                  alt="Discussion"
                  className="aspect-[4/3] object-cover rounded-md"
                />
                <img
                  src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=200&q=80"
                  alt="Keynote"
                  className="aspect-[4/3] object-cover rounded-md"
                />
                <img
                  src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=200&q=80"
                  alt="Stage"
                  className="aspect-[4/3] object-cover rounded-md"
                />
                <img
                  src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=200&q=80"
                  alt="Event"
                  className="aspect-[4/3] object-cover rounded-md"
                />
                <img
                  src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=200&q=80"
                  alt="Smile"
                  className="aspect-[4/3] object-cover rounded-md"
                />
                <img
                  src="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=200&q=80"
                  alt="Gathering"
                  className="aspect-[4/3] object-cover rounded-md"
                />
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=200&q=80"
                  alt="Friends"
                  className="aspect-[4/3] object-cover rounded-md"
                />
              </div>
            </motion.div>

            {/* Floating Card 2: "Find My Guest" Match Result Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="absolute right-0 sm:-right-4 bottom-2 sm:bottom-4 w-[280px] sm:w-[320px] bg-white/95 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 shadow-2xl border border-slate-200/90 z-30"
            >
              <div className="flex gap-3">
                {/* Person Portrait */}
                <div className="w-20 sm:w-22 h-22 sm:h-24 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100 shadow-xs border border-slate-200">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
                    alt="Detected Guest"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Match Summary */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <h4 className="text-xs font-bold text-slate-950 truncate">
                      Find My Guest
                    </h4>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5 leading-snug">
                      We found 42 photos of you in this event.
                    </p>
                  </div>

                  {/* Face avatars cluster */}
                  <div className="flex -space-x-1.5 overflow-hidden my-1">
                    <img
                      className="inline-block h-5 w-5 rounded-full ring-2 ring-white object-cover"
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80"
                      alt="Match 1"
                    />
                    <img
                      className="inline-block h-5 w-5 rounded-full ring-2 ring-white object-cover"
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80"
                      alt="Match 2"
                    />
                    <img
                      className="inline-block h-5 w-5 rounded-full ring-2 ring-white object-cover"
                      src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=80&q=80"
                      alt="Match 3"
                    />
                    <img
                      className="inline-block h-5 w-5 rounded-full ring-2 ring-white object-cover"
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80"
                      alt="Match 4"
                    />
                  </div>
                </div>
              </div>

              {/* View Your Photos Button */}
              <button
                type="button"
                onClick={onNavigateToGallery}
                className="mt-3 w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span>Find My Guest</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* "HOW IT WORKS" Section (Exact replica from screenshot) */}
      <section className="bg-white py-16 sm:py-20 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Section Header */}
          <div className="text-center space-y-2">
            <div className="text-[11px] font-bold tracking-[0.2em] text-[#B47D49] uppercase">
              — HOW IT WORKS
            </div>
            <h2 className="font-serif-heading text-3xl sm:text-4xl text-slate-950 font-normal">
              Simple for everyone
            </h2>
          </div>

          {/* 4 Step Circular Icon Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#FAF9F6] border border-slate-200/80 flex items-center justify-center text-[#B47D49] shadow-2xs">
                <Upload className="w-5 h-5 stroke-[1.8]" />
              </div>
              <h3 className="text-sm font-bold text-slate-950">1. Upload Photos</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Photographers upload all event photos to the platform.
              </p>
            </div>

            {/* Step 2 */}
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#FAF9F6] border border-slate-200/80 flex items-center justify-center text-[#B47D49] shadow-2xs">
                <LinkIcon className="w-5 h-5 stroke-[1.8]" />
              </div>
              <h3 className="text-sm font-bold text-slate-950">2. Share Your Link</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Get a beautiful event link or QR code and share it with your guests.
              </p>
            </div>

            {/* Step 3 */}
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#FAF9F6] border border-slate-200/80 flex items-center justify-center text-[#B47D49] shadow-2xs">
                <ScanFace className="w-5 h-5 stroke-[1.8]" />
              </div>
              <h3 className="text-sm font-bold text-slate-950">3. Find Yourself</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Guests find a photo they&apos;re in and click &quot;Find More Photos&quot;.
              </p>
            </div>

            {/* Step 4 */}
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#FAF9F6] border border-slate-200/80 flex items-center justify-center text-[#B47D49] shadow-2xs">
                <ImageIcon className="w-5 h-5 stroke-[1.8]" />
              </div>
              <h3 className="text-sm font-bold text-slate-950">4. Get All Your Photos</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                AI finds all the photos they appear in. Download and cherish the memories.
              </p>
            </div>
          </div>

          {/* Bottom Banner Card (Exact replica from screenshot) */}
          <div className="rounded-2xl bg-slate-950 text-white p-5 sm:p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-slate-200 flex-shrink-0">
                <Camera className="w-6 h-6 stroke-[1.8]" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm sm:text-base font-bold text-white">
                  Built for photographers. Loved by everyone.
                </h4>
                <p className="text-xs text-slate-400 font-normal">
                  The easiest way to deliver event photos and let people find themselves.
                </p>
              </div>
            </div>

            <button
              onClick={onOpenCreateEvent}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#B47D49] hover:bg-[#A36D39] text-white text-xs sm:text-sm font-semibold transition-all duration-200 shadow-md flex-shrink-0 cursor-pointer"
            >
              <span>Create Your Event</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Featured Live Events Showcase */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold tracking-[0.2em] text-[#B47D49] uppercase">
              LIVE EVENT ALBUMS
            </div>
            <h2 className="font-serif-heading text-3xl sm:text-4xl text-slate-950 font-normal mt-1">
              Explore recent events
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Select any event album below to experience instant face matching in action.
            </p>
          </div>

          <button
            onClick={onNavigateToStudio}
            className="flex items-center gap-1.5 text-xs font-bold text-[#B47D49] hover:text-[#935D29] transition self-start sm:self-auto"
          >
            <span>Open Photographer Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((ev) => (
            <div
              key={ev.id}
              onClick={() => onExploreEvent(ev)}
              className="group cursor-pointer rounded-3xl overflow-hidden bg-white border border-slate-200/80 hover:border-[#B47D49]/50 hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              {/* Event Image */}
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                <img
                  src={ev.cover_url || "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=600&q=80"}
                  alt={ev.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/95 text-slate-900 backdrop-blur-xs shadow-xs">
                  {ev.total_photos} photos
                </div>
              </div>

              {/* Event Content */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-[#B47D49] uppercase tracking-wider">
                    {ev.date || "2026"}
                  </div>
                  <h3 className="font-serif-heading text-xl font-medium text-slate-950 group-hover:text-[#B47D49] transition">
                    {ev.title}
                  </h3>
                  {ev.location && (
                    <p className="text-xs text-slate-500">{ev.location}</p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>Browse & Find Photos</span>
                  <ArrowRight className="w-4 h-4 text-[#B47D49] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Video Demo Modal */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold tracking-widest text-[#B47D49] uppercase">Product Demo</span>
                <h3 className="font-serif-heading text-2xl text-slate-950">How Momento Works</h3>
              </div>
              <button
                onClick={() => setIsVideoModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-video bg-slate-900 rounded-2xl overflow-hidden relative flex items-center justify-center">
              <img
                src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=80"
                alt="Demo preview"
                className="w-full h-full object-cover opacity-50"
              />
              <div className="absolute text-center p-6 text-white space-y-2">
                <div className="w-14 h-14 rounded-full bg-[#B47D49] text-white flex items-center justify-center mx-auto shadow-lg">
                  <Play className="w-6 h-6 fill-white ml-0.5" />
                </div>
                <div className="text-sm font-bold">Interactive Event Demo Live in Your Browser</div>
                <p className="text-xs text-slate-300 max-w-sm">
                  Click &quot;Find Your Photos&quot; on the hero section to immediately try selecting a face and matching all pictures.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => {
                  setIsVideoModalOpen(false);
                  onNavigateToGallery();
                }}
                className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-bold hover:bg-slate-800 transition"
              >
                Try Live Demo Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clean Minimalist Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-script-logo text-2xl text-slate-950 font-normal">Momento</span>
            <span>— Event photos, made effortless.</span>
          </div>

          <div className="flex items-center gap-6">
            <button onClick={onNavigateToGallery} className="hover:text-slate-900 font-medium">
              Find Photos
            </button>
            <button onClick={onNavigateToStudio} className="hover:text-slate-900 font-medium">
              For Photographers
            </button>
            <button onClick={onOpenCreateEvent} className="hover:text-slate-900 font-medium">
              Create Event
            </button>
          </div>

          <div>
            © {new Date().getFullYear()} Momento. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

import React, { useState, useEffect, useCallback } from "react";
import { Navbar } from "./components/Navbar";
import { LandingPage } from "./components/LandingPage";
import { AttendeeGallery } from "./components/AttendeeGallery";
import { PhotographerDashboard } from "./components/PhotographerDashboard";
import { FacePickerModal } from "./components/FacePickerModal";
import { PhotoLightbox } from "./components/PhotoLightbox";
import { MatchResultsView } from "./components/MatchResultsView";
import { CreateEventModal } from "./components/CreateEventModal";
import { UploadModal } from "./components/UploadModal";
import { ShareModal } from "./components/ShareModal";
import { SelfieSearchModal } from "./components/SelfieSearchModal";
import { EventItem, PhotoItem, DetectedFace, MatchResponse } from "./types";
import { Loader2 } from "lucide-react";

export default function App() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [currentEvent, setCurrentEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeView, setActiveView] = useState<"landing" | "attendee" | "photographer">("landing");

  // Lightbox & Face Selection state
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoItem | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number>(0);
  const [facePickerPhoto, setFacePickerPhoto] = useState<PhotoItem | null>(null);
  const [isSearchingFace, setIsSearchingFace] = useState<boolean>(false);
  const [isSelfieModalOpen, setIsSelfieModalOpen] = useState<boolean>(false);

  // Match Results state
  const [matchData, setMatchData] = useState<MatchResponse | null>(null);

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [shareTargetEvent, setShareTargetEvent] = useState<EventItem | null>(null);

  // Fetch all events
  const fetchEvents = useCallback(async (selectSlug?: string) => {
    try {
      const resp = await fetch("/api/events");
      const data = await resp.json();
      if (data.success && data.events) {
        setEvents(data.events);

        // Determine which event to select
        let target = data.events[0];
        if (selectSlug) {
          const matched = data.events.find(
            (e: EventItem) => e.slug === selectSlug || e.id === selectSlug
          );
          if (matched) {
            target = matched;
            setActiveView("attendee");
          }
        }

        if (target) {
          await loadEventDetails(target.slug || target.id);
        }
      }
    } catch (err) {
      console.error("Failed to fetch events:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch full details of an event including photos and detected faces
  const loadEventDetails = async (slugOrId: string) => {
    try {
      const resp = await fetch(`/api/events/${encodeURIComponent(slugOrId)}`);
      const contentType = resp.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const data = await resp.json().catch(() => null);
        if (data && data.success && data.event) {
          setCurrentEvent(data.event);
          // Reset match view when switching events
          setMatchData(null);
        }
      }
    } catch (err) {
      console.error("Failed to load event details:", err);
    }
  };

  // Initial load
  useEffect(() => {
    // Check if URL has a specific slug path like /e/slug
    const pathname = window.location.pathname;
    const match = pathname.match(/\/e\/([a-zA-Z0-9_-]+)/);
    const slug = match ? match[1] : undefined;
    fetchEvents(slug);
  }, [fetchEvents]);

  // Background processing status polling
  useEffect(() => {
    if (!currentEvent || currentEvent.status !== "processing") return;
    const interval = setInterval(async () => {
      try {
        const resp = await fetch(`/api/events/${currentEvent.id}/process-status`);
        const data = await resp.json();
        if (data.success && data.status) {
          if (data.status.status === "ready") {
            loadEventDetails(currentEvent.id);
            fetchEvents();
          } else {
            setCurrentEvent((prev) =>
              prev
                ? {
                    ...prev,
                    status: data.status.status,
                    processed_photos: data.status.processed,
                    total_photos: data.status.total,
                  }
                : null
            );
          }
        }
      } catch (err) {
        console.error("Status polling failed:", err);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [currentEvent, fetchEvents]);

  // Face Matching handler
  const handleSelectFaceAndSearch = async (face: DetectedFace, sourcePhoto?: PhotoItem) => {
    if (!currentEvent) return;
    const srcPhoto = sourcePhoto || facePickerPhoto;
    if (!srcPhoto) return;

    setIsSearchingFace(true);
    try {
      const resp = await fetch("/api/match-face", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: currentEvent.id,
          sourcePhotoId: srcPhoto.id,
          faceId: face.id,
        }),
      });

      const data = await resp.json();
      if (data.success) {
        setMatchData(data);
        setFacePickerPhoto(null);
        setLightboxPhoto(null);
        setActiveView("attendee");
      } else {
        alert(data.error || "No matching photos found in this event.");
      }
    } catch (err) {
      console.error("Match face error:", err);
      alert("Failed to search event photos. Please try again.");
    } finally {
      setIsSearchingFace(false);
    }
  };

  // Create Event Handler
  const handleCreateEvent = async (eventData: {
    title: string;
    slug: string;
    date: string;
    location: string;
    description: string;
    cover_url: string;
  }) => {
    try {
      const resp = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(eventData),
      });
      const data = await resp.json();
      if (data.success && data.event) {
        await fetchEvents(data.event.slug);
        setActiveView("attendee");
      }
    } catch (err) {
      console.error("Create event failed:", err);
    }
  };

  // Delete Event Handler
  const handleDeleteEvent = async (eventId: string) => {
    try {
      const resp = await fetch(`/api/events/${eventId}`, { method: "DELETE" });
      const data = await resp.json();
      if (data.success) {
        setEvents((prev) => {
          const updated = prev.filter((e) => e.id !== eventId);
          if (currentEvent?.id === eventId) {
            if (updated.length > 0) {
              loadEventDetails(updated[0].slug || updated[0].id);
            } else {
              setCurrentEvent(null);
              setActiveView("photographer");
            }
          }
          return updated;
        });
        await fetchEvents();
      }
    } catch (err) {
      console.error("Delete event failed:", err);
    }
  };

  // Delete Photo Handler
  const handleDeletePhoto = async (photo: PhotoItem) => {
    if (!currentEvent) return;
    try {
      const resp = await fetch(`/api/events/${currentEvent.id}/photos/${photo.id}`, {
        method: "DELETE",
      });
      const data = await resp.json();
      if (data.success) {
        // Remove photo from currentEvent state immediately
        setCurrentEvent((prev) => {
          if (!prev) return null;
          const updatedPhotos = (prev.photos || []).filter((p) => p.id !== photo.id);
          return {
            ...prev,
            photos: updatedPhotos,
            total_photos: updatedPhotos.length,
          };
        });

        // Close lightbox if the deleted photo was open
        if (lightboxPhoto?.id === photo.id) {
          setLightboxPhoto(null);
        }

        // Refresh event metadata in list
        fetchEvents();
      }
    } catch (err) {
      console.error("Delete photo failed:", err);
    }
  };

  // Update faces (coordinates, labels) for a photo
  const handleUpdatePhotoFaces = async (photoId: string, updatedFaces: DetectedFace[]) => {
    if (!currentEvent) return;

    // Update currentEvent in state
    setCurrentEvent((prev) => {
      if (!prev) return null;
      const updatedPhotos = (prev.photos || []).map((p) => {
        if (p.id === photoId) {
          return { ...p, faces: updatedFaces };
        }
        return p;
      });
      return { ...prev, photos: updatedPhotos };
    });

    // Also update lightboxPhoto if currently open
    if (lightboxPhoto && lightboxPhoto.id === photoId) {
      setLightboxPhoto((prev) => (prev ? { ...prev, faces: updatedFaces } : null));
    }

    // Persist to server
    try {
      await fetch(`/api/events/${encodeURIComponent(currentEvent.id)}/photos/${encodeURIComponent(photoId)}/faces`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ faces: updatedFaces }),
      });
    } catch (err) {
      console.warn("Could not save face box updates:", err);
    }
  };

  // Simulate Large Scale Batch Processing
  const handleSimulateLargeProcessing = async (eventId: string, count: number) => {
    try {
      const resp = await fetch(`/api/events/${eventId}/simulate-batch-process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ totalPhotos: count }),
      });
      const data = await resp.json();
      if (data.success) {
        setCurrentEvent((prev) =>
          prev
            ? {
                ...prev,
                status: "processing",
                total_photos: count,
                processed_photos: data.job.processed,
              }
            : null
        );
        fetchEvents();
      }
    } catch (err) {
      console.error("Simulation trigger failed:", err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center text-slate-900 p-6 space-y-4">
        <span className="font-script-logo text-5xl text-slate-950">Momento</span>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Loader2 className="w-4 h-4 text-[#B47D49] animate-spin" />
          <span>Opening event collections...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col font-sans selection:bg-[#B47D49]/20 selection:text-[#B47D49]">
      {/* Top Navigation */}
      <Navbar
        currentEvent={currentEvent}
        events={events}
        activeView={activeView}
        onViewChange={(v) => {
          setActiveView(v);
          setMatchData(null);
        }}
        onSelectEvent={(e) => loadEventDetails(e.slug || e.id)}
        onOpenCreateEvent={() => setIsCreateModalOpen(true)}
        onOpenShareModal={() => {
          setShareTargetEvent(currentEvent);
          setIsShareModalOpen(true);
        }}
      />

      {/* Main View Area */}
      <main className="flex-1">
        {activeView === "landing" ? (
          // Landing Page matching the user's uploaded mockup
          <LandingPage
            events={events}
            onExploreEvent={(ev) => {
              loadEventDetails(ev.slug || ev.id);
              setActiveView("attendee");
            }}
            onOpenCreateEvent={() => setIsCreateModalOpen(true)}
            onNavigateToGallery={() => {
              if (currentEvent) {
                setActiveView("attendee");
              } else if (events.length > 0) {
                loadEventDetails(events[0].slug || events[0].id);
                setActiveView("attendee");
              }
            }}
            onNavigateToStudio={() => setActiveView("photographer")}
          />
        ) : matchData && currentEvent ? (
          // Match Results View (Attendee found their photos!)
          <MatchResultsView
            event={currentEvent}
            matchData={matchData}
            onBackToGallery={() => setMatchData(null)}
            onOpenPhotoLightbox={(photo, idx) => {
              setLightboxPhoto(photo);
              setLightboxIndex(idx);
            }}
            onOpenShareModal={() => {
              setShareTargetEvent(currentEvent);
              setIsShareModalOpen(true);
            }}
          />
        ) : activeView === "attendee" && currentEvent ? (
          // Attendee Photo Gallery
          <AttendeeGallery
            event={currentEvent}
            onOpenPhotoLightbox={(photo, idx) => {
              setLightboxPhoto(photo);
              setLightboxIndex(idx);
            }}
            onOpenFacePicker={(photo) => setFacePickerPhoto(photo)}
            onOpenSelfieSearch={() => setIsSelfieModalOpen(true)}
            onOpenShareModal={() => {
              setShareTargetEvent(currentEvent);
              setIsShareModalOpen(true);
            }}
            onDeletePhoto={handleDeletePhoto}
          />
        ) : (
          // Photographer Studio Dashboard
          <PhotographerDashboard
            events={events}
            currentEvent={currentEvent}
            onSelectEvent={(ev) => loadEventDetails(ev.slug || ev.id)}
            onOpenCreateEvent={() => setIsCreateModalOpen(true)}
            onOpenUploadModal={() => setIsUploadModalOpen(true)}
            onOpenShareModal={(ev) => {
              setShareTargetEvent(ev);
              setIsShareModalOpen(true);
            }}
            onDeleteEvent={handleDeleteEvent}
            onSimulateLargeBatch={handleSimulateLargeProcessing}
            onViewAsAttendee={(ev) => {
              loadEventDetails(ev.slug || ev.id);
              setActiveView("attendee");
              setMatchData(null);
            }}
          />
        )}
      </main>

      {/* Lightbox Modal */}
      {lightboxPhoto && currentEvent && (
        <PhotoLightbox
          photo={lightboxPhoto}
          photos={currentEvent.photos || []}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxPhoto(null)}
          onNavigate={(newIdx) => {
            const nextPhoto = (currentEvent.photos || [])[newIdx];
            if (nextPhoto) {
              setLightboxPhoto(nextPhoto);
              setLightboxIndex(newIdx);
            }
          }}
          onOpenFacePicker={(p) => {
            setLightboxPhoto(null);
            setFacePickerPhoto(p);
          }}
          onSelectFaceAndSearch={(face, photo) => handleSelectFaceAndSearch(face, photo)}
          onDeletePhoto={handleDeletePhoto}
          onUpdatePhotoFaces={handleUpdatePhotoFaces}
        />
      )}

      {/* Face Picker Modal (Interactive "Who Are You?" Face Selector) */}
      {facePickerPhoto && currentEvent && (
        <FacePickerModal
          photo={facePickerPhoto}
          eventId={currentEvent.id}
          onClose={() => setFacePickerPhoto(null)}
          onSelectFaceAndSearch={handleSelectFaceAndSearch}
          isSearching={isSearchingFace}
        />
      )}

      {/* Create Event Modal */}
      {isCreateModalOpen && (
        <CreateEventModal
          onClose={() => setIsCreateModalOpen(false)}
          onCreate={handleCreateEvent}
        />
      )}

      {/* Upload Photos Modal */}
      {isUploadModalOpen && currentEvent && (
        <UploadModal
          event={currentEvent}
          onClose={() => setIsUploadModalOpen(false)}
          onUploadSuccess={() => {
            loadEventDetails(currentEvent.id);
            fetchEvents();
          }}
        />
      )}

      {/* Share / QR Code Modal */}
      {isShareModalOpen && shareTargetEvent && (
        <ShareModal
          event={shareTargetEvent}
          onClose={() => {
            setIsShareModalOpen(false);
            setShareTargetEvent(null);
          }}
        />
      )}

      {/* Selfie to Find Modal */}
      {isSelfieModalOpen && currentEvent && (
        <SelfieSearchModal
          isOpen={isSelfieModalOpen}
          event={currentEvent}
          onClose={() => setIsSelfieModalOpen(false)}
          onSearchResults={(data) => {
            setMatchData(data);
            setActiveView("attendee");
          }}
        />
      )}
    </div>
  );
}

export interface DetectedFace {
  id: string;
  photo_id: string;
  person_cluster_id?: string;
  bbox: [number, number, number, number]; // [ymin, xmin, ymax, xmax] normalized (0 to 1)
  label: string;
  confidence: number;
}

export interface PhotoItem {
  id: string;
  event_id: string;
  url: string;
  thumbnail_url?: string;
  filename: string;
  width?: number;
  height?: number;
  is_processed?: number;
  created_at?: number;
  faces?: DetectedFace[];
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  date?: string;
  location?: string;
  description?: string;
  cover_url?: string;
  status: "ready" | "processing" | "pending";
  total_photos: number;
  processed_photos: number;
  detected_faces_count: number;
  created_at?: number;
  photos?: PhotoItem[];
}

export interface MatchedFaceInfo {
  face_id: string;
  bbox: [number, number, number, number];
  label: string;
  similarity: number;
  is_target: boolean;
}

export interface MatchedPhotoItem {
  photo_id: string;
  url: string;
  thumbnail_url: string;
  filename: string;
  width?: number;
  height?: number;
  best_similarity: number;
  matched_faces: MatchedFaceInfo[];
}

export interface MatchResponse {
  target_face: {
    id: string;
    photo_id: string;
    label: string;
    bbox: [number, number, number, number];
  };
  event_id: string;
  total_matches: number;
  matches: MatchedPhotoItem[];
}

export interface ProcessingStatus {
  total: number;
  processed: number;
  detectedFaces: number;
  status: "processing" | "ready";
  startedAt?: number;
}

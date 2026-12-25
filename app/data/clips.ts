export type ClipCategory = 'clutch' | 'ace' | 'tournament' | 'highlight' | 'funny';

export interface Clip {
  id: string;
  title: string;
  player: string;
  playerTitle: string;
  playerAvatar?: string;
  game: string;
  gameIcon?: string;
  category: ClipCategory;
  duration: string;        // Display only, e.g. "0:48" or "TBA"
  date: string;            // Display only, e.g. "FEB 2026"
  views: string;           // Display only, e.g. "2.4K" (update manually or via API later)
  likes: number;           // In-session upvote starting value
  /**
   * YouTube video ID (11 characters, e.g. "dQw4w9WgXcQ")
   * Leave undefined if the clip isn't on YouTube yet.
   * The getYouTubeEmbedUrl() util in app/config/youtube.ts generates the full embed URL.
   */
  youtubeVideoId?: string;
  thumbnailUrl?: string;     // Optional direct thumbnail URL (defaults to YouTube thumbnail when youtubeVideoId is set)
  thumbnailGradient: string; // Cyberpunk gradient fallback when thumbnail image unavailable
  tags: string[];
  featured?: boolean;        // Pin to "Play of the Week" spotlight banner
  isPlaceholder?: boolean;   // True when the clip slot is reserved but video isn't uploaded yet
  description: string;
  tournamentName?: string;
}

/**
 * ============================================================================
 * TAG CLUB CLIPS REGISTRY — MAINTENANCE GUIDE
 * ============================================================================
 *
 * Official Playlist: https://youtube.com/playlist?list=PLGJju9UceTqk
 *
 * ADDING A CLIP MANUALLY:
 *    1. Upload the video to the TAG Club clips playlist on YouTube.
 *    2. Copy the 11-char video ID from the URL:
 *       https://www.youtube.com/watch?v=dQw4w9WgXcQ  ->  youtubeVideoId: 'dQw4w9WgXcQ'
 *    3. Add an entry below matching the `Clip` interface.
 *
 * AUTOMATIC PLAYLIST SYNC:
 *    If `NEXT_PUBLIC_YOUTUBE_API_KEY` is configured, the Clips page will also
 *    fetch items directly from playlist `PLGJju9UceTqk` and display them
 *    automatically (or show an empty-playlist state when it has 0 videos).
 *
 * EMPTY STATE:
 *    When this array is empty (and no playlist items are returned by the API),
 *    the Clips page displays a dedicated "No Clips in Playlist Yet" state with
 *    a direct link to the playlist and Discord submission callout.
 * ============================================================================
 */

export const CLIPS: Clip[] = [];

export const CLIP_GAMES = ['All', 'Valorant', 'BGMI', 'FIFA', 'Counter-Strike 2', 'Tekken 8', 'Rocket League'];

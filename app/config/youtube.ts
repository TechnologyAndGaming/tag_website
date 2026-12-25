/**
 * ============================================================================
 * TAG CLUB - YOUTUBE CLIPS & PLAYLIST CONFIGURATION
 * ============================================================================
 *
 * All YouTube links, playlist IDs, and channel references can be customized
 * via environment variables (e.g. in `.env.local` or GitHub Actions Secrets/Vars).
 *
 * HOW TO OVERRIDE THE PLAYLIST:
 * 1. Create or open a playlist on YouTube:
 *    https://youtube.com/playlist?list=PLGJju9UceTqk
 * 2. Copy the Playlist ID from the URL (the part after `list=`).
 * 3. Optionally set in `.env.local` (or repository secrets):
 *    NEXT_PUBLIC_YOUTUBE_CLIPS_PLAYLIST_ID=PLGJju9UceTqk
 *
 * OPTIONAL AUTOMATED SYNC:
 * Set NEXT_PUBLIC_YOUTUBE_API_KEY (YouTube Data API v3 key) to automatically
 * fetch playlist items and detect when the playlist is empty at runtime.
 * ============================================================================
 */

export const DEFAULT_CLIPS_PLAYLIST_ID = 'PLGJju9UceTqk';

export const YOUTUBE_CONFIG = {
  // Main Clips & Highlights YouTube Playlist ID
  clipsPlaylistId:
    process.env.NEXT_PUBLIC_YOUTUBE_CLIPS_PLAYLIST_ID?.trim() || DEFAULT_CLIPS_PLAYLIST_ID,

  // Optional single featured / "Play of the Week" YouTube video ID (11 chars)
  featuredVideoId:
    process.env.NEXT_PUBLIC_YOUTUBE_FEATURED_VIDEO_ID?.trim() || '',

  // Official Club YouTube Channel link
  channelUrl:
    process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL_URL?.trim() || 'https://www.youtube.com/@TAGClubVIT',

  // Optional: YouTube Data API v3 key to enable live playlist item sync
  apiKey: process.env.NEXT_PUBLIC_YOUTUBE_API_KEY?.trim() || '',
};

/**
 * Returns true if no real playlist ID is configured (or still using a placeholder).
 */
export function isPlaceholderPlaylist(): boolean {
  const id = YOUTUBE_CONFIG.clipsPlaylistId;
  return !id || id.startsWith('PL_PLACEHOLDER');
}

/**
 * Generates a clean, privacy-enhanced YouTube embed URL with optimal player params.
 */
export function getYouTubeEmbedUrl({
  videoId,
  playlistId,
  autoplay = true,
}: {
  videoId?: string;
  playlistId?: string;
  autoplay?: boolean;
}): string {
  const base = 'https://www.youtube-nocookie.com/embed';
  const autoParam = autoplay ? '1' : '0';

  if (videoId) {
    return `${base}/${encodeURIComponent(videoId)}?autoplay=${autoParam}&rel=0&modestbranding=1`;
  }

  if (playlistId && !playlistId.startsWith('PL_PLACEHOLDER')) {
    return `${base}/videoseries?list=${encodeURIComponent(playlistId)}&autoplay=${autoParam}&rel=0&modestbranding=1`;
  }

  if (YOUTUBE_CONFIG.featuredVideoId) {
    return `${base}/${encodeURIComponent(YOUTUBE_CONFIG.featuredVideoId)}?autoplay=${autoParam}&rel=0&modestbranding=1`;
  }

  return '';
}

/**
 * Returns a high-quality YouTube thumbnail URL for a given video ID.
 */
export function getYouTubeThumbnailUrl(videoId?: string): string {
  const id = videoId || YOUTUBE_CONFIG.featuredVideoId;
  if (!id) return '';
  return `https://img.youtube.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
}

/**
 * Returns the direct YouTube watch URL for a video or playlist.
 */
export function getYouTubeWatchUrl({
  videoId,
  playlistId,
}: {
  videoId?: string;
  playlistId?: string;
}): string {
  if (videoId) {
    return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
  }

  if (playlistId && !playlistId.startsWith('PL_PLACEHOLDER')) {
    return `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;
  }

  if (YOUTUBE_CONFIG.featuredVideoId) {
    return `https://www.youtube.com/watch?v=${encodeURIComponent(YOUTUBE_CONFIG.featuredVideoId)}`;
  }

  return YOUTUBE_CONFIG.channelUrl;
}

export interface YouTubePlaylistVideo {
  videoId: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnailUrl?: string;
  channelTitle?: string;
}

interface YouTubeApiPlaylistItem {
  snippet?: {
    title?: string;
    description?: string;
    publishedAt?: string;
    channelTitle?: string;
    resourceId?: { videoId?: string };
    thumbnails?: {
      maxres?: { url?: string };
      standard?: { url?: string };
      high?: { url?: string };
      medium?: { url?: string };
      default?: { url?: string };
    };
  };
}

/**
 * Fetches videos from the configured YouTube playlist via Data API v3.
 * Returns null if no API key is configured or the request fails.
 * Returns [] if the playlist exists and currently has no public videos.
 */
export async function fetchYouTubePlaylistVideos(
  playlistId: string = YOUTUBE_CONFIG.clipsPlaylistId,
  signal?: AbortSignal
): Promise<YouTubePlaylistVideo[] | null> {
  if (!YOUTUBE_CONFIG.apiKey || !playlistId || playlistId.startsWith('PL_PLACEHOLDER')) {
    return null;
  }

  const url =
    `https://www.googleapis.com/youtube/v3/playlistItems` +
    `?part=snippet&maxResults=50&playlistId=${encodeURIComponent(playlistId)}` +
    `&key=${encodeURIComponent(YOUTUBE_CONFIG.apiKey)}`;

  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return null;

    const data = (await res.json()) as { items?: YouTubeApiPlaylistItem[] };
    const items = data.items ?? [];

    return items
      .map((item): YouTubePlaylistVideo | null => {
        const snippet = item.snippet;
        const videoId = snippet?.resourceId?.videoId;
        const title = snippet?.title?.trim();
        // Skip private/deleted placeholder entries returned by YouTube API
        if (!videoId || !title || title === 'Deleted video' || title === 'Private video') {
          return null;
        }
        const thumbs = snippet?.thumbnails;
        return {
          videoId,
          title,
          description: snippet?.description?.trim() || 'Official TAG Club highlight clip from YouTube.',
          publishedAt: snippet?.publishedAt || '',
          thumbnailUrl:
            thumbs?.maxres?.url ||
            thumbs?.standard?.url ||
            thumbs?.high?.url ||
            thumbs?.medium?.url ||
            thumbs?.default?.url ||
            getYouTubeThumbnailUrl(videoId),
          channelTitle: snippet?.channelTitle || 'TAG Club VIT',
        };
      })
      .filter((v): v is YouTubePlaylistVideo => v !== null);
  } catch {
    return null;
  }
}

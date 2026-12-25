'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PageBackground from '../components/PageBackground';
import ClipModal from '../components/ClipModal';
import { CLIPS, CLIP_GAMES, type Clip, type ClipCategory } from '../data/clips';
import { playBlip, playSelect, playPowerUp } from '../components/SoundEffects';
import { recordPageVisit, recordInteraction } from '../components/EasterEggs';
import {
  YOUTUBE_CONFIG,
  fetchYouTubePlaylistVideos,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
  isPlaceholderPlaylist,
  type YouTubePlaylistVideo,
} from '../config/youtube';

const GRADIENTS = [
  'from-rose-900/60 via-purple-950/80 to-black',
  'from-cyan-950/70 via-zinc-950/80 to-black',
  'from-amber-950/70 via-zinc-950/80 to-black',
  'from-emerald-950/70 via-gray-950/80 to-black',
];

function formatPublishedDate(iso: string): string {
  if (!iso) return 'RECENT';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'RECENT';
  return parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();
}

function inferGameFromTitle(title: string): { game: string; icon: string } {
  const lower = title.toLowerCase();
  if (lower.includes('valorant') || lower.includes('valo')) return { game: 'Valorant', icon: '🎯' };
  if (lower.includes('bgmi') || lower.includes('pubg')) return { game: 'BGMI', icon: '💥' };
  if (lower.includes('fifa') || lower.includes('fc2') || lower.includes('ea fc')) return { game: 'FIFA', icon: '⚽' };
  if (lower.includes('cs2') || lower.includes('counter-strike') || lower.includes('cs:go')) return { game: 'Counter-Strike 2', icon: '🔫' };
  if (lower.includes('tekken')) return { game: 'Tekken 8', icon: '🥊' };
  if (lower.includes('rocket league') || lower.includes('rl')) return { game: 'Rocket League', icon: '🚗' };
  return { game: 'TAG Vault', icon: '🎮' };
}

function inferCategoryFromTitle(title: string): ClipCategory {
  const lower = title.toLowerCase();
  if (lower.includes('ace')) return 'ace';
  if (lower.includes('clutch') || lower.includes('1v')) return 'clutch';
  if (lower.includes('tournament') || lower.includes('vgl') || lower.includes('finals')) return 'tournament';
  if (lower.includes('fail') || lower.includes('funny')) return 'funny';
  return 'highlight';
}

function mapYouTubeVideoToClip(video: YouTubePlaylistVideo, index: number): Clip {
  const { game, icon } = inferGameFromTitle(`${video.title} ${video.description}`);
  const category = inferCategoryFromTitle(video.title);
  return {
    id: `yt-${video.videoId}`,
    title: video.title,
    player: video.channelTitle || 'TAG Club VIT',
    playerTitle: 'Playlist Upload',
    playerAvatar: icon,
    game,
    gameIcon: icon,
    category,
    duration: 'YT',
    date: formatPublishedDate(video.publishedAt),
    views: '',
    likes: 0,
    youtubeVideoId: video.videoId,
    thumbnailUrl: video.thumbnailUrl || getYouTubeThumbnailUrl(video.videoId),
    thumbnailGradient: GRADIENTS[index % GRADIENTS.length],
    tags: [game, category.toUpperCase(), 'YouTube'],
    isPlaceholder: false,
    description: video.description,
  };
}

function categoryBadge(category: ClipCategory) {
  switch (category) {
    case 'clutch':
      return { label: 'CLUTCH', color: 'bg-red-500/15 text-red-400 border-red-500/30', icon: '🔥' };
    case 'ace':
      return { label: 'ACE', color: 'bg-yellow-400/15 text-yellow-400 border-yellow-400/30', icon: '⚡' };
    case 'tournament':
      return { label: 'TOURNAMENT', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', icon: '🏆' };
    case 'funny':
      return { label: 'FAIL & FUNNY', color: 'bg-amber-500/15 text-amber-400 border-amber-500/30', icon: '😂' };
    case 'highlight':
    default:
      return { label: 'HIGHLIGHT', color: 'bg-purple-500/15 text-purple-300 border-purple-500/30', icon: '⭐' };
  }
}

function ClipCard({
  clip,
  onPlay,
}: {
  clip: Clip;
  onPlay: (clip: Clip) => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const cat = categoryBadge(clip.category);
  const isStandby = clip.isPlaceholder || !clip.youtubeVideoId;
  const thumbnailUrl = !isStandby && !thumbFailed
    ? clip.thumbnailUrl || getYouTubeThumbnailUrl(clip.youtubeVideoId)
    : '';

  const handleClick = () => {
    playPowerUp();
    recordInteraction('like');
    onPlay(clip);
  };

  return (
    <div
      onClick={handleClick}
      className={`group relative bg-[#0c0c12] rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 flex flex-col justify-between border-2 ${
        isStandby ? 'border-dashed border-zinc-700' : 'border-zinc-800'
      } ${
        isHovered
          ? 'border-yellow-400 shadow-[4px_4px_0px_0px_#fff400] -translate-x-0.5 -translate-y-0.5'
          : 'hover:border-zinc-700'
      }`}
      onMouseEnter={() => {
        setIsHovered(true);
        playBlip();
      }}
      onMouseLeave={() => setIsHovered(false)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleClick();
      }}
    >
      {/* Video Thumbnail Viewport */}
      <div className={`relative aspect-video w-full bg-gradient-to-br ${clip.thumbnailGradient} flex items-center justify-center overflow-hidden border-b border-white/[0.06]`}>
        {thumbnailUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbnailUrl}
              alt={clip.title}
              loading="lazy"
              onError={() => setThumbFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/40 pointer-events-none" />
          </>
        ) : (
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: 'linear-gradient(to right, #fff400 1px, transparent 1px), linear-gradient(to bottom, #fff400 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        )}

        {/* Play Button */}
        <div className={`relative z-10 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-xl ${
          isStandby
            ? `border border-dashed border-yellow-400/40 bg-yellow-400/10 ${isHovered ? 'scale-110 border-yellow-400/60' : ''}`
            : `bg-yellow-400 text-black ${isHovered ? 'scale-110 bg-yellow-300 shadow-[0_0_20px_rgba(255,244,0,0.4)]' : 'opacity-90'}`
        }`}>
          {isStandby
            ? <span className="text-yellow-400/60 text-xl">⏳</span>
            : <span className="text-xl ml-1 font-bold">▶</span>
          }
        </div>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-black/80 text-white border border-white/10 backdrop-blur-md">
            {clip.gameIcon} {clip.game}
          </span>
          <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full border backdrop-blur-md ${cat.color}`}>
            {cat.icon} {cat.label}
          </span>
          {isStandby && (
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-yellow-400/10 text-yellow-400/90 border border-yellow-400/30 backdrop-blur-md">
              STANDBY
            </span>
          )}
        </div>

        {/* Duration / Date Chip */}
        {clip.duration && clip.duration !== 'TBA' && (
          <div className="absolute bottom-3 right-3 z-10 text-[11px] font-mono bg-black/90 text-yellow-400 border border-white/10 px-2 py-0.5 rounded-md font-bold">
            {clip.duration === 'YT' ? clip.date : `⏱️ ${clip.duration}`}
          </div>
        )}
      </div>

      {/* Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-white group-hover:text-yellow-300 transition-colors line-clamp-2 mb-1.5">
            {clip.title}
          </h3>
          <p className="text-zinc-400 text-xs line-clamp-2 mb-4 leading-relaxed">
            {clip.description}
          </p>
        </div>

        {/* Player & Stats Row */}
        <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-lg">{clip.playerAvatar ?? '🎮'}</span>
            <div>
              <div className="text-zinc-200 font-bold leading-tight">{clip.player}</div>
              <div className="text-zinc-500 font-mono text-[10px] leading-tight">{clip.playerTitle}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-zinc-500 font-mono text-[11px]">
            {clip.views && clip.views !== 'TBA' && <span>👁️ {clip.views}</span>}
            {isStandby
              ? <span className="text-yellow-400/60 font-semibold">SOON</span>
              : <span className="text-red-400 font-semibold">❤️ {clip.likes}</span>
            }
          </div>
        </div>
      </div>
    </div>
  );
}

function PlaylistBanner({
  playlistStatus,
  clipCount,
}: {
  playlistStatus: 'loading' | 'empty' | 'ready';
  clipCount: number;
}) {
  const [showEmbed, setShowEmbed] = useState(false);
  const hasRealPlaylist = !isPlaceholderPlaylist();
  const playlistWatchUrl = getYouTubeWatchUrl({ playlistId: YOUTUBE_CONFIG.clipsPlaylistId });

  const embedUrl = getYouTubeEmbedUrl({
    playlistId: YOUTUBE_CONFIG.clipsPlaylistId,
    autoplay: false,
  });

  const isEmpty = playlistStatus === 'empty';

  return (
    <section className="mb-12 bg-zinc-950/80 border-2 border-zinc-800 backdrop-blur-md rounded-3xl overflow-hidden shadow-[6px_6px_0px_0px_rgba(255,255,255,0.06)]">
      {/* Banner Header */}
      <div className="flex flex-wrap items-center justify-between px-4 sm:px-6 py-3 sm:py-3.5 border-b border-white/[0.06] bg-zinc-900/40 gap-2">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${isEmpty ? 'bg-yellow-400' : 'bg-red-500 animate-pulse'}`} />
            <span className={`text-xs font-mono font-bold tracking-wider ${isEmpty ? 'text-yellow-400' : 'text-red-400'}`}>
              YOUTUBE PLAYLIST
            </span>
          </div>
          <span className="text-zinc-600 hidden sm:inline">•</span>
          <span className="text-xs font-bold text-white tracking-wide">
            OFFICIAL TAG HIGHLIGHTS THEATER
          </span>
          {playlistStatus === 'loading' ? (
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-400/10 text-cyan-400 border border-cyan-400/30">
              SYNCING...
            </span>
          ) : isEmpty ? (
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-yellow-400/10 text-yellow-400 border border-yellow-400/30">
              0 CLIPS UPLOADED
            </span>
          ) : (
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              {clipCount} {clipCount === 1 ? 'CLIP' : 'CLIPS'} LIVE
            </span>
          )}
        </div>
        <a
          href={hasRealPlaylist ? playlistWatchUrl : YOUTUBE_CONFIG.channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono text-red-400 hover:text-red-300 font-bold transition-colors flex items-center gap-1 min-h-[36px]"
          onClick={() => playBlip()}
        >
          {hasRealPlaylist ? 'Open Playlist ↗' : 'Visit Channel ↗'}
        </a>
      </div>

      {!hasRealPlaylist ? (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-3xl text-red-400">
            ▶
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Official YouTube Vault Connected</h3>
            <p className="text-zinc-400 text-xs max-w-md mx-auto leading-relaxed">
              Explore premier esports scrims, campus tournament recaps, and clutch compilations on the official TAG Club YouTube channel.
            </p>
          </div>
          <a
            href={YOUTUBE_CONFIG.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition-all shadow-[0_0_15px_rgba(239,68,68,0.3)]"
          >
            <span>▶</span>
            Open TAG Club YouTube
          </a>
        </div>
      ) : showEmbed ? (
        <div className="relative">
          <div className="aspect-video w-full bg-black">
            <iframe
              src={embedUrl}
              title="TAG Club Clips Playlist"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          {isEmpty && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-2.5 bg-zinc-900/90 border-t border-white/[0.06] text-xs font-mono">
              <span className="text-zinc-400">
                Seeing an empty player? Upload your first clip to the playlist to populate it.
              </span>
              <button
                onClick={() => {
                  playBlip();
                  setShowEmbed(false);
                }}
                className="text-yellow-400 hover:text-yellow-300 font-bold"
              >
                Hide Player
              </button>
            </div>
          )}
        </div>
      ) : playlistStatus === 'loading' ? (
        <div className="flex flex-col items-center justify-center py-14 px-6 text-center gap-3">
          <div className="w-12 h-12 rounded-xl border-2 border-cyan-400/40 bg-cyan-400/10 flex items-center justify-center text-2xl animate-pulse">
            📡
          </div>
          <div className="text-xs font-arcade text-cyan-400">SYNCING PLAYLIST FEED...</div>
          <p className="text-zinc-500 text-xs font-mono">
            Checking playlist {YOUTUBE_CONFIG.clipsPlaylistId} for new clips
          </p>
        </div>
      ) : isEmpty ? (
        <div className="relative py-12 sm:py-16 px-6 text-center bg-gradient-to-br from-zinc-950 via-[#0c0c14] to-black overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.07] pointer-events-none"
            style={{
              backgroundImage: 'linear-gradient(to right, #fff400 1px, transparent 1px), linear-gradient(to bottom, #fff400 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-yellow-400/10 border-2 border-dashed border-yellow-400/50 flex items-center justify-center text-3xl shadow-[4px_4px_0px_0px_rgba(255,244,0,0.15)]">
              🎞️
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 mb-2 rounded bg-zinc-900 border border-zinc-700 text-[10px] font-mono text-zinc-400">
                <span>ID:</span>
                <span className="text-yellow-400 font-bold">{YOUTUBE_CONFIG.clipsPlaylistId}</span>
              </div>
              <h3 className="font-arcade text-sm sm:text-base text-white mb-2 leading-relaxed">
                PLAYLIST LINKED — <span className="text-yellow-400">AWAITING CLIPS</span>
              </h3>
              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                The official TAG Club clips playlist is connected and ready, but no highlights have been uploaded to it yet. Check back soon or submit your best play to kick off the vault!
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <a
                href={playlistWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playSelect()}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_#ffffff] transition-all min-h-[44px]"
              >
                <span>▶</span>
                Open YouTube Playlist ↗
              </a>
              <button
                onClick={() => {
                  playPowerUp();
                  setShowEmbed(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-yellow-400 font-bold text-xs rounded-xl border-2 border-zinc-700 hover:border-yellow-400 transition-all min-h-[44px]"
              >
                <span>📺</span>
                Load Player Embed
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="relative aspect-video bg-gradient-to-br from-red-950/20 via-zinc-950 to-black flex flex-col items-center justify-center gap-4 cursor-pointer group"
          onClick={() => {
            playPowerUp();
            setShowEmbed(true);
          }}
        >
          <div className="w-20 h-20 rounded-2xl bg-red-600/20 border border-red-500/40 group-hover:bg-red-600/30 group-hover:border-red-400 flex items-center justify-center text-4xl transition-all duration-300 group-hover:scale-110 shadow-2xl">
            <span className="ml-1 text-white">▶</span>
          </div>
          <div className="text-center px-4">
            <div className="text-sm font-bold text-white mb-1">TAG Club Official Highlights Reel</div>
            <div className="text-xs text-zinc-500 font-mono">Click to load interactive YouTube playlist player</div>
          </div>
          <div className="absolute bottom-4 right-4 text-[11px] font-mono bg-red-600 text-white font-bold px-3 py-1 rounded-full">
            ▶ PLAYLIST
          </div>
        </div>
      )}
    </section>
  );
}

export default function ClipsPage() {
  const [selectedGame, setSelectedGame] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeClip, setActiveClip] = useState<Clip | null>(null);
  const [playlistClips, setPlaylistClips] = useState<Clip[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(() => Boolean(YOUTUBE_CONFIG.apiKey && !isPlaceholderPlaylist()));

  useEffect(() => {
    recordPageVisit('clips');
  }, []);

  useEffect(() => {
    if (!YOUTUBE_CONFIG.apiKey || isPlaceholderPlaylist()) return;

    const controller = new AbortController();
    fetchYouTubePlaylistVideos(YOUTUBE_CONFIG.clipsPlaylistId, controller.signal)
      .then((videos) => {
        if (controller.signal.aborted) return;
        if (videos && videos.length > 0) {
          setPlaylistClips(videos.map(mapYouTubeVideoToClip));
        } else {
          setPlaylistClips([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsSyncing(false);
      });

    return () => controller.abort();
  }, []);

  // Merge manually curated clips with any live YouTube playlist items (deduplicated by youtubeVideoId)
  const allClips = useMemo(() => {
    const manual = CLIPS.filter((c) => !c.isPlaceholder);
    const seenVideoIds = new Set(manual.map((c) => c.youtubeVideoId).filter(Boolean));
    const synced = playlistClips.filter((c) => !c.youtubeVideoId || !seenVideoIds.has(c.youtubeVideoId));
    return [...manual, ...synced];
  }, [playlistClips]);

  const playlistStatus: 'loading' | 'empty' | 'ready' = isSyncing
    ? 'loading'
    : allClips.length === 0
    ? 'empty'
    : 'ready';

  const availableGames = useMemo(() => {
    if (allClips.length === 0) return CLIP_GAMES;
    const dynamic = Array.from(new Set(allClips.map((c) => c.game)));
    return ['All', ...Array.from(new Set([...CLIP_GAMES.slice(1), ...dynamic]))];
  }, [allClips]);

  const filteredClips = useMemo(() => {
    return allClips.filter((c) => {
      if (selectedGame !== 'All' && c.game !== selectedGame) return false;
      if (selectedCategory !== 'all' && c.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          c.title.toLowerCase().includes(q) ||
          c.player.toLowerCase().includes(q) ||
          c.game.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [allClips, selectedGame, selectedCategory, searchQuery]);

  const hasActiveFilters = selectedGame !== 'All' || selectedCategory !== 'all' || Boolean(searchQuery.trim());
  const playlistWatchUrl = getYouTubeWatchUrl({ playlistId: YOUTUBE_CONFIG.clipsPlaylistId });

  return (
    <div className="min-h-screen bg-[#060608] text-zinc-100 overflow-hidden relative">
      <PageBackground />
      <Navbar />

      <main className="relative pt-6 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono mb-6">
          <Link href="/" className="hover:text-yellow-400 transition-colors">HOME</Link>
          <span>/</span>
          <span className="text-yellow-400">REPLAY THEATER</span>
        </div>

        {/* Page Title */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-zinc-900 border-2 border-black text-yellow-400 text-xs font-arcade mb-3 shadow-[2px_2px_0px_0px_#fff400]">
            <span>{"// GUILD HIGHLIGHTS VAULT"}</span>
          </div>
          <h1 className="font-arcade text-2xl sm:text-3xl md:text-4xl tracking-tight text-white mb-4 leading-relaxed">
            REPLAY <span className="text-yellow-400">CINEMA &amp; HIGHLIGHTS</span>
          </h1>
          <p className="text-zinc-400 max-w-2xl mx-auto text-sm sm:text-base px-2">
            Watch tournament clutches, 1vX aces, and legendary guild plays. All highlights sourced directly from collegiate scrims and official streams.
          </p>
        </div>

        {/* YouTube Playlist Banner */}
        <PlaylistBanner playlistStatus={playlistStatus} clipCount={allClips.length} />

        {/* Filter Toolbar (only shown when clips are available) */}
        {allClips.length > 0 && (
          <div className="space-y-4 mb-10">
            {/* Game pills */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              <span className="text-xs text-zinc-500 font-mono font-bold uppercase mr-1">GAME:</span>
              {availableGames.map((game) => (
                <button
                  key={game}
                  onClick={() => {
                    playBlip();
                    setSelectedGame(game);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border min-h-[38px] flex items-center ${
                    selectedGame === game
                      ? 'border-yellow-400 bg-yellow-400/20 text-yellow-300'
                      : 'border-white/[0.08] bg-zinc-900/40 text-zinc-400 hover:text-white'
                  }`}
                >
                  {game}
                </button>
              ))}
            </div>

            {/* Category tabs & search */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 max-w-5xl mx-auto">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                {[
                  { key: 'all', label: 'All Plays', icon: '🎬' },
                  { key: 'clutch', label: 'Clutches', icon: '🔥' },
                  { key: 'ace', label: 'Aces', icon: '⚡' },
                  { key: 'tournament', label: 'Tournament', icon: '🏆' },
                  { key: 'funny', label: 'Guild Fails', icon: '😂' },
                  { key: 'highlight', label: 'Highlights', icon: '⭐' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => {
                      playSelect();
                      setSelectedCategory(tab.key);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border min-h-[38px] flex items-center ${
                      selectedCategory === tab.key
                        ? 'border-yellow-400 bg-yellow-400/15 text-yellow-400'
                        : 'border-white/[0.08] bg-zinc-900/40 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="mr-1">{tab.icon}</span> {tab.label}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div className="relative w-full md:w-72">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search player, game, or tags..."
                  className="w-full bg-zinc-950/80 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-yellow-400 transition-colors min-h-[44px]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-2.5 text-xs text-zinc-500 hover:text-white"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Clips Grid / Empty States */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {playlistStatus === 'loading' ? (
            [0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="bg-[#0c0c12] border-2 border-zinc-800 rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="aspect-video w-full bg-zinc-900" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-zinc-800 rounded w-3/4" />
                  <div className="h-3 bg-zinc-900 rounded w-full" />
                  <div className="h-3 bg-zinc-900 rounded w-1/2" />
                </div>
              </div>
            ))
          ) : allClips.length === 0 ? (
            <div className="col-span-full py-14 px-6 text-center bg-[#0c0c14] border-2 border-dashed border-zinc-700 rounded-3xl max-w-3xl mx-auto w-full">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-yellow-400/10 border-2 border-yellow-400/40 flex items-center justify-center text-3xl">
                📭
              </div>
              <h3 className="font-arcade text-sm sm:text-base text-white mb-2 leading-relaxed">
                NO CLIPS ON THE PLAYLIST YET
              </h3>
              <p className="text-zinc-400 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed mb-6">
                Our highlight reel is currently empty while fresh tournament VODs and campus clutches are being edited and uploaded to YouTube. Once clips are added to the playlist, they&apos;ll appear right here.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href={playlistWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playSelect()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white hover:text-yellow-400 font-bold text-xs rounded-xl border-2 border-zinc-700 hover:border-yellow-400 transition-all min-h-[44px]"
                >
                  <span>▶</span>
                  Check Playlist on YouTube ↗
                </a>
                <Link
                  href="/events"
                  onClick={() => playBlip()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold text-xs rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_#ffffff] transition-all min-h-[44px]"
                >
                  <span>📋</span>
                  Browse Tournaments →
                </Link>
              </div>
              <div className="mt-6 text-[11px] font-mono text-zinc-600">
                [ VAULT STATUS: STANDBY • 0 / ∞ CLIPS UPLOADED ]
              </div>
            </div>
          ) : filteredClips.length === 0 ? (
            <div className="col-span-full py-16 text-center bg-zinc-950/60 border border-white/10 rounded-2xl">
              <div className="text-4xl mb-3">🎬</div>
              <h3 className="text-base font-bold text-zinc-300 mb-1">NO CLIPS MATCH YOUR QUERY</h3>
              <p className="text-xs text-zinc-500 font-mono mb-4">Try adjusting the game or category filters.</p>
              {hasActiveFilters && (
                <button
                  onClick={() => {
                    playBlip();
                    setSelectedGame('All');
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 bg-yellow-400 text-black font-bold text-xs rounded-lg hover:bg-yellow-300 transition-all font-mono"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            filteredClips.map((clip) => (
              <ClipCard
                key={clip.id}
                clip={clip}
                onPlay={(c) => setActiveClip(c)}
              />
            ))
          )}
        </div>

        {/* Submit a Clip Callout */}
        <section className="mt-14 sm:mt-16 max-w-4xl mx-auto bg-gradient-to-b from-zinc-900/90 to-zinc-950/95 border border-white/10 rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-3">
            <div className="text-3xl sm:text-4xl mb-2">📹</div>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              Hit an Insane Shot or 1vX Clutch?
            </h3>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
              Share your best plays in the club Discord <span className="text-yellow-400 font-mono">#clip-submissions</span> channel. Our media team reviews entries weekly and uploads top clips directly to our YouTube playlist.
            </p>
            <div className="pt-4">
              <a
                href="https://discord.com/invite/Y9cpqdvZE4"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 bg-yellow-400 text-black font-extrabold text-xs sm:text-sm rounded-xl hover:bg-yellow-300 transition-all shadow-[0_0_20px_rgba(255,244,0,0.25)] min-h-[44px]"
              >
                <span>🎮</span>
                SUBMIT YOUR CLIP ON DISCORD
              </a>
            </div>
          </div>
        </section>
      </main>

      <ClipModal clip={activeClip} onClose={() => setActiveClip(null)} />
      <Footer />
    </div>
  );
}

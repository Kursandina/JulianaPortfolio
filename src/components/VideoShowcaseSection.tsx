import React, { useState, useEffect } from 'react'
import { usePortfolio } from '../context/PortfolioContext'
import { VideoItem, VideoPlatform } from '../types/portfolio'
import { parseVideoEmbed, getPlatformLabel } from '../utils/videoEmbed'
import {
  Clapperboard,
  Play,
  ExternalLink,
  Maximize2,
  X,
  Filter,
  Sparkles
} from 'lucide-react'

export const PlatformIcon: React.FC<{ platform: VideoPlatform; className?: string }> = ({
  platform,
  className = 'w-4 h-4'
}) => {
  if (platform === 'tiktok') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
      </svg>
    )
  }

  if (platform === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

const getPlatformBadgeClasses = (platform: VideoPlatform): string => {
  switch (platform) {
    case 'tiktok':
      return 'bg-neutral-950/85 text-cyan-300 border-cyan-400/30'
    case 'instagram':
      return 'bg-neutral-950/85 text-pink-300 border-pink-400/30'
    case 'youtube':
      return 'bg-neutral-950/85 text-rose-400 border-rose-500/30'
  }
}

export const VideoShowcaseSection: React.FC = () => {
  const { data } = usePortfolio()
  const { videos, settings } = data
  const [activePlatform, setActivePlatform] = useState<'all' | VideoPlatform>('all')
  const [playingIds, setPlayingIds] = useState<Record<string, boolean>>({})
  const [modalVideo, setModalVideo] = useState<VideoItem | null>(null)

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalVideo(null)
    }
    if (modalVideo) {
      window.addEventListener('keydown', handleEsc)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      window.removeEventListener('keydown', handleEsc)
      document.body.style.overflow = 'unset'
    }
  }, [modalVideo])

  if (settings.showVideosSection === false) return null

  const validVideos = (videos || []).filter(
    (v) => v && (v.title?.trim() || v.url?.trim())
  )

  if (validVideos.length === 0) return null

  const availablePlatforms = (['tiktok', 'instagram', 'youtube'] as VideoPlatform[]).filter((p) =>
    validVideos.some((v) => v.platform === p)
  )

  const filteredVideos =
    activePlatform === 'all'
      ? validVideos
      : validVideos.filter((v) => v.platform === activePlatform)

  const handleActivatePlay = (id: string) => {
    setPlayingIds((prev) => ({ ...prev, [id]: true }))
  }

  return (
    <section id="videos" className="py-24 md:py-32 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/3 right-0 w-96 h-96 ambient-glow-purple pointer-events-none rounded-full blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--accent)] mb-3">
              <Clapperboard className="w-3.5 h-3.5" />
              <span>Producción Audiovisual • Reels, TikTok &amp; Video Ads</span>
            </div>
            <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl tracking-tight uppercase text-[var(--text-primary)]">
              Campañas en Video &amp; Reels
            </h2>
          </div>

          <span className="text-xs font-medium text-[var(--text-muted)]">
            {filteredVideos.length} {filteredVideos.length === 1 ? 'pieza audiovisual' : 'piezas audiovisuales'}
          </span>
        </div>

        {/* Platform Filters (only shown if more than 1 platform has content) */}
        {availablePlatforms.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 scrollbar-none">
            <Filter className="w-4 h-4 text-[var(--text-muted)] mr-1 shrink-0" />
            <button
              onClick={() => setActivePlatform('all')}
              className={`px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 ${
                activePlatform === 'all'
                  ? 'bg-[var(--accent)] text-white shadow-md shadow-black/20'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Todos ({validVideos.length})
            </button>
            {availablePlatforms.map((platform) => {
              const count = validVideos.filter((v) => v.platform === platform).length
              return (
                <button
                  key={platform}
                  onClick={() => setActivePlatform(platform)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 ${
                    activePlatform === platform
                      ? 'bg-[var(--accent)] text-white shadow-md shadow-black/20'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <PlatformIcon platform={platform} className="w-3.5 h-3.5" />
                  <span>
                    {getPlatformLabel(platform)} ({count})
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* Videos Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
          {filteredVideos.map((video) => {
            const parsed = parseVideoEmbed(video.url, video.platform, video.aspectRatio)
            const coverThumb = video.thumbnailUrl?.trim() || parsed.autoThumbnailUrl
            const isPlaying = Boolean(playingIds[video.id])
            const showPreviewCover = Boolean(coverThumb) && !isPlaying

            const iframeSrc =
              parsed.embedUrl && isPlaying && parsed.platform === 'youtube'
                ? `${parsed.embedUrl}&autoplay=1`
                : parsed.embedUrl

            return (
              <article
                key={video.id}
                className="group rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between transition-all duration-500 hover:-translate-y-1.5 hover:border-[var(--accent)] hover:shadow-2xl hover:shadow-[var(--accent-glow)]"
              >
                {/* Video Stage */}
                <div className="relative h-[430px] sm:h-[460px] bg-neutral-950 overflow-hidden flex items-center justify-center border-b border-[var(--border-color)]">
                  {/* Top Badges */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold border backdrop-blur-md shadow-md ${getPlatformBadgeClasses(
                        video.platform
                      )}`}
                    >
                      <PlatformIcon platform={video.platform} className="w-3.5 h-3.5" />
                      <span>{getPlatformLabel(video.platform)}</span>
                    </span>

                    {video.metricHighlight && video.metricHighlight.trim() && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-black/75 text-white border border-white/15 backdrop-blur-md shadow-md">
                        <Sparkles className="w-3 h-3 text-[var(--accent)]" />
                        <span>{video.metricHighlight.trim()}</span>
                      </span>
                    )}
                  </div>

                  {/* Player or Cover Thumbnail */}
                  {showPreviewCover && coverThumb ? (
                    <div
                      onClick={() => handleActivatePlay(video.id)}
                      className="relative w-full h-full cursor-pointer group/play"
                    >
                      <img
                        src={coverThumb}
                        alt={video.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/play:scale-105 opacity-90"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/30" />

                      <button
                        type="button"
                        aria-label={`Reproducir ${video.title}`}
                        className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shadow-2xl shadow-black/60 transition-transform duration-300 group-hover/play:scale-110"
                      >
                        <Play className="w-7 h-7 fill-current ml-1" />
                      </button>

                      <span className="absolute bottom-4 left-0 right-0 text-center text-[11px] font-mono uppercase tracking-wider text-neutral-300">
                        Clic para reproducir
                      </span>
                    </div>
                  ) : iframeSrc ? (
                    <div
                      className={`w-full h-full flex items-center justify-center ${
                        parsed.isVertical ? 'max-w-[325px] mx-auto' : 'px-0'
                      }`}
                    >
                      <iframe
                        src={iframeSrc}
                        title={video.title || 'Video del portafolio'}
                        className={
                          parsed.isVertical
                            ? 'w-full h-full border-0 bg-black'
                            : 'w-full aspect-video border-0 bg-black'
                        }
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    /* Fallback when URL cannot be embedded directly (e.g. shortened link) */
                    <div className="p-6 text-center flex flex-col items-center justify-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[var(--accent)]">
                        <PlatformIcon platform={video.platform} className="w-8 h-8" />
                      </div>
                      <p className="text-xs text-neutral-400 max-w-[230px]">
                        Este enlace requiere abrirse directamente en {getPlatformLabel(video.platform)}.
                      </p>
                      {video.url && (
                        <a
                          href={video.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--accent)] text-white text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
                        >
                          <span>Ver en {getPlatformLabel(video.platform)}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {(video.category?.trim() || video.client?.trim()) && (
                      <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)] mb-2 gap-2">
                        {video.category?.trim() ? (
                          <span className="text-[var(--accent)] font-semibold uppercase tracking-wider truncate">
                            {video.category}
                          </span>
                        ) : (
                          <span />
                        )}
                        {video.client?.trim() && (
                          <span className="truncate text-right">{video.client}</span>
                        )}
                      </div>
                    )}

                    {video.title?.trim() && (
                      <h3 className="font-display font-bold text-lg sm:text-xl text-[var(--text-primary)] mb-2 leading-snug">
                        {video.title}
                      </h3>
                    )}

                    {video.description?.trim() && (
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed mb-4">
                        {video.description}
                      </p>
                    )}
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex items-center justify-between gap-3 pt-4 mt-2 border-t border-[var(--border-color)]">
                    <button
                      type="button"
                      onClick={() => setModalVideo(video)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Ampliar</span>
                    </button>

                    {video.url?.trim() && (
                      <a
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                      >
                        <span>Ver original</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* Theater Modal */}
      {modalVideo && (() => {
        const modalParsed = parseVideoEmbed(modalVideo.url, modalVideo.platform, modalVideo.aspectRatio)
        const modalEmbedUrl = modalParsed.embedUrl
          ? modalParsed.platform === 'youtube'
            ? `${modalParsed.embedUrl}&autoplay=1`
            : modalParsed.embedUrl
          : null

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
            <div className="absolute inset-0" onClick={() => setModalVideo(null)} />

            <div className="relative w-full max-w-4xl bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-3xl overflow-hidden shadow-2xl z-10 flex flex-col max-h-[92vh]">
              <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)] bg-[var(--bg-surface-elevated)]">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border shrink-0 ${getPlatformBadgeClasses(
                      modalVideo.platform
                    )}`}
                  >
                    <PlatformIcon platform={modalVideo.platform} className="w-3.5 h-3.5" />
                    <span>{getPlatformLabel(modalVideo.platform)}</span>
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-primary)] truncate">
                      {modalVideo.title}
                    </h3>
                    {modalVideo.client?.trim() && (
                      <p className="text-xs text-[var(--text-muted)] truncate">{modalVideo.client}</p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setModalVideo(null)}
                  className="w-9 h-9 rounded-full border border-[var(--border-color)] hover:border-[var(--accent)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0 ml-3"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-black flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
                {modalEmbedUrl ? (
                  <div
                    className={
                      modalParsed.isVertical
                        ? 'w-full max-w-[360px] h-[600px] max-h-[68vh]'
                        : 'w-full max-w-3xl aspect-video'
                    }
                  >
                    <iframe
                      src={modalEmbedUrl}
                      title={modalVideo.title}
                      className="w-full h-full border-0 rounded-xl"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <p className="text-sm text-neutral-300 mb-4">
                      Abre el video directamente en {getPlatformLabel(modalVideo.platform)}.
                    </p>
                    <a
                      href={modalVideo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--accent)] text-white text-xs font-bold uppercase tracking-wider"
                    >
                      <span>Abrir en {getPlatformLabel(modalVideo.platform)}</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </div>

              {(modalVideo.description?.trim() || modalVideo.url?.trim()) && (
                <div className="px-6 py-4 border-t border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {modalVideo.description}
                  </p>
                  {modalVideo.url?.trim() && (
                    <a
                      href={modalVideo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border-color)] hover:border-[var(--accent)] text-xs font-semibold text-[var(--text-primary)] shrink-0"
                    >
                      <span>Ver en {getPlatformLabel(modalVideo.platform)}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        )
      })()}
    </section>
  )
}

import React, { useState } from 'react'
import { ExternalLink, Play, Clapperboard } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import { VideoItem } from '../types/portfolio'
import { parseVideoUrl, isWebLink } from '../utils/video'

const VideoCard: React.FC<{ video: VideoItem }> = ({ video }) => {
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const source = parseVideoUrl(video.url)
  const poster = video.coverImage || (source.kind !== 'link' ? source.poster : undefined)
  const original = video.originalUrl || (source.kind !== 'file' ? video.url : '')
  const playable = source.kind !== 'link' && !failed

  const cover = (
    <>
      {poster && <img src={poster} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />
      <span className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-white/95 text-black flex items-center justify-center shadow-2xl transition-transform group-hover:scale-110">
        {playable ? <Play className="w-6 h-6 ml-1" fill="currentColor" /> : <ExternalLink className="w-6 h-6" />}
      </span>
    </>
  )

  return (
    <article className="snap-start shrink-0 w-[78vw] max-w-[300px] sm:w-[300px]">
      <div className="group relative aspect-[9/16] rounded-3xl overflow-hidden border border-[var(--border-color)] bg-neutral-900">
        {source.kind === 'file' && !failed ? (
          <video
            src={source.poster || video.coverImage ? source.src : `${source.src}#t=0.1`}
            poster={poster}
            controls
            playsInline
            preload="metadata"
            onPlay={(e) => {
              document.querySelectorAll('video').forEach((v) => v !== e.currentTarget && v.pause())
            }}
            onError={() => setFailed(true)}
            className="absolute inset-0 w-full h-full object-contain bg-black"
          />
        ) : source.kind === 'embed' && playing ? (
          <iframe
            src={source.src}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0 bg-white"
          />
        ) : playable ? (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Reproducir ${video.title}`} className="absolute inset-0 w-full h-full">
            {cover}
          </button>
        ) : (
          <a href={isWebLink(original) ? original : video.url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir ${video.title}`} className="absolute inset-0">
            {cover}
          </a>
        )}
      </div>

      <div className="pt-4 px-1">
        <h3 className="font-bold text-base text-[var(--text-primary)]">{video.title}</h3>
        {video.description && <p className="text-sm text-[var(--text-secondary)] mt-1">{video.description}</p>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs">
          {video.role && <span className="font-semibold text-[var(--accent)]">{video.role}</span>}
          {video.result && <span className="font-mono text-emerald-500">{video.result}</span>}
          {isWebLink(original) && (
            <a href={original} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] underline">
              Ver publicación <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export const VideoShowcase: React.FC = () => {
  const { data } = usePortfolio()
  const videos = (data.videos || []).filter((v) => v.url?.trim())
  if (videos.length === 0) return null

  return (
    <section id="videos" className="py-24 md:py-32 scroll-mt-10">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--accent)] mb-3">
          <Clapperboard className="w-3.5 h-3.5" />
          <span>Contenido para redes</span>
        </div>
        <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl tracking-tight uppercase text-[var(--text-primary)] mb-12">
          Videos que he creado
        </h2>
        <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4">
          {videos.map((v) => <VideoCard key={v.id} video={v} />)}
        </div>
      </div>
    </section>
  )
}

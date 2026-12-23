export type VideoSource =
  | { kind: 'file'; src: string; poster?: string }
  | { kind: 'embed'; platform: 'YouTube' | 'TikTok' | 'Instagram'; src: string; poster?: string }
  | { kind: 'link' }

/** Decide cómo reproducir un enlace: archivo propio (siempre funciona) o reproductor de la red. */
export function parseVideoUrl(raw: string): VideoSource {
  const url = (raw || '').trim()

  // Cloudinary: se pide en MP4/H.264 para que se vea en cualquier navegador
  const cld = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.+)\.(mp4|mov|webm|m4v)$/i)
  if (cld) {
    return {
      kind: 'file',
      src: `${cld[1]}f_mp4,vc_h264,q_auto/${cld[2]}.mp4`,
      poster: `${cld[1]}so_0,q_auto/${cld[2]}.jpg`
    }
  }
  if (/^(https:\/\/|\/).+\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) return { kind: 'file', src: url }

  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|watch\?(?:.*&)?v=|embed\/))([\w-]{11})/)
  if (yt) {
    return {
      kind: 'embed',
      platform: 'YouTube',
      src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&playsinline=1&rel=0`,
      poster: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`
    }
  }

  const tt = url.match(/tiktok\.com\/.*\/video\/(\d+)/)
  if (tt) return { kind: 'embed', platform: 'TikTok', src: `https://www.tiktok.com/player/v1/${tt[1]}?autoplay=1` }

  const ig = url.match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/)
  if (ig) {
    const type = ig[1] === 'reels' ? 'reel' : ig[1]
    return { kind: 'embed', platform: 'Instagram', src: `https://www.instagram.com/${type}/${ig[2]}/embed/` }
  }

  return { kind: 'link' }
}

export const isWebLink = (url?: string) => /^https?:\/\//i.test((url || '').trim())

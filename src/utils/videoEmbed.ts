import { VideoPlatform } from '../types/portfolio'

export interface ParsedVideoEmbed {
  platform: VideoPlatform
  videoId: string | null
  embedUrl: string | null
  autoThumbnailUrl: string | null
  isVertical: boolean
  isShortUrlUnsupported: boolean
}

/**
 * Automatically detects the social video platform from a given URL.
 */
export function detectVideoPlatform(url: string): VideoPlatform | null {
  const clean = (url || '').trim().toLowerCase()
  if (!clean) return null
  if (clean.includes('tiktok.com')) return 'tiktok'
  if (clean.includes('instagram.com') || clean.includes('instagr.am')) return 'instagram'
  if (clean.includes('youtube.com') || clean.includes('youtu.be')) return 'youtube'
  return null
}

/**
 * Parses a TikTok, Instagram, or YouTube URL into an iframe embed URL and metadata.
 */
export function parseVideoEmbed(
  rawUrl: string,
  fallbackPlatform: VideoPlatform = 'youtube',
  aspectOverride?: 'vertical' | 'horizontal'
): ParsedVideoEmbed {
  const url = (rawUrl || '').trim()
  const detected = detectVideoPlatform(url)
  const platform = detected || fallbackPlatform

  if (!url) {
    return {
      platform,
      videoId: null,
      embedUrl: null,
      autoThumbnailUrl: null,
      isVertical: aspectOverride ? aspectOverride === 'vertical' : platform !== 'youtube',
      isShortUrlUnsupported: false
    }
  }

  if (platform === 'youtube') {
    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
    )
    const videoId = ytMatch ? ytMatch[1] : null
    const isShort = /youtube\.com\/shorts\//i.test(url)
    const isVertical = aspectOverride ? aspectOverride === 'vertical' : isShort

    return {
      platform: 'youtube',
      videoId,
      embedUrl: videoId ? `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1` : null,
      autoThumbnailUrl: videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null,
      isVertical,
      isShortUrlUnsupported: false
    }
  }

  if (platform === 'tiktok') {
    const tkMatch = url.match(/(?:\/video\/|\/embed\/v2\/|\/player\/v1\/|\/v\/)(\d+)/i)
    const videoId = tkMatch ? tkMatch[1] : null
    const isShortUrl = !videoId && /(?:vm\.tiktok\.com|vt\.tiktok\.com|tiktok\.com\/t\/)/i.test(url)

    return {
      platform: 'tiktok',
      videoId,
      embedUrl: videoId ? `https://www.tiktok.com/embed/v2/${videoId}` : null,
      autoThumbnailUrl: null,
      isVertical: aspectOverride ? aspectOverride === 'vertical' : true,
      isShortUrlUnsupported: isShortUrl
    }
  }

  // Instagram
  const igMatch = url.match(/instagram\.com\/(?:[^\/?#]+\/)?(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i)
  const rawType = igMatch ? igMatch[1].toLowerCase() : null
  const igType = rawType === 'reels' ? 'reel' : rawType
  const videoId = igMatch ? igMatch[2] : null

  return {
    platform: 'instagram',
    videoId,
    embedUrl: igType && videoId ? `https://www.instagram.com/${igType}/${videoId}/embed/` : null,
    autoThumbnailUrl: null,
    isVertical: aspectOverride ? aspectOverride === 'vertical' : true,
    isShortUrlUnsupported: false
  }
}

export function getPlatformLabel(platform: VideoPlatform): string {
  switch (platform) {
    case 'tiktok':
      return 'TikTok'
    case 'instagram':
      return 'Instagram'
    case 'youtube':
      return 'YouTube'
  }
}

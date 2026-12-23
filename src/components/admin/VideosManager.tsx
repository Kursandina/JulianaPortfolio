import React, { useState } from 'react'
import { Plus, Trash2, Upload, ArrowUp, Loader2 } from 'lucide-react'
import { usePortfolio } from '../../context/PortfolioContext'
import { VideoItem } from '../../types/portfolio'
import { parseVideoUrl } from '../../utils/video'
import { compressImage } from '../../utils/image'

// Se guarda solo en este navegador: quien conozca el preset puede subir archivos a la cuenta.
const CLOUD_KEY = 'juliana_cloudinary'

const inputClass =
  'w-full px-4 py-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]'
const cardClass = 'p-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] space-y-4'
const buttonClass =
  'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer disabled:opacity-50'

const empty = (): VideoItem => ({ id: `vid-${Date.now()}`, title: '', url: '' })

export const VideosManager: React.FC = () => {
  const { data, updateVideos } = usePortfolio()
  const videos = data.videos || []
  const [form, setForm] = useState<VideoItem>(empty)
  const [cloud, setCloud] = useState<{ name: string; preset: string }>(() => {
    try {
      return JSON.parse(localStorage.getItem(CLOUD_KEY) || '') 
    } catch {
      return { name: '', preset: '' }
    }
  })
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const saveCloud = (next: { name: string; preset: string }) => {
    setCloud(next)
    localStorage.setItem(CLOUD_KEY, JSON.stringify(next))
  }

  const upload = async (file: File) => {
    setError('')
    if (file.size > 100 * 1024 * 1024) return setError('El video pesa más de 100 MB. Expórtalo en 1080p y vuelve a intentar.')
    setUploading(true)
    try {
      const body = new FormData()
      body.append('file', file)
      body.append('upload_preset', cloud.preset.trim())
      const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud.name.trim())}/video/upload`, { method: 'POST', body })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error?.message || 'Error al subir')
      setForm((f) => ({ ...f, url: json.secure_url }))
    } catch (e) {
      setError(`No se pudo subir: ${(e as Error).message}`)
    } finally {
      setUploading(false)
    }
  }

  const source = form.url ? parseVideoUrl(form.url) : null
  const sizeKb = Math.round(new Blob([JSON.stringify(data)]).size / 1024)
  const exists = videos.some((v) => v.id === form.id)

  const save = () => {
    if (!form.title.trim() || !form.url.trim()) return setError('Escribe el título y agrega el video.')
    updateVideos(exists ? videos.map((v) => (v.id === form.id ? form : v)) : [...videos, form])
    setForm(empty())
    setError('')
  }

  const field = (key: 'title' | 'description' | 'role' | 'result' | 'originalUrl', label: string, placeholder: string) => (
    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
      {label}
      <input className={`${inputClass} mt-1`} value={form[key] || ''} placeholder={placeholder} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  )

  return (
    <div className="space-y-6">
      <h2 className="font-display font-bold text-2xl sm:text-3xl">Videos de Redes</h2>

      {sizeKb > 850 && (
        <p className="p-4 rounded-2xl bg-amber-500/15 text-sm">
          El portafolio pesa {sizeKb} KB y la nube admite 1024 KB. Cambia fotos pesadas o los cambios dejarán de guardarse.
        </p>
      )}

      <div className={cardClass}>
        <h3 className="font-bold">1. Subir el archivo (recomendado: siempre se reproduce)</h3>
        <p className="text-xs text-[var(--text-secondary)]">
          Crea una cuenta gratis en cloudinary.com. En Settings → Upload → Upload presets crea uno en modo “Unsigned” y copia aquí
          el “Cloud name” y el nombre del preset (solo una vez).
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          <input className={inputClass} placeholder="Cloud name" value={cloud.name} onChange={(e) => saveCloud({ ...cloud, name: e.target.value })} />
          <input className={inputClass} placeholder="Upload preset" value={cloud.preset} onChange={(e) => saveCloud({ ...cloud, preset: e.target.value })} />
        </div>
        <label className={`${buttonClass} ${!cloud.name || !cloud.preset || uploading ? 'opacity-50 pointer-events-none' : ''}`}>
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>{uploading ? 'Subiendo…' : 'Elegir video'}</span>
          <input type="file" accept="video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = '' }} />
        </label>
      </div>

      <div className={cardClass}>
        <h3 className="font-bold">2. Datos del video</h3>
        <label className="block text-xs font-semibold text-[var(--text-secondary)]">
          Video (se llena solo al subir, o pega un enlace de YouTube, TikTok, Instagram o un .mp4)
          <input className={`${inputClass} mt-1`} value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
        </label>
        {source && (
          <p className="text-xs">
            {source.kind === 'file' && '✅ Archivo propio: se reproduce siempre.'}
            {source.kind === 'embed' && `⚠️ Reproductor de ${source.platform}: depende de que la publicación sea pública y permita insertarse.`}
            {source.kind === 'link' && '↗️ Este enlace no se puede insertar: se abrirá en otra pestaña. Usa el enlace completo de la publicación.'}
          </p>
        )}
        <div className="grid sm:grid-cols-2 gap-3">
          {field('title', 'Título *', 'Reel de lanzamiento')}
          {field('role', 'Lo que hiciste', 'Guion, grabación y edición')}
          {field('result', 'Resultado real (opcional)', '12 mil reproducciones')}
          {field('originalUrl', 'Enlace a la publicación (opcional)', 'https://instagram.com/reel/…')}
        </div>
        {field('description', 'Descripción corta', 'Objetivo del video y para qué marca')}
        <label className="block text-xs font-semibold text-[var(--text-secondary)]">
          Portada (recomendada para Instagram y TikTok)
          <input type="file" accept="image/*" className="block mt-1 text-xs" onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            const coverImage = await compressImage(f, 640, 0.7)
            setForm((prev) => ({ ...prev, coverImage }))
          }} />
        </label>
        {form.coverImage && <img src={form.coverImage} alt="Portada" className="w-24 rounded-xl" />}
        {error && <p className="text-xs text-rose-500">{error}</p>}
        <div className="flex gap-3">
          <button type="button" className={buttonClass} onClick={save} disabled={uploading}>
            <Plus className="w-4 h-4" /> {exists ? 'Guardar cambios' : 'Publicar video'}
          </button>
          {exists && <button type="button" className="text-xs underline" onClick={() => setForm(empty())}>Cancelar</button>}
        </div>
      </div>

      {videos.map((v, i) => (
        <div key={v.id} className="flex items-center gap-3 p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
          <button type="button" className="flex-1 text-left text-sm font-semibold truncate" onClick={() => setForm(v)}>{v.title}</button>
          <button type="button" aria-label="Subir posición" disabled={i === 0} className="p-2 disabled:opacity-30" onClick={() => {
            const next = [...videos]
            ;[next[i - 1], next[i]] = [next[i], next[i - 1]]
            updateVideos(next)
          }}><ArrowUp className="w-4 h-4" /></button>
          <button type="button" aria-label="Eliminar" className="p-2 text-rose-500" onClick={() => {
            if (window.confirm(`¿Eliminar "${v.title}"?`)) updateVideos(videos.filter((x) => x.id !== v.id))
          }}><Trash2 className="w-4 h-4" /></button>
        </div>
      ))}
    </div>
  )
}

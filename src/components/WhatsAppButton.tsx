import React from 'react'
import { MessageCircle } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'

export const WhatsAppButton: React.FC = () => {
  const { data } = usePortfolio()
  const phone = (data.profile.whatsapp || '').replace(/\D/g, '')
  if (!phone) return null

  return (
    <a
      href={`https://wa.me/${phone}?text=${encodeURIComponent('Hola Juliana, vi tu portafolio y quiero conversar sobre una oportunidad.')}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
      className="no-print fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-transform"
    >
      <MessageCircle className="w-7 h-7" />
    </a>
  )
}

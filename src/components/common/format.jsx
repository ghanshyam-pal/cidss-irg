import { NOW } from '@/modules/basin-dashboard/riverGauge/riverGaugeData'

export const fmt = (n, d = 2) => (typeof n === 'number' ? n.toFixed(d) : '—')

export const formatAbsoluteTime = (h) => {
  const dateObj = new Date(NOW.getTime() + h * 3600000)
  return dateObj.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) +
         ' ' +
         dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}
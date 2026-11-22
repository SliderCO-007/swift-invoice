import { ref, watch, toValue } from 'vue'
import QRCode from 'qrcode'

const MAX_CACHE_ENTRIES = 60
const qrCache = new Map()

function cacheSet(key, value) {
  if (qrCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = qrCache.keys().next().value
    if (oldestKey !== undefined) {
      qrCache.delete(oldestKey)
    }
  }
  qrCache.set(key, value)
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

function loadImageCorsSafe(src, timeoutMs = 4000) {
  return new Promise((resolve) => {
    if (!src || typeof src !== 'string') {
      resolve(null)
      return
    }

    const img = new Image()
    let settled = false

    const finish = (result) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(result)
    }

    const timer = setTimeout(() => finish(null), timeoutMs)

    if (!src.startsWith('data:')) {
      img.crossOrigin = 'anonymous'
    }

    img.onload = () => finish(img)
    img.onerror = () => finish(null)
    img.src = src
  })
}

/**
 * Generates a high-resolution PNG data URL for a QR code, optionally compositing
 * the business logo cleanly into the center using Error Correction Level 'H'.
 *
 * Completely client-side (zero third-party API dependency). Falls back to a clean
 * un-logoed QR code if the logo cannot be fetched or fails CORS.
 */
export async function generateQrDataUrl(text, options = {}) {
  if (!text || typeof text !== 'string') return null

  const size = options.size || 300
  const margin = options.margin ?? 1
  const logoUrl = options.logoUrl || null
  const cacheKey = `${text}::${logoUrl || ''}::${size}::${margin}`

  if (qrCache.has(cacheKey)) {
    return qrCache.get(cacheKey)
  }

  const qrOptions = {
    width: size,
    margin,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  }

  // Fallback for non-DOM environments
  if (typeof document === 'undefined') {
    const dataUrl = await QRCode.toDataURL(text, qrOptions)
    cacheSet(cacheKey, dataUrl)
    return dataUrl
  }

  const canvas = document.createElement('canvas')
  await QRCode.toCanvas(canvas, text, qrOptions)

  const qrWidth = canvas.width
  const qrHeight = canvas.height

  // Snapshot clean QR first so any logo/CORS issue still yields a valid QR code
  const fallbackDataUrl = canvas.toDataURL('image/png')

  if (logoUrl) {
    const logoImg = await loadImageCorsSafe(logoUrl)
    if (logoImg) {
      try {
        const ctx = canvas.getContext('2d')
        const maxBadgeSize = Math.round(Math.min(qrWidth, qrHeight) * 0.25)
        const pad = Math.max(4, Math.round(maxBadgeSize * 0.08))
        const maxLogoDim = maxBadgeSize - pad * 2

        const natW = logoImg.naturalWidth || logoImg.width || maxLogoDim
        const natH = logoImg.naturalHeight || logoImg.height || maxLogoDim
        const scale = Math.min(maxLogoDim / natW, maxLogoDim / natH)

        const drawW = Math.max(1, Math.round(natW * scale))
        const drawH = Math.max(1, Math.round(natH * scale))

        const badgeW = drawW + pad * 2
        const badgeH = drawH + pad * 2
        const badgeX = Math.round((qrWidth - badgeW) / 2)
        const badgeY = Math.round((qrHeight - badgeH) / 2)
        const radius = Math.max(4, Math.round(Math.min(badgeW, badgeH) * 0.14))

        // Crisp white rounded backing plate for scan reliability & contrast
        ctx.save()
        drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, radius)
        ctx.fillStyle = '#ffffff'
        ctx.fill()
        ctx.lineWidth = 1
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)'
        ctx.stroke()

        // Clip logo cleanly inside the rounded backing plate
        drawRoundedRect(ctx, badgeX + 1, badgeY + 1, badgeW - 2, badgeH - 2, Math.max(2, radius - 1))
        ctx.clip()

        const logoX = Math.round((qrWidth - drawW) / 2)
        const logoY = Math.round((qrHeight - drawH) / 2)
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(logoImg, logoX, logoY, drawW, drawH)
        ctx.restore()

        const compositedDataUrl = canvas.toDataURL('image/png')
        cacheSet(cacheKey, compositedDataUrl)
        return compositedDataUrl
      } catch (err) {
        console.warn('Could not composite logo onto QR canvas, falling back to plain QR:', err)
      }
    }
  }

  cacheSet(cacheKey, fallbackDataUrl)
  return fallbackDataUrl
}

/**
 * Reactive composable that watches a URL (and optional company logo URL)
 * and produces a local PNG data URL for rendering in templates and PDFs.
 */
export function useQrCode(textSource, logoUrlSource = null, options = {}) {
  const qrDataUrl = ref(null)
  const isGenerating = ref(false)
  const error = ref(null)
  let generationToken = 0

  const updateQr = async () => {
    const token = ++generationToken
    const text = toValue(textSource)
    const logoUrl = toValue(logoUrlSource)

    if (!text) {
      qrDataUrl.value = null
      isGenerating.value = false
      error.value = null
      return
    }

    const size = options.size || 300
    const margin = options.margin ?? 1
    const cacheKey = `${text}::${logoUrl || ''}::${size}::${margin}`
    if (qrCache.has(cacheKey)) {
      qrDataUrl.value = qrCache.get(cacheKey)
      isGenerating.value = false
      error.value = null
      return
    }

    isGenerating.value = true
    error.value = null
    try {
      const dataUrl = await generateQrDataUrl(text, { ...options, logoUrl })
      if (token === generationToken) {
        qrDataUrl.value = dataUrl
      }
    } catch (err) {
      if (token === generationToken) {
        console.error('Failed to generate client-side QR code:', err)
        error.value = err
        qrDataUrl.value = null
      }
    } finally {
      if (token === generationToken) {
        isGenerating.value = false
      }
    }
  }

  watch(
    [() => toValue(textSource), () => toValue(logoUrlSource)],
    () => {
      updateQr()
    },
    { immediate: true }
  )

  return {
    qrDataUrl,
    isGenerating,
    error,
  }
}

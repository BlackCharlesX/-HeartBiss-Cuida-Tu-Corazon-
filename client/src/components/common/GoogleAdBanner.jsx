import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Capacitor } from '@capacitor/core'
import { FaBullhorn, FaInfoCircle, FaTimes, FaExternalLinkAlt, FaAndroid, FaGlobe } from 'react-icons/fa'
import { useTheme } from '../../context/ThemeContext'
import api from '../../services/api'

const ADS_CACHE_KEY = 'jcs_google_ads_config'
const ADMOB_ANDROID_TEST_BANNER = 'ca-app-pub-3940256099942544/6300978111'

export function isAllowedAdRoute(pathname) {
  const p = (pathname || '/').replace(/\/+$/, '') || '/'
  return (
    p === '/' ||
    p === '/enfermedades' || p.startsWith('/enfermedades/') ||
    p === '/noticias' || p.startsWith('/noticias/') ||
    p.startsWith('/articulos/') ||
    p === '/guias' || p.startsWith('/guias/') ||
    p === '/programas' ||
    p === '/hecho-en-tamaulipas' || p.startsWith('/hecho-en-tamaulipas/') ||
    p.startsWith('/nutraceuticos/')
  )
}

export const DEFAULT_ADS_CONFIG = {
  isEnabled: true,
  previewMode: true,
  adsenseClientId: 'ca-pub-5493176616479569',
  adsenseSlotId: '',
  admobAppId: '',
  admobBannerId: '',
  admobTestMode: true,
  placements: {
    home: true,
    news: true,
    diseases: true,
    programs: true,
    nutraceuticals: true,
    articles: true,
  },
  previewHeadline: 'Campaña de Salud Preventiva y Bienestar Cardiovascular',
  previewDescription:
    'Espacio publicitario oficial optimizado para Google AdSense (Web) y Google AdMob (Android). Configura tu Publisher ID desde el Panel de Administración.',
  previewCtaText: 'Más información',
  previewCtaUrl: '/enfermedades',
}

let memoryAdsConfig = null
let pendingAdsFetch = null
let admobInitialized = false
const loadedAdsenseClients = new Set()

function normalizeConfig(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_ADS_CONFIG }
  return {
    ...DEFAULT_ADS_CONFIG,
    ...raw,
    placements: {
      ...DEFAULT_ADS_CONFIG.placements,
      ...(raw.placements && typeof raw.placements === 'object' ? raw.placements : {}),
    },
  }
}

function readCachedAdsConfig() {
  if (memoryAdsConfig) return memoryAdsConfig
  try {
    const raw = localStorage.getItem(ADS_CACHE_KEY)
    if (raw) {
      memoryAdsConfig = normalizeConfig(JSON.parse(raw))
      return memoryAdsConfig
    }
  } catch {
    // Ignore storage parse error
  }
  return null
}

function writeCachedAdsConfig(cfg) {
  const normalized = normalizeConfig(cfg)
  memoryAdsConfig = normalized
  try {
    localStorage.setItem(ADS_CACHE_KEY, JSON.stringify(normalized))
  } catch {
    // Ignore storage quota error
  }
  return normalized
}

export function invalidateAdsConfigCache(newConfig) {
  if (newConfig) {
    const updated = writeCachedAdsConfig(newConfig)
    window.dispatchEvent(new CustomEvent('jcs-ads-config-updated', { detail: updated }))
    return updated
  }
  memoryAdsConfig = null
  pendingAdsFetch = null
  window.dispatchEvent(new CustomEvent('jcs-ads-config-updated', { detail: null }))
  return null
}

async function fetchAdsConfigOnce() {
  if (pendingAdsFetch) return pendingAdsFetch
  pendingAdsFetch = api
    .get('/settings/ads')
    .then(res => {
      const cfg = res.data?.ads || DEFAULT_ADS_CONFIG
      return writeCachedAdsConfig(cfg)
    })
    .catch(() => {
      return readCachedAdsConfig() || { ...DEFAULT_ADS_CONFIG }
    })
    .finally(() => {
      pendingAdsFetch = null
    })
  return pendingAdsFetch
}

function ensureAdsenseScript(clientId) {
  if (!clientId || !clientId.startsWith('ca-pub-')) return
  if (loadedAdsenseClients.has(clientId)) return

  const existing = document.querySelector(`script[data-adsense-client="${clientId}"]`)
  if (existing) {
    loadedAdsenseClients.add(clientId)
    return
  }

  const script = document.createElement('script')
  script.async = true
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`
  script.crossOrigin = 'anonymous'
  script.setAttribute('data-adsense-client', clientId)
  document.head.appendChild(script)
  loadedAdsenseClients.add(clientId)
}

export function useGoogleAdsConfig() {
  const [config, setConfig] = useState(() => readCachedAdsConfig() || { ...DEFAULT_ADS_CONFIG })

  useEffect(() => {
    let mounted = true
    fetchAdsConfigOnce().then(cfg => {
      if (mounted && cfg) setConfig(cfg)
    })

    const handleUpdate = (event) => {
      if (!mounted) return
      if (event.detail) {
        setConfig(normalizeConfig(event.detail))
      } else {
        fetchAdsConfigOnce().then(cfg => {
          if (mounted && cfg) setConfig(cfg)
        })
      }
    }

    window.addEventListener('jcs-ads-config-updated', handleUpdate)
    return () => {
      mounted = false
      window.removeEventListener('jcs-ads-config-updated', handleUpdate)
    }
  }, [])

  return config
}

export default function GoogleAdBanner({
  placement = 'home',
  variant = 'banner',
  slotId = '',
  style = {},
  forcePreview = false,
  previewConfigOverride = null,
}) {
  const { dark } = useTheme()
  const fetchedConfig = useGoogleAdsConfig()
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(`jcs_ad_dismissed_${placement}`) === '1'
    } catch {
      return false
    }
  })
  const [isInView, setIsInView] = useState(() => forcePreview || typeof IntersectionObserver === 'undefined')
  const [showAdChoicesInfo, setShowAdChoicesInfo] = useState(false)
  const containerRef = useRef(null)
  const insRef = useRef(null)
  const pushedKeyRef = useRef('')

  const handleDismiss = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem(`jcs_ad_dismissed_${placement}`, '1')
    } catch {
      // Ignore storage error
    }
  }

  const effectiveConfig = previewConfigOverride
    ? normalizeConfig(previewConfigOverride)
    : fetchedConfig

  const isNative = Capacitor.isNativePlatform()
  const hasNativeAdMobPlugin = Boolean(window?.Capacitor?.Plugins?.AdMob)

  const routeAllowed = forcePreview || isAllowedAdRoute(typeof window !== 'undefined' ? window.location.pathname : '/')
  const placementEnabled = effectiveConfig.placements?.[placement] !== false
  const shouldRender = forcePreview || (routeAllowed && effectiveConfig.isEnabled && placementEnabled)

  const hasValidAdsense =
    typeof effectiveConfig.adsenseClientId === 'string' &&
    effectiveConfig.adsenseClientId.trim().startsWith('ca-pub-')
  const resolvedSlotId = (slotId || effectiveConfig.adsenseSlotId || '').trim()
  const hasValidAdsenseSlot = /^\d{6,20}$/.test(resolvedSlotId)

  const hasValidAdMob =
    isNative &&
    hasNativeAdMobPlugin &&
    (effectiveConfig.admobTestMode ||
      (typeof effectiveConfig.admobBannerId === 'string' &&
        effectiveConfig.admobBannerId.trim().startsWith('ca-app-pub-')))

  const usePreviewBanner =
    forcePreview || effectiveConfig.previewMode || (!hasValidAdsense && !hasValidAdMob)

  // Initialize Capacitor AdMob native banner when running inside Android APK with AdMob plugin
  useEffect(() => {
    if (!shouldRender || forcePreview) return
    if (!isNative || !hasNativeAdMobPlugin) return
    if (effectiveConfig.previewMode) return

    const adMobPlugin = window.Capacitor.Plugins.AdMob
    const adUnitId = effectiveConfig.admobTestMode
      ? ADMOB_ANDROID_TEST_BANNER
      : (effectiveConfig.admobBannerId || '').trim()

    if (!adUnitId) return

    let cancelled = false
    async function initNativeBanner() {
      try {
        if (!admobInitialized && typeof adMobPlugin.initialize === 'function') {
          await adMobPlugin.initialize({
            requestTrackingAuthorization: false,
            initializeForTesting: Boolean(effectiveConfig.admobTestMode),
          })
          admobInitialized = true
        }
        if (!cancelled && typeof adMobPlugin.showBanner === 'function') {
          await adMobPlugin.showBanner({
            adId: adUnitId,
            adSize: 'ADAPTIVE_BANNER',
            isTesting: Boolean(effectiveConfig.admobTestMode),
            position: 'BOTTOM_CENTER',
            margin: 56,
          })
        }
      } catch (err) {
        console.warn('AdMob native banner notice:', err?.message || err)
      }
    }

    initNativeBanner()

    return () => {
      cancelled = true
      if (typeof adMobPlugin.hideBanner === 'function') {
        adMobPlugin.hideBanner().catch(() => {})
      }
    }
  }, [
    shouldRender,
    forcePreview,
    isNative,
    hasNativeAdMobPlugin,
    effectiveConfig.previewMode,
    effectiveConfig.admobTestMode,
    effectiveConfig.admobBannerId,
  ])

  // Lazy Viewability: observe container so Google AdSense only loads when approaching viewport
  useEffect(() => {
    if (isInView) return
    if (!shouldRender || usePreviewBanner || !hasValidAdsense || !hasValidAdsenseSlot) return
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true)
      return
    }
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '220px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [isInView, shouldRender, usePreviewBanner, hasValidAdsense, hasValidAdsenseSlot])

  // Load Google AdSense script and push ad unit when visible in live web mode
  useEffect(() => {
    if (!shouldRender || usePreviewBanner || !hasValidAdsense || !hasValidAdsenseSlot || !isInView) return
    const clientId = effectiveConfig.adsenseClientId.trim()
    ensureAdsenseScript(clientId)

    const pushKey = `${clientId}|${resolvedSlotId}|${placement}|${variant}`
    if (pushedKeyRef.current === pushKey) return

    const timer = setTimeout(() => {
      try {
        if (insRef.current && insRef.current.innerHTML.trim() === '') {
          ;(window.adsbygoogle = window.adsbygoogle || []).push({})
          pushedKeyRef.current = pushKey
        }
      } catch {
        // AdSense might defer push if ad-blocker is active or slot still initializing
      }
    }, 150)

    return () => clearTimeout(timer)
  }, [shouldRender, usePreviewBanner, hasValidAdsense, hasValidAdsenseSlot, isInView, effectiveConfig.adsenseClientId, resolvedSlotId, placement, variant])

  if (!shouldRender) return null
  if (dismissed && !forcePreview) return null

  const isInArticle = variant === 'in-article'

  // Live Google AdSense Mode (if no numeric slot ID is configured yet, return null so Auto Ads handle layout without empty boxes)
  if (!usePreviewBanner) {
    if (!hasValidAdsense || !hasValidAdsenseSlot) return null
    return (
      <aside
        ref={containerRef}
        data-jcs-ad="live"
        aria-label="Publicidad de Google Ads"
        style={{
          width: '100%',
          maxWidth: isInArticle ? '760px' : '980px',
          margin: '0 auto',
          padding: isInArticle ? '0.65rem 0.85rem' : '0.5rem 0.85rem',
          borderRadius: 'var(--radius-lg, 12px)',
          background: dark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.015)',
          border: `1px solid ${dark ? 'rgba(200, 153, 83, 0.22)' : 'rgba(122, 67, 58, 0.16)'}`,
          overflow: 'hidden',
          ...style,
        }}
      >
        <style>{`
          .adsbygoogle[data-ad-status="unfilled"] { display: none !important; }
          aside[data-jcs-ad="live"]:has(.adsbygoogle[data-ad-status="unfilled"]) { display: none !important; }
        `}</style>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.35rem',
            fontSize: '0.62rem',
            fontWeight: '700',
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            color: dark ? '#9ea4b0' : '#7d6e5e',
          }}
        >
          <span>PUBLICIDAD • GOOGLE ADS</span>
          <span>{isNative ? 'AdMob Android' : 'AdSense Web'}</span>
        </div>

        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{
            display: 'block',
            minHeight: isInArticle ? '100px' : '84px',
            textAlign: 'center',
          }}
          data-ad-client={effectiveConfig.adsenseClientId.trim()}
          {...(resolvedSlotId ? { 'data-ad-slot': resolvedSlotId } : {})}
          data-ad-format={isInArticle ? 'fluid' : 'auto'}
          {...(isInArticle ? { 'data-ad-layout': 'in-article' } : {})}
          data-full-width-responsive="true"
        />
      </aside>
    )
  }

  // Preview / Test Mode Banner
  const ctaUrl = (effectiveConfig.previewCtaUrl || '/enfermedades').trim()
  const isExternalCta = ctaUrl.startsWith('http://') || ctaUrl.startsWith('https://')

  const platformBadge = isNative
    ? `AdMob Android (${effectiveConfig.admobTestMode ? `Test ID: ${ADMOB_ANDROID_TEST_BANNER}` : effectiveConfig.admobBannerId || 'Sin ID'})`
    : `AdSense Web Responsive • ${placement.toUpperCase()}`

  return (
    <aside
      ref={containerRef}
      aria-label="Espacio de Anuncio Google Ads"
      style={{
        width: '100%',
        maxWidth: isInArticle ? '760px' : '980px',
        margin: '0 auto',
        borderRadius: 'var(--radius-lg, 12px)',
        background: dark
          ? 'linear-gradient(135deg, rgba(43, 24, 21, 0.9), rgba(31, 18, 16, 0.94))'
          : 'linear-gradient(135deg, var(--color-surface-100, #F8F4EB), var(--color-surface-50, #FFFFFF))',
        border: `1px solid ${dark ? 'rgba(200, 153, 83, 0.22)' : 'rgba(122, 67, 58, 0.16)'}`,
        boxShadow: 'var(--shadow-card, 0 2px 8px rgba(0,0,0,0.05))',
        overflow: 'hidden',
        transition: 'all 0.25s ease',
        ...style,
      }}
    >
      {/* Top Ad Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.4rem',
          padding: '0.35rem 0.85rem',
          background: dark ? 'rgba(0,0,0,0.18)' : 'rgba(122, 67, 58, 0.045)',
          borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '2px 8px',
              borderRadius: '6px',
              background: dark ? 'rgba(200, 153, 83, 0.2)' : 'rgba(122, 67, 58, 0.14)',
              color: dark ? '#C89953' : '#7A433A',
              fontSize: '0.68rem',
              fontWeight: '800',
              letterSpacing: '0.03em',
            }}
          >
            Anuncio • Google Ads
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontSize: '0.7rem',
              fontWeight: '600',
              color: dark ? '#b8a690' : '#7d6e5e',
            }}
          >
            {isNative ? <FaAndroid size={11} /> : <FaGlobe size={10} />}
            {platformBadge}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <button
            type="button"
            onClick={() => setShowAdChoicesInfo(prev => !prev)}
            title="Información de Google Ads / AdChoices"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '2px 4px',
              fontSize: '0.68rem',
              fontWeight: '700',
              color: dark ? '#9ea4b0' : '#7d6e5e',
            }}
          >
            <span>AdChoices</span>
            <FaInfoCircle size={11} color="#0284c7" />
          </button>

          {!forcePreview && (
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Ocultar anuncio en esta sesión"
              title="Ocultar anuncio en esta sesión"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                border: 'none',
                cursor: 'pointer',
                background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                color: dark ? '#c5bfae' : '#5c5248',
              }}
            >
              <FaTimes size={9} />
            </button>
          )}
        </div>
      </div>

      {/* Optional AdChoices Notice */}
      {showAdChoicesInfo && (
        <div
          style={{
            padding: '0.45rem 0.85rem',
            fontSize: '0.73rem',
            lineHeight: 1.45,
            background: dark ? 'rgba(2, 132, 199, 0.14)' : '#e0f2fe',
            color: dark ? '#bae6fd' : '#0369a1',
            borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.07)' : '#bae6fd'}`,
          }}
        >
          <strong>Modo Vista Previa activo:</strong> Este bloque muestra dónde se renderizará el anuncio de{' '}
          {isNative ? 'Google AdMob' : 'Google AdSense'} en esta sección. Cuando configures tus IDs reales y desactives el modo vista previa en el Panel Admin, se cargarán los anuncios reales de Google.
        </div>
      )}

      {/* Main Banner Body */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.85rem',
          padding: isInArticle ? '0.85rem 1rem' : '0.75rem 1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: '1 1 260px', minWidth: 0 }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, var(--color-primary-500, #7A433A), var(--color-primary-700, #522B24))',
              color: '#FFFFFF',
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            }}
          >
            <FaBullhorn size={15} />
          </div>

          <div style={{ minWidth: 0, flex: 1 }}>
            <h4
              style={{
                margin: '0 0 0.15rem',
                fontSize: isInArticle ? '0.92rem' : '0.88rem',
                fontWeight: '800',
                color: dark ? '#F5ECE1' : 'var(--color-surface-900, #1a1715)',
                lineHeight: 1.25,
              }}
            >
              {effectiveConfig.previewHeadline}
            </h4>
            <p
              style={{
                margin: 0,
                fontSize: '0.76rem',
                color: dark ? '#D9C8B8' : 'var(--color-surface-600, #5c5248)',
                lineHeight: 1.4,
              }}
            >
              {effectiveConfig.previewDescription}
            </p>
          </div>
        </div>

        <div style={{ flexShrink: 0 }}>
          {isExternalCta ? (
            <a
              href={ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.95rem',
                borderRadius: '9999px',
                background: 'var(--color-primary-500, #7A433A)',
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: '0.78rem',
                textDecoration: 'none',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                transition: 'transform 0.2s ease',
              }}
            >
              <span>{effectiveConfig.previewCtaText || 'Más información'}</span>
              <FaExternalLinkAlt size={9} />
            </a>
          ) : (
            <Link
              to={ctaUrl}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.95rem',
                borderRadius: '9999px',
                background: 'var(--color-primary-500, #7A433A)',
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: '0.78rem',
                textDecoration: 'none',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                transition: 'transform 0.2s ease',
              }}
            >
              <span>{effectiveConfig.previewCtaText || 'Más información'}</span>
              <FaExternalLinkAlt size={9} />
            </Link>
          )}
        </div>
      </div>
    </aside>
  )
}

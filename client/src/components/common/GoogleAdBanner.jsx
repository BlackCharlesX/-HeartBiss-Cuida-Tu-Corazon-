import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Capacitor } from '@capacitor/core'
import { FaBullhorn, FaInfoCircle, FaTimes, FaExternalLinkAlt, FaAndroid, FaGlobe } from 'react-icons/fa'
import { useTheme } from '../../context/ThemeContext'
import api from '../../services/api'

const ADS_CACHE_KEY = 'jcs_google_ads_config'
const ADMOB_ANDROID_TEST_BANNER = 'ca-app-pub-3940256099942544/6300978111'

export const DEFAULT_ADS_CONFIG = {
  isEnabled: true,
  previewMode: true,
  adsenseClientId: '',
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
  const [dismissed, setDismissed] = useState(false)
  const [showAdChoicesInfo, setShowAdChoicesInfo] = useState(false)
  const insRef = useRef(null)
  const pushedKeyRef = useRef('')

  const effectiveConfig = previewConfigOverride
    ? normalizeConfig(previewConfigOverride)
    : fetchedConfig

  const isNative = Capacitor.isNativePlatform()
  const hasNativeAdMobPlugin = Boolean(window?.Capacitor?.Plugins?.AdMob)

  const placementEnabled = effectiveConfig.placements?.[placement] !== false
  const shouldRender = forcePreview || (effectiveConfig.isEnabled && placementEnabled)

  const hasValidAdsense =
    typeof effectiveConfig.adsenseClientId === 'string' &&
    effectiveConfig.adsenseClientId.trim().startsWith('ca-pub-')
  const resolvedSlotId = (slotId || effectiveConfig.adsenseSlotId || '').trim()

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
            isTesting: Boolean(effectiveConfig.admobTestMode),
            position: 'BOTTOM_CENTER',
            margin: 0,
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

  // Load Google AdSense script and push ad unit when in live web mode
  useEffect(() => {
    if (!shouldRender || usePreviewBanner || !hasValidAdsense) return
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
  }, [shouldRender, usePreviewBanner, hasValidAdsense, effectiveConfig.adsenseClientId, resolvedSlotId, placement, variant])

  if (!shouldRender) return null
  if (dismissed && !forcePreview) return null

  const isInArticle = variant === 'in-article'

  // Live Google AdSense Mode (if native AdMob only and no AdSense, native overlay renders outside WebView)
  if (!usePreviewBanner) {
    if (!hasValidAdsense) return null
    return (
      <aside
        aria-label="Publicidad de Google Ads"
        style={{
          width: '100%',
          margin: '0 auto',
          padding: isInArticle ? '1rem' : '0.75rem 1rem',
          borderRadius: 'var(--radius-xl, 16px)',
          background: dark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
          border: `1px solid ${dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
          overflow: 'hidden',
          ...style,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.4rem',
            fontSize: '0.65rem',
            fontWeight: '700',
            letterSpacing: '0.08em',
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
            minHeight: isInArticle ? '120px' : '90px',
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
      aria-label="Espacio de Anuncio Google Ads"
      style={{
        width: '100%',
        borderRadius: 'var(--radius-xl, 16px)',
        background: dark
          ? 'linear-gradient(135deg, rgba(43, 24, 21, 0.94), rgba(31, 18, 16, 0.98))'
          : 'linear-gradient(135deg, var(--color-surface-100, #F8F4EB), var(--color-surface-50, #FFFFFF))',
        border: `1.5px dashed ${dark ? 'rgba(200, 153, 83, 0.4)' : 'rgba(122, 67, 58, 0.28)'}`,
        boxShadow: 'var(--shadow-card, 0 2px 10px rgba(0,0,0,0.06))',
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
          gap: '0.5rem',
          padding: '0.45rem 0.95rem',
          background: dark ? 'rgba(0,0,0,0.22)' : 'rgba(122, 67, 58, 0.06)',
          borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)'}`,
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
              onClick={() => setDismissed(true)}
              aria-label="Ocultar anuncio temporalmente"
              title="Ocultar anuncio temporalmente"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                border: 'none',
                cursor: 'pointer',
                background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                color: dark ? '#c5bfae' : '#5c5248',
              }}
            >
              <FaTimes size={10} />
            </button>
          )}
        </div>
      </div>

      {/* Optional AdChoices Notice */}
      {showAdChoicesInfo && (
        <div
          style={{
            padding: '0.55rem 0.95rem',
            fontSize: '0.75rem',
            lineHeight: 1.5,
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
          gap: isInArticle ? '1rem' : '1.15rem',
          padding: isInArticle ? '1.15rem 1.25rem' : '1rem 1.25rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flex: '1 1 280px', minWidth: 0 }}>
          <div
            style={{
              width: isInArticle ? '50px' : '44px',
              height: isInArticle ? '50px' : '44px',
              borderRadius: '12px',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, var(--color-primary-500, #7A433A), var(--color-primary-700, #522B24))',
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            }}
          >
            <FaBullhorn size={isInArticle ? 20 : 18} />
          </div>

          <div style={{ minWidth: 0, flex: 1 }}>
            <h4
              style={{
                margin: '0 0 0.25rem',
                fontSize: isInArticle ? '1rem' : '0.95rem',
                fontWeight: '800',
                color: dark ? '#F5ECE1' : 'var(--color-surface-900, #1a1715)',
                lineHeight: 1.3,
              }}
            >
              {effectiveConfig.previewHeadline}
            </h4>
            <p
              style={{
                margin: 0,
                fontSize: '0.8rem',
                color: dark ? '#D9C8B8' : 'var(--color-surface-600, #5c5248)',
                lineHeight: 1.45,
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
                gap: '0.45rem',
                padding: '0.6rem 1.15rem',
                borderRadius: '9999px',
                background: 'var(--color-primary-500, #7A433A)',
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: '0.82rem',
                textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                transition: 'transform 0.2s ease',
              }}
            >
              <span>{effectiveConfig.previewCtaText || 'Más información'}</span>
              <FaExternalLinkAlt size={10} />
            </a>
          ) : (
            <Link
              to={ctaUrl}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.6rem 1.15rem',
                borderRadius: '9999px',
                background: 'var(--color-primary-500, #7A433A)',
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: '0.82rem',
                textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                transition: 'transform 0.2s ease',
              }}
            >
              <span>{effectiveConfig.previewCtaText || 'Más información'}</span>
              <FaExternalLinkAlt size={10} />
            </Link>
          )}
        </div>
      </div>
    </aside>
  )
}

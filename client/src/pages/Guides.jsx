import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaBookMedical, FaClock, FaShieldAlt } from 'react-icons/fa'
import { HiArrowRight } from 'react-icons/hi'
import { useTheme } from '../context/ThemeContext'
import { EDITORIAL_GUIDES, GUIDE_CATEGORIES } from '../data/editorialGuides'
import GoogleAdBanner from '../components/common/GoogleAdBanner'

export default function Guides() {
  const { dark } = useTheme()
  const [category, setCategory] = useState('todas')

  const filtered = category === 'todas'
    ? EDITORIAL_GUIDES
    : EDITORIAL_GUIDES.filter(g => g.category === category)

  return (
    <div style={{ background: 'var(--color-surface-50)', minHeight: '100vh' }}>
      {/* Hero Header */}
      <section style={{
        background: 'var(--hero-gradient)',
        padding: '4.5rem 1.5rem 3.5rem',
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.35rem 1rem',
            borderRadius: '9999px',
            background: 'rgba(255,255,255,0.14)',
            border: '1px solid rgba(255,255,255,0.25)',
            color: '#fff',
            fontSize: '0.76rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: '1rem',
          }}>
            <FaBookMedical size={12} /> Biblioteca Educativa Preventiva
          </div>
          <h1 style={{
            fontSize: 'clamp(2rem, 5vw, 3.1rem)',
            fontWeight: '800',
            color: '#fff',
            lineHeight: 1.15,
            marginBottom: '1rem',
            letterSpacing: '-0.02em',
          }}>
            Guías de Salud Cardiovascular y Prevención
          </h1>
          <p style={{
            fontSize: '1.03rem',
            color: 'rgba(255,255,255,0.88)',
            lineHeight: 1.7,
            margin: '0 auto',
            maxWidth: '660px',
          }}>
            Artículos profundos redactados en lenguaje claro para ayudarte a comprender valores de presión arterial,
            glucosa, perfil lipídico, alimentación cardioprotectora y técnicas correctas de automonitoreo en casa.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div style={{ maxWidth: '1160px', margin: '0 auto', padding: '2.5rem 1.5rem 4rem' }}>
        {/* Category Filters */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.6rem',
          marginBottom: '2.25rem',
          justifyContent: 'center',
        }}>
          {GUIDE_CATEGORIES.map(cat => {
            const active = category === cat.key
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                style={{
                  padding: '0.55rem 1.15rem',
                  borderRadius: '9999px',
                  border: `1.5px solid ${active ? 'var(--color-primary-500)' : 'var(--color-surface-300)'}`,
                  background: active ? 'var(--color-primary-500)' : 'var(--color-surface-100)',
                  color: active ? '#fff' : 'var(--color-surface-700)',
                  fontSize: '0.84rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        {/* Guides Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
          gap: '1.5rem',
        }}>
          {filtered.map(guide => (
            <article
              key={guide.slug}
              style={{
                background: 'var(--color-surface-100)',
                borderRadius: '20px',
                border: '1px solid var(--color-surface-200)',
                boxShadow: 'var(--shadow-card)',
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.15rem',
                transition: 'transform 0.25s ease, box-shadow 0.25s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)'
                e.currentTarget.style.boxShadow = 'var(--shadow-elevated)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'var(--shadow-card)'
              }}
            >
              <div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  marginBottom: '0.85rem',
                }}>
                  <span style={{
                    padding: '0.22rem 0.7rem',
                    borderRadius: '9999px',
                    background: dark ? 'rgba(200, 153, 83, 0.16)' : 'rgba(122, 67, 58, 0.1)',
                    color: dark ? '#C89953' : '#7A433A',
                    fontSize: '0.72rem',
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}>
                    {guide.categoryLabel}
                  </span>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.76rem',
                    fontWeight: '600',
                    color: 'var(--color-surface-500)',
                  }}>
                    <FaClock size={11} /> {guide.readingMinutes} min de lectura
                  </span>
                </div>

                <h2 style={{
                  fontSize: '1.15rem',
                  fontWeight: '800',
                  color: 'var(--color-surface-900)',
                  lineHeight: 1.35,
                  margin: '0 0 0.75rem',
                }}>
                  {guide.title}
                </h2>

                <p style={{
                  fontSize: '0.9rem',
                  color: 'var(--color-surface-600)',
                  lineHeight: 1.65,
                  margin: '0 0 1rem',
                }}>
                  {guide.excerpt}
                </p>

                <div style={{
                  fontSize: '0.76rem',
                  color: '#10b981',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}>
                  <FaShieldAlt size={11} />
                  <span>{guide.normReference}</span>
                </div>
              </div>

              <Link
                to={`/guias/${guide.slug}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  padding: '0.7rem 1.2rem',
                  borderRadius: '9999px',
                  background: 'var(--color-primary-500)',
                  color: '#fff',
                  textDecoration: 'none',
                  fontWeight: '700',
                  fontSize: '0.86rem',
                }}
              >
                Leer guía completa <HiArrowRight />
              </Link>
            </article>
          ))}
        </div>

        {/* Google Ads Banner (no invasivo al pie de la biblioteca) */}
        {filtered.length > 0 && (
          <div style={{ marginTop: '2.75rem' }}>
            <GoogleAdBanner placement="articles" variant="banner" />
          </div>
        )}
      </div>
    </div>
  )
}

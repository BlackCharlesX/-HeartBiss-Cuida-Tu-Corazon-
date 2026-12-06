import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { FaArrowLeft, FaClock, FaShieldAlt, FaCheckCircle, FaQuestionCircle, FaExclamationTriangle } from 'react-icons/fa'
import { useTheme } from '../context/ThemeContext'
import { EDITORIAL_GUIDES, getGuideBySlug } from '../data/editorialGuides'
import GoogleAdBanner from '../components/common/GoogleAdBanner'

export default function GuideDetail() {
  const { slug } = useParams()
  const { dark } = useTheme()
  const guide = getGuideBySlug(slug)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    if (guide) {
      document.title = `${guide.title} — Cuida tu Corazón`
    }
  }, [slug, guide])

  if (!guide) {
    return (
      <div style={{ padding: '4rem 1.5rem', maxWidth: '720px', margin: '0 auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--color-surface-900)', marginBottom: '0.75rem' }}>
          Guía no encontrada
        </h1>
        <p style={{ color: 'var(--color-surface-600)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
          La guía educativa solicitada no existe o fue actualizada. Consulta nuestra biblioteca completa de prevención cardiovascular.
        </p>
        <Link
          to="/guias"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.7rem 1.4rem',
            borderRadius: '9999px',
            background: 'var(--color-primary-500)',
            color: '#fff',
            textDecoration: 'none',
            fontWeight: '700',
          }}
        >
          <FaArrowLeft size={12} /> Ver todas las guías
        </Link>
      </div>
    )
  }

  const related = EDITORIAL_GUIDES.filter(g => g.slug !== guide.slug).slice(0, 3)

  return (
    <div style={{ background: 'var(--color-surface-50)', minHeight: '100vh' }}>
      <article style={{ maxWidth: '860px', margin: '0 auto', padding: '2.5rem 1.5rem 4rem' }}>
        {/* Breadcrumb */}
        <nav aria-label="Ruta de navegación" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.84rem' }}>
          <Link to="/" style={{ color: 'var(--color-surface-500)', textDecoration: 'none', fontWeight: '600' }}>Inicio</Link>
          <span style={{ color: 'var(--color-surface-400)' }}>/</span>
          <Link to="/guias" style={{ color: 'var(--color-surface-500)', textDecoration: 'none', fontWeight: '600' }}>Guías de Salud</Link>
          <span style={{ color: 'var(--color-surface-400)' }}>/</span>
          <span style={{ color: 'var(--color-primary-500)', fontWeight: '700' }}>{guide.categoryLabel}</span>
        </nav>

        {/* Header Meta */}
        <header style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem', marginBottom: '0.9rem' }}>
            <span style={{
              padding: '0.25rem 0.85rem',
              borderRadius: '9999px',
              background: dark ? 'rgba(200, 153, 83, 0.16)' : 'rgba(122, 67, 58, 0.1)',
              color: dark ? '#C89953' : '#7A433A',
              fontSize: '0.75rem',
              fontWeight: '800',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              {guide.categoryLabel}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--color-surface-500)', fontWeight: '600' }}>
              <FaClock size={12} /> {guide.readingMinutes} min de lectura
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--color-surface-500)', fontWeight: '600' }}>
              Actualización: {guide.updatedAt}
            </span>
          </div>

          <h1 style={{
            fontSize: 'clamp(1.75rem, 4.5vw, 2.45rem)',
            fontWeight: '800',
            color: 'var(--color-surface-900)',
            lineHeight: 1.2,
            marginBottom: '1.15rem',
            letterSpacing: '-0.02em',
          }}>
            {guide.title}
          </h1>

          <p style={{
            fontSize: '1.05rem',
            color: 'var(--color-surface-700)',
            lineHeight: 1.75,
            padding: '1.15rem 1.35rem',
            background: 'var(--color-surface-100)',
            borderLeft: '4px solid var(--color-primary-500)',
            borderRadius: '0 14px 14px 0',
            margin: '0 0 1rem',
          }}>
            {guide.excerpt}
          </p>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontSize: '0.8rem',
            fontWeight: '700',
            color: '#10b981',
          }}>
            <FaShieldAlt size={13} />
            <span>{guide.normReference}</span>
          </div>
        </header>

        {/* Key Takeaways */}
        <section style={{
          padding: '1.35rem 1.5rem',
          borderRadius: '16px',
          background: 'var(--color-surface-100)',
          border: '1px solid var(--color-surface-200)',
          marginBottom: '2.25rem',
        }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--color-surface-900)', margin: '0 0 0.85rem' }}>
            Puntos clave de esta guía
          </h2>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {guide.highlights.map((item, idx) => (
              <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.94rem', color: 'var(--color-surface-700)', lineHeight: 1.6 }}>
                <FaCheckCircle style={{ color: '#10b981', flexShrink: 0, marginTop: '0.25rem' }} size={14} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Article Sections */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '2.5rem' }}>
          {guide.sections.map((sec, idx) => (
            <section key={idx}>
              <h2 style={{
                fontSize: '1.32rem',
                fontWeight: '800',
                color: 'var(--color-surface-900)',
                marginBottom: '0.75rem',
                lineHeight: 1.3,
              }}>
                {sec.heading}
              </h2>
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx} style={{
                  fontSize: '1rem',
                  color: 'var(--color-surface-700)',
                  lineHeight: 1.85,
                  margin: pIdx === sec.paragraphs.length - 1 ? 0 : '0 0 1rem',
                }}>
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        {/* Reference Table */}
        {guide.referenceTable && (
          <section style={{
            padding: '1.35rem',
            borderRadius: '16px',
            background: 'var(--color-surface-100)',
            border: '1px solid var(--color-surface-200)',
            marginBottom: '2.25rem',
            overflowX: 'auto',
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--color-surface-900)', margin: '0 0 1rem' }}>
              {guide.referenceTable.title}
            </h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', minWidth: '520px' }}>
              <thead>
                <tr>
                  {guide.referenceTable.headers.map((h, i) => (
                    <th key={i} style={{
                      textAlign: 'left',
                      padding: '0.65rem 0.75rem',
                      borderBottom: '2px solid var(--color-surface-300)',
                      color: 'var(--color-surface-900)',
                      fontWeight: '800',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {guide.referenceTable.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} style={{
                        padding: '0.65rem 0.75rem',
                        borderBottom: '1px solid var(--color-surface-200)',
                        color: cIdx === 0 ? 'var(--color-surface-900)' : 'var(--color-surface-700)',
                        fontWeight: cIdx === 0 ? '700' : '400',
                        lineHeight: 1.5,
                      }}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* Google AdSense In-Article Banner */}
        <div style={{ margin: '2.25rem 0' }}>
          <GoogleAdBanner placement="articles" variant="in-article" />
        </div>

        {/* Quick FAQs */}
        {guide.faqs?.length > 0 && (
          <section style={{
            padding: '1.35rem 1.5rem',
            borderRadius: '16px',
            background: 'var(--color-surface-100)',
            border: '1px solid var(--color-surface-200)',
            marginBottom: '2rem',
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--color-surface-900)', margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FaQuestionCircle style={{ color: 'var(--color-primary-500)' }} /> Preguntas frecuentes sobre este tema
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {guide.faqs.map((faq, idx) => (
                <div key={idx}>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: '700', color: 'var(--color-surface-900)', margin: '0 0 0.35rem' }}>
                    {faq.q}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-surface-600)', lineHeight: 1.65, margin: 0 }}>
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Medical Disclaimer */}
        <div style={{
          padding: '1rem 1.25rem',
          borderRadius: '12px',
          background: dark ? 'rgba(245, 158, 11, 0.1)' : '#fffbeb',
          border: `1px solid ${dark ? 'rgba(245, 158, 11, 0.25)' : '#fde68a'}`,
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.75rem',
          marginBottom: '2.5rem',
        }}>
          <FaExclamationTriangle style={{ color: '#d97706', flexShrink: 0, marginTop: '0.2rem' }} />
          <p style={{ fontSize: '0.84rem', color: dark ? '#fde68a' : '#92400e', lineHeight: 1.6, margin: 0 }}>
            <strong>Aviso educativo:</strong> Este artículo tiene fines exclusivamente informativos y de prevención comunitaria.
            No sustituye una consulta médica individual, diagnóstico clínico ni prescripción profesional.
          </p>
        </div>

        {/* Related Guides */}
        <section style={{ borderTop: '1px solid var(--color-surface-200)', paddingTop: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--color-surface-900)', margin: 0 }}>
              Otras guías recomendadas
            </h2>
            <Link to="/guias" style={{ color: 'var(--color-primary-500)', fontWeight: '700', textDecoration: 'none', fontSize: '0.88rem' }}>
              ← Volver a todas las guías
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
            {related.map(r => (
              <Link
                key={r.slug}
                to={`/guias/${r.slug}`}
                style={{
                  padding: '1rem 1.15rem',
                  borderRadius: '14px',
                  background: 'var(--color-surface-100)',
                  border: '1px solid var(--color-surface-200)',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem',
                }}
              >
                <span style={{ fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase', color: 'var(--color-primary-500)' }}>
                  {r.categoryLabel}
                </span>
                <span style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--color-surface-900)', lineHeight: 1.35 }}>
                  {r.title}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  )
}

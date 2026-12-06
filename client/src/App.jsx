import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ModuleProvider } from './context/ModuleContext'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Diseases from './pages/Diseases'
import DiseaseDetail from './pages/DiseaseDetail'
import Programs from './pages/Programs'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Contact from './pages/Contact'
import FAQ from './pages/FAQ'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import AdvancedAnalytics from './pages/AdvancedAnalytics'
import VirtualAppointments from './pages/VirtualAppointments'
import BMICalculator from './pages/BMICalculator'
import News from './pages/News'
import NewsDetail from './pages/NewsDetail'
import ArticleDetail from './pages/ArticleDetail'
import Nutraceuticals from './pages/Nutraceuticals'
import NutraceuticalDetail from './pages/NutraceuticalDetail'
import AdminPanel from './pages/AdminPanel'
import AdminRoute from './components/AdminRoute'
import DoctorPanel from './pages/DoctorPanel'
import DoctorRoute from './components/DoctorRoute'
import ChatBubble from './components/chat/ChatBubble'
import CookieConsent from './components/layout/CookieConsent'
import PrivacyPolicy from './pages/PrivacyPolicy'
import OfflineBanner from './components/common/OfflineBanner'
import Guides from './pages/Guides'
import GuideDetail from './pages/GuideDetail'

import UniversalMedicalHistory from './pages/UniversalMedicalHistory'

function RouteSeoGuard() {
  const { pathname } = useLocation()

  useEffect(() => {
    const p = (pathname || '/').replace(/\/+$/, '') || '/'

    const isNoIndex =
      p === '/login' ||
      p === '/registro' ||
      p === '/recuperar' ||
      p === '/reset-password' ||
      p === '/chat' ||
      p === '/nutraceuticos' ||
      p.startsWith('/dashboard') ||
      p.startsWith('/perfil') ||
      p.startsWith('/analytics') ||
      p.startsWith('/citas-virtuales') ||
      p.startsWith('/historial-medico-universal') ||
      p.startsWith('/admin') ||
      p.startsWith('/doctor') ||
      p.startsWith('/herramientas')

    const isKnownPublic =
      p === '/' ||
      p === '/enfermedades' || p.startsWith('/enfermedades/') ||
      p === '/guias' || p.startsWith('/guias/') ||
      p === '/programas' ||
      p === '/noticias' || p.startsWith('/noticias/') ||
      p.startsWith('/articulos/') ||
      p === '/hecho-en-tamaulipas' || p.startsWith('/hecho-en-tamaulipas/') ||
      p.startsWith('/nutraceuticos/') ||
      p === '/contacto' ||
      p === '/faq' ||
      p === '/aviso-de-privacidad'

    const robotsContent = isNoIndex || !isKnownPublic ? 'noindex, nofollow' : 'index, follow'
    let metaRobots = document.querySelector('meta[name="robots"]')
    if (!metaRobots) {
      metaRobots = document.createElement('meta')
      metaRobots.setAttribute('name', 'robots')
      document.head.appendChild(metaRobots)
    }
    metaRobots.setAttribute('content', robotsContent)

    const titles = {
      '/': 'Cuida tu Corazón — HeartBliss | Salud Cardiovascular Juvenil',
      '/enfermedades': 'Enfermedades Crónicas (ECNT) — Cuida tu Corazón',
      '/guias': 'Guías de Salud Cardiovascular y Prevención — Cuida tu Corazón',
      '/noticias': 'Noticias y Artículos de Salud — Cuida tu Corazón',
      '/programas': 'Programas Sociales — Cuida tu Corazón',
      '/hecho-en-tamaulipas': 'Hecho en Tamaulipas (Nutracéuticos) — Cuida tu Corazón',
      '/faq': 'Preguntas Frecuentes — Cuida tu Corazón',
      '/aviso-de-privacidad': 'Aviso de Privacidad — Cuida tu Corazón',
      '/contacto': 'Contacto y Sedes — Cuida tu Corazón',
    }
    if (titles[p]) {
      document.title = titles[p]
    }
  }, [pathname])

  return null
}

function NotFoundPage() {
  return (
    <section style={{ maxWidth: '720px', margin: '4rem auto', padding: '2rem 1.5rem', textAlign: 'center' }}>
      <p style={{ fontSize: '0.85rem', fontWeight: '800', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-primary-500)', marginBottom: '0.5rem' }}>
        Página no encontrada (404)
      </p>
      <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', fontWeight: '800', color: 'var(--color-surface-900)', marginBottom: '0.85rem' }}>
        No encontramos el contenido que buscas
      </h1>
      <p style={{ fontSize: '0.98rem', color: 'var(--color-surface-600)', lineHeight: 1.7, marginBottom: '2rem' }}>
        Es posible que el enlace haya cambiado o no exista. Explora nuestras guías educativas sobre salud cardiovascular,
        noticias de prevención y programas sociales disponibles en HeartBliss — Cuida tu Corazón.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem' }}>
        <Link to="/" style={{ padding: '0.7rem 1.35rem', borderRadius: '9999px', background: 'var(--color-primary-500)', color: '#fff', textDecoration: 'none', fontWeight: '700', fontSize: '0.9rem' }}>
          Ir al Inicio
        </Link>
        <Link to="/enfermedades" style={{ padding: '0.7rem 1.35rem', borderRadius: '9999px', border: '1.5px solid var(--color-surface-300)', color: 'var(--color-surface-800)', textDecoration: 'none', fontWeight: '700', fontSize: '0.9rem' }}>
          Enfermedades Crónicas
        </Link>
        <Link to="/noticias" style={{ padding: '0.7rem 1.35rem', borderRadius: '9999px', border: '1.5px solid var(--color-surface-300)', color: 'var(--color-surface-800)', textDecoration: 'none', fontWeight: '700', fontSize: '0.9rem' }}>
          Noticias
        </Link>
        <Link to="/programas" style={{ padding: '0.7rem 1.35rem', borderRadius: '9999px', border: '1.5px solid var(--color-surface-300)', color: 'var(--color-surface-800)', textDecoration: 'none', fontWeight: '700', fontSize: '0.9rem' }}>
          Programas Sociales
        </Link>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteSeoGuard />
      <AuthProvider>
        <ModuleProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/enfermedades" element={<Diseases />} />
              <Route path="/enfermedades/:id" element={<DiseaseDetail />} />
              <Route path="/guias" element={<Guides />} />
              <Route path="/guias/:slug" element={<GuideDetail />} />
              <Route path="/programas" element={<Programs />} />
              <Route path="/noticias" element={<News />} />
              <Route path="/noticias/:slug" element={<NewsDetail />} />
              <Route path="/articulos/:slug" element={<ArticleDetail />} />
              <Route path="/chat" element={<Navigate to="/dashboard?chat=true" replace />} />
              <Route path="/hecho-en-tamaulipas" element={<Nutraceuticals />} />
              <Route path="/hecho-en-tamaulipas/:slug" element={<NutraceuticalDetail />} />
              <Route path="/nutraceuticos" element={<Navigate to="/hecho-en-tamaulipas" replace />} />
              <Route path="/nutraceuticos/:slug" element={<NutraceuticalDetail />} />
              <Route path="/contacto" element={<Contact />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/aviso-de-privacidad" element={<PrivacyPolicy />} />
              <Route path="/herramientas/imc" element={<BMICalculator />} />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/analytics" element={
                <ProtectedRoute>
                  <AdvancedAnalytics />
                </ProtectedRoute>
              } />
              <Route path="/citas-virtuales" element={
                <ProtectedRoute>
                  <VirtualAppointments />
                </ProtectedRoute>
              } />
              <Route path="/perfil" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              <Route path="/historial-medico-universal" element={
                <ProtectedRoute>
                  <UniversalMedicalHistory />
                </ProtectedRoute>
              } />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
            {/* Auth pages without layout (full-screen) */}
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Register />} />
            <Route path="/recuperar" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            {/* Admin panel (full-screen, own layout) */}
            <Route path="/admin" element={
              <AdminRoute>
                <AdminPanel />
              </AdminRoute>
            } />
            {/* Doctor panel (full-screen, own layout) */}
            <Route path="/doctor" element={
              <DoctorRoute>
                <DoctorPanel />
              </DoctorRoute>
            } />
          </Routes>
          <ChatBubble />
          <CookieConsent />
          <OfflineBanner />
        </ModuleProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

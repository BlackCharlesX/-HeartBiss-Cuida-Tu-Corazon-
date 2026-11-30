import { useState, useEffect, useCallback } from 'react'
import { FaLeaf, FaPlus, FaTimes, FaTrash, FaEdit, FaCheck, FaInfoCircle, FaBell, FaClock, FaSyncAlt, FaCalendarCheck } from 'react-icons/fa'
import api from '../../services/api'
import notificationService from '../../services/notificationService'

const toLocalDatetimeInput = (dateInput = new Date()) => {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput)
  if (Number.isNaN(d.getTime())) return ''
  const tzOffsetMs = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - tzOffsetMs).toISOString().slice(0, 16)
}

const parse24hTo12hList = (timeString) => {
  if (!timeString || (Array.isArray(timeString) && timeString.length === 0)) {
    return [{ hour: '08', minute: '00', period: 'AM' }]
  }
  const times = Array.isArray(timeString)
    ? timeString
    : timeString.split(',').map(s => s.trim()).filter(Boolean)

  if (times.length === 0) return [{ hour: '08', minute: '00', period: 'AM' }]

  return times.map(timeStr => {
    const parts = timeStr.split(':')
    if (parts.length < 2) return { hour: '08', minute: '00', period: 'AM' }
    const rawHours = parseInt(parts[0], 10)
    const minutes = parts[1]
    const period = rawHours >= 12 ? 'PM' : 'AM'
    const displayHours = rawHours % 12 || 12
    const hour = String(displayHours).padStart(2, '0')
    return { hour, minute: minutes, period }
  })
}

const serialize12hListTo24h = (list) => {
  if (!list || !Array.isArray(list)) return []
  return list.map(item => {
    let hours = parseInt(item.hour, 10)
    if (item.period === 'PM' && hours < 12) hours += 12
    if (item.period === 'AM' && hours === 12) hours = 0
    const formattedHours = String(hours).padStart(2, '0')
    return `${formattedHours}:${item.minute}`
  })
}

const formatTimeTo12h = (timeStr) => {
  if (!timeStr) return ''
  const parts = timeStr.split(':')
  if (parts.length < 2) return timeStr
  const hours = parseInt(parts[0], 10)
  const minutes = parts[1]
  const ampm = hours >= 12 ? 'p.m.' : 'a.m.'
  const displayHours = hours % 12 || 12
  const formattedHours = String(displayHours).padStart(2, '0')
  return `${formattedHours}:${minutes} ${ampm}`
}

const QUICK_FREQUENCIES = [
  { label: '1 vez al día', schedules: '08:30' },
  { label: 'Con el desayuno', schedules: '08:00' },
  { label: 'Cada 12 horas', schedules: '08:00, 20:00' },
  { label: 'Antes de dormir', schedules: '22:00' },
  { label: 'Después de entrenar', schedules: '18:00' },
]

const PREDEFINED_SUPPLEMENTS = [
  {
    name: 'Omega 3 (EPA / DHA)',
    category: 'Cardiovascular',
    dose: '1000 mg (1 cápsula)',
    frequency: 'Con el desayuno',
    schedules: '08:30',
    instructions: 'Tomar junto con una comida con grasas saludables para mejor absorción.',
    info: {
      recommendations: 'Apoya la salud cardiovascular y ayuda a regular triglicéridos.',
      precautions: 'Consultar al médico si se toman anticoagulantes.',
    }
  },
  {
    name: 'Vitamina D3',
    category: 'Vitaminas',
    dose: '2000 UI',
    frequency: '1 vez al día',
    schedules: '09:00',
    instructions: 'Tomar por la mañana con el desayuno.',
    info: {
      recommendations: 'Favorece la absorción de calcio, salud ósea y sistema inmunológico.',
      precautions: 'No exceder la dosis diaria recomendada sin control de niveles séricos.',
    }
  },
  {
    name: 'Citrato de Magnesio',
    category: 'Minerales',
    dose: '400 mg',
    frequency: 'Antes de dormir',
    schedules: '21:30',
    instructions: 'Tomar con un vaso de agua por la noche.',
    info: {
      recommendations: 'Contribuye a la función muscular, relajación y control de la presión arterial.',
      precautions: 'Dosis elevadas pueden provocar efecto laxante suave.',
    }
  },
  {
    name: 'Vitamina C',
    category: 'Vitaminas',
    dose: '500 mg',
    frequency: 'Con el desayuno',
    schedules: '08:00',
    instructions: 'Tomar preferentemente por la mañana.',
    info: {
      recommendations: 'Antioxidante que refuerza defensas y absorción de hierro.',
      precautions: 'Moderar dosis si hay antecedentes de cálculos renales.',
    }
  },
  {
    name: 'Complejo B',
    category: 'Vitaminas',
    dose: '1 tableta',
    frequency: '1 vez al día',
    schedules: '08:00',
    instructions: 'Tomar por la mañana para apoyar el metabolismo energético.',
    info: {
      recommendations: 'Ayuda al sistema nervioso y metabolismo celular.',
      precautions: 'Puede teñir la orina de amarillo brillante de forma inofensiva.',
    }
  },
  {
    name: 'Coenzima Q10',
    category: 'Cardiovascular',
    dose: '100 mg',
    frequency: 'Con el desayuno',
    schedules: '09:00',
    instructions: 'Tomar con alimentos durante la mañana o mediodía.',
    info: {
      recommendations: 'Antioxidante celular aliado del músculo cardíaco y la energía.',
      precautions: 'Consultar con su médico en caso de tratamiento antihipertensivo o estatinas.',
    }
  },
  {
    name: 'Proteína Aislada',
    category: 'Nutrición',
    dose: '30 g (1 scoop)',
    frequency: 'Después de entrenar',
    schedules: '18:00',
    instructions: 'Disolver en 250 ml de agua o leche después de la actividad física.',
    info: {
      recommendations: 'Aporta aminoácidos esenciales para recuperación muscular.',
      precautions: 'Mantener adecuada hidratación durante el día.',
    }
  },
  {
    name: 'Probióticos',
    category: 'Digestión',
    dose: '1 cápsula',
    frequency: '1 vez al día',
    schedules: '07:30',
    instructions: 'Tomar 15-30 minutos antes del desayuno con agua fría o templada.',
    info: {
      recommendations: 'Favorecen el equilibrio de la microbiota intestinal y la inmunidad.',
      precautions: 'Conservar en un lugar fresco y seco según etiqueta.',
    }
  },
]

export default function SupplementsPanel({ selectedFamilyId = null }) {
  const [supplements, setSupplements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const createEmptyForm = () => ({
    name: '',
    dose: '',
    frequency: '1 vez al día',
    instructions: '',
    isRecurring: true,
    alarmEnabled: true,
    takenAt: toLocalDatetimeInput(),
    schedules: [{ hour: '08', minute: '00', period: 'AM' }],
  })

  const [form, setForm] = useState(createEmptyForm)
  const [editId, setEditId] = useState(null)
  const [selectedPredefinedIndex, setSelectedPredefinedIndex] = useState('-1')
  const [expandedInfoIds, setExpandedInfoIds] = useState({})
  const [openReminderMenuId, setOpenReminderMenuId] = useState(null)
  const [alarmBanner, setAlarmBanner] = useState(null)

  useEffect(() => {
    const onAlarmFired = (e) => {
      if (e.detail?.type === 'supplement') {
        setAlarmBanner({ title: e.detail.title, body: e.detail.body })
      }
    }
    window.addEventListener('jcs-manual-alarm-fired', onAlarmFired)
    return () => window.removeEventListener('jcs-manual-alarm-fired', onAlarmFired)
  }, [])

  const fetchSupplements = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (selectedFamilyId) {
        params.familyMemberId = selectedFamilyId
      }
      const { data } = await api.get('/supplements', { params })
      const list = data.supplements || []
      setSupplements(list)

      if (!selectedFamilyId) {
        notificationService.syncSupplements(list)
      }
    } catch (err) {
      console.error('Error fetching supplements:', err)
      setError('No se pudieron cargar los suplementos. Intenta de nuevo.')
      setSupplements([])
    } finally {
      setLoading(false)
    }
  }, [selectedFamilyId])

  useEffect(() => { fetchSupplements() }, [fetchSupplements])

  const openNewModal = (defaultRecurring = true) => {
    const empty = createEmptyForm()
    empty.isRecurring = defaultRecurring
    empty.frequency = defaultRecurring ? '1 vez al día' : 'Consumo puntual'
    empty.alarmEnabled = defaultRecurring
    setForm(empty)
    setEditId(null)
    setSelectedPredefinedIndex('-1')
    setSaveError(null)
    setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSaveError(null)
    try {
      const recurringFlag = form.isRecurring !== false
      const parsedTaken = form.takenAt ? new Date(form.takenAt) : new Date()
      const isoTakenAt = Number.isNaN(parsedTaken.getTime()) ? new Date().toISOString() : parsedTaken.toISOString()

      const payload = {
        name: form.name.trim(),
        dose: form.dose.trim(),
        frequency: recurringFlag ? (form.frequency.trim() || '1 vez al día') : (form.frequency.trim() || 'Consumo puntual'),
        instructions: form.instructions.trim() || null,
        isRecurring: recurringFlag,
        alarmEnabled: Boolean(form.alarmEnabled),
        takenAt: recurringFlag ? null : isoTakenAt,
        schedules: recurringFlag ? serialize12hListTo24h(form.schedules) : [],
      }

      if (selectedFamilyId) {
        payload.familyMemberId = selectedFamilyId
      }

      if (editId) {
        await api.put(`/supplements/${editId}`, payload)
      } else {
        await api.post('/supplements', payload)
      }

      setShowModal(false)
      setForm(createEmptyForm())
      setEditId(null)
      setSelectedPredefinedIndex('-1')
      await fetchSupplements()
    } catch (err) {
      console.error('Error saving supplement:', err)
      const msg = err?.response?.data?.error || 'Error al guardar. Intenta de nuevo.'
      setSaveError(msg)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`¿Eliminar el suplemento ${name}?`)) return
    try {
      await api.delete(`/supplements/${id}`)
      await fetchSupplements()
    } catch (err) {
      console.error('Error deleting supplement:', err)
    }
  }

  const handleToggleAlarm = async (sup) => {
    const nextState = sup.alarmEnabled === false
    try {
      await api.put(`/supplements/${sup.id}`, { alarmEnabled: nextState })
      setSupplements(prev => {
        const updated = prev.map(s => (s.id === sup.id ? { ...s, alarmEnabled: nextState } : s))
        if (!selectedFamilyId) {
          notificationService.syncSupplements(updated)
        }
        return updated
      })
      setAlarmBanner({
        title: nextState ? `🔔 Alarma activada para ${sup.name}` : `🔕 Alarma silenciada para ${sup.name}`,
        body: nextState
          ? 'Recibirás recordatorios automáticos según tu horario.'
          : 'El suplemento permanece guardado sin recordatorios automáticos.',
      })
    } catch (err) {
      console.error('Error toggling supplement alarm:', err)
    }
  }

  const handleQuickReminder = async (sup, delayMinutes) => {
    setOpenReminderMenuId(null)
    const result = await notificationService.triggerManualReminder({
      id: sup.id,
      name: sup.name,
      dose: sup.dose,
      instructions: sup.instructions,
      type: 'supplement',
      delayMinutes,
    })
    if (delayMinutes > 0 && result?.triggerAt) {
      const targetStr = result.triggerAt.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
      setAlarmBanner({
        title: `⏰ Recordatorio manual programado (${sup.name})`,
        body: `Te avisaremos a las ${targetStr} (${delayMinutes} min) para tomar ${sup.dose}.`,
      })
    }
  }

  const handleLogIntakeNow = async (sup) => {
    const nowIso = new Date().toISOString()
    try {
      await api.put(`/supplements/${sup.id}`, { takenAt: nowIso })
      setSupplements(prev => prev.map(s => (s.id === sup.id ? { ...s, takenAt: nowIso } : s)))
      setAlarmBanner({
        title: `✓ Toma registrada: ${sup.name}`,
        body: `${sup.dose} registrado hoy a las ${new Date(nowIso).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}.`,
      })
    } catch (err) {
      console.error('Error logging supplement intake:', err)
    }
  }

  const openEdit = (sup) => {
    const idx = PREDEFINED_SUPPLEMENTS.findIndex(s => s.name.toLowerCase() === sup.name.toLowerCase())
    setSelectedPredefinedIndex(idx.toString())
    setForm({
      name: sup.name,
      dose: sup.dose,
      frequency: sup.frequency || (sup.isRecurring === false ? 'Consumo puntual' : '1 vez al día'),
      instructions: sup.instructions || '',
      isRecurring: sup.isRecurring !== false,
      alarmEnabled: sup.alarmEnabled !== false,
      takenAt: sup.takenAt ? toLocalDatetimeInput(sup.takenAt) : toLocalDatetimeInput(),
      schedules: parse24hTo12hList(sup.schedules),
    })
    setEditId(sup.id)
    setSaveError(null)
    setShowModal(true)
  }

  const handlePredefinedChange = (e) => {
    const val = e.target.value
    setSelectedPredefinedIndex(val)
    if (val !== '-1') {
      const sup = PREDEFINED_SUPPLEMENTS[parseInt(val, 10)]
      setForm(f => ({
        ...f,
        name: sup.name,
        dose: sup.dose,
        frequency: f.isRecurring ? sup.frequency : 'Consumo puntual',
        schedules: parse24hTo12hList(sup.schedules),
        instructions: sup.instructions,
      }))
    } else {
      setForm(createEmptyForm())
    }
  }

  const toggleInfo = (id) => {
    setExpandedInfoIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }))
  }

  const isFamily = selectedFamilyId !== null

  return (
    <div style={{
      padding: '1.5rem',
      borderRadius: 'var(--radius-xl)',
      background: 'var(--color-surface-50, white)',
      boxShadow: 'var(--shadow-card)',
      border: '1px solid var(--color-theme-accent-border)',
      marginBottom: '2rem',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, #0d9488, #0f766e)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <FaLeaf style={{ color: 'white', fontSize: '1.1rem' }} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--color-surface-900)' }}>
              {isFamily ? 'Suplementos del Familiar' : 'Mis Suplementos'}
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-surface-500)' }}>
              Rutinas diarias, tomas puntuales y recordatorios manuales
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => openNewModal(false)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.35rem',
              padding: '0.55rem 0.95rem',
              borderRadius: 'var(--radius-lg)',
              border: '1.5px solid #0d9488',
              background: 'rgba(13, 148, 136, 0.08)',
              color: '#0f766e',
              fontSize: '0.8rem',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <FaCalendarCheck size={12} /> Toma puntual
          </button>
          <button
            type="button"
            onClick={() => openNewModal(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.55rem 1.15rem',
              borderRadius: 'var(--radius-lg)',
              border: 'none',
              background: '#0d9488',
              color: 'white',
              fontSize: '0.82rem',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(13,148,136,0.3)',
              transition: 'all 0.2s',
            }}
          >
            <FaPlus size={12} /> Nuevo
          </button>
        </div>
      </div>

      {alarmBanner && (
        <div style={{
          marginBottom: '1rem',
          padding: '0.85rem 1rem',
          borderRadius: '12px',
          background: 'rgba(13, 148, 136, 0.12)',
          border: '1px solid rgba(13, 148, 136, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          animation: 'fadeIn 0.2s ease',
        }}>
          <div>
            <p style={{ fontSize: '0.84rem', fontWeight: '700', color: '#0f766e', margin: 0 }}>{alarmBanner.title}</p>
            <p style={{ fontSize: '0.76rem', color: 'var(--color-surface-600)', margin: '2px 0 0' }}>{alarmBanner.body}</p>
          </div>
          <button
            type="button"
            onClick={() => setAlarmBanner(null)}
            style={{ background: 'none', border: 'none', color: '#0d9488', cursor: 'pointer', padding: '0.2rem' }}
          >
            <FaTimes />
          </button>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--color-surface-400)', textAlign: 'center', padding: '2rem 0' }}>Cargando suplementos...</p>
      ) : error ? (
        <div style={{ textAlign: 'center', padding: '2rem', background: '#fef2f2', borderRadius: 'var(--radius-lg)', border: '1px solid #fecaca' }}>
          <p style={{ color: '#dc2626', fontSize: '0.9rem' }}>{error}</p>
          <button onClick={fetchSupplements} style={{ marginTop: '0.75rem', padding: '0.4rem 1rem', background: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}>Reintentar</button>
        </div>
      ) : supplements.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', background: 'var(--color-surface-100)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--color-surface-300)' }}>
          <p style={{ color: 'var(--color-surface-500)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            {isFamily ? 'Este familiar no tiene suplementos registrados actualmente.' : 'No tienes suplementos registrados actualmente.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => openNewModal(true)}
              style={{ padding: '0.5rem 1rem', background: 'var(--color-surface-50, white)', border: '1px solid #0d9488', color: '#0d9488', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
            >
              {isFamily ? 'Añadir suplemento recurrente' : 'Añadir mi primer suplemento'}
            </button>
            <button
              type="button"
              onClick={() => openNewModal(false)}
              style={{ padding: '0.5rem 1rem', background: 'rgba(13,148,136,0.1)', border: '1px solid #0d9488', color: '#0f766e', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
            >
              Registrar consumo puntual
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1rem' }}>
          {supplements.map(sup => {
            const predefinedMatch = PREDEFINED_SUPPLEMENTS.find(s => s.name.toLowerCase() === sup.name.toLowerCase())
            const isPunctual = sup.isRecurring === false
            const alarmOn = sup.alarmEnabled !== false
            const isReminderMenuOpen = openReminderMenuId === sup.id

            return (
              <div key={sup.id} style={{
                padding: '1.2rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-theme-accent-border)',
                background: 'var(--color-surface-100, var(--color-surface-50))',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.55rem',
              }}>
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.35rem' }}>
                  <button type="button" onClick={() => openEdit(sup)} style={{ background: 'var(--color-surface-50)', border: '1px solid var(--color-theme-accent-border)', padding: '0.32rem', borderRadius: '6px', cursor: 'pointer', color: 'var(--color-surface-500)' }} title="Editar">
                    <FaEdit size={12} />
                  </button>
                  <button type="button" onClick={() => handleDelete(sup.id, sup.name)} style={{ background: 'var(--color-surface-50)', border: '1px solid #fecaca', padding: '0.32rem', borderRadius: '6px', cursor: 'pointer', color: '#ef4444' }} title="Eliminar">
                    <FaTrash size={12} />
                  </button>
                </div>

                {/* Mode Badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', paddingRight: '52px' }}>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                    padding: '0.16rem 0.55rem', borderRadius: '9999px',
                    fontSize: '0.68rem', fontWeight: '800',
                    background: isPunctual ? 'rgba(245, 158, 11, 0.14)' : 'rgba(13, 148, 136, 0.14)',
                    color: isPunctual ? '#d97706' : '#0f766e',
                  }}>
                    {isPunctual ? <><FaCalendarCheck size={9} /> Toma puntual</> : <><FaSyncAlt size={9} /> Recurrente</>}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--color-surface-900)', margin: 0, paddingRight: '52px' }}>
                  {sup.name}
                </h3>
                <p style={{ fontSize: '0.84rem', color: '#0d9488', fontWeight: '600', margin: 0 }}>
                  {sup.dose} • {sup.frequency || (isPunctual ? 'Consumo puntual' : 'Diario')}
                </p>

                {!isPunctual && sup.schedules?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {sup.schedules.map((s, i) => (
                      <span key={i} style={{ padding: '0.2rem 0.5rem', background: '#0d948820', color: '#0f766e', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700' }}>
                        {formatTimeTo12h(s)}
                      </span>
                    ))}
                  </div>
                )}

                {sup.takenAt && (
                  <p style={{ fontSize: '0.76rem', color: 'var(--color-surface-600)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <FaCheck size={10} style={{ color: '#0d9488' }} />
                    <span>
                      {isPunctual ? 'Consumo:' : 'Última toma:'}{' '}
                      <strong>
                        {new Date(sup.takenAt).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </strong>
                    </span>
                  </p>
                )}

                {sup.instructions && (
                  <p style={{ fontSize: '0.78rem', color: 'var(--color-surface-600)', fontStyle: 'italic', background: 'var(--color-surface-50)', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--color-surface-200)', margin: 0 }}>
                    "{sup.instructions}"
                  </p>
                )}

                {/* Quick Alarm & Manual Intake Controls */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', paddingTop: '0.35rem' }}>
                  {!selectedFamilyId && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggleAlarm(sup)}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                          padding: '0.35rem 0.6rem', borderRadius: '8px',
                          border: `1px solid ${alarmOn ? '#0d9488' : 'var(--color-surface-300)'}`,
                          background: alarmOn ? 'rgba(13, 148, 136, 0.12)' : 'transparent',
                          color: alarmOn ? '#0f766e' : 'var(--color-surface-500)',
                          fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer',
                        }}
                      >
                        <FaBell size={10} /> {alarmOn ? 'Alarma activa' : 'Alarma apagada'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setOpenReminderMenuId(isReminderMenuOpen ? null : sup.id)}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                          padding: '0.35rem 0.6rem', borderRadius: '8px',
                          border: '1px solid var(--color-primary-300)',
                          background: isReminderMenuOpen ? 'var(--color-primary-500)' : 'transparent',
                          color: isReminderMenuOpen ? 'white' : 'var(--color-primary-500)',
                          fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer',
                        }}
                      >
                        <FaClock size={10} /> Recordar ahora
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => handleLogIntakeNow(sup)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                      padding: '0.35rem 0.6rem', borderRadius: '8px',
                      border: '1px solid rgba(13,148,136,0.4)',
                      background: '#0d9488',
                      color: 'white',
                      fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer',
                    }}
                  >
                    <FaCheck size={10} /> Registrar toma
                  </button>
                </div>

                {/* Inline Manual Reminder Picker */}
                {isReminderMenuOpen && (
                  <div style={{
                    padding: '0.6rem',
                    borderRadius: '10px',
                    background: 'var(--color-surface-50)',
                    border: '1px solid var(--color-surface-200)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                    animation: 'fadeIn 0.15s ease',
                  }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--color-surface-600)' }}>
                      Activar alarma manual de recordatorio:
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {[
                        { label: '🔔 Probar ahora', mins: 0 },
                        { label: '⏰ 5 min', mins: 5 },
                        { label: '⏰ 15 min', mins: 15 },
                        { label: '⏰ 30 min', mins: 30 },
                        { label: '⏰ 1 hora', mins: 60 },
                      ].map(opt => (
                        <button
                          key={opt.mins}
                          type="button"
                          onClick={() => handleQuickReminder(sup, opt.mins)}
                          style={{
                            padding: '0.3rem 0.55rem',
                            borderRadius: '6px',
                            border: '1px solid #0d9488',
                            background: opt.mins === 0 ? '#0d9488' : 'rgba(13,148,136,0.1)',
                            color: opt.mins === 0 ? 'white' : '#0f766e',
                            fontSize: '0.7rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {predefinedMatch && (
                  <div style={{ marginTop: '0.2rem', paddingTop: '0.55rem', borderTop: '1px dashed var(--color-theme-accent-border)' }}>
                    <button
                      type="button"
                      onClick={() => toggleInfo(sup.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        background: 'none',
                        border: 'none',
                        color: '#0d9488',
                        fontSize: '0.78rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      <FaInfoCircle size={12} />
                      {expandedInfoIds[sup.id] ? 'Ocultar Información' : 'Ver Ficha Informativa'}
                    </button>

                    {expandedInfoIds[sup.id] && (
                      <div style={{
                        marginTop: '0.5rem',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        background: 'var(--color-surface-50)',
                        border: '1px solid var(--color-surface-200)',
                        fontSize: '0.75rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.5rem',
                        animation: 'fadeIn 0.2s',
                      }}>
                        <div>
                          <strong style={{ color: '#0f766e', display: 'block', marginBottom: '0.1rem' }}>Beneficios:</strong>
                          <span style={{ color: 'var(--color-surface-600)' }}>{predefinedMatch.info.recommendations}</span>
                        </div>
                        <div>
                          <strong style={{ color: '#b45309', display: 'block', marginBottom: '0.1rem' }}>Precauciones:</strong>
                          <span style={{ color: 'var(--color-surface-600)' }}>{predefinedMatch.info.precautions}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Modal Scrollable con Sticky Header & Sticky Footer */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.75rem',
          animation: 'fadeIn 0.2s',
        }}>
          <div style={{
            background: 'var(--color-surface-50, white)', width: '100%', maxWidth: '500px',
            maxHeight: '88vh', display: 'flex', flexDirection: 'column',
            borderRadius: '24px', boxShadow: '0 25px 50px -12px rgb(0 0 0/0.25)',
            border: '1px solid var(--color-surface-200)',
            overflow: 'hidden', animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          }}>
            {/* Fixed Header */}
            <div style={{
              flexShrink: 0,
              padding: '1.15rem 1.5rem',
              borderBottom: '1px solid var(--color-surface-200)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--color-surface-900)', margin: 0 }}>
                {editId ? 'Editar Suplemento' : (form.isRecurring ? 'Nuevo Suplemento' : 'Registrar Consumo Puntual')}
              </h3>
              <button
                type="button"
                onClick={() => { setShowModal(false); setSelectedPredefinedIndex('-1'); setForm(createEmptyForm()); setEditId(null) }}
                style={{ background: 'none', border: 'none', fontSize: '1.1rem', color: 'var(--color-surface-400)', cursor: 'pointer', padding: '0.25rem' }}
              >
                <FaTimes />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}
            >
              {/* Scrollable Form Fields */}
              <div style={{
                flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch',
                padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.05rem',
              }}>
                {saveError && (
                  <div style={{ padding: '0.75rem 1rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#dc2626', fontSize: '0.85rem', fontWeight: '500' }}>
                    ⚠️ {saveError}
                  </div>
                )}

                {/* Mode Switch: Rutina Recurrente vs Consumo Puntual */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-surface-700)', marginBottom: '0.45rem' }}>
                    Tipo de registro
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => setForm(f => ({
                        ...f,
                        isRecurring: true,
                        frequency: f.frequency === 'Consumo puntual' ? '1 vez al día' : f.frequency,
                      }))}
                      style={{
                        padding: '0.65rem 0.75rem',
                        borderRadius: '10px',
                        border: `2px solid ${form.isRecurring ? '#0d9488' : 'var(--color-surface-200)'}`,
                        background: form.isRecurring ? 'rgba(13, 148, 136, 0.12)' : 'transparent',
                        color: form.isRecurring ? '#0f766e' : 'var(--color-surface-600)',
                        fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                      }}
                    >
                      <FaSyncAlt size={11} /> Rutina recurrente
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm(f => ({
                        ...f,
                        isRecurring: false,
                        frequency: (!f.frequency || f.frequency === '1 vez al día' || f.frequency.startsWith('Cada')) ? 'Consumo puntual' : f.frequency,
                      }))}
                      style={{
                        padding: '0.65rem 0.75rem',
                        borderRadius: '10px',
                        border: `2px solid ${!form.isRecurring ? '#f59e0b' : 'var(--color-surface-200)'}`,
                        background: !form.isRecurring ? 'rgba(245, 158, 11, 0.12)' : 'transparent',
                        color: !form.isRecurring ? '#b45309' : 'var(--color-surface-600)',
                        fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                      }}
                    >
                      <FaCalendarCheck size={11} /> Toma única / puntual
                    </button>
                  </div>
                </div>

                {/* Common supplement dropdown */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-surface-700)', marginBottom: '0.35rem' }}>
                    Suplemento común (Opcional)
                  </label>
                  <select
                    value={selectedPredefinedIndex}
                    onChange={handlePredefinedChange}
                    style={{
                      width: '100%', padding: '0.7rem 0.9rem', borderRadius: 'var(--radius-lg)',
                      border: '2px solid var(--color-surface-200)', fontSize: '0.88rem', outline: 'none',
                      background: 'var(--color-surface-50, white)', color: 'var(--color-surface-700)', fontWeight: '600', cursor: 'pointer', boxSizing: 'border-box',
                    }}
                  >
                    <option value="-1">-- Seleccionar un suplemento común --</option>
                    {['Cardiovascular', 'Vitaminas', 'Minerales', 'Nutrición', 'Digestión'].map(cat => (
                      <optgroup key={cat} label={cat}>
                        {PREDEFINED_SUPPLEMENTS.map((sup, idx) => sup.category === cat && (
                          <option key={idx} value={idx}>{sup.name}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-surface-700)', marginBottom: '0.35rem' }}>Nombre del suplemento *</label>
                  <input
                    type="text" required placeholder="Ej: Omega 3, Proteína, Vitamina D" value={form.name}
                    onChange={e => {
                      const newName = e.target.value
                      setForm(f => ({ ...f, name: newName }))
                      const idx = PREDEFINED_SUPPLEMENTS.findIndex(s => s.name.toLowerCase() === newName.trim().toLowerCase())
                      setSelectedPredefinedIndex(idx.toString())
                    }}
                    style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: 'var(--radius-lg)', border: '2px solid var(--color-surface-200)', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: form.isRecurring ? 'repeat(auto-fit, minmax(150px, 1fr))' : '1fr', gap: '0.75rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-surface-700)', marginBottom: '0.35rem' }}>Dosis *</label>
                    <input
                      type="text" required placeholder="Ej: 1 cápsula, 30g" value={form.dose}
                      onChange={e => setForm(f => ({ ...f, dose: e.target.value }))}
                      style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: 'var(--radius-lg)', border: '2px solid var(--color-surface-200)', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                  {form.isRecurring && (
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-surface-700)', marginBottom: '0.35rem' }}>Frecuencia *</label>
                      <input
                        type="text" required placeholder="Ej: Con el desayuno, 1 vez al día" value={form.frequency}
                        onChange={e => setForm(f => ({ ...f, frequency: e.target.value }))}
                        style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: 'var(--radius-lg)', border: '2px solid var(--color-surface-200)', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                      />
                    </div>
                  )}
                </div>

                {form.isRecurring ? (
                  <>
                    {/* Quick Frequency Chips */}
                    <div>
                      <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: 'var(--color-surface-500)', marginBottom: '0.35rem' }}>
                        Frecuencia rápida:
                      </span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {QUICK_FREQUENCIES.map(q => (
                          <button
                            key={q.label}
                            type="button"
                            onClick={() => setForm(f => ({
                              ...f,
                              frequency: q.label,
                              schedules: parse24hTo12hList(q.schedules),
                            }))}
                            style={{
                              padding: '0.3rem 0.65rem',
                              borderRadius: '9999px',
                              border: `1px solid ${form.frequency === q.label ? '#0d9488' : 'var(--color-surface-300)'}`,
                              background: form.frequency === q.label ? 'rgba(13,148,136,0.14)' : 'transparent',
                              color: form.frequency === q.label ? '#0f766e' : 'var(--color-surface-600)',
                              fontSize: '0.72rem',
                              fontWeight: '600',
                              cursor: 'pointer',
                            }}
                          >
                            {q.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-surface-700)', marginBottom: '0.4rem' }}>
                        Horarios de toma diaria
                      </label>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '0.65rem' }}>
                        {form.schedules.map((sch, index) => (
                          <div key={index} style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem' }}>
                            <select
                              value={sch.hour}
                              onChange={e => {
                                const updated = [...form.schedules]
                                updated[index].hour = e.target.value
                                setForm(f => ({ ...f, schedules: updated }))
                              }}
                              style={{ padding: '0.5rem 0.65rem', borderRadius: '8px', border: '2px solid var(--color-surface-200)', fontSize: '0.88rem', outline: 'none', background: 'white', color: 'black' }}
                            >
                              {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(h => (
                                <option key={h} value={h}>{h}</option>
                              ))}
                            </select>
                            <span style={{ fontWeight: '700', color: 'var(--color-surface-600)' }}>:</span>
                            <select
                              value={sch.minute}
                              onChange={e => {
                                const updated = [...form.schedules]
                                updated[index].minute = e.target.value
                                setForm(f => ({ ...f, schedules: updated }))
                              }}
                              style={{ padding: '0.5rem 0.65rem', borderRadius: '8px', border: '2px solid var(--color-surface-200)', fontSize: '0.88rem', outline: 'none', background: 'white', color: 'black' }}
                            >
                              {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(m => (
                                <option key={m} value={m}>{m}</option>
                              ))}
                            </select>
                            <select
                              value={sch.period}
                              onChange={e => {
                                const updated = [...form.schedules]
                                updated[index].period = e.target.value
                                setForm(f => ({ ...f, schedules: updated }))
                              }}
                              style={{ padding: '0.5rem 0.65rem', borderRadius: '8px', border: '2px solid var(--color-surface-200)', fontSize: '0.88rem', outline: 'none', background: 'white', color: 'black', fontWeight: '700' }}
                            >
                              <option value="AM">AM</option>
                              <option value="PM">PM</option>
                            </select>

                            {form.schedules.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = form.schedules.filter((_, idx) => idx !== index)
                                  setForm(f => ({ ...f, schedules: updated }))
                                }}
                                style={{
                                  padding: '0.45rem 0.7rem',
                                  background: 'rgba(239, 68, 68, 0.1)',
                                  color: '#ef4444',
                                  border: 'none',
                                  borderRadius: '8px',
                                  cursor: 'pointer',
                                  fontSize: '0.78rem',
                                  fontWeight: '600',
                                }}
                              >
                                Quitar
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setForm(f => ({
                            ...f,
                            schedules: [...f.schedules, { hour: '08', minute: '00', period: 'PM' }]
                          }))
                        }}
                        style={{
                          padding: '0.4rem 0.8rem',
                          background: 'var(--color-surface-100)',
                          color: 'var(--color-surface-700)',
                          border: '1px solid var(--color-surface-300)',
                          borderRadius: '8px',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        + Agregar horario
                      </button>
                    </div>
                  </>
                ) : (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-surface-700)', marginBottom: '0.35rem' }}>
                      Fecha y hora del consumo (o recordatorio único)
                    </label>
                    <input
                      type="datetime-local"
                      value={form.takenAt}
                      onChange={e => setForm(f => ({ ...f, takenAt: e.target.value }))}
                      style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: 'var(--radius-lg)', border: '2px solid var(--color-surface-200)', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                    <p style={{ fontSize: '0.72rem', color: 'var(--color-surface-500)', margin: '0.3rem 0 0' }}>
                      No generará tomas recurrentes diarias. Si seleccionas una hora futura y activas la alarma, recibirás un único aviso.
                    </p>
                  </div>
                )}

                {/* Manual Alarm Toggle Switch */}
                {!selectedFamilyId && (
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, alarmEnabled: !f.alarmEnabled }))}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '12px',
                      border: `1.5px solid ${form.alarmEnabled ? '#0d9488' : 'var(--color-surface-200)'}`,
                      background: form.alarmEnabled ? 'rgba(13, 148, 136, 0.08)' : 'var(--color-surface-100)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      width: '100%',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <FaBell size={15} style={{ color: form.alarmEnabled ? '#0d9488' : 'var(--color-surface-400)', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: '0.84rem', fontWeight: '700', color: 'var(--color-surface-800)' }}>
                          Activar alarma / notificación
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-surface-500)' }}>
                          {form.alarmEnabled
                            ? (form.isRecurring ? 'Sonará en los horarios diarios configurados.' : 'Avisará si la fecha/hora seleccionada es futura.')
                            : 'Guardado solo como registro silencioso sin alarma.'}
                        </div>
                      </div>
                    </div>
                    <span style={{
                      position: 'relative', display: 'inline-block',
                      width: '40px', height: '22px', borderRadius: '11px',
                      background: form.alarmEnabled ? '#0d9488' : 'var(--color-surface-300)',
                      transition: 'background 0.2s', flexShrink: 0,
                    }}>
                      <span style={{
                        position: 'absolute', top: '3px',
                        left: form.alarmEnabled ? '21px' : '3px',
                        width: '16px', height: '16px', borderRadius: '50%',
                        background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                        transition: 'left 0.2s',
                      }} />
                    </span>
                  </button>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-surface-700)', marginBottom: '0.35rem' }}>
                    Indicaciones adicionales <span style={{ color: 'var(--color-surface-400)', fontWeight: '400' }}>(Opcional)</span>
                  </label>
                  <textarea
                    rows={2} placeholder="Ej: Tomar con un vaso de agua después del ejercicio" value={form.instructions}
                    onChange={e => setForm(f => ({ ...f, instructions: e.target.value }))}
                    style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: 'var(--radius-lg)', border: '2px solid var(--color-surface-200)', fontSize: '0.9rem', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Sticky Save Button Footer */}
              <div style={{
                flexShrink: 0,
                padding: '0.9rem 1.5rem',
                borderTop: '1px solid var(--color-surface-200)',
                background: 'var(--color-surface-50, white)',
              }}>
                <button
                  type="submit" disabled={saving}
                  style={{
                    width: '100%',
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-lg)',
                    border: 'none',
                    background: saving ? 'var(--color-surface-300)' : '#0d9488',
                    color: 'white',
                    fontSize: '0.95rem',
                    fontWeight: '700',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                  }}
                >
                  {saving ? 'Guardando...' : (editId ? 'Actualizar Suplemento' : (form.isRecurring ? 'Guardar Suplemento' : 'Registrar Consumo Puntual'))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

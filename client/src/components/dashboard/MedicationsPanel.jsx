import { useState, useEffect, useCallback } from 'react'
import { FaPills, FaPlus, FaTimes, FaTrash, FaEdit, FaCheck, FaInfoCircle, FaBell, FaClock, FaSyncAlt, FaCalendarCheck } from 'react-icons/fa'
import api from '../../services/api'
import notificationService from '../../services/notificationService'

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

const QUICK_FREQUENCIES = [
  { label: 'Cada 8 horas', schedules: '07:00, 15:00, 23:00' },
  { label: 'Cada 12 horas', schedules: '08:00, 20:00' },
  { label: 'Cada 24 horas', schedules: '08:00' },
  { label: 'Con alimentos', schedules: '08:30, 14:00, 20:00' },
  { label: 'Según necesidad', schedules: '09:00' },
]

const PREDEFINED_MEDICATIONS = [
  {
    name: 'Metformina',
    category: 'Diabetes',
    dose: '850 mg',
    frequency: 'Cada 12 horas',
    schedules: '08:00, 20:00',
    instructions: 'Tomar con las comidas principales para reducir molestias estomacales.',
    info: {
      recommendations: 'Mantener una hidratación adecuada y seguir un plan de alimentación saludable bajo en carbohidratos simples.',
      precautions: 'Evitar el consumo excesivo de alcohol (riesgo de acidosis láctica). Monitorear la función renal periódicamente.',
      sideEffects: 'Molestias estomacales, náuseas, diarrea (suelen disminuir con los días) o sabor metálico.'
    }
  },
  {
    name: 'Insulina Glargina',
    category: 'Diabetes',
    dose: '10 UI',
    frequency: 'Cada 24 horas',
    schedules: '22:00',
    instructions: 'Aplicar vía subcutánea en abdomen, muslo o brazo a la misma hora todos los días. Rotar el sitio de inyección.',
    info: {
      recommendations: 'Aprender la técnica correcta de inyección subcutánea y rotar siempre el sitio para evitar lipodistrofia. Mantener en uso a menos de 30°C.',
      precautions: 'Monitorear los niveles de glucosa en sangre frecuentemente. Llevar siempre una fuente de carbohidratos rápidos por si hay hipoglucemia.',
      sideEffects: 'Hipoglucemia (baja de azúcar), reacciones en el sitio de inyección, aumento de peso leve.'
    }
  },
  {
    name: 'Glibenclamida',
    category: 'Diabetes',
    dose: '5 mg',
    frequency: 'Cada 24 horas',
    schedules: '07:30',
    instructions: 'Tomar 30 minutos antes del desayuno. No saltarse comidas después de tomarla.',
    info: {
      recommendations: 'Es fundamental desayunar o comer inmediatamente después de tomar el medicamento para evitar hipoglucemias severas.',
      precautions: 'Alto riesgo de hipoglucemia. Evitar el consumo de alcohol y realizar actividad física moderada monitoreando síntomas de mareo.',
      sideEffects: 'Hipoglucemia, aumento de peso, náuseas o sarpullido cutáneo leve.'
    }
  },
  {
    name: 'Empagliflozina',
    category: 'Diabetes',
    dose: '10 mg',
    frequency: 'Cada 24 horas',
    schedules: '08:00',
    instructions: 'Tomar por la mañana, con o sin alimentos.',
    info: {
      recommendations: 'Aumentar la ingesta de agua durante el día para compensar la eliminación de líquidos por la orina y mantener una buena higiene genital.',
      precautions: 'Monitorear signos de deshidratación. Consultar al médico de inmediato ante síntomas de cetoacidosis (dolor abdominal, dificultad para respirar).',
      sideEffects: 'Infecciones urinarias o genitales, aumento de la frecuencia urinaria, sed o mareo.'
    }
  },
  {
    name: 'Sitagliptina',
    category: 'Diabetes',
    dose: '100 mg',
    frequency: 'Cada 24 horas',
    schedules: '09:00',
    instructions: 'Tomar a la misma hora todos los días, con o sin alimentos.',
    info: {
      recommendations: 'Ayuda a regular la insulina después de comer y es bien tolerado. No suele provocar hipoglucemias por sí solo.',
      precautions: 'Reportar al médico de inmediato si presenta dolor abdominal severo y persistente que se extienda a la espalda (signo de pancreatitis).',
      sideEffects: 'Dolor de cabeza, congestión nasal, dolor de garganta o molestias estomacales leves.'
    }
  },
  {
    name: 'Losartán',
    category: 'Hipertensión',
    dose: '50 mg',
    frequency: 'Cada 24 horas',
    schedules: '08:00',
    instructions: 'Tomar con o sin alimentos, preferentemente por la mañana.',
    info: {
      recommendations: 'Monitorear la presión arterial con regularidad en casa. Llevar una dieta baja en sodio (sal).',
      precautions: 'Evitar levantarse bruscamente de posiciones acostadas o sentadas para prevenir mareos. No usar suplementos de potasio sin indicación médica.',
      sideEffects: 'Mareo, fatiga, niveles elevados de potasio en sangre (hiperpotasemia) o dolor de cabeza.'
    }
  },
  {
    name: 'Enalapril',
    category: 'Hipertensión',
    dose: '10 mg',
    frequency: 'Cada 12 horas',
    schedules: '08:00, 20:00',
    instructions: 'Tomar con o sin alimentos, intentando mantener los mismos horarios.',
    info: {
      recommendations: 'La primera dosis puede causar mareo, por lo que se puede tomar al acostarse. Mantenerse hidratado.',
      precautions: 'Si presenta inflamación de cara, labios, lengua o garganta (angioedema), suspenda de inmediato y acuda a urgencias. Reportar tos persistente.',
      sideEffects: 'Tos seca persistente, mareo, fatiga, alteración del gusto o presión arterial baja.'
    }
  },
  {
    name: 'Amlodipino',
    category: 'Hipertensión',
    dose: '5 mg',
    frequency: 'Cada 24 horas',
    schedules: '08:00',
    instructions: 'Tomar con o sin alimentos, a la misma hora todos los días.',
    info: {
      recommendations: 'Ayuda a relajar los vasos sanguíneos. Evitar el consumo de jugo de toronja (pomelo), ya que puede elevar sus niveles en sangre.',
      precautions: 'Es común presentar hinchazón en tobillos o pies. Informe a su médico si esto ocurre o si nota palpitaciones.',
      sideEffects: 'Hinchazón de tobillos/pies (edema), enrojecimiento facial, dolor de cabeza, palpitaciones o fatiga.'
    }
  },
  {
    name: 'Metoprolol',
    category: 'Hipertensión',
    dose: '50 mg',
    frequency: 'Cada 12 horas',
    schedules: '08:00, 20:00',
    instructions: 'Tomar con o inmediatamente después de las comidas.',
    info: {
      recommendations: 'Ayuda a reducir el ritmo cardíaco y la presión arterial. Monitorear el pulso cardíaco regularmente.',
      precautions: 'No suspender el tratamiento de forma abrupta. Precaución si padece de asma o enfermedades pulmonares.',
      sideEffects: 'Cansancio, manos y pies fríos, ritmo cardíaco lento (bradicardia), mareos o pesadillas.'
    }
  },
  {
    name: 'Hidroclorotiazida',
    category: 'Hipertensión',
    dose: '12.5 mg',
    frequency: 'Cada 24 horas',
    schedules: '08:00',
    instructions: 'Tomar por la mañana para evitar tener que levantarse por la noche a orinar.',
    info: {
      recommendations: 'Al ser un diurético, aumentará la cantidad de orina. Mantenerse hidratado adecuadamente.',
      precautions: 'Puede alterar los niveles de electrolitos (potasio, sodio) o elevar el ácido úrico y glucosa. Usar bloqueador solar.',
      sideEffects: 'Deshidratación, calambres musculares (por bajo potasio), debilidad, mareo o aumento de micciones.'
    }
  }
]

export default function MedicationsPanel({ selectedFamilyId = null }) {
  const [medications, setMedications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const createEmptyForm = () => ({
    name: '',
    dose: '',
    frequency: 'Cada 12 horas',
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
      if (e.detail?.type === 'medication') {
        setAlarmBanner({ title: e.detail.title, body: e.detail.body })
      }
    }
    window.addEventListener('jcs-manual-alarm-fired', onAlarmFired)
    return () => window.removeEventListener('jcs-manual-alarm-fired', onAlarmFired)
  }, [])

  const fetchMedications = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (selectedFamilyId) {
        params.familyMemberId = selectedFamilyId
      }
      const { data } = await api.get('/medications', { params })
      const list = data.medications || []
      setMedications(list)
      if (list.length > 0) {
        localStorage.setItem('jcs_treatment_added', 'true')
      }

      if (!selectedFamilyId) {
        notificationService.syncMedications(list)
      }
    } catch (err) {
      console.error('Error fetching medications:', err)
      setError('No se pudieron cargar los medicamentos. Intenta de nuevo.')
      setMedications([])
    } finally {
      setLoading(false)
    }
  }, [selectedFamilyId])

  useEffect(() => { fetchMedications() }, [fetchMedications])

  const openNewModal = (defaultRecurring = true) => {
    const empty = createEmptyForm()
    empty.isRecurring = defaultRecurring
    empty.frequency = defaultRecurring ? 'Cada 12 horas' : 'Consumo puntual'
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
        frequency: recurringFlag ? (form.frequency.trim() || 'Cada 24 horas') : (form.frequency.trim() || 'Consumo puntual'),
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
        await api.put(`/medications/${editId}`, payload)
      } else {
        await api.post('/medications', payload)
      }

      setShowModal(false)
      setForm(createEmptyForm())
      setEditId(null)
      setSelectedPredefinedIndex('-1')
      await fetchMedications()
    } catch (err) {
      console.error('Error saving medication:', err)
      const msg = err?.response?.data?.error || 'Error al guardar. Intenta de nuevo.'
      setSaveError(msg)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`¿Eliminar el medicamento ${name}?`)) return
    try {
      await api.delete(`/medications/${id}`)
      await fetchMedications()
    } catch (err) {
      console.error('Error deleting medication:', err)
    }
  }

  const handleToggleAlarm = async (med) => {
    const nextState = med.alarmEnabled === false
    try {
      await api.put(`/medications/${med.id}`, { alarmEnabled: nextState })
      setMedications(prev => {
        const updated = prev.map(m => (m.id === med.id ? { ...m, alarmEnabled: nextState } : m))
        if (!selectedFamilyId) {
          notificationService.syncMedications(updated)
        }
        return updated
      })
      setAlarmBanner({
        title: nextState ? `🔔 Alarma activada para ${med.name}` : `🔕 Alarma silenciada para ${med.name}`,
        body: nextState
          ? 'Recibirás recordatorios automáticos según el horario configurado.'
          : 'El medicamento sigue guardado sin alarmas automáticas.',
      })
    } catch (err) {
      console.error('Error toggling medication alarm:', err)
    }
  }

  const handleQuickReminder = async (med, delayMinutes) => {
    setOpenReminderMenuId(null)
    const result = await notificationService.triggerManualReminder({
      id: med.id,
      name: med.name,
      dose: med.dose,
      instructions: med.instructions,
      type: 'medication',
      delayMinutes,
    })
    if (delayMinutes > 0 && result?.triggerAt) {
      const targetStr = result.triggerAt.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
      setAlarmBanner({
        title: `⏰ Recordatorio manual programado (${med.name})`,
        body: `Te avisaremos a las ${targetStr} (${delayMinutes} min) para tomar ${med.dose}.`,
      })
    }
  }

  const handleLogIntakeNow = async (med) => {
    const nowIso = new Date().toISOString()
    try {
      await api.put(`/medications/${med.id}`, { takenAt: nowIso })
      setMedications(prev => prev.map(m => (m.id === med.id ? { ...m, takenAt: nowIso } : m)))
      setAlarmBanner({
        title: `✓ Toma registrada: ${med.name}`,
        body: `${med.dose} registrado hoy a las ${new Date(nowIso).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}.`,
      })
    } catch (err) {
      console.error('Error logging medication intake:', err)
    }
  }

  const openEdit = (med) => {
    const idx = PREDEFINED_MEDICATIONS.findIndex(m => m.name.toLowerCase() === med.name.toLowerCase())
    setSelectedPredefinedIndex(idx.toString())
    setForm({
      name: med.name,
      dose: med.dose,
      frequency: med.frequency || (med.isRecurring === false ? 'Consumo puntual' : 'Cada 24 horas'),
      instructions: med.instructions || '',
      isRecurring: med.isRecurring !== false,
      alarmEnabled: med.alarmEnabled !== false,
      takenAt: med.takenAt ? toLocalDatetimeInput(med.takenAt) : toLocalDatetimeInput(),
      schedules: parse24hTo12hList(med.schedules),
    })
    setEditId(med.id)
    setSaveError(null)
    setShowModal(true)
  }

  const handlePredefinedChange = (e) => {
    const val = e.target.value
    setSelectedPredefinedIndex(val)
    if (val !== '-1') {
      const med = PREDEFINED_MEDICATIONS[parseInt(val, 10)]
      setForm(f => ({
        ...f,
        name: med.name,
        dose: med.dose,
        frequency: f.isRecurring ? med.frequency : 'Consumo puntual',
        schedules: parse24hTo12hList(med.schedules),
        instructions: med.instructions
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
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <FaPills style={{ color: 'white', fontSize: '1.1rem' }} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--color-surface-900)' }}>
              {isFamily ? 'Medicamentos del Familiar' : 'Mis Medicamentos'}
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-surface-500)' }}>
              Control recurrente, registro puntual y alarmas manuales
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
              border: '1.5px solid #10b981',
              background: 'rgba(16, 185, 129, 0.08)',
              color: '#059669',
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
              background: '#10b981',
              color: 'white',
              fontSize: '0.82rem',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(16,185,129,0.3)',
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
          background: 'rgba(16, 185, 129, 0.12)',
          border: '1px solid rgba(16, 185, 129, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          animation: 'fadeIn 0.2s ease',
        }}>
          <div>
            <p style={{ fontSize: '0.84rem', fontWeight: '700', color: '#047857', margin: 0 }}>{alarmBanner.title}</p>
            <p style={{ fontSize: '0.76rem', color: 'var(--color-surface-600)', margin: '2px 0 0' }}>{alarmBanner.body}</p>
          </div>
          <button
            type="button"
            onClick={() => setAlarmBanner(null)}
            style={{ background: 'none', border: 'none', color: '#059669', cursor: 'pointer', padding: '0.2rem' }}
          >
            <FaTimes />
          </button>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--color-surface-400)', textAlign: 'center', padding: '2rem 0' }}>Cargando medicamentos...</p>
      ) : error ? (
        <div style={{ textAlign: 'center', padding: '2rem', background: '#fef2f2', borderRadius: 'var(--radius-lg)', border: '1px solid #fecaca' }}>
          <p style={{ color: '#dc2626', fontSize: '0.9rem' }}>{error}</p>
          <button onClick={fetchMedications} style={{ marginTop: '0.75rem', padding: '0.4rem 1rem', background: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}>Reintentar</button>
        </div>
      ) : medications.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', background: 'var(--color-surface-100)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--color-surface-300)' }}>
          <p style={{ color: 'var(--color-surface-500)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            {isFamily ? 'Este familiar no tiene medicamentos registrados actualmente.' : 'No tienes medicamentos registrados actualmente.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => openNewModal(true)}
              style={{ padding: '0.5rem 1rem', background: 'var(--color-surface-50, white)', border: '1px solid #10b981', color: '#10b981', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
            >
              {isFamily ? 'Añadir tratamiento recurrente' : 'Añadir tratamiento'}
            </button>
            <button
              type="button"
              onClick={() => openNewModal(false)}
              style={{ padding: '0.5rem 1rem', background: 'rgba(16,185,129,0.1)', border: '1px solid #10b981', color: '#047857', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
            >
              Registrar toma puntual
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1rem' }}>
          {medications.map(med => {
            const predefinedMatch = PREDEFINED_MEDICATIONS.find(m => m.name.toLowerCase() === med.name.toLowerCase())
            const isPunctual = med.isRecurring === false
            const alarmOn = med.alarmEnabled !== false
            const isReminderMenuOpen = openReminderMenuId === med.id

            return (
              <div key={med.id} style={{
                padding: '1.2rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-theme-accent-border)',
                background: 'var(--color-surface-100, var(--color-surface-50))',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.55rem',
              }}>
                {/* Top Edit/Delete buttons */}
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.35rem' }}>
                  <button type="button" onClick={() => openEdit(med)} style={{ background: 'var(--color-surface-50)', border: '1px solid var(--color-theme-accent-border)', padding: '0.32rem', borderRadius: '6px', cursor: 'pointer', color: 'var(--color-surface-500)' }} title="Editar">
                    <FaEdit size={12} />
                  </button>
                  <button type="button" onClick={() => handleDelete(med.id, med.name)} style={{ background: 'var(--color-surface-50)', border: '1px solid #fecaca', padding: '0.32rem', borderRadius: '6px', cursor: 'pointer', color: '#ef4444' }} title="Eliminar">
                    <FaTrash size={12} />
                  </button>
                </div>

                {/* Mode Badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', paddingRight: '52px' }}>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                    padding: '0.16rem 0.55rem', borderRadius: '9999px',
                    fontSize: '0.68rem', fontWeight: '800',
                    background: isPunctual ? 'rgba(245, 158, 11, 0.14)' : 'rgba(16, 185, 129, 0.14)',
                    color: isPunctual ? '#d97706' : '#059669',
                  }}>
                    {isPunctual ? <><FaCalendarCheck size={9} /> Toma puntual</> : <><FaSyncAlt size={9} /> Recurrente</>}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--color-surface-900)', margin: 0, paddingRight: '52px' }}>
                  {med.name}
                </h3>
                <p style={{ fontSize: '0.84rem', color: '#10b981', fontWeight: '600', margin: 0 }}>
                  {med.dose} • {med.frequency || (isPunctual ? 'Consumo puntual' : 'Diario')}
                </p>

                {!isPunctual && med.schedules?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {med.schedules.map((s, i) => (
                      <span key={i} style={{ padding: '0.2rem 0.5rem', background: '#10b98120', color: '#047857', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700' }}>
                        {formatTimeTo12h(s)}
                      </span>
                    ))}
                  </div>
                )}

                {med.takenAt && (
                  <p style={{ fontSize: '0.76rem', color: 'var(--color-surface-600)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <FaCheck size={10} style={{ color: '#10b981' }} />
                    <span>
                      {isPunctual ? 'Consumo:' : 'Última toma:'}{' '}
                      <strong>
                        {new Date(med.takenAt).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </strong>
                    </span>
                  </p>
                )}

                {med.instructions && (
                  <p style={{ fontSize: '0.78rem', color: 'var(--color-surface-600)', fontStyle: 'italic', background: 'var(--color-surface-50)', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--color-surface-200)', margin: 0 }}>
                    "{med.instructions}"
                  </p>
                )}

                {/* Quick Alarm & Manual Intake Controls */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', paddingTop: '0.35rem' }}>
                  {!selectedFamilyId && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggleAlarm(med)}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                          padding: '0.35rem 0.6rem', borderRadius: '8px',
                          border: `1px solid ${alarmOn ? '#10b981' : 'var(--color-surface-300)'}`,
                          background: alarmOn ? 'rgba(16, 185, 129, 0.12)' : 'transparent',
                          color: alarmOn ? '#047857' : 'var(--color-surface-500)',
                          fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer',
                        }}
                      >
                        <FaBell size={10} /> {alarmOn ? 'Alarma activa' : 'Alarma apagada'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setOpenReminderMenuId(isReminderMenuOpen ? null : med.id)}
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
                    onClick={() => handleLogIntakeNow(med)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                      padding: '0.35rem 0.6rem', borderRadius: '8px',
                      border: '1px solid rgba(16,185,129,0.4)',
                      background: '#10b981',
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
                          onClick={() => handleQuickReminder(med, opt.mins)}
                          style={{
                            padding: '0.3rem 0.55rem',
                            borderRadius: '6px',
                            border: '1px solid #10b981',
                            background: opt.mins === 0 ? '#10b981' : 'rgba(16,185,129,0.1)',
                            color: opt.mins === 0 ? 'white' : '#047857',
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
                      onClick={() => toggleInfo(med.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        background: 'none',
                        border: 'none',
                        color: '#10b981',
                        fontSize: '0.78rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      <FaInfoCircle size={12} />
                      {expandedInfoIds[med.id] ? 'Ocultar Información' : 'Ver Ficha Informativa'}
                    </button>

                    {expandedInfoIds[med.id] && (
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
                          <strong style={{ color: '#047857', display: 'block', marginBottom: '0.1rem' }}>Recomendaciones:</strong>
                          <span style={{ color: 'var(--color-surface-600)' }}>{predefinedMatch.info.recommendations}</span>
                        </div>
                        <div>
                          <strong style={{ color: '#b45309', display: 'block', marginBottom: '0.1rem' }}>Cuidados:</strong>
                          <span style={{ color: 'var(--color-surface-600)' }}>{predefinedMatch.info.precautions}</span>
                        </div>
                        <div>
                          <strong style={{ color: '#b91c1c', display: 'block', marginBottom: '0.1rem' }}>Efectos secundarios:</strong>
                          <span style={{ color: 'var(--color-surface-600)' }}>{predefinedMatch.info.sideEffects}</span>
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
                {editId ? 'Editar Medicamento' : (form.isRecurring ? 'Nuevo Medicamento' : 'Registrar Toma Puntual')}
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

                {/* Mode Switch: Tratamiento Recurrente vs Consumo Puntual */}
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
                        frequency: f.frequency === 'Consumo puntual' ? 'Cada 12 horas' : f.frequency,
                      }))}
                      style={{
                        padding: '0.65rem 0.75rem',
                        borderRadius: '10px',
                        border: `2px solid ${form.isRecurring ? '#10b981' : 'var(--color-surface-200)'}`,
                        background: form.isRecurring ? 'rgba(16, 185, 129, 0.12)' : 'transparent',
                        color: form.isRecurring ? '#047857' : 'var(--color-surface-600)',
                        fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                      }}
                    >
                      <FaSyncAlt size={11} /> Tratamiento recurrente
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm(f => ({
                        ...f,
                        isRecurring: false,
                        frequency: (!f.frequency || f.frequency.startsWith('Cada')) ? 'Consumo puntual' : f.frequency,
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

                {/* Common medication dropdown */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-surface-700)', marginBottom: '0.35rem' }}>
                    Medicamento común (Opcional)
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
                    <option value="-1">-- Seleccionar un medicamento común --</option>
                    <optgroup label="Diabetes">
                      {PREDEFINED_MEDICATIONS.map((med, idx) => med.category === 'Diabetes' && (
                        <option key={idx} value={idx}>{med.name}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Hipertensión">
                      {PREDEFINED_MEDICATIONS.map((med, idx) => med.category === 'Hipertensión' && (
                        <option key={idx} value={idx}>{med.name}</option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {selectedPredefinedIndex !== '-1' && (
                  <div style={{
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--color-surface-100)',
                    border: '1px solid var(--color-surface-200)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                    fontSize: '0.78rem',
                    lineHeight: '1.4'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid var(--color-surface-200)', paddingBottom: '0.35rem' }}>
                      <FaInfoCircle style={{ color: '#10b981', flexShrink: 0 }} />
                      <span style={{ fontWeight: '700', color: 'var(--color-surface-900)' }}>
                        Ficha Informativa: {PREDEFINED_MEDICATIONS[parseInt(selectedPredefinedIndex, 10)].name}
                      </span>
                    </div>
                    <div>
                      <strong style={{ color: '#047857', display: 'block', fontSize: '0.73rem' }}>Recomendaciones de uso:</strong>
                      <span style={{ color: 'var(--color-surface-600)' }}>{PREDEFINED_MEDICATIONS[parseInt(selectedPredefinedIndex, 10)].info.recommendations}</span>
                    </div>
                    <div>
                      <strong style={{ color: '#b45309', display: 'block', fontSize: '0.73rem' }}>Cuidados y precauciones:</strong>
                      <span style={{ color: 'var(--color-surface-600)' }}>{PREDEFINED_MEDICATIONS[parseInt(selectedPredefinedIndex, 10)].info.precautions}</span>
                    </div>
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-surface-700)', marginBottom: '0.35rem' }}>Nombre del medicamento *</label>
                  <input
                    type="text" required placeholder="Ej: Paracetamol, Metformina..." value={form.name}
                    onChange={e => {
                      const newName = e.target.value
                      setForm(f => ({ ...f, name: newName }))
                      const idx = PREDEFINED_MEDICATIONS.findIndex(m => m.name.toLowerCase() === newName.trim().toLowerCase())
                      setSelectedPredefinedIndex(idx.toString())
                    }}
                    style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: 'var(--radius-lg)', border: '2px solid var(--color-surface-200)', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: form.isRecurring ? 'repeat(auto-fit, minmax(150px, 1fr))' : '1fr', gap: '0.75rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-surface-700)', marginBottom: '0.35rem' }}>Dosis *</label>
                    <input
                      type="text" required placeholder="Ej: 500 mg, 1 tableta" value={form.dose}
                      onChange={e => setForm(f => ({ ...f, dose: e.target.value }))}
                      style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: 'var(--radius-lg)', border: '2px solid var(--color-surface-200)', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                  {form.isRecurring && (
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-surface-700)', marginBottom: '0.35rem' }}>Frecuencia *</label>
                      <input
                        type="text" required placeholder="Ej: Cada 12 horas" value={form.frequency}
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
                              border: `1px solid ${form.frequency === q.label ? '#10b981' : 'var(--color-surface-300)'}`,
                              background: form.frequency === q.label ? 'rgba(16,185,129,0.14)' : 'transparent',
                              color: form.frequency === q.label ? '#047857' : 'var(--color-surface-600)',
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

                    {/* Schedules List */}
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
                  /* One-Time / Punctual Intake Timestamp */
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
                      No creará horarios diarios repetitivos. Si pones una hora futura y activas la alarma, te avisará una sola vez.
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
                      border: `1.5px solid ${form.alarmEnabled ? '#10b981' : 'var(--color-surface-200)'}`,
                      background: form.alarmEnabled ? 'rgba(16, 185, 129, 0.08)' : 'var(--color-surface-100)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      width: '100%',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <FaBell size={15} style={{ color: form.alarmEnabled ? '#059669' : 'var(--color-surface-400)', flexShrink: 0 }} />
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
                      background: form.alarmEnabled ? '#10b981' : 'var(--color-surface-300)',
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
                    rows={2} placeholder="Ej: Tomar con alimentos o por dolor de cabeza" value={form.instructions}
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
                    background: saving ? 'var(--color-surface-300)' : '#10b981',
                    color: 'white',
                    fontSize: '0.95rem',
                    fontWeight: '700',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                  }}
                >
                  {saving ? 'Guardando...' : (editId ? 'Actualizar Medicamento' : (form.isRecurring ? 'Guardar Medicamento' : 'Registrar Toma Puntual'))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

import { CareState } from '../../components/tracking/CareView'
import AnimalForm from '../../components/AnimalForm'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { apiFetch } from '../../lib/api'
import { petSpecies, livestockSpecies } from '../../lib/workspace'

export default function EditPet() {
  const { id } = useParams()
  return <PetEditor key={id} id={id} />
}

function PetEditor({ id }) {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '', species: 'dog', breed: '',
    age: '', weight: '', gender: '', notes: ''
  })

  useEffect(() => {
    const controller = new AbortController()
    const fetchPet = async () => {
      try {
        const { data } = await apiFetch(`/pets/${id}`, { signal: controller.signal })
        if (controller.signal.aborted) return
        setForm({
          name: data.name || '',
          species: data.species || 'dog',
          breed: data.breed || '',
          age: data.age ?? '',
          weight: data.weight ?? '',
          gender: data.gender ?? '',
          notes: data.notes || ''
        })
        setLoading(false)
      } catch (error) {
        if (controller.signal.aborted) return
        setError(error.message)
        setLoadFailed(true)
        setLoading(false)
      }
    }
    fetchPet()
    return () => controller.abort()
  }, [id, attempt])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving || loading || loadFailed) return
    setError('')

    try {
      setSaving(true)
      await apiFetch(`/pets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...form,
          gender: form.gender || null,
          age: form.age === '' ? null : Number(form.age),
          weight: form.weight === '' ? null : form.weight,
        })
      })

      navigate(`/pets/${id}`)
    } catch (error) {
      setError(error.message)
      setSaving(false)
    }
  }


  return (
    <div className="v2-care mx-auto max-w-170">
      <button type="button" onClick={() => navigate('/pets/' + id)} className="inline-flex items-center gap-2.5 min-h-11 w-fit rounded-lg text-sm text-v2-accent hover:underline">
        <span aria-hidden="true">{language === 'ur' ? '→' : '←'}</span> {t('back')}
      </button>
      <h1 className="v2-title">{t('editProfile')}</h1>
      {error && <p role="alert" className="v2-feedback">{error}</p>}
      {loading && <CareState kind="loading">{t('load')}</CareState>}
      {loadFailed && <button type="button" className="v2-action w-fit text-sm" onClick={() => {
        setError('')
        setLoadFailed(false)
        setLoading(true)
        setAttempt(value => value + 1)
      }}>{t('tryAgain')}</button>}
      {!loading && !loadFailed && <AnimalForm form={form} setForm={setForm} onSubmit={handleSubmit} busy={saving}
        onCancel={() => navigate('/pets/' + id)} allowedSpecies={form.species === 'dairy-cattle' ? livestockSpecies : petSpecies} />}
    </div>
  )
}

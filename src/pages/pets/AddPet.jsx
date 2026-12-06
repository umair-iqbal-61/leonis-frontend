import AnimalForm from '../../components/AnimalForm'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../../lib/api'
import { workspaceText, workspaceHome, petSpecies, livestockSpecies } from '../../lib/workspace'

export default function AddPet({ workspace = 'PETS' }) {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '', species: workspace === 'LIVESTOCK' ? 'dairy-cattle' : 'dog', breed: '',
    age: '', weight: '', gender: '', notes: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setError('')
    try {
      setLoading(true)
      await apiFetch('/pets', {
        method: "POST",
        body: JSON.stringify({
          ...form,
          gender: form.gender || null,
          age: form.age === '' ? null : Number(form.age),
          weight: form.weight === '' ? null : form.weight,
        })
      })

      navigate(workspaceHome(workspace))
      setLoading(false)
    } catch (error) {
      setError(error.message)
      setLoading(false)
    }
  }

  return (
    <div className="v2-care mx-auto max-w-170">
      <button type="button" onClick={() => navigate(workspaceHome(workspace))} className="inline-flex items-center gap-2.5 min-h-11 w-fit rounded-lg text-sm text-v2-accent hover:underline">
        <span aria-hidden="true">{language === 'ur' ? '→' : '←'}</span> {t('back')}
      </button>
      <h1 className="v2-title">{workspaceText(language, workspace === 'LIVESTOCK' ? 'addCattle' : 'addPet')}</h1>
      {error && <p role="alert" className="v2-feedback">{error}</p>}
      <AnimalForm form={form} setForm={setForm} onSubmit={handleSubmit} busy={loading}
        onCancel={() => navigate(workspaceHome(workspace))} allowedSpecies={workspace === 'LIVESTOCK' ? livestockSpecies : petSpecies} />
    </div>
  )
}

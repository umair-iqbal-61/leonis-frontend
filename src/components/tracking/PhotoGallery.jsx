import WorkspaceIcon from '../WorkspaceIcon'
import { CareHeading, CareState } from './CareView'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { useEffect, useState, useRef } from 'react'
import { apiFetch } from '../../lib/api'

export default function PhotoGallery({ petId }) {
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(false)
  const [editingTitle, setEditingTitle] = useState(false)
  const [savingTitle, setSavingTitle] = useState(false)
  const [titleError, setTitleError] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const fileRef = useRef()
  const dialogRef = useRef()

  useEffect(() => {
    const dialog = dialogRef.current
    if (preview && dialog && !dialog.open) dialog.showModal()
  }, [preview])

  useEffect(() => {
    const controller = new AbortController()

    apiFetch(`/pets/${petId}/photos`, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setPhotos(data || [])
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setError(error.message)
          setLoadFailed(true)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [petId, attempt])

  const handleUpload = async event => {
    event.preventDefault()
    if (!selectedFile || uploading) return
    const formData = new FormData()
    formData.append('photo', selectedFile)
    formData.append('title', new FormData(event.currentTarget).get('title').trim())

    setUploading(true)
    setError('')
    try {
      const { data } = await apiFetch(`/pets/${petId}/photos`, {
        method: 'POST',
        body: formData
      })
      setPhotos(current => [...current, data])
      setSelectedFile(null)
    } catch (error) {
      setError(error.code === 'INVALID_PET_IMAGE' ? t('invalidPetImage') : error.message)
    } finally {
      setUploading(false)
    }
  }

  function selectPhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setSelectedFile(file)
  }

  const handleDelete = async (photo) => {
    if (deleting || !confirm(t('confirmPhotoDelete'))) return
    setDeleting(true)
    setDeleteError(false)
    try {
      await apiFetch(`/pets/${petId}/photos/${photo.id}`, { method: 'DELETE' })
      setPhotos(current => current.filter(item => item.id !== photo.id))
      dialogRef.current?.close()
    } catch {
      setDeleteError(true)
    } finally {
      setDeleting(false)
    }
  }

  async function saveTitle(event) {
    event.preventDefault()
    if (savingTitle) return
    const title = new FormData(event.currentTarget).get('title')
    setSavingTitle(true)
    setTitleError('')
    try {
      const { data } = await apiFetch(`/pets/${petId}/photos/${preview.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ title }),
      })
      setPhotos(current => current.map(item => item.id === data.id ? data : item))
      setPreview(data)
      setEditingTitle(false)
    } catch (error) {
      setTitleError(error.message)
    } finally {
      setSavingTitle(false)
    }
  }

  return (
    <section className="v2-care">
      <CareHeading icon="photo" title={t('Photos')}>
        {!selectedFile && <button type="button" onClick={() => fileRef.current?.click()} disabled={loading} className="v2-primary text-sm">
          {t('addPhoto')}
        </button>}
      </CareHeading>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment"
        className="sr-only" tabIndex={-1} aria-label={t('addPhoto')} onChange={selectPhoto} />
      {error && <p role="alert" className="v2-feedback">{error}</p>}
      {loadFailed && <button type="button" className="v2-action w-fit text-sm" onClick={() => {
        setError('')
        setLoadFailed(false)
        setLoading(true)
        setAttempt(value => value + 1)
      }}>{t('tryAgain')}</button>}
      {selectedFile && <form aria-label={t('addPhoto')} onSubmit={handleUpload} className="v2-editor">
        <p className="mb-3 wrap-anywhere text-sm text-v2-muted"><bdi>{selectedFile.name}</bdi></p>
        <label className="grid gap-2 text-sm font-medium">{t('optionalPhotoTitle')}
          <input autoFocus name="title" maxLength={120} className="v2-field" disabled={uploading} />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" className="v2-primary text-sm" disabled={uploading}>{t(uploading ? 'uploading' : 'uploadPhoto')}</button>
          <button type="button" className="v2-action text-sm" disabled={uploading} onClick={() => { setSelectedFile(null); setError('') }}>{t('cancel')}</button>
        </div>
      </form>}
      {loading ? <CareState kind="loading">{t('load')}</CareState> : photos.length === 0 && !selectedFile && !error ? (
        <button type="button" className="grid min-h-36 w-full cursor-pointer content-center justify-items-center gap-2 rounded-xl border border-dashed border-v2-control bg-v2-canvas p-5 text-v2-ink hover:bg-v2-muted-surface" disabled={uploading} onClick={() => fileRef.current?.click()}>
          <WorkspaceIcon name="photo" className="size-6 text-v2-accent" /><span className="font-semibold">{t('firstPhoto')}</span><small className="text-v2-muted">{t('photoFormats')}</small>
        </button>
      ) : (
        <div className="grid grid-cols-3 gap-3 max-md:grid-cols-2">
          {photos.map(photo => (
            <button type="button" key={photo.id} className="overflow-hidden aspect-square rounded-xl border border-v2-line bg-v2-honey cursor-pointer [&_img]:w-full [&_img]:h-full [&_img]:object-cover" onClick={() => { setDeleteError(false); setPreview(photo) }}
              aria-label={t('openPhoto') + (photo.title ? ': ' + photo.title : '')}>
              <img src={photo.url} alt={photo.title || t('animalPhoto')} loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {preview && (
        <dialog ref={dialogRef} className="v2-dialog-motion fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-v2-surface p-0 text-v2-ink open:flex open:flex-col sm:inset-0 sm:m-auto sm:h-[min(88dvh,46rem)] sm:w-[min(94vw,52rem)] sm:rounded-3xl sm:border sm:border-v2-line"
          onClose={() => { setPreview(null); setEditingTitle(false); setTitleError('') }}
          onCancel={event => { if (deleting || savingTitle) event.preventDefault() }} aria-label={t('animalPhoto')}>
          <img className="min-h-0 w-full flex-1 bg-v2-canvas object-contain" src={preview.url} alt={preview.title || t('animalPhoto')} />
          <div className="flex max-h-[40dvh] shrink-0 flex-wrap items-center justify-between gap-3 overflow-auto p-4">
            <div className="min-w-0 wrap-anywhere">
              {preview.title && <p><bdi>{preview.title}</bdi></p>}
              <p className="text-v2-muted text-[13px] leading-[1.7]">{new Date(preview.createdAt).toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-GB', { dateStyle: 'medium' })}</p>
            </div>
            {editingTitle ? <form aria-label={t('editPhotoTitle')} onSubmit={saveTitle} className="grid w-full gap-3">
              <label className="grid gap-2 text-sm font-medium">{t('optionalPhotoTitle')}
                <input autoFocus name="title" maxLength={120} defaultValue={preview.title ?? ''} disabled={savingTitle} className="v2-field" />
              </label>
              {titleError && <p role="alert" className="v2-feedback">{titleError}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={savingTitle} className="v2-primary text-sm">{t(savingTitle ? 'saving' : 'save')}</button>
                <button type="button" disabled={savingTitle} className="v2-action text-sm"
                  onClick={() => { setEditingTitle(false); setTitleError('') }}>{t('cancel')}</button>
              </div>
            </form> : <div className="flex flex-wrap justify-end gap-2.5 max-md:[&>button]:flex-1">
              <button type="button" disabled={deleting} className="v2-action text-sm"
                onClick={() => { setEditingTitle(true); setDeleteError(false) }}>{t('editPhotoTitle')}</button>
              <button type="button" className="v2-delete text-sm" disabled={deleting} onClick={() => handleDelete(preview)}>{t(deleting ? 'deletingPhoto' : 'remove')}</button>
              <button type="button" autoFocus className="v2-action text-sm" disabled={deleting} onClick={() => dialogRef.current.close()}>{t('close')}</button>
            </div>}
            {deleteError && <p role="alert" className="v2-feedback basis-full">{t('photoDeleteFailed')}</p>}
          </div>
        </dialog>
      )}
    </section>
  )
}

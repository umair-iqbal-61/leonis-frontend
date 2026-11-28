import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { useEffect, useState, useRef } from 'react'
import { apiFetch } from '../../lib/api'
import { marketButton, marketInput, marketPrimary } from '../../lib/marketplace'

export default function PhotoGallery({ petId }) {
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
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
        if (!controller.signal.aborted) setError(error.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [petId])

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
    <section className="min-w-0 [&_button]:min-w-11 [&_button]:min-h-11 [&_:is(input,select,textarea)]:max-w-full [&_.flex]:min-w-0">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6 [&_h3]:text-ink [&_h3]:text-[17px] [&_h3]:font-semibold
              [&_[role='alert']]:[flex-basis:100%] max-md:[&_h3]:text-[16px]">
        <h3>{t('Photos')}</h3>
        {!selectedFile && <button type="button" onClick={() => fileRef.current?.click()} disabled={loading} className="inline-flex items-center justify-center gap-2 min-w-11 min-h-11 py-2.5 px-[17px] rounded-control text-[14px]
              font-semibold leading-[1.4] cursor-pointer transition-[background-color,border-color,box-shadow,transform]
              duration-[160ms] ease-[ease] bg-action text-white border border-action shadow-[0_4px_10px_#6d28d91a]
              dark:bg-action-dark dark:border-action-dark hover:bg-[#5b21b6] hover:-translate-y-px disabled:opacity-[0.6]
              disabled:cursor-wait disabled:transform-none">
          {t('addPhoto')}
        </button>}
      </div>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment"
        className="sr-only" tabIndex={-1} aria-label={t('addPhoto')} onChange={selectPhoto} />
      {error && <p role="alert" className="border-s-[3px] border-[#be123c] py-3 px-4 mb-6 text-[#a52940] bg-[#fff1f2] rounded-lg wrap-anywhere dark:bg-[#411b29] dark:text-[#fecdd3]">{error}</p>}
      {selectedFile && <form aria-label={t('addPhoto')} onSubmit={handleUpload} className="mb-5 rounded-control border border-line p-4">
        <p className="mb-3 wrap-anywhere text-sm text-muted"><bdi>{selectedFile.name}</bdi></p>
        <label className="grid gap-2 text-sm font-medium">{t('optionalPhotoTitle')}
          <input autoFocus name="title" maxLength={120} className={marketInput} disabled={uploading} />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" className={marketPrimary} disabled={uploading}>{t(uploading ? 'uploading' : 'uploadPhoto')}</button>
          <button type="button" className={marketButton} disabled={uploading} onClick={() => { setSelectedFile(null); setError('') }}>{t('cancel')}</button>
        </div>
      </form>}
      {loading ? <p role="status" className="text-muted py-12 text-center">{t('load')}</p> : photos.length === 0 && !selectedFile ? (
        <button type="button" className="flex flex-col items-center justify-center gap-2.5 w-full min-h-45 p-6 text-muted bg-canvas border border-dashed border-line rounded-2xl cursor-pointer" disabled={uploading} onClick={() => fileRef.current?.click()}>
          <span>{t('firstPhoto')}</span><small>{t('photoFormats')}</small>
        </button>
      ) : (
        <div className="grid grid-cols-3 gap-3 max-md:grid-cols-2">
          {photos.map(photo => (
            <button type="button" key={photo.id} className="overflow-hidden aspect-square rounded-control cursor-pointer [&_img]:w-full [&_img]:h-full [&_img]:object-cover
              [&_img]:transition-[transform] [&_img]:duration-[180ms] [&_img]:ease-[ease] hover:[&_img]:scale-[1.03]" onClick={() => { setDeleteError(false); setPreview(photo) }}
              aria-label={t('openPhoto') + (photo.title ? ': ' + photo.title : '')}>
              <img src={photo.url} alt={photo.title || t('animalPhoto')} loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {preview && (
        <dialog ref={dialogRef} className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-surface p-0 text-ink open:flex open:flex-col"
          onClose={() => { setPreview(null); setEditingTitle(false); setTitleError('') }}
          onCancel={event => { if (deleting || savingTitle) event.preventDefault() }} aria-label={t('animalPhoto')}>
          <img className="min-h-0 w-full flex-1 bg-canvas object-contain" src={preview.url} alt={preview.title || t('animalPhoto')} />
          <div className="flex max-h-[40dvh] shrink-0 flex-wrap items-center justify-between gap-3 overflow-auto p-4">
            <div className="min-w-0 wrap-anywhere">
              {preview.title && <p><bdi>{preview.title}</bdi></p>}
              <p className="text-muted text-[13px] leading-[1.7]">{new Date(preview.createdAt).toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-GB', { dateStyle: 'medium' })}</p>
            </div>
            {editingTitle ? <form aria-label={t('editPhotoTitle')} onSubmit={saveTitle} className="grid w-full gap-3">
              <label className="grid gap-2 text-sm font-medium">{t('optionalPhotoTitle')}
                <input autoFocus name="title" maxLength={120} defaultValue={preview.title ?? ''} disabled={savingTitle} className={marketInput} />
              </label>
              {titleError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{titleError}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={savingTitle} className={marketPrimary}>{t(savingTitle ? 'saving' : 'save')}</button>
                <button type="button" disabled={savingTitle} className={marketButton}
                  onClick={() => { setEditingTitle(false); setTitleError('') }}>{t('cancel')}</button>
              </div>
            </form> : <div className="flex flex-wrap justify-end gap-2.5 max-md:[&>button]:flex-1">
              <button type="button" disabled={deleting} className={marketButton}
                onClick={() => { setEditingTitle(true); setDeleteError(false) }}>{t('editPhotoTitle')}</button>
              <button type="button" className="inline-flex items-center justify-center gap-2 min-w-11 min-h-11 py-2.5 px-[17px] rounded-control text-[14px]
              font-semibold leading-[1.4] cursor-pointer transition-[background-color,border-color,box-shadow,transform]
              duration-[160ms] ease-[ease] disabled:opacity-[0.55] disabled:cursor-wait text-[#a52940] dark:text-[#fda4af]
              hover:bg-surface hover:shadow-[inset_0_1px_0_#ffffff55,0_5px_14px_#27233512] glass" disabled={deleting} onClick={() => handleDelete(preview)}>{t(deleting ? 'deletingPhoto' : 'remove')}</button>
              <button type="button" autoFocus className="inline-flex items-center justify-center gap-2 min-w-11 min-h-11 py-2.5 px-[17px] rounded-control text-[14px]
              font-semibold leading-[1.4] cursor-pointer transition-[background-color,border-color,box-shadow,transform]
              duration-[160ms] ease-[ease] text-ink disabled:opacity-[0.55] disabled:cursor-wait
              hover:bg-surface hover:shadow-[inset_0_1px_0_#ffffff55,0_5px_14px_#27233512] glass" disabled={deleting} onClick={() => dialogRef.current.close()}>{t('close')}</button>
            </div>}
            {deleteError && <p role="alert" className="basis-full text-sm text-rose-700 dark:text-rose-300">{t('photoDeleteFailed')}</p>}
          </div>
        </dialog>
      )}
    </section>
  )
}

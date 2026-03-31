import React, { useState } from 'react'
import { createPlant } from '../utils/api'
import styles from './Modal.module.css'

const FIELDS = [
  { name: 'name', label: 'Plant Name *', placeholder: 'e.g. Tomato', required: true },
  { name: 'category', label: 'Category', placeholder: 'e.g. Vegetable, Fruit, Herb' },
  { name: 'description', label: 'Description', placeholder: 'Brief description of the plant…', multiline: true },
  { name: 'care_tips', label: 'Care Tips', placeholder: 'General care instructions…', multiline: true },
  { name: 'water_needs', label: 'Water Needs', placeholder: 'e.g. Moderate, High, Low' },
  { name: 'sunlight', label: 'Sunlight', placeholder: 'e.g. Full sun, Partial shade' },
]

export default function AddPlantModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', category: '', description: '', care_tips: '', water_needs: '', sunlight: '' })
  const [image, setImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { setError('Plant name is required.'); return }
    setError('')
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (image) fd.append('image', image)
      await createPlant(fd)
      onSuccess()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add plant.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Add Plant</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {FIELDS.map((f) => (
            <div key={f.name} className={styles.field}>
              <label className={styles.label}>{f.label}</label>
              {f.multiline ? (
                <textarea className={styles.textarea} name={f.name} placeholder={f.placeholder} value={form[f.name]} onChange={handleChange} rows={3} />
              ) : (
                <input className={styles.input} name={f.name} placeholder={f.placeholder} value={form[f.name]} onChange={handleChange} required={f.required} />
              )}
            </div>
          ))}

          <div className={styles.field}>
            <label className={styles.label}>Plant Image</label>
            <label className={styles.fileLabel}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              {image ? image.name : 'Choose image…'}
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => setImage(e.target.files[0] || null)} />
            </label>
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Adding…</> : 'Add Plant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

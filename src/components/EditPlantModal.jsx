import React, { useState } from 'react'
import { updatePlant } from '../utils/api'
import styles from './Modal.module.css'

const FIELDS = [
  { name: 'name', label: 'Plant Name *', placeholder: 'e.g. Tomato', required: true },
  { name: 'category', label: 'Category', placeholder: 'e.g. Vegetable, Fruit, Herb' },
  { name: 'description', label: 'Description', placeholder: 'Brief description…', multiline: true },
  { name: 'care_tips', label: 'Care Tips', placeholder: 'General care instructions…', multiline: true },
  { name: 'water_needs', label: 'Water Needs', placeholder: 'e.g. Moderate, High, Low' },
  { name: 'sunlight', label: 'Sunlight', placeholder: 'e.g. Full sun, Partial shade' },
]

export default function EditPlantModal({ plant, onClose, onSuccess }) {
  const [form, setForm] = useState({
    name: plant.name || '',
    category: plant.category || '',
    description: plant.description || '',
    care_tips: plant.care_tips || '',
    water_needs: plant.water_needs || '',
    sunlight: plant.sunlight || '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { setError('Plant name is required.'); return }
    setError('')
    setLoading(true)
    try {
      await updatePlant(plant._id, form)
      onSuccess()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update plant.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Edit Plant</h2>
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

          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Saving…</> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

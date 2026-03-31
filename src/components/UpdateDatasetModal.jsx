import React, { useState } from 'react'
import styles from './Modal.module.css'
import uStyles from './UpdateDatasetModal.module.css'

const STEPS = [
  'Connecting to dataset source…',
  'Validating plant records…',
  'Syncing disease class mappings…',
  'Updating model metadata…',
  'Done! Dataset is up to date.',
]

export default function UpdateDatasetModal({ onClose }) {
  const [running, setRunning] = useState(false)
  const [stepIdx, setStepIdx] = useState(-1)
  const [done, setDone] = useState(false)

  const handleRun = () => {
    setRunning(true)
    setStepIdx(0)
    let i = 0
    const tick = () => {
      i++
      if (i < STEPS.length) {
        setStepIdx(i)
        setTimeout(tick, 700 + Math.random() * 400)
      } else {
        setDone(true)
        setRunning(false)
      }
    }
    setTimeout(tick, 800)
  }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && !running && onClose()}>
      <div className={styles.modal} style={{ maxWidth: 440 }}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Update Dataset</h2>
          <button className={styles.closeBtn} onClick={onClose} disabled={running}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className={styles.form}>
          <p className={uStyles.desc}>
            This will refresh the plant dataset, sync disease class definitions, and validate model metadata against the current database.
          </p>

          {(running || done) && (
            <div className={uStyles.steps}>
              {STEPS.map((step, i) => (
                <div key={i} className={`${uStyles.step} ${i < stepIdx || done ? uStyles.done : i === stepIdx && running ? uStyles.active : uStyles.pending}`}>
                  <div className={uStyles.stepDot}>
                    {i < stepIdx || done ? (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                    ) : i === stepIdx && running ? (
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--blue)' }} />
                    ) : (
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-muted)' }} />
                    )}
                  </div>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          )}

          {done && (
            <div className={uStyles.successBanner}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              Dataset updated successfully!
            </div>
          )}

          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={running}>
              {done ? 'Close' : 'Cancel'}
            </button>
            {!done && (
              <button className={styles.submitBtn} onClick={handleRun} disabled={running}>
                {running ? <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Running…</> : 'Run Update'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

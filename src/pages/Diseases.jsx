import React, { useEffect, useState } from 'react'
import { getDiseases, deleteDisease } from '../utils/api'
import styles from './TablePage.module.css'

export default function Diseases() {
  const [diseases, setDiseases] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [confirmId, setConfirmId] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      console.log("Sending req...")
      const res = await getDiseases()
      console.log("Sent req..")
      setDiseases(res.data.diseases || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    setDeleting(id)
    try {
      await deleteDisease(id)
      setDiseases((prev) => prev.filter((d) => d._id !== id))
    } catch (err) {
      console.error(err)
    } finally {
      setDeleting(null)
      setConfirmId(null)
    }
  }

  // const filtered = diseases.filter((d) =>
  //   !search || d.plant_name?.toLowerCase().includes(search.toLowerCase()) || d.disease_name?.toLowerCase().includes(search.toLowerCase())
  // )
  const filtered = diseases.filter((d) =>
    !search || 
    d.plant_name?.toLowerCase().includes(search.toLowerCase()) || 
    (d.disease_name || d.name)?.toLowerCase().includes(search.toLowerCase()) // Added d.name check
  )
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Disease Entries</h1>
          <p className={styles.subtitle}>{diseases.length} detection record{diseases.length !== 1 ? 's' : ''}</p>
        </div>
        <div className={styles.searchWrap}>
          <svg className={styles.searchIcon} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className={styles.search} placeholder="Search by plant or disease…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Plant</th>
              <th>Disease</th>
              <th>Confidence</th>
              <th>User</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(6)].map((_, i) => (
                <tr key={i} className={styles.skeletonTr}>
                  {[...Array(6)].map((_, j) => <td key={j}><span className={styles.skeletonCell} style={{ width: [100,140,70,150,100,40][j] }} /></td>)}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className={styles.emptyCell}>No disease entries found.</td></tr>
            ) : (
              filtered.map((d) => (
                <tr key={d._id}>
                  <td className={styles.bold}>{d.plant_name || '—'}</td>
                  <td>{d.disease_name || d.name || '—'}</td>
                  <td>
                    {d.confidence != null ? (
                      <div className={styles.confidenceWrap}>
                        <div className={styles.confidenceBar}>
                          <div className={styles.confidenceFill} style={{ width: `${(d.confidence * 100).toFixed(0)}%`, background: d.confidence > 0.8 ? 'var(--green-primary)' : d.confidence > 0.5 ? 'var(--amber)' : 'var(--red)' }} />
                        </div>
                        <span className={styles.confidenceNum}>{(d.confidence * 100).toFixed(1)}%</span>
                      </div>
                    ) : '—'}
                  </td>
                  <td className={styles.mono}>{d.user_email || '—'}</td>
                  <td className={styles.muted}>{d.created_at ? new Date(d.created_at).toLocaleDateString('en-IN') : '—'}</td>
                  <td>
                    {confirmId === d._id ? (
                      <div className={styles.confirmWrap}>
                        <span className={styles.confirmText}>Delete?</span>
                        <button className={styles.confirmYes} onClick={() => handleDelete(d._id)} disabled={deleting === d._id}>{deleting === d._id ? '…' : 'Yes'}</button>
                        <button className={styles.confirmNo} onClick={() => setConfirmId(null)}>No</button>
                      </div>
                    ) : (
                      <button className={styles.deleteBtn} onClick={() => setConfirmId(d._id)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

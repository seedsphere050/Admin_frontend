import React, { useEffect, useState } from 'react'
import { getPlants, deletePlant } from '../utils/api'
import AddPlantModal from '../components/AddPlantModal'
import EditPlantModal from '../components/EditPlantModal'
import styles from './TablePage.module.css'
import pStyles from './Plants.module.css'

export default function Plants() {
  const [plants, setPlants] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [confirmId, setConfirmId] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [editPlant, setEditPlant] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const res = await getPlants()
      setPlants(res.data.plants || [])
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
      await deletePlant(id)
      setPlants((prev) => prev.filter((p) => p._id !== id))
    } catch (err) {
      console.error(err)
    } finally {
      setDeleting(null)
      setConfirmId(null)
    }
  }

  const filtered = plants.filter((p) =>
    !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.category?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Plants</h1>
          <p className={styles.subtitle}>{plants.length} plant{plants.length !== 1 ? 's' : ''} in database</p>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.searchWrap}>
            <svg className={styles.searchIcon} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input className={styles.search} placeholder="Search plants…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <button className={pStyles.addBtn} onClick={() => setShowAdd(true)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
            Add Plant
          </button>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Plant Name</th>
              <th>Category</th>
              <th>Sunlight</th>
              <th>Water Needs</th>
              <th>Description</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className={styles.skeletonTr}>
                  {[...Array(6)].map((_, j) => <td key={j}><span className={styles.skeletonCell} style={{ width: [130,90,80,90,200,80][j] }} /></td>)}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className={styles.emptyCell}>No plants found. Add one!</td></tr>
            ) : (
              filtered.map((plant) => (
                <tr key={plant._id}>
                  <td>
                    <div className={styles.nameCell}>
                      <div className={pStyles.plantIcon}>🌿</div>
                      <span className={styles.bold}>{plant.name}</span>
                    </div>
                  </td>
                  <td>
                    {plant.category ? (
                      <span className={`${styles.badge} ${styles.badgeGreen}`}>{plant.category}</span>
                    ) : '—'}
                  </td>
                  <td className={styles.muted}>{plant.sunlight || '—'}</td>
                  <td className={styles.muted}>{plant.water_needs || '—'}</td>
                  <td>
                    <span className={pStyles.descCell}>{plant.description || '—'}</span>
                  </td>
                  <td>
                    <div className={pStyles.actions}>
                      <button className={pStyles.editBtn} onClick={() => setEditPlant(plant)} title="Edit">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      {confirmId === plant._id ? (
                        <div className={styles.confirmWrap}>
                          <span className={styles.confirmText}>Delete?</span>
                          <button className={styles.confirmYes} onClick={() => handleDelete(plant._id)} disabled={deleting === plant._id}>{deleting === plant._id ? '…' : 'Yes'}</button>
                          <button className={styles.confirmNo} onClick={() => setConfirmId(null)}>No</button>
                        </div>
                      ) : (
                        <button className={styles.deleteBtn} onClick={() => setConfirmId(plant._id)} title="Delete">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAdd && <AddPlantModal onClose={() => setShowAdd(false)} onSuccess={() => { setShowAdd(false); load() }} />}
      {editPlant && <EditPlantModal plant={editPlant} onClose={() => setEditPlant(null)} onSuccess={() => { setEditPlant(null); load() }} />}
    </div>
  )
}

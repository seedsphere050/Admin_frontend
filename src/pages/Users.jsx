import React, { useEffect, useState } from 'react'
import { getUsers, deleteUser } from '../utils/api'
import styles from './TablePage.module.css'

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [confirmId, setConfirmId] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const res = await getUsers()
      setUsers(res.data.users || [])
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
      await deleteUser(id)
      setUsers((prev) => prev.filter((u) => u._id !== id))
    } catch (err) {
      console.error(err)
    } finally {
      setDeleting(null)
      setConfirmId(null)
    }
  }

  const filtered = users.filter((u) =>
    !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Users</h1>
          <p className={styles.subtitle}>{users.length} registered account{users.length !== 1 ? 's' : ''}</p>
        </div>
        <div className={styles.searchWrap}>
          <svg className={styles.searchIcon} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className={styles.search} placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>User ID</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(6)].map((_, i) => (
                <tr key={i} className={styles.skeletonTr}>
                  {[...Array(5)].map((_, j) => <td key={j}><span className={styles.skeletonCell} style={{ width: [120,180,60,140,60][j] }} /></td>)}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} className={styles.emptyCell}>No users found.</td></tr>
            ) : (
              filtered.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className={styles.nameCell}>
                      <div className={styles.avatar}>{user.name?.[0]?.toUpperCase() || '?'}</div>
                      {user.name || '—'}
                    </div>
                  </td>
                  <td className={styles.mono}>{user.email}</td>
                  <td>
                    <span className={`${styles.badge} ${user.role === 'admin' ? styles.badgeGreen : styles.badgeBlue}`}>
                      {user.role || 'user'}
                    </span>
                  </td>
                  <td className={`${styles.mono} ${styles.muted}`}>{user._id}</td>
                  <td>
                    {confirmId === user._id ? (
                      <div className={styles.confirmWrap}>
                        <span className={styles.confirmText}>Delete?</span>
                        <button className={styles.confirmYes} onClick={() => handleDelete(user._id)} disabled={deleting === user._id}>
                          {deleting === user._id ? '…' : 'Yes'}
                        </button>
                        <button className={styles.confirmNo} onClick={() => setConfirmId(null)}>No</button>
                      </div>
                    ) : (
                      <button className={styles.deleteBtn} onClick={() => setConfirmId(user._id)}>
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

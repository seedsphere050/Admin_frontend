import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getDashboardStats, getUsers, getDiseases } from '../utils/api'
import AddPlantModal from '../components/AddPlantModal'
import UpdateDatasetModal from '../components/UpdateDatasetModal'
import styles from './Dashboard.module.css'

function StatCard({ label, value, icon, color, loading }) {
  return (
    <div className={styles.statCard} style={{ '--accent': color }}>
      <div className={styles.statTop}>
        <div className={styles.statIcon}>{icon}</div>
      </div>
      <div className={styles.statValue}>
        {loading ? <div className={styles.skelVal} /> : (value !== undefined && value !== null ? value.toLocaleString?.() ?? value : '—')}
      </div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  )
}

function timeAgo(dateStr) {
  if (!dateStr) return 'recently'
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [recentUsers, setRecentUsers] = useState([])
  const [recentDiseases, setRecentDiseases] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddPlant, setShowAddPlant] = useState(false)
  const [showUpdateDataset, setShowUpdateDataset] = useState(false)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [statsRes, usersRes, diseasesRes] = await Promise.all([
        getDashboardStats(),
        getUsers(),
        getDiseases(),
      ])
      setStats(statsRes.data)
      setRecentUsers((usersRes.data.users || []).slice(-5).reverse())
      setRecentDiseases((diseasesRes.data.diseases || []).slice(-5).reverse())
    } catch (err) {
      console.error('Dashboard fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const now = new Date()
  const hour = now.getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{greeting}, Admin</h1>
          <p className={styles.sub}>
            {now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button className={styles.refreshBtn} onClick={fetchAll} title="Refresh">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          Refresh
        </button>
      </div>

      <div className={styles.statsGrid}>
        <StatCard label="Total Users" value={stats?.total_users} loading={loading} color="var(--blue)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
        />
        <StatCard label="Plants in Database" value={stats?.total_plants} loading={loading} color="var(--green-primary)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 0 1 10 10c0 5.52-4.48 10-10 10S2 17.52 2 12"/><path d="M12 2C6.48 2 2 6.48 2 12"/><path d="M12 12c0-5.52 4.48-10 10-10"/><path d="M2 12c5.52 0 10 4.48 10 10"/></svg>}
        />
        <StatCard label="Disease Entries" value={stats?.total_diseases} loading={loading} color="var(--amber)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>}
        />
        <StatCard label="Model Accuracy" value="95.2%" loading={false} color="var(--purple)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
        />
      </div>

      <div className={styles.body}>
        {/* Recent Activity */}
        <section className={styles.activitySection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Recent Activity</h2>
            <button className={styles.viewAll} onClick={() => navigate('/users')}>View all users →</button>
          </div>
          <div className={styles.activityList}>
            <div className={styles.activityGroup}>
              <div className={styles.groupLabel}>New Registrations</div>
              {loading ? [1,2,3].map(i => <div key={i} className={styles.skelRow} />) :
                recentUsers.length === 0 ? <div className={styles.empty}>No users yet</div> :
                recentUsers.map(u => (
                  <div key={u._id} className={styles.activityRow}>
                    <div className={styles.activityAvatar} style={{ background: 'rgba(88,166,255,0.12)', color: 'var(--blue)' }}>
                      {u.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className={styles.activityInfo}>
                      <span className={styles.activityName}>{u.name || 'Unknown'}</span>
                      <span className={styles.activityMeta}>{u.email}</span>
                    </div>
                    <span className={styles.activityTime}>{timeAgo(u.created_at)}</span>
                  </div>
                ))
              }
            </div>
            <div className={styles.activityGroup}>
              <div className={styles.groupLabel}>Recent Detections</div>
              {loading ? [1,2,3].map(i => <div key={i} className={styles.skelRow} />) :
                recentDiseases.length === 0 ? <div className={styles.empty}>No detections yet</div> :
                recentDiseases.map(d => (
                  <div key={d._id} className={styles.activityRow}>
                    <div className={styles.activityAvatar} style={{ background: 'rgba(210,153,34,0.12)', color: 'var(--amber)' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    </div>
                    <div className={styles.activityInfo}>
                      <span className={styles.activityName}>{d.plant_name || d.disease || 'Detection'}</span>
                      <span className={styles.activityMeta}>{d.disease || d.result || 'Analysed'}</span>
                    </div>
                    <span className={styles.activityTime}>{timeAgo(d.created_at || d.timestamp)}</span>
                  </div>
                ))
              }
            </div>
          </div>
        </section>

        {/* Aside */}
        <aside className={styles.aside}>
          <section className={styles.quickActions}>
            <h2 className={styles.sectionTitle}>Quick Actions</h2>
            <div className={styles.actionList}>
              {[
                { label: 'Add Plant', desc: 'Add a new plant to encyclopedia', color: 'rgba(63,185,80,0.1)', fg: 'var(--green-primary)', action: () => setShowAddPlant(true),
                  icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> },
                { label: 'Update Dataset', desc: 'Refresh ML model dataset info', color: 'rgba(88,166,255,0.1)', fg: 'var(--blue)', action: () => setShowUpdateDataset(true),
                  icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg> },
                { label: 'Manage Users', desc: 'View and delete user accounts', color: 'rgba(188,140,255,0.1)', fg: 'var(--purple)', action: () => navigate('/users'),
                  icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
                { label: 'Disease Records', desc: 'Browse all detection entries', color: 'rgba(210,153,34,0.1)', fg: 'var(--amber)', action: () => navigate('/diseases'),
                  icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> },
              ].map(item => (
                <button key={item.label} className={styles.actionBtn} onClick={item.action}>
                  <div className={styles.actionIcon} style={{ background: item.color, color: item.fg }}>{item.icon}</div>
                  <div className={styles.actionText}>
                    <span className={styles.actionLabel}>{item.label}</span>
                    <span className={styles.actionDesc}>{item.desc}</span>
                  </div>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-muted)', marginLeft: 'auto', flexShrink: 0 }}><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              ))}
            </div>
          </section>

          <section className={styles.sysInfo}>
            <h2 className={styles.sectionTitle}>System Info</h2>
            <div className={styles.infoList}>
              {[
                { label: 'Model', value: 'MobileNetV2' },
                { label: 'Classes', value: '38 disease types' },
                { label: 'Crops', value: '14 species' },
                { label: 'Backend', value: 'Django 4.2' },
                { label: 'Database', value: 'MongoDB' },
                { label: 'Status', value: 'Online', ok: true },
              ].map(item => (
                <div key={item.label} className={styles.infoRow}>
                  <span className={styles.infoLabel}>{item.label}</span>
                  <span className={styles.infoValue} style={item.ok ? { color: 'var(--green-primary)' } : {}}>{item.value}</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {showAddPlant && <AddPlantModal onClose={() => { setShowAddPlant(false); fetchAll() }} />}
      {showUpdateDataset && <UpdateDatasetModal onClose={() => setShowUpdateDataset(false)} stats={stats} />}
    </div>
  )
}

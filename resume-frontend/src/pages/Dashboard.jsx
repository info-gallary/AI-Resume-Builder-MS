import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getResumes, deleteResume, createResume } from '../api/resumeApi'

export default function Dashboard() {
  const navigate = useNavigate()
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadResumes()
  }, [])

  async function loadResumes() {
    try {
      const data = await getResumes()
      setResumes(data)
    } catch (err) {
      console.error('Failed to load resumes:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate() {
    try {
      const newResume = await createResume({
        fullName: '',
        email: '',
        phone: '',
        targetRole: '',
        summary: '',
        educations: [],
        experiences: [],
        skills: [],
        projects: [],
      })
      navigate(`/editor/${newResume.id}`)
    } catch (err) {
      console.error('Failed to create resume:', err)
    }
  }

  async function handleDelete(e, id) {
    e.stopPropagation()
    if (!window.confirm('Delete this resume?')) return
    try {
      await deleteResume(id)
      setResumes(resumes.filter(r => r.id !== id))
    } catch (err) {
      console.error('Failed to delete resume:', err)
    }
  }

  function formatDate(dateStr) {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="dashboard animate-fade-in">
      <div className="container">
        <header className="dashboard-header">
          <div>
            <button
              className="btn btn-ghost"
              onClick={() => navigate('/')}
              style={{ marginBottom: 8 }}
            >
              ← Back to Home
            </button>
            <h1 className="dashboard-title">My Resumes</h1>
          </div>
          <button className="btn btn-primary" onClick={handleCreate} id="btn-new-resume">
            ✨ New Resume
          </button>
        </header>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <div className="spinner" style={{ width: 32, height: 32 }} />
          </div>
        ) : (
          <div className="dashboard-grid">
            <div
              className="glass-card create-card"
              onClick={handleCreate}
              id="create-card"
            >
              <div className="create-card-icon">+</div>
              <div className="create-card-label">Create New Resume</div>
            </div>

            {resumes.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon">📝</div>
                <h3 className="empty-state-title">No resumes yet</h3>
                <p className="empty-state-desc">
                  Create your first AI-powered resume to get started.
                </p>
              </div>
            )}

            {resumes.map(resume => (
              <div
                key={resume.id}
                className="glass-card resume-card"
                onClick={() => navigate(`/editor/${resume.id}`)}
              >
                <div className="resume-card-name">
                  {resume.fullName || 'Untitled Resume'}
                </div>
                <div className="resume-card-role">
                  {resume.targetRole || 'No target role set'}
                </div>
                <div className="resume-card-meta">
                  {resume.experiences?.length || 0} experiences · {resume.skills?.length || 0} skills
                </div>
                <div className="resume-card-meta" style={{ marginTop: 4 }}>
                  Updated {formatDate(resume.updatedAt)}
                </div>
                <div className="resume-card-actions">
                  <button
                    className="btn btn-secondary"
                    style={{ fontSize: '0.78rem', padding: '6px 12px' }}
                    onClick={(e) => { e.stopPropagation(); navigate(`/editor/${resume.id}`) }}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn btn-danger"
                    style={{ fontSize: '0.78rem', padding: '6px 12px' }}
                    onClick={(e) => handleDelete(e, resume.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

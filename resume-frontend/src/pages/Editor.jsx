import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  getResume, createResume, updateResume, downloadPdf,
  generateSummary, enhanceBullets, suggestSkills, generateProjectDescription
} from '../api/resumeApi'
import ResumePreview from '../components/ResumePreview'

const TABS = [
  { id: 'personal', label: '👤 Personal' },
  { id: 'experience', label: '💼 Experience' },
  { id: 'education', label: '🎓 Education' },
  { id: 'skills', label: '⚡ Skills' },
  { id: 'projects', label: '🚀 Projects' },
  { id: 'summary', label: '📝 Summary' },
]

const EMPTY_RESUME = {
  fullName: '', email: '', phone: '', linkedIn: '', github: '', website: '',
  summary: '', targetRole: '',
  educations: [], experiences: [], skills: [], projects: [],
}

export default function Editor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [resume, setResume] = useState({ ...EMPTY_RESUME })
  const [activeTab, setActiveTab] = useState('personal')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [resumeId, setResumeId] = useState(id || null)
  const [aiLoading, setAiLoading] = useState({})
  const [toasts, setToasts] = useState([])

  // Skill input state
  const [newSkillName, setNewSkillName] = useState('')
  const [newSkillCategory, setNewSkillCategory] = useState('Technical')

  useEffect(() => {
    if (id) {
      loadResume(id)
    }
  }, [id])

  async function loadResume(resumeId) {
    try {
      const data = await getResume(resumeId)
      setResume(data)
      setResumeId(data.id)
    } catch (err) {
      showToast('Failed to load resume', 'error')
    }
  }

  function showToast(message, type = 'success') {
    const toastId = Date.now()
    setToasts(prev => [...prev, { id: toastId, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toastId))
    }, 3000)
  }

  function updateField(field, value) {
    setResume(prev => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  // ── Auto-save (debounced) ──
  const handleSave = useCallback(async () => {
    setSaving(true)
    try {
      // Strip ids from child entities to avoid conflicts on update
      const payload = {
        ...resume,
        educations: (resume.educations || []).map(({ id, ...rest }) => rest),
        experiences: (resume.experiences || []).map(({ id, ...rest }) => rest),
        skills: (resume.skills || []).map(({ id, ...rest }) => rest),
        projects: (resume.projects || []).map(({ id, ...rest }) => rest),
      }

      let saved
      if (resumeId) {
        saved = await updateResume(resumeId, payload)
      } else {
        saved = await createResume(payload)
        setResumeId(saved.id)
        window.history.replaceState(null, '', `/editor/${saved.id}`)
      }
      setResume(saved)
      setSaved(true)
      showToast('Resume saved!', 'success')
    } catch (err) {
      showToast('Failed to save', 'error')
    } finally {
      setSaving(false)
    }
  }, [resume, resumeId])

  // ── Experience helpers ──
  function addExperience() {
    updateField('experiences', [
      ...(resume.experiences || []),
      { company: '', title: '', location: '', startDate: '', endDate: '', currentRole: false, description: '' }
    ])
  }

  function updateExperience(index, field, value) {
    const updated = [...(resume.experiences || [])]
    updated[index] = { ...updated[index], [field]: value }
    updateField('experiences', updated)
  }

  function removeExperience(index) {
    updateField('experiences', resume.experiences.filter((_, i) => i !== index))
  }

  // ── Education helpers ──
  function addEducation() {
    updateField('educations', [
      ...(resume.educations || []),
      { institution: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', gpa: '', description: '' }
    ])
  }

  function updateEducation(index, field, value) {
    const updated = [...(resume.educations || [])]
    updated[index] = { ...updated[index], [field]: value }
    updateField('educations', updated)
  }

  function removeEducation(index) {
    updateField('educations', resume.educations.filter((_, i) => i !== index))
  }

  // ── Skill helpers ──
  function addSkill() {
    if (!newSkillName.trim()) return
    updateField('skills', [
      ...(resume.skills || []),
      { name: newSkillName.trim(), category: newSkillCategory }
    ])
    setNewSkillName('')
  }

  function removeSkill(index) {
    updateField('skills', resume.skills.filter((_, i) => i !== index))
  }

  // ── Project helpers ──
  function addProject() {
    updateField('projects', [
      ...(resume.projects || []),
      { name: '', description: '', technologies: '', link: '' }
    ])
  }

  function updateProject(index, field, value) {
    const updated = [...(resume.projects || [])]
    updated[index] = { ...updated[index], [field]: value }
    updateField('projects', updated)
  }

  function removeProject(index) {
    updateField('projects', resume.projects.filter((_, i) => i !== index))
  }

  // ── AI Actions ──
  async function handleGenerateSummary() {
    setAiLoading(prev => ({ ...prev, summary: true }))
    try {
      const expSummary = (resume.experiences || [])
        .map(e => `${e.title} at ${e.company}`)
        .join(', ')
      const skillsList = (resume.skills || []).map(s => s.name).join(', ')

      const result = await generateSummary({
        fullName: resume.fullName,
        targetRole: resume.targetRole,
        experienceSummary: expSummary || 'No experience listed yet',
        skills: skillsList || 'No skills listed yet',
      })
      updateField('summary', result)
      showToast('Summary generated!', 'success')
    } catch (err) {
      showToast('AI generation failed. Check if AI Service is running.', 'error')
    } finally {
      setAiLoading(prev => ({ ...prev, summary: false }))
    }
  }

  async function handleEnhanceBullets(index) {
    const exp = resume.experiences[index]
    if (!exp.description) {
      showToast('Add some bullet points first', 'error')
      return
    }
    setAiLoading(prev => ({ ...prev, [`bullets-${index}`]: true }))
    try {
      const result = await enhanceBullets({
        jobTitle: exp.title,
        company: exp.company,
        bulletPoints: exp.description,
      })
      updateExperience(index, 'description', result)
      showToast('Bullets enhanced!', 'success')
    } catch (err) {
      showToast('AI enhancement failed', 'error')
    } finally {
      setAiLoading(prev => ({ ...prev, [`bullets-${index}`]: false }))
    }
  }

  async function handleSuggestSkills() {
    setAiLoading(prev => ({ ...prev, skills: true }))
    try {
      const expStr = (resume.experiences || [])
        .map(e => `${e.title} at ${e.company}: ${e.description || ''}`)
        .join('\n')
      const currentSkillStr = (resume.skills || []).map(s => s.name).join(', ')

      const result = await suggestSkills({
        targetRole: resume.targetRole || 'Software Engineer',
        currentSkills: currentSkillStr,
        experience: expStr || 'No experience listed',
      })

      // Parse comma-separated skills and add
      const suggested = result.split(',').map(s => s.trim()).filter(Boolean)
      const existing = new Set((resume.skills || []).map(s => s.name.toLowerCase()))
      const newSkills = suggested
        .filter(s => !existing.has(s.toLowerCase()))
        .map(name => ({ name, category: 'Technical' }))

      updateField('skills', [...(resume.skills || []), ...newSkills])
      showToast(`Added ${newSkills.length} suggested skills!`, 'success')
    } catch (err) {
      showToast('Skill suggestion failed', 'error')
    } finally {
      setAiLoading(prev => ({ ...prev, skills: false }))
    }
  }

  async function handleGenerateProjectDesc(index) {
    const proj = resume.projects[index]
    setAiLoading(prev => ({ ...prev, [`project-${index}`]: true }))
    try {
      const result = await generateProjectDescription({
        projectName: proj.name,
        technologies: proj.technologies,
        briefDescription: proj.description || 'A software project',
      })
      updateProject(index, 'description', result)
      showToast('Project description generated!', 'success')
    } catch (err) {
      showToast('AI generation failed', 'error')
    } finally {
      setAiLoading(prev => ({ ...prev, [`project-${index}`]: false }))
    }
  }

  async function handleDownloadPdf() {
    if (!resumeId) {
      showToast('Save your resume first!', 'error')
      return
    }
    try {
      // Save first, then download
      await handleSave()
      await downloadPdf(resumeId, `${resume.fullName || 'resume'}.pdf`)
      showToast('PDF downloaded!', 'success')
    } catch (err) {
      showToast('PDF export failed', 'error')
    }
  }

  // ── Render section based on active tab ──
  function renderSection() {
    switch (activeTab) {
      case 'personal':
        return (
          <div className="form-section">
            <div className="form-section-header">
              <h2 className="form-section-title">Personal Information</h2>
            </div>
            <div className="form-grid">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    className="form-input" placeholder="John Doe"
                    value={resume.fullName || ''} onChange={e => updateField('fullName', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Target Role</label>
                  <input
                    className="form-input" placeholder="Senior Software Engineer"
                    value={resume.targetRole || ''} onChange={e => updateField('targetRole', e.target.value)}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    className="form-input" type="email" placeholder="john@example.com"
                    value={resume.email || ''} onChange={e => updateField('email', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    className="form-input" placeholder="+1 (555) 123-4567"
                    value={resume.phone || ''} onChange={e => updateField('phone', e.target.value)}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">LinkedIn</label>
                  <input
                    className="form-input" placeholder="linkedin.com/in/johndoe"
                    value={resume.linkedIn || ''} onChange={e => updateField('linkedIn', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">GitHub</label>
                  <input
                    className="form-input" placeholder="github.com/johndoe"
                    value={resume.github || ''} onChange={e => updateField('github', e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Website</label>
                <input
                  className="form-input" placeholder="johndoe.com"
                  value={resume.website || ''} onChange={e => updateField('website', e.target.value)}
                />
              </div>
            </div>
          </div>
        )

      case 'experience':
        return (
          <div className="form-section">
            <div className="form-section-header">
              <h2 className="form-section-title">Experience</h2>
            </div>
            <div className="form-grid">
              {(resume.experiences || []).map((exp, i) => (
                <div key={i} className="repeatable-item">
                  <div className="repeatable-item-header">
                    <span className="repeatable-item-number">Experience {i + 1}</span>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button
                        className="btn btn-ai"
                        onClick={() => handleEnhanceBullets(i)}
                        disabled={aiLoading[`bullets-${i}`]}
                      >
                        {aiLoading[`bullets-${i}`] ? <span className="spinner" /> : '✨'} Enhance
                      </button>
                      <button className="btn-icon repeatable-remove" onClick={() => removeExperience(i)}>✕</button>
                    </div>
                  </div>
                  <div className="form-grid">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Job Title</label>
                        <input className="form-input" placeholder="Software Engineer"
                          value={exp.title || ''} onChange={e => updateExperience(i, 'title', e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Company</label>
                        <input className="form-input" placeholder="Google"
                          value={exp.company || ''} onChange={e => updateExperience(i, 'company', e.target.value)} />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Location</label>
                        <input className="form-input" placeholder="San Francisco, CA"
                          value={exp.location || ''} onChange={e => updateExperience(i, 'location', e.target.value)} />
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Start</label>
                          <input className="form-input" placeholder="Jan 2022"
                            value={exp.startDate || ''} onChange={e => updateExperience(i, 'startDate', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">End</label>
                          <input className="form-input" placeholder="Present"
                            value={exp.endDate || ''} onChange={e => updateExperience(i, 'endDate', e.target.value)}
                            disabled={exp.currentRole} />
                        </div>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description (one bullet per line)</label>
                      <textarea className="form-input" rows={4}
                        placeholder="Built a scalable API serving 10k requests/sec&#10;Led migration of legacy monolith to microservices"
                        value={exp.description || ''} onChange={e => updateExperience(i, 'description', e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}
              <button className="add-item-btn" onClick={addExperience}>+ Add Experience</button>
            </div>
          </div>
        )

      case 'education':
        return (
          <div className="form-section">
            <div className="form-section-header">
              <h2 className="form-section-title">Education</h2>
            </div>
            <div className="form-grid">
              {(resume.educations || []).map((edu, i) => (
                <div key={i} className="repeatable-item">
                  <div className="repeatable-item-header">
                    <span className="repeatable-item-number">Education {i + 1}</span>
                    <button className="btn-icon repeatable-remove" onClick={() => removeEducation(i)}>✕</button>
                  </div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Institution</label>
                      <input className="form-input" placeholder="Stanford University"
                        value={edu.institution || ''} onChange={e => updateEducation(i, 'institution', e.target.value)} />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Degree</label>
                        <input className="form-input" placeholder="B.S."
                          value={edu.degree || ''} onChange={e => updateEducation(i, 'degree', e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Field of Study</label>
                        <input className="form-input" placeholder="Computer Science"
                          value={edu.fieldOfStudy || ''} onChange={e => updateEducation(i, 'fieldOfStudy', e.target.value)} />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Start</label>
                        <input className="form-input" placeholder="Sep 2018"
                          value={edu.startDate || ''} onChange={e => updateEducation(i, 'startDate', e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">End</label>
                        <input className="form-input" placeholder="Jun 2022"
                          value={edu.endDate || ''} onChange={e => updateEducation(i, 'endDate', e.target.value)} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">GPA</label>
                      <input className="form-input" placeholder="3.8/4.0"
                        value={edu.gpa || ''} onChange={e => updateEducation(i, 'gpa', e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}
              <button className="add-item-btn" onClick={addEducation}>+ Add Education</button>
            </div>
          </div>
        )

      case 'skills':
        return (
          <div className="form-section">
            <div className="form-section-header">
              <h2 className="form-section-title">Skills</h2>
              <button
                className="btn btn-ai"
                onClick={handleSuggestSkills}
                disabled={aiLoading.skills}
              >
                {aiLoading.skills ? <span className="spinner" /> : '✨'} AI Suggest Skills
              </button>
            </div>
            <div className="skills-container">
              {(resume.skills || []).map((skill, i) => (
                <span key={i} className="skill-chip">
                  {skill.name}
                  <span className="skill-chip-remove" onClick={() => removeSkill(i)}>✕</span>
                </span>
              ))}
            </div>
            <div className="skill-add-row">
              <input
                className="form-input"
                placeholder="Add a skill..."
                value={newSkillName}
                onChange={e => setNewSkillName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addSkill()}
              />
              <select
                className="form-input"
                value={newSkillCategory}
                onChange={e => setNewSkillCategory(e.target.value)}
                style={{ width: 140 }}
              >
                <option value="Technical">Technical</option>
                <option value="Soft">Soft Skill</option>
                <option value="Language">Language</option>
                <option value="Tool">Tool</option>
              </select>
              <button className="btn btn-secondary" onClick={addSkill}>Add</button>
            </div>
          </div>
        )

      case 'projects':
        return (
          <div className="form-section">
            <div className="form-section-header">
              <h2 className="form-section-title">Projects</h2>
            </div>
            <div className="form-grid">
              {(resume.projects || []).map((proj, i) => (
                <div key={i} className="repeatable-item">
                  <div className="repeatable-item-header">
                    <span className="repeatable-item-number">Project {i + 1}</span>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button
                        className="btn btn-ai"
                        onClick={() => handleGenerateProjectDesc(i)}
                        disabled={aiLoading[`project-${i}`]}
                      >
                        {aiLoading[`project-${i}`] ? <span className="spinner" /> : '✨'} AI Describe
                      </button>
                      <button className="btn-icon repeatable-remove" onClick={() => removeProject(i)}>✕</button>
                    </div>
                  </div>
                  <div className="form-grid">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Project Name</label>
                        <input className="form-input" placeholder="E-Commerce Platform"
                          value={proj.name || ''} onChange={e => updateProject(i, 'name', e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Technologies</label>
                        <input className="form-input" placeholder="React, Node.js, MongoDB"
                          value={proj.technologies || ''} onChange={e => updateProject(i, 'technologies', e.target.value)} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <textarea className="form-input" rows={3} placeholder="What you built and the impact..."
                        value={proj.description || ''} onChange={e => updateProject(i, 'description', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Link</label>
                      <input className="form-input" placeholder="https://github.com/..."
                        value={proj.link || ''} onChange={e => updateProject(i, 'link', e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}
              <button className="add-item-btn" onClick={addProject}>+ Add Project</button>
            </div>
          </div>
        )

      case 'summary':
        return (
          <div className="form-section">
            <div className="form-section-header">
              <h2 className="form-section-title">Professional Summary</h2>
              <button
                className="btn btn-ai"
                onClick={handleGenerateSummary}
                disabled={aiLoading.summary}
              >
                {aiLoading.summary ? <span className="spinner" /> : '✨'} AI Generate Summary
              </button>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Summary</label>
                <textarea
                  className="form-input"
                  rows={6}
                  placeholder="A compelling professional summary will appear here. Click 'AI Generate Summary' or write your own..."
                  value={resume.summary || ''}
                  onChange={e => updateField('summary', e.target.value)}
                />
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                💡 Tip: Fill in your experience and skills first for a better AI-generated summary.
              </p>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="editor-page">
      <div className="editor-toolbar">
        <div className="editor-toolbar-left">
          <button className="editor-back" onClick={() => navigate('/dashboard')}>
            ← Back
          </button>
          <input
            className="editor-title-input"
            placeholder="Untitled Resume"
            value={resume.fullName || ''}
            onChange={e => updateField('fullName', e.target.value)}
          />
          {saved && (
            <span className="save-indicator">✓ Saved</span>
          )}
        </div>
        <div className="editor-toolbar-right">
          <button
            className="btn btn-secondary"
            onClick={handleSave}
            disabled={saving}
            id="btn-save"
          >
            {saving ? <span className="spinner" /> : '💾'} Save
          </button>
          <button
            className="btn btn-primary"
            onClick={handleDownloadPdf}
            id="btn-pdf"
          >
            📄 Export PDF
          </button>
        </div>
      </div>

      <div className="editor-content">
        <div className="editor-form-panel">
          <div className="section-tabs">
            {TABS.map(tab => (
              <button
                key={tab.id}
                className={`section-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {renderSection()}
        </div>

        <div className="editor-preview-panel">
          <ResumePreview resume={resume} />
        </div>
      </div>

      {/* Toast notifications */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ResumePreview({ resume }) {
  if (!resume) return null

  const hasContact = resume.email || resume.phone || resume.linkedIn || resume.github || resume.website
  const hasExperiences = resume.experiences && resume.experiences.length > 0
  const hasEducations = resume.educations && resume.educations.length > 0
  const hasSkills = resume.skills && resume.skills.length > 0
  const hasProjects = resume.projects && resume.projects.length > 0
  const hasSummary = resume.summary && resume.summary.trim()

  return (
    <div className="preview-container">
      {/* Name */}
      <h1 className="preview-name">
        {resume.fullName || 'Your Name'}
      </h1>

      {/* Contact Line */}
      {hasContact && (
        <div className="preview-contact">
          {resume.email && <span>{resume.email}</span>}
          {resume.email && (resume.phone || resume.linkedIn || resume.github) && (
            <span className="preview-contact-sep"> • </span>
          )}
          {resume.phone && <span>{resume.phone}</span>}
          {resume.phone && (resume.linkedIn || resume.github) && (
            <span className="preview-contact-sep"> • </span>
          )}
          {resume.linkedIn && <span>{resume.linkedIn}</span>}
          {resume.linkedIn && resume.github && (
            <span className="preview-contact-sep"> • </span>
          )}
          {resume.github && <span>{resume.github}</span>}
          {resume.github && resume.website && (
            <span className="preview-contact-sep"> • </span>
          )}
          {resume.website && <span>{resume.website}</span>}
        </div>
      )}

      {/* Summary */}
      {hasSummary && (
        <div className="preview-section">
          <h2 className="preview-section-title">Professional Summary</h2>
          <p className="preview-summary-text">{resume.summary}</p>
        </div>
      )}

      {/* Experience */}
      {hasExperiences && (
        <div className="preview-section">
          <h2 className="preview-section-title">Experience</h2>
          {resume.experiences.map((exp, i) => (
            <div key={i} className="preview-item">
              <div className="preview-item-header">
                <span className="preview-item-title">
                  {exp.title || 'Job Title'}
                  {exp.company && ` — ${exp.company}`}
                </span>
                <span className="preview-item-date">
                  {exp.startDate || ''} {(exp.startDate || exp.endDate) && '—'} {exp.currentRole ? 'Present' : (exp.endDate || '')}
                </span>
              </div>
              {exp.location && (
                <div className="preview-item-subtitle">{exp.location}</div>
              )}
              {exp.description && (
                <div className="preview-item-desc">
                  {exp.description.split('\n').map((line, j) => {
                    const trimmed = line.trim()
                    if (!trimmed) return null
                    return (
                      <div key={j} className="preview-item-bullet">
                        {trimmed}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {hasEducations && (
        <div className="preview-section">
          <h2 className="preview-section-title">Education</h2>
          {resume.educations.map((edu, i) => (
            <div key={i} className="preview-item">
              <div className="preview-item-header">
                <span className="preview-item-title">
                  {edu.degree || 'Degree'}
                  {edu.fieldOfStudy && ` in ${edu.fieldOfStudy}`}
                </span>
                <span className="preview-item-date">
                  {edu.startDate || ''} {(edu.startDate || edu.endDate) && '—'} {edu.endDate || ''}
                </span>
              </div>
              <div className="preview-item-subtitle">
                {edu.institution || 'Institution'}
                {edu.gpa && ` • GPA: ${edu.gpa}`}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {hasSkills && (
        <div className="preview-section">
          <h2 className="preview-section-title">Skills</h2>
          <div className="preview-skills-list">
            {resume.skills.map((skill, i) => (
              <span key={i} className="preview-skill-tag">{skill.name}</span>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {hasProjects && (
        <div className="preview-section">
          <h2 className="preview-section-title">Projects</h2>
          {resume.projects.map((proj, i) => (
            <div key={i} className="preview-item">
              <div className="preview-item-title" style={{ marginBottom: 2 }}>
                {proj.name || 'Project Name'}
              </div>
              {proj.technologies && (
                <div className="preview-project-tech">
                  {proj.technologies}
                </div>
              )}
              {proj.description && (
                <div className="preview-item-desc">{proj.description}</div>
              )}
              {proj.link && (
                <div className="preview-project-link">{proj.link}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!hasSummary && !hasExperiences && !hasEducations && !hasSkills && !hasProjects && (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: '#9ca3af',
          fontSize: '0.9rem',
        }}>
          <div style={{ fontSize: '3rem', marginBottom: 16, opacity: 0.3 }}>📄</div>
          <p>Start filling in your details to see the live preview here.</p>
        </div>
      )}
    </div>
  )
}

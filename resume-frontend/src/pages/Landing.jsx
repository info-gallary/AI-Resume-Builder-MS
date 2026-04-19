import { useNavigate } from 'react-router-dom'

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="landing-page">
      <div className="landing-bg" />

      <nav className="landing-nav">
        <div className="landing-logo">ResumeAI</div>
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/dashboard')}
        >
          My Resumes
        </button>
      </nav>

      <section className="landing-hero">
        <div className="landing-badge">
          ✨ Powered by Groq LLaMA AI
        </div>

        <h1 className="landing-title">
          Build Your Perfect <br />
          <span className="landing-title-gradient">Resume with AI</span>
        </h1>

        <p className="landing-subtitle">
          Create professional, ATS-optimized resumes in minutes. 
          Let AI craft your summary, enhance your bullet points, 
          and suggest the right skills for your target role.
        </p>

        <div className="landing-cta-group">
          <button
            className="btn btn-primary landing-cta"
            onClick={() => navigate('/editor')}
            id="cta-create-resume"
          >
            ✨ Create Resume
          </button>
          <button
            className="btn btn-secondary landing-cta"
            onClick={() => navigate('/dashboard')}
            id="cta-view-dashboard"
          >
            View Dashboard →
          </button>
        </div>
      </section>

      <section className="landing-features">
        <div className="glass-card feature-card">
          <div className="feature-icon">🤖</div>
          <h3 className="feature-title">AI-Powered Writing</h3>
          <p className="feature-desc">
            Generate professional summaries, enhance bullet points with action verbs & metrics, 
            and get skill suggestions — all powered by Groq LLaMA.
          </p>
        </div>
        <div className="glass-card feature-card">
          <div className="feature-icon">📄</div>
          <h3 className="feature-title">Instant PDF Export</h3>
          <p className="feature-desc">
            Export your resume as a beautifully formatted PDF ready for job applications. 
            Clean, professional design that passes ATS scanners.
          </p>
        </div>
        <div className="glass-card feature-card">
          <div className="feature-icon">👁️</div>
          <h3 className="feature-title">Live Preview</h3>
          <p className="feature-desc">
            See your changes in real-time with our split-pane editor. 
            Edit on the left, preview the final result on the right instantly.
          </p>
        </div>
      </section>
    </div>
  )
}

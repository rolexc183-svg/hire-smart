export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="page-header">
      <div className="page-header-copy">
        <div className="page-header-accent" aria-hidden="true" />

        <div>
          <h1>{title}</h1>

          {subtitle && (
            <p>{subtitle}</p>
          )}
        </div>
      </div>

      {action && (
        <div className="page-header-action">
          {action}
        </div>
      )}
    </div>
  )
}

export function Card({ children, className = '' }) {
  return (
    <section className={`card glass-card ${className}`}>
      <div className="card-shine" aria-hidden="true" />
      {children}
    </section>
  )
}

export function Stat({ label, value, hint }) {
  return (
    <div className="stat-card glass-card">
      <div className="stat-glow" aria-hidden="true" />

      <div className="stat-content">
        <div className="stat-label">
          {label}
        </div>

        <div className="stat-value">
          {value}
        </div>

        {hint && (
          <div className="stat-hint">
            {hint}
          </div>
        )}
      </div>

      <div className="stat-decoration" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}

export function Alert({ type = 'info', children }) {
  if (!children) return null

  const symbols = {
    info: 'i',
    success: '✓',
    warning: '!',
    error: '!',
  }

  return (
    <div
      className={`alert ${type}`}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <span className="alert-icon">
        {symbols[type] || 'i'}
      </span>

      <div className="alert-content">
        {children}
      </div>
    </div>
  )
}

export function ScoreBar({ value = 0 }) {
  const safe = Math.max(
    0,
    Math.min(100, Number(value) || 0)
  )

  return (
    <div className="score-wrap">
      <div className="score-bar">
        <span
          className="score-progress"
          style={{ width: `${safe}%` }}
        >
          <span className="score-shimmer" />
        </span>
      </div>

      <strong className="score-value">
        {safe.toFixed(1)}%
      </strong>
    </div>
  )
}
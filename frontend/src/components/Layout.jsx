import { useState } from 'react'
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
} from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useLanguage } from '../LanguageContext'

export default function Layout() {
  const { user, signOut } = useAuth()
  const { language, toggleLanguage, t } = useLanguage()
  const navigate = useNavigate()

  const [sidebarOpen, setSidebarOpen] = useState(false)

  const role = user?.role
  const isArabic = language === 'ar'

  const uiText = {
    en: {
      aiRecruitment: 'AI Recruitment',
      openNavigation: 'Open navigation',
      closeNavigation: 'Close navigation',
      userFallback: 'Hire Smart User',
    },

    ar: {
      aiRecruitment: 'التوظيف الذكي',
      openNavigation: 'فتح القائمة',
      closeNavigation: 'إغلاق القائمة',
      userFallback: 'مستخدم Hire Smart',
    },
  }

  const ui = uiText[language]

  // استخدام أيقونات تعبيرية ذات معنى ومفهومة مباشرة لكل قسم
  const linksByRole = {
    candidate: [
      ['/candidate', t.candidate.dashboard, '🏠'],
      ['/jobs', t.candidate.findJobs, '🔍'],
      ['/candidate/profile', t.candidate.profile, '👤'],
      ['/candidate/resume', t.candidate.resume, '📄'],
      ['/candidate/applications', t.candidate.applications, '📂'],
      ['/notifications', t.common.notifications, '🔔'],
    ],

    recruiter: [
      ['/recruiter', t.recruiter.dashboard, '🏠'],
      ['/recruiter/jobs', t.recruiter.manageJobs, '📋'],
      ['/recruiter/profile', t.recruiter.companyProfile, '👤'],
      ['/notifications', t.common.notifications, '🔔'],
    ],

    admin: [
      ['/admin', t.admin.dashboard, '🏠'],
      ['/notifications', t.common.notifications, '🔔'],
    ],
  }

  const roleDetails = {
    candidate: {
      label: t.candidate.role,
      message: t.candidate.welcome,
    },

    recruiter: {
      label: t.recruiter.role,
      message: t.recruiter.welcome,
    },

    admin: {
      label: t.admin.role,
      message: t.admin.welcome,
    },
  }

  const details = roleDetails[role] || {
    label: isArabic ? 'مستخدم' : 'User',
    message: isArabic
      ? 'مرحبًا بك في Hire Smart.'
      : 'Welcome to Hire Smart.',
  }

  const logout = () => {
    signOut()
    navigate('/')
  }

  const closeSidebar = () => {
    setSidebarOpen(false)
  }

  return (
    <div 
      className={`app-shell ${isArabic ? 'rtl' : 'ltr'}`} 
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <div
        className="ambient-background"
        aria-hidden="true"
      >
        <div className="ambient-orb orb-one" />
        <div className="ambient-orb orb-two" />
        <div className="ambient-orb orb-three" />
        <div className="ambient-grid" />
      </div>

      <button
        className="mobile-menu-btn"
        type="button"
        onClick={() => setSidebarOpen(true)}
        aria-label={ui.openNavigation}
      >
        <span />
        <span />
        <span />
      </button>

      <button
        className={`sidebar-overlay ${
          sidebarOpen ? 'show' : ''
        }`}
        type="button"
        onClick={closeSidebar}
        aria-label={ui.closeNavigation}
      />

      <aside
        className={`sidebar glass-panel ${
          sidebarOpen ? 'open' : ''
        }`}
      >
        {/* الشعار الرئيسي للمشروع فقط */}
        <div className="sidebar-top">
          <Link
            to="/"
            className="brand"
            onClick={closeSidebar}
          >
            <span className="brand-mark">
              <span>H</span>
            </span>

            <span className="brand-copy">
              <strong>Hire Smart</strong>
              <small>{ui.aiRecruitment}</small>
            </span>
          </Link>

          <button
            className="sidebar-close"
            type="button"
            onClick={closeSidebar}
            aria-label={ui.closeNavigation}
          >
            ×
          </button>
        </div>

        {/* معلومات المستخدم بدون الدائرة المتكررة */}
        <div className="sidebar-user-card" style={{ marginTop: '0.75rem', padding: '0.5rem 0.75rem' }}>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name" style={{ fontWeight: '600', fontSize: '0.95rem' }}>
              {user?.full_name || ui.userFallback}
            </span>

            <span className="sidebar-user-email" style={{ opacity: 0.75, fontSize: '0.8rem' }}>
              {user?.email || ''}
            </span>
          </div>
        </div>

        <div
          className={`role-pill role-${
            role || 'user'
          }`}
        >
          <span className="role-dot" />
          {details.label}
        </div>

        <div className="nav-section-label">
          {t.common.workspace}
        </div>

        <nav className="sidebar-nav">
          {(linksByRole[role] || []).map(
            ([to, label, icon]) => (
              <NavLink
                key={to}
                to={to}
                end={['/candidate', '/recruiter', '/admin'].includes(to)}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  isActive
                    ? 'nav-link active'
                    : 'nav-link'
                }
              >
                <span className="nav-icon" style={{ fontSize: '1.1rem' }}>
                  {icon}
                </span>

                <span className="nav-label">
                  {label}
                </span>

                <span className="nav-arrow">
                  {isArabic ? '‹' : '›'}
                </span>
              </NavLink>
            )
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-ai-card">
            <div className="ai-badge">
              AI
            </div>

            <div>
              <strong>
                {t.common.smartMatching}
              </strong>

              <span>
                {t.common.poweredByAI}
              </span>
            </div>
          </div>

          <button
            className="btn ghost sidebar-logout"
            type="button"
            onClick={logout}
          >
            <span className="logout-icon" style={{ fontSize: '1.1rem' }}>
              🚪
            </span>

            <span>
              {t.common.logout}
            </span>
          </button>
        </div>
      </aside>

      <main className="content">
        <header className="dashboard-topbar glass-panel">
          <div className="topbar-intro">
            <span className="topbar-eyebrow">
              {t.common.aiWorkspace}
            </span>

            <p className="topbar-message">
              {details.message}
            </p>
          </div>

          <div className="topbar-actions">
            <button
              className="language-toggle"
              type="button"
              onClick={toggleLanguage}
            >
              <span className="language-icon">
                🌐
              </span>

              <span>
                {isArabic ? 'EN' : 'العربية'}
              </span>
            </button>

            <div className="topbar-status">
              <span className="status-pulse" />

              {t.common.systemOnline}
            </div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
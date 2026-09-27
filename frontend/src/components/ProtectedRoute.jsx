import { Navigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useLanguage } from '../LanguageContext'

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()
  const { language } = useLanguage()

  if (loading) {
    return (
      <div className="center-screen">
        {language === 'ar'
          ? 'جارٍ تحميل Hire Smart…'
          : 'Loading Hire Smart…'}
      </div>
    )
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
      />
    )
  }

  if (
    roles &&
    !roles.includes(user.role)
  ) {
    return (
      <Navigate
        to={`/${user.role}`}
        replace
      />
    )
  }

  return children
}
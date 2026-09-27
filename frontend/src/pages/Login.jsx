import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useAuth } from '../AuthContext'
import { useLanguage } from '../LanguageContext'
import { Alert } from '../components/UI'

const loginText = {
  en: {
    welcome: 'Welcome back',
    heroTitle: 'Recruit with clarity.',
    heroText:
      'AI-powered matching with transparent scoring and anonymous initial evaluation.',

    signIn: 'Sign in',
    description: 'Enter your account details.',

    email: 'Email',
    emailPlaceholder: 'you@example.com',

    password: 'Password',
    passwordPlaceholder: '••••••••',

    signingIn: 'Signing in…',
    signInButton: 'Sign In',

    noAccount: 'No account?',
    createAccount: 'Create one',

    backHome: 'Back to home',
  },

  ar: {
    welcome: 'مرحبًا بعودتك',
    heroTitle: 'وظّف بوضوح وثقة.',
    heroText:
      'مطابقة مدعومة بالذكاء الاصطناعي مع تقييم شفاف وفحص أولي مجهول للمرشحين.',

    signIn: 'تسجيل الدخول',
    description: 'أدخل بيانات حسابك للمتابعة.',

    email: 'البريد الإلكتروني',
    emailPlaceholder: 'you@example.com',

    password: 'كلمة المرور',
    passwordPlaceholder: '••••••••',

    signingIn: 'جارٍ تسجيل الدخول…',
    signInButton: 'تسجيل الدخول',

    noAccount: 'ليس لديك حساب؟',
    createAccount: 'إنشاء حساب',

    backHome: 'العودة للرئيسية',
  },
}

export default function Login() {
  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { signIn } = useAuth()
  const { language, toggleLanguage } = useLanguage()
  const navigate = useNavigate()

  const text = loginText[language]

  const submit = async e => {
    e.preventDefault()

    setBusy(true)
    setError('')

    try {
      const { data } = await api.post('/auth/login', form)

      signIn(data)

      navigate(`/${data.user.role}`)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <div 
        className="auth-side" 
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '4rem 5rem',
          height: '100%'
        }}
      >
        <div style={{ maxWidth: '600px' }}>
          <span 
            className="eyebrow light" 
            style={{ 
              fontSize: '1.25rem', 
              marginBottom: '1rem', 
              display: 'inline-block',
              opacity: 0.9 
            }}
          >
            {text.welcome}
          </span>

          <h1 
            style={{ 
              fontSize: '3.5rem', 
              fontWeight: '800', 
              lineHeight: '1.15', 
              marginBottom: '1.5rem',
              color: '#ffffff'
            }}
          >
            {text.heroTitle}
          </h1>

          <p 
            style={{ 
              fontSize: '1.25rem', 
              lineHeight: '1.6', 
              opacity: 0.85,
              color: '#ffffff'
            }}
          >
            {text.heroText}
          </p>
        </div>
      </div>

      <div className="auth-form-wrap">
        <form
          className="auth-form"
          onSubmit={submit}
        >
          <button
            className="language-toggle"
            type="button"
            onClick={toggleLanguage}
            style={{ justifySelf: 'end' }}
          >
            <span className="language-icon">
              ◉
            </span>

            <span>
              {language === 'en' ? 'العربية' : 'EN'}
            </span>
          </button>

          <Link
            className="brand dark"
            to="/"
          >
            <span className="brand-mark">
              <span>H</span>
            </span>

            <span className="brand-copy">
              <strong>Hire Smart</strong>
              <small>AI Recruitment</small>
            </span>
          </Link>

          <h2>
            {text.signIn}
          </h2>

          <p>
            {text.description}
          </p>

          <Alert type="error">
            {error}
          </Alert>

          <label>
            {text.email}

            <input
              type="email"
              required
              value={form.email}
              onChange={e =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
              placeholder={text.emailPlaceholder}
            />
          </label>

          <label>
            {text.password}

            <input
              type="password"
              required
              value={form.password}
              onChange={e =>
                setForm({
                  ...form,
                  password: e.target.value,
                })
              }
              placeholder={text.passwordPlaceholder}
            />
          </label>

          <button
            className="btn primary full"
            disabled={busy}
          >
            {busy
              ? text.signingIn
              : text.signInButton}
          </button>

          <p className="auth-switch">
            {text.noAccount}{' '}

            <Link to="/register">
              {text.createAccount}
            </Link>
          </p>

          <Link
            className="auth-switch"
            to="/"
          >
            ← {text.backHome}
          </Link>
        </form>
      </div>
    </div>
  )
}
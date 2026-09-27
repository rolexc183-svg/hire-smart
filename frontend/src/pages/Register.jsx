import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useAuth } from '../AuthContext'
import { useLanguage } from '../LanguageContext'
import { Alert } from '../components/UI'

const registerText = {
  en: {
    join: 'Join Hire Smart',
    heroTitle: 'Build a fairer recruitment journey.',
    heroText:
      'Choose candidate or recruiter and start with a secure role-based account.',

    createAccount: 'Create account',
    description: 'Choose your role and enter your details.',

    candidate: 'Candidate',
    recruiter: 'Recruiter',

    fullName: 'Full name',
    fullNamePlaceholder: 'Your full name',

    email: 'Email',
    emailPlaceholder: 'you@example.com',

    phone: 'Phone (optional)',
    phonePlaceholder: '+973...',

    password: 'Password',
    passwordPlaceholder: 'Minimum 8 characters',

    creating: 'Creating…',
    createButton: 'Create Account',

    alreadyRegistered: 'Already registered?',
    signIn: 'Sign in',

    backHome: 'Back to home',
  },

  ar: {
    join: 'انضم إلى Hire Smart',
    heroTitle: 'ابدأ رحلة توظيف أكثر عدلاً.',
    heroText:
      'اختر نوع حسابك كمرشح أو مسؤول توظيف وابدأ باستخدام حساب آمن ومخصص لدورك.',

    createAccount: 'إنشاء حساب',
    description: 'اختر نوع حسابك وأدخل بياناتك.',

    candidate: 'مرشح',
    recruiter: 'مسؤول توظيف',

    fullName: 'الاسم الكامل',
    fullNamePlaceholder: 'أدخل اسمك الكامل',

    email: 'البريد الإلكتروني',
    emailPlaceholder: 'you@example.com',

    phone: 'رقم الهاتف (اختياري)',
    phonePlaceholder: '+973...',

    password: 'كلمة المرور',
    passwordPlaceholder: '8 أحرف على الأقل',

    creating: 'جارٍ إنشاء الحساب…',
    createButton: 'إنشاء الحساب',

    alreadyRegistered: 'لديك حساب بالفعل؟',
    signIn: 'تسجيل الدخول',

    backHome: 'العودة للرئيسية',
  },
}

export default function Register() {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    password: '',
    role: 'candidate',
  })

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { signIn } = useAuth()
  const { language, toggleLanguage } = useLanguage()
  const navigate = useNavigate()

  const text = registerText[language]

  const submit = async e => {
    e.preventDefault()

    setBusy(true)
    setError('')

    try {
      const { data } = await api.post('/auth/register', form)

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
        className="auth-side register" 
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
            {text.join}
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
            {text.createAccount}
          </h2>

          <p>
            {text.description}
          </p>

          <Alert type="error">
            {error}
          </Alert>

          <div className="role-select">
            <button
              type="button"
              className={
                form.role === 'candidate'
                  ? 'selected'
                  : ''
              }
              onClick={() =>
                setForm({
                  ...form,
                  role: 'candidate',
                })
              }
            >
              {text.candidate}
            </button>

            <button
              type="button"
              className={
                form.role === 'recruiter'
                  ? 'selected'
                  : ''
              }
              onClick={() =>
                setForm({
                  ...form,
                  role: 'recruiter',
                })
              }
            >
              {text.recruiter}
            </button>
          </div>

          <label>
            {text.fullName}

            <input
              required
              value={form.full_name}
              onChange={e =>
                setForm({
                  ...form,
                  full_name: e.target.value,
                })
              }
              placeholder={text.fullNamePlaceholder}
            />
          </label>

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
            {text.phone}

            <input
              value={form.phone_number}
              onChange={e =>
                setForm({
                  ...form,
                  phone_number: e.target.value,
                })
              }
              placeholder={text.phonePlaceholder}
            />
          </label>

          <label>
            {text.password}

            <input
              type="password"
              minLength="8"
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
              ? text.creating
              : text.createButton}
          </button>

          <p className="auth-switch">
            {text.alreadyRegistered}{' '}

            <Link to="/login">
              {text.signIn}
            </Link>
          </p>

          <Link
            className="auth-switch"
            to="/"
          >
            {language === 'ar' ? '→' : '←'}{' '}
            {text.backHome}
          </Link>
        </form>
      </div>
    </div>
  )
}
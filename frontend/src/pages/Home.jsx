import { Link } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useLanguage } from '../LanguageContext'

const homeText = {
  en: {
    signIn: 'Sign In',
    dashboard: 'Dashboard',
    getStarted: 'Get Started',
    eyebrow: 'AI-powered recruitment',
    titleBefore: '',
    titleHighlight: 'Smarter',
    titleAfter: ', fairer, faster hiring.',
    description:
      'Hire Smart connects candidates and recruiters with explainable matching, anonymous first-stage screening, automated ranking, and intelligent job recommendations.',
    start: 'Start with Hire Smart',
    explainable: 'Explainable scores',
    biasAware: 'Bias-aware screening',
    remote: 'Remote workflow',
    aiMatch: 'AI Match',
    matchScore: '91%',
    matchDescription: 'Strong skills & experience alignment',
    candidate: 'Candidate',
    candidateId: 'CAND-91A2F0',
    candidateDescription: 'Identity hidden during initial screening',
    ranking: 'Ranking',
    rankingValue: '#1',
    rankingDescription: 'Explainable weighted evaluation',
    candidatesTitle: 'For candidates',
    candidatesText:
      'Upload a CV, receive parsed skills, find suitable jobs, apply remotely, and track application status.',
    recruitersTitle: 'For recruiters',
    recruitersText:
      'Post vacancies, review anonymous rankings, inspect score explanations, and shortlist candidates efficiently.',
    aiTitle: 'Responsible AI',
    aiText:
      'Transparent scoring keeps qualifications central while sensitive identity data stays hidden during initial screening.',
  },
  ar: {
    signIn: 'تسجيل الدخول',
    dashboard: 'لوحة التحكم',
    getStarted: 'ابدأ الآن',
    eyebrow: 'توظيف مدعوم بالذكاء الاصطناعي',
    titleBefore: 'توظيف ',
    titleHighlight: 'أذكى',
    titleAfter: '، أكثر عدلاً، وأسرع.',
    description:
      'يربط Hire Smart بين المرشحين ومسؤولي التوظيف من خلال المطابقة الذكية القابلة للتفسير، والفحص الأولي المجهول، والترتيب الآلي، والتوصيات الذكية للوظائف.',
    start: 'ابدأ مع Hire Smart',
    explainable: 'نتائج قابلة للتفسير',
    biasAware: 'فحص يحد من التحيّز',
    remote: 'إجراءات توظيف عن بُعد',
    aiMatch: 'المطابقة الذكية',
    matchScore: '91%',
    matchDescription: 'توافق قوي في المهارات والخبرة',
    candidate: 'المرشح',
    candidateId: 'CAND-91A2F0',
    candidateDescription: 'تبقى الهوية مخفية أثناء مرحلة الفحص الأولى',
    ranking: 'الترتيب',
    rankingValue: '#1',
    rankingDescription: 'تقييم موزون وقابل للتفسير',
    candidatesTitle: 'للمرشحين',
    candidatesText:
      'ارفع سيرتك الذاتية، واستخرج مهاراتك تلقائيًا، وابحث عن الوظائف المناسبة، وقدّم عن بُعد، وتابع حالة طلباتك.',
    recruitersTitle: 'لمسؤولي التوظيف',
    recruitersText:
      'انشر الوظائف، وراجع ترتيب المرشحين بشكل مجهول، واطلع على تفسير الدرجات، واختر أفضل المرشحين بكفاءة.',
    aiTitle: 'ذكاء اصطناعي مسؤول',
    aiText:
      'يعتمد النظام على تقييم شفاف يركز على المؤهلات، مع إبقاء بيانات الهوية الحساسة مخفية أثناء مرحلة الفحص الأولى.',
  },
}

export default function Home() {
  const { user } = useAuth()
  const { language, toggleLanguage } = useLanguage()

  const text = homeText[language]

  const dashboard = user ? `/${user.role}` : '/login'

  return (
    <div className="landing">
      <div className="landing-orb orb-a" />
      <div className="landing-orb orb-b" />
      <div className="landing-orb orb-c" />

      <header className="landing-nav">
        <div className="brand">
          <span className="brand-mark">
            <span>H</span>
          </span>

          <span className="brand-copy">
            <strong>Hire Smart</strong>
            <small>AI Recruitment</small>
          </span>
        </div>

        <div className="nav-actions">
          <button
            className="language-toggle"
            type="button"
            onClick={toggleLanguage}
          >
            <span className="language-icon">◉</span>
            <span>{language === 'en' ? 'العربية' : 'EN'}</span>
          </button>

          {!user && (
            <Link className="btn ghost" to="/login">
              {text.signIn}
            </Link>
          )}

          <Link className="btn primary" to={dashboard}>
            {user ? text.dashboard : text.getStarted}
          </Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">{text.eyebrow}</span>

          <h1>
            {text.titleBefore}
            <span className="grad-word">{text.titleHighlight}</span>
            {text.titleAfter}
          </h1>

          <p>{text.description}</p>

          <div className="hero-actions">
            <Link
              className="btn primary large"
              to={user ? dashboard : '/register'}
            >
              {text.start}
            </Link>

            {!user && (
              <Link className="btn ghost large" to="/login">
                {text.signIn}
              </Link>
            )}
          </div>

          <div className="trust-row">
            <span>✓ {text.explainable}</span>
            <span>✓ {text.biasAware}</span>
            <span>✓ {text.remote}</span>
          </div>
        </div>

        <div className="hero-panel">
          <div className="mini-card">
            <span>{text.aiMatch}</span>
            <strong>{text.matchScore}</strong>
            <small>{text.matchDescription}</small>
          </div>

          <div className="mini-card">
            <span>{text.candidate}</span>
            <strong>{text.candidateId}</strong>
            <small>{text.candidateDescription}</small>
          </div>

          <div className="mini-card">
            <span>{text.ranking}</span>
            <strong>{text.rankingValue}</strong>
            <small>{text.rankingDescription}</small>
          </div>
        </div>
      </section>

      <section className="features">
        <div>
          <span className="feature-index">01</span>
          <h3>{text.candidatesTitle}</h3>
          <p>{text.candidatesText}</p>
        </div>

        <div>
          <span className="feature-index">02</span>
          <h3>{text.recruitersTitle}</h3>
          <p>{text.recruitersText}</p>
        </div>

        <div>
          <span className="feature-index">03</span>
          <h3>{text.aiTitle}</h3>
          <p>{text.aiText}</p>
        </div>
      </section>
    </div>
  )
}
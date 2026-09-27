import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
  ScoreBar,
  Stat,
} from '../components/UI'

const dashboardText = {
  en: {
    title: 'Candidate Dashboard',
    subtitle:
      'Track applications and discover jobs matched to your profile.',

    findJobs: 'Find Jobs',

    applications: 'Applications',
    resumes: 'Uploaded Resumes',
    recommended: 'Recommended Jobs',
    shortlisted: 'Shortlisted',

    topRecommendations: 'Top recommendations',
    noRecommendations:
      'Complete your profile and browse available jobs.',

    recentApplications: 'Recent applications',
    noApplications: 'You have not applied yet.',

    submitted: 'Submitted',

    status: {
      pending: 'Pending',
      submitted: 'Submitted',
      shortlisted: 'Shortlisted',
      accepted: 'Accepted',
      rejected: 'Rejected',
      withdrawn: 'Withdrawn',
    },
  },

  ar: {
    title: 'لوحة تحكم المرشح',
    subtitle:
      'تابع طلباتك واكتشف الوظائف التي تتناسب مع ملفك الشخصي.',

    findJobs: 'البحث عن وظائف',

    applications: 'الطلبات',
    resumes: 'السير الذاتية المرفوعة',
    recommended: 'الوظائف المقترحة',
    shortlisted: 'القائمة المختصرة',

    topRecommendations: 'أفضل الوظائف المقترحة',
    noRecommendations:
      'أكمل ملفك الشخصي وتصفح الوظائف المتاحة.',

    recentApplications: 'أحدث الطلبات',
    noApplications: 'لم تقدم على أي وظيفة بعد.',

    submitted: 'تم التقديم',

    status: {
      pending: 'قيد المراجعة',
      submitted: 'تم التقديم',
      shortlisted: 'القائمة المختصرة',
      accepted: 'مقبول',
      rejected: 'مرفوض',
      withdrawn: 'تم السحب',
    },
  },
}

export default function CandidateDashboard() {
  const [apps, setApps] = useState([])
  const [recs, setRecs] = useState([])
  const [resumes, setResumes] = useState([])
  const [error, setError] = useState('')

  const { language } = useLanguage()
  const text = dashboardText[language]

  useEffect(() => {
    Promise.all([
      api.get('/candidate/applications'),
      api.get('/candidate/recommendations'),
      api.get('/resumes'),
    ])
      .then(([applicationsResponse, recommendationsResponse, resumesResponse]) => {
        setApps(applicationsResponse.data)
        setRecs(recommendationsResponse.data.slice(0, 5))
        setResumes(resumesResponse.data)
      })
      .catch(e => {
        setError(errorMessage(e))
      })
  }, [])

  const formatDate = date => {
    return new Date(date).toLocaleDateString(
      language === 'ar' ? 'ar-BH' : 'en-US'
    )
  }

  const translateStatus = status => {
    return text.status[status] || status
  }

  return (
    <>
      <PageHeader
        title={text.title}
        subtitle={text.subtitle}
        action={
          <Link
            className="btn primary"
            to="/jobs"
          >
            {text.findJobs}
          </Link>
        }
      />

      <Alert type="error">
        {error}
      </Alert>

      <div className="stats-grid">
        <Stat
          label={text.applications}
          value={apps.length}
        />

        <Stat
          label={text.resumes}
          value={resumes.length}
        />

        <Stat
          label={text.recommended}
          value={recs.length}
        />

        <Stat
          label={text.shortlisted}
          value={
            apps.filter(
              application =>
                application.application_status === 'shortlisted'
            ).length
          }
        />
      </div>

      <div className="two-col">
        <Card>
          <h2>
            {text.topRecommendations}
          </h2>

          {recs.length === 0 ? (
            <p className="muted">
              {text.noRecommendations}
            </p>
          ) : (
            recs.map(recommendation => (
              <Link
                className="list-row link-row"
                to={`/jobs/${recommendation.job_id}`}
                key={recommendation.job_id}
              >
                <div>
                  <strong>
                    {recommendation.job_title}
                  </strong>

                  <small>
                    {recommendation.reason}
                  </small>
                </div>

                <ScoreBar
                  value={recommendation.match_percentage}
                />
              </Link>
            ))
          )}
        </Card>

        <Card>
          <h2>
            {text.recentApplications}
          </h2>

          {apps.length === 0 ? (
            <p className="muted">
              {text.noApplications}
            </p>
          ) : (
            apps.slice(0, 6).map(application => (
              <div
                className="list-row"
                key={application.application_id}
              >
                <div>
                  <strong>
                    {application.job_title}
                  </strong>

                  <small>
                    {text.submitted}{' '}
                    {formatDate(application.submitted_at)}
                  </small>
                </div>

                <span
                  className={`status ${application.application_status}`}
                >
                  {translateStatus(
                    application.application_status
                  )}
                </span>
              </div>
            ))
          )}
        </Card>
      </div>
    </>
  )
}
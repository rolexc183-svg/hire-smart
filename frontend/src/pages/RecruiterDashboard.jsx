import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
  Stat,
} from '../components/UI'

const recruiterText = {
  en: {
    title: 'Recruiter Dashboard',
    subtitle:
      'Monitor your hiring pipeline and AI-assisted screening.',

    postJob: 'Post a Job',

    totalApplicants: 'Total Applicants',
    openJobs: 'Open Jobs',
    aiShortlisted: 'AI Shortlisted',
    accepted: 'Accepted',

    hiringPipeline: 'Hiring pipeline',
    pending: 'Pending',
    shortlisted: 'Shortlisted',
    rejected: 'Rejected',

    recentJobs: 'Recent jobs',
    noJobs: 'No jobs have been posted yet.',

    remoteFlexible: 'Remote / flexible',

    status: {
      open: 'Open',
      active: 'Active',
      closed: 'Closed',
      filled: 'Filled',
      inactive: 'Inactive',
      draft: 'Draft',
    },
  },

  ar: {
    title: 'لوحة تحكم مسؤول التوظيف',
    subtitle:
      'تابع مسار التوظيف وعمليات الفرز المدعومة بالذكاء الاصطناعي.',

    postJob: 'نشر وظيفة',

    totalApplicants: 'إجمالي المتقدمين',
    openJobs: 'الوظائف المفتوحة',
    aiShortlisted: 'المرشحون المختارون بالذكاء الاصطناعي',
    accepted: 'المقبولون',

    hiringPipeline: 'مسار التوظيف',
    pending: 'قيد المراجعة',
    shortlisted: 'القائمة المختصرة',
    rejected: 'مرفوض',

    recentJobs: 'أحدث الوظائف',
    noJobs: 'لم يتم نشر أي وظائف بعد.',

    remoteFlexible: 'عن بُعد / مرن',

    status: {
      open: 'مفتوحة',
      active: 'نشطة',
      closed: 'مغلقة',
      filled: 'تم شغلها',
      inactive: 'غير نشطة',
      draft: 'مسودة',
    },
  },
}

export default function RecruiterDashboard() {
  const [stats, setStats] = useState({})
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState('')

  const { language } = useLanguage()
  const text = recruiterText[language]

  useEffect(() => {
    Promise.all([
      api.get('/recruiter/dashboard'),
      api.get('/recruiter/jobs'),
    ])
      .then(([statsResponse, jobsResponse]) => {
        setStats(statsResponse.data)
        setJobs(jobsResponse.data)
      })
      .catch(e => {
        setError(errorMessage(e))
      })
  }, [])

  const totalApplicants = stats.total_applicants || 0

  const pipelineItems = [
    [text.pending, stats.pending || 0],
    [text.shortlisted, stats.ai_shortlisted || 0],
    [text.accepted, stats.accepted || 0],
    [text.rejected, stats.rejected || 0],
  ]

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
            to="/recruiter/jobs/new"
          >
            {text.postJob}
          </Link>
        }
      />

      <Alert type="error">
        {error}
      </Alert>

      <div className="stats-grid">
        <Stat
          label={text.totalApplicants}
          value={totalApplicants}
        />

        <Stat
          label={text.openJobs}
          value={stats.open_jobs || 0}
        />

        <Stat
          label={text.aiShortlisted}
          value={stats.ai_shortlisted || 0}
        />

        <Stat
          label={text.accepted}
          value={stats.accepted || 0}
        />
      </div>

      <div className="two-col">
        <Card>
          <h2>
            {text.hiringPipeline}
          </h2>

          {pipelineItems.map(([label, value]) => (
            <div
              className="pipeline"
              key={label}
            >
              <span>
                {label}
              </span>

              <div>
                <i
                  style={{
                    width: `${Math.min(
                      100,
                      (value / Math.max(1, totalApplicants)) * 100
                    )}%`,
                  }}
                />
              </div>

              <strong>
                {value}
              </strong>
            </div>
          ))}
        </Card>

        <Card>
          <h2>
            {text.recentJobs}
          </h2>

          {jobs.length === 0 ? (
            <p className="muted">
              {text.noJobs}
            </p>
          ) : (
            jobs.slice(0, 6).map(job => (
              <Link
                className="list-row link-row"
                to={`/recruiter/jobs/${job.job_id}/ranking`}
                key={job.job_id}
              >
                <div>
                  <strong>
                    {job.job_title}
                  </strong>

                  <small>
                    {job.location || text.remoteFlexible}
                  </small>
                </div>

                <span
                  className={`status ${job.status}`}
                >
                  {translateStatus(job.status)}
                </span>
              </Link>
            ))
          )}
        </Card>
      </div>
    </>
  )
}
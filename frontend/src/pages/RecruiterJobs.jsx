import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
} from '../components/UI'

const jobsText = {
  en: {
    title: 'Manage Jobs',
    subtitle:
      'Create vacancies, close filled roles, and review AI rankings.',

    postJob: 'Post a Job',

    job: 'Job',
    type: 'Type',
    status: 'Status',
    deadline: 'Deadline',
    actions: 'Actions',

    flexible: 'Flexible',
    noDeadline: '—',
    noJobs: 'No jobs have been posted yet.',

    ranking: 'Ranking',
    close: 'Close',
    reopen: 'Reopen',
    filled: 'Filled',

    statuses: {
      open: 'Open',
      closed: 'Closed',
      filled: 'Filled',
      active: 'Active',
      inactive: 'Inactive',
      draft: 'Draft',
    },

    jobTypes: {
      full_time: 'Full-time',
      part_time: 'Part-time',
      contract: 'Contract',
      internship: 'Internship',
      temporary: 'Temporary',
      remote: 'Remote',
    },
  },

  ar: {
    title: 'إدارة الوظائف',
    subtitle:
      'أنشئ الوظائف، وأغلق الوظائف المكتملة، وراجع ترتيب المرشحين بالذكاء الاصطناعي.',

    postJob: 'نشر وظيفة',

    job: 'الوظيفة',
    type: 'النوع',
    status: 'الحالة',
    deadline: 'الموعد النهائي',
    actions: 'الإجراءات',

    flexible: 'مرن',
    noDeadline: '—',
    noJobs: 'لم يتم نشر أي وظائف بعد.',

    ranking: 'الترتيب',
    close: 'إغلاق',
    reopen: 'إعادة فتح',
    filled: 'تم شغلها',

    statuses: {
      open: 'مفتوحة',
      closed: 'مغلقة',
      filled: 'تم شغلها',
      active: 'نشطة',
      inactive: 'غير نشطة',
      draft: 'مسودة',
    },

    jobTypes: {
      full_time: 'دوام كامل',
      part_time: 'دوام جزئي',
      contract: 'عقد',
      internship: 'تدريب',
      temporary: 'مؤقت',
      remote: 'عن بُعد',
    },
  },
}

export default function RecruiterJobs() {
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState('')

  const { language } = useLanguage()
  const text = jobsText[language]

  const load = async () => {
    try {
      const response = await api.get('/recruiter/jobs')
      setJobs(response.data)
      setError('')
    } catch (error) {
      setError(errorMessage(error))
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const updateStatus = async (job, status) => {
    try {
      await api.put(
        `/recruiter/jobs/${job.job_id}`,
        { status }
      )

      await load()
    } catch (error) {
      setError(errorMessage(error))
    }
  }

  const translateStatus = status => {
    return text.statuses[status] || status
  }

  const translateJobType = type => {
    if (!type) return '—'

    const normalized = type
      .toLowerCase()
      .replace(/[-\s]/g, '_')

    return text.jobTypes[normalized] || type
  }

  const formatDeadline = deadline => {
    if (!deadline) {
      return text.noDeadline
    }

    const date = new Date(deadline)

    if (Number.isNaN(date.getTime())) {
      return deadline
    }

    return date.toLocaleDateString(
      language === 'ar' ? 'ar-BH' : 'en-US'
    )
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

      <Card>
        {jobs.length === 0 ? (
          <p className="muted">
            {text.noJobs}
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{text.job}</th>
                  <th>{text.type}</th>
                  <th>{text.status}</th>
                  <th>{text.deadline}</th>
                  <th>{text.actions}</th>
                </tr>
              </thead>

              <tbody>
                {jobs.map(job => (
                  <tr key={job.job_id}>
                    <td>
                      <strong>
                        {job.job_title}
                      </strong>

                      <small>
                        {job.location || text.flexible}
                      </small>
                    </td>

                    <td>
                      {translateJobType(job.job_type)}
                    </td>

                    <td>
                      <span
                        className={`status ${job.status}`}
                      >
                        {translateStatus(job.status)}
                      </span>
                    </td>

                    <td>
                      {formatDeadline(job.deadline)}
                    </td>

                    <td className="actions">
                      <Link
                        className="btn small"
                        to={`/recruiter/jobs/${job.job_id}/ranking`}
                      >
                        {text.ranking}
                      </Link>

                      {job.status === 'open' ? (
                        <button
                          className="btn small ghost"
                          type="button"
                          onClick={() =>
                            updateStatus(job, 'closed')
                          }
                        >
                          {text.close}
                        </button>
                      ) : (
                        <button
                          className="btn small ghost"
                          type="button"
                          onClick={() =>
                            updateStatus(job, 'open')
                          }
                        >
                          {text.reopen}
                        </button>
                      )}

                      <button
                        className="btn small ghost"
                        type="button"
                        onClick={() =>
                          updateStatus(job, 'filled')
                        }
                      >
                        {text.filled}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
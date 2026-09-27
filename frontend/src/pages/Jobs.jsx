import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
  ScoreBar,
} from '../components/UI'

const jobsText = {
  en: {
    title: 'Find Jobs',
    subtitle:
      'Search and filter open opportunities, with AI match percentages from your profile.',

    searchPlaceholder:
      'Search title, description, or skills',

    allJobTypes: 'All job types',
    fullTime: 'Full-time',
    partTime: 'Part-time',
    internship: 'Internship',
    remote: 'Remote',

    experiencePlaceholder:
      'Your experience (years)',

    educationPlaceholder:
      'Education level',

    filter: 'Filter',

    aiMatch: 'AI match',

    experience: 'Experience',
    years: 'yrs',

    educationFlexible: 'Education flexible',
    flexible: 'Flexible',

    viewApply: 'View & Apply',

    noJobs:
      'No open jobs match the selected filters.',

    statuses: {
      open: 'Open',
      active: 'Active',
      closed: 'Closed',
      filled: 'Filled',
    },

    jobTypes: {
      'Full-time': 'Full-time',
      'Part-time': 'Part-time',
      Internship: 'Internship',
      Remote: 'Remote',
    },
  },

  ar: {
    title: 'البحث عن وظائف',
    subtitle:
      'ابحث وصفِّ الوظائف المتاحة وشاهد نسبة المطابقة بالذكاء الاصطناعي بناءً على ملفك الشخصي.',

    searchPlaceholder:
      'ابحث بالمسمى الوظيفي أو الوصف أو المهارات',

    allJobTypes: 'جميع أنواع الوظائف',
    fullTime: 'دوام كامل',
    partTime: 'دوام جزئي',
    internship: 'تدريب',
    remote: 'عن بُعد',

    experiencePlaceholder:
      'سنوات خبرتك',

    educationPlaceholder:
      'المستوى التعليمي',

    filter: 'تصفية',

    aiMatch: 'نسبة المطابقة بالذكاء الاصطناعي',

    experience: 'الخبرة',
    years: 'سنوات',

    educationFlexible: 'المؤهل التعليمي مرن',
    flexible: 'مرن',

    viewApply: 'عرض والتقديم',

    noJobs:
      'لا توجد وظائف مفتوحة تطابق خيارات البحث الحالية.',

    statuses: {
      open: 'مفتوحة',
      active: 'نشطة',
      closed: 'مغلقة',
      filled: 'تم شغلها',
    },

    jobTypes: {
      'Full-time': 'دوام كامل',
      'Part-time': 'دوام جزئي',
      Internship: 'تدريب',
      Remote: 'عن بُعد',
    },
  },
}

export default function Jobs() {
  const [jobs, setJobs] = useState([])
  const [recommendations, setRecommendations] = useState([])

  const [filters, setFilters] = useState({
    q: '',
    job_type: '',
    experience: '',
    education: '',
  })

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { language } = useLanguage()
  const text = jobsText[language]

  const recMap = useMemo(
    () =>
      Object.fromEntries(
        recommendations.map(recommendation => [
          recommendation.job_id,
          recommendation,
        ])
      ),
    [recommendations]
  )

  const load = async () => {
    setBusy(true)
    setError('')

    try {
      const params = {
        q: filters.q || undefined,

        job_type:
          filters.job_type || undefined,

        experience:
          filters.experience === ''
            ? undefined
            : Number(filters.experience),

        education:
          filters.education || undefined,
      }

      const [
        jobsResponse,
        recommendationsResponse,
      ] = await Promise.all([
        api.get('/jobs', { params }),
        api.get('/candidate/recommendations'),
      ])

      setJobs(jobsResponse.data)

      setRecommendations(
        recommendationsResponse.data
      )
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const translateStatus = status => {
    return text.statuses[status] || status
  }

  const translateJobType = type => {
    return text.jobTypes[type] || type
  }

  return (
    <>
      <PageHeader
        title={text.title}
        subtitle={text.subtitle}
      />

      <div className="search-row filter-row">
        <input
          placeholder={text.searchPlaceholder}
          value={filters.q}
          onChange={event =>
            setFilters({
              ...filters,
              q: event.target.value,
            })
          }
          onKeyDown={event => {
            if (event.key === 'Enter') {
              void load()
            }
          }}
        />

        <select
          value={filters.job_type}
          onChange={event =>
            setFilters({
              ...filters,
              job_type: event.target.value,
            })
          }
        >
          <option value="">
            {text.allJobTypes}
          </option>

          <option value="Full-time">
            {text.fullTime}
          </option>

          <option value="Part-time">
            {text.partTime}
          </option>

          <option value="Internship">
            {text.internship}
          </option>

          <option value="Remote">
            {text.remote}
          </option>
        </select>

        <input
          type="number"
          min="0"
          placeholder={
            text.experiencePlaceholder
          }
          value={filters.experience}
          onChange={event =>
            setFilters({
              ...filters,
              experience: event.target.value,
            })
          }
        />

        <input
          placeholder={
            text.educationPlaceholder
          }
          value={filters.education}
          onChange={event =>
            setFilters({
              ...filters,
              education: event.target.value,
            })
          }
        />

        <button
          className="btn primary"
          type="button"
          disabled={busy}
          onClick={() => void load()}
        >
          {text.filter}
        </button>
      </div>

      <Alert type="error">
        {error}
      </Alert>

      <div className="jobs-grid">
        {jobs.map(job => {
          const recommendation =
            recMap[job.job_id]

          return (
            <Card key={job.job_id}>
              <div className="job-top">
                <span
                  className={`status ${job.status}`}
                >
                  {translateStatus(job.status)}
                </span>

                <small>
                  {translateJobType(job.job_type)}
                </small>
              </div>

              <h2>
                {job.job_title}
              </h2>

              {recommendation && (
                <div>
                  <small className="muted">
                    {text.aiMatch}
                  </small>

                  <ScoreBar
                    value={
                      recommendation.match_percentage
                    }
                  />
                </div>
              )}

              <p>
                {job.job_description.slice(
                  0,
                  180
                )}

                {job.job_description.length >
                180
                  ? '…'
                  : ''}
              </p>

              <div className="chips">
                {(job.required_skills || '')
                  .split(',')
                  .filter(Boolean)
                  .slice(0, 5)
                  .map(skill => (
                    <span key={skill}>
                      {skill.trim()}
                    </span>
                  ))}
              </div>

              <div className="job-meta">
                <span>
                  {text.experience}:{' '}
                  {job.experience_required}{' '}
                  {text.years}
                </span>

                <span>
                  {job.education_requirement ||
                    text.educationFlexible}
                </span>

                <span>
                  {job.location ||
                    text.flexible}
                </span>
              </div>

              <Link
                className="btn primary full"
                to={`/jobs/${job.job_id}`}
              >
                {text.viewApply}
              </Link>
            </Card>
          )
        })}
      </div>

      {jobs.length === 0 &&
        !error &&
        !busy && (
          <Card>
            <p className="muted">
              {text.noJobs}
            </p>
          </Card>
        )}
    </>
  )
}
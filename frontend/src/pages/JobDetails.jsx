import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
} from '../components/UI'

const jobDetailsText = {
  en: {
    loading: 'Loading…',

    flexibleLocation: 'Flexible location',

    jobDetails: 'Job details',
    requiredSkills: 'Required skills',

    education: 'Education',
    experience: 'Experience',
    deadline: 'Deadline',

    notSpecified: 'Not specified',
    years: 'years',
    open: 'Open',

    applyNow: 'Apply now',

    uploadResume:
      'Upload a resume first for the best evaluation quality.',

    resume: 'Resume',

    coverLetter: 'Cover letter',
    coverPlaceholder: 'Optional',

    submit: 'Submit Application',
    submitting: 'Submitting…',

    jobTypes: {
      'Full-time': 'Full-time',
      'Part-time': 'Part-time',
      Internship: 'Internship',
      Remote: 'Remote',
    },
  },

  ar: {
    loading: 'جارٍ التحميل…',

    flexibleLocation: 'موقع مرن',

    jobDetails: 'تفاصيل الوظيفة',
    requiredSkills: 'المهارات المطلوبة',

    education: 'المؤهل التعليمي',
    experience: 'الخبرة',
    deadline: 'الموعد النهائي',

    notSpecified: 'غير محدد',
    years: 'سنوات',
    open: 'مفتوح',

    applyNow: 'التقديم الآن',

    uploadResume:
      'ارفع سيرتك الذاتية أولًا للحصول على أفضل جودة للتقييم.',

    resume: 'السيرة الذاتية',

    coverLetter: 'الرسالة التعريفية',
    coverPlaceholder: 'اختياري',

    submit: 'إرسال طلب التقديم',
    submitting: 'جارٍ إرسال الطلب…',

    jobTypes: {
      'Full-time': 'دوام كامل',
      'Part-time': 'دوام جزئي',
      Internship: 'تدريب',
      Remote: 'عن بُعد',
    },
  },
}

export default function JobDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [job, setJob] = useState(null)
  const [resumes, setResumes] = useState([])
  const [resumeId, setResumeId] = useState('')
  const [cover, setCover] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { language } = useLanguage()
  const text = jobDetailsText[language]

  useEffect(() => {
    Promise.all([
      api.get(`/jobs/${id}`),
      api.get('/resumes'),
    ])
      .then(([jobResponse, resumesResponse]) => {
        setJob(jobResponse.data)
        setResumes(resumesResponse.data)

        if (resumesResponse.data[0]) {
          setResumeId(
            resumesResponse.data[0].resume_id
          )
        }
      })
      .catch(error => {
        setError(errorMessage(error))
      })
  }, [id])

  const translateJobType = type => {
    return text.jobTypes[type] || type
  }

  const formatDeadline = deadline => {
    if (!deadline) {
      return text.open
    }

    const date = new Date(deadline)

    if (Number.isNaN(date.getTime())) {
      return deadline
    }

    return date.toLocaleDateString(
      language === 'ar'
        ? 'ar-BH'
        : 'en-US'
    )
  }

  const apply = async () => {
    setBusy(true)
    setError('')

    try {
      const { data } = await api.post(
        `/jobs/${id}/apply`,
        {
          resume_id: resumeId || null,
          cover_letter: cover || null,
        }
      )

      const questionsResponse = await api.get(
        `/jobs/${id}/questions`
      )

      if (questionsResponse.data.length) {
        navigate(
          `/applications/${data.application_id}/assessment?jobId=${id}`,
          {
            state: {
              questions:
                questionsResponse.data,

              jobTitle:
                job.job_title,

              jobId: id,
            },
          }
        )
      } else {
        navigate(
          '/candidate/applications'
        )
      }
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  if (!job) {
    return (
      <Alert type="error">
        {error || text.loading}
      </Alert>
    )
  }

  return (
    <>
      <PageHeader
        title={job.job_title}
        subtitle={`${translateJobType(
          job.job_type
        )} • ${
          job.location ||
          text.flexibleLocation
        }`}
      />

      <div className="two-col">
        <Card>
          <h2>
            {text.jobDetails}
          </h2>

          <p className="preline">
            {job.job_description}
          </p>

          <h3>
            {text.requiredSkills}
          </h3>

          <div className="chips">
            {(job.required_skills || '')
              .split(',')
              .filter(Boolean)
              .map(skill => (
                <span key={skill}>
                  {skill.trim()}
                </span>
              ))}
          </div>

          <div className="detail-grid">
            <div>
              <small>
                {text.education}
              </small>

              <strong>
                {job.education_requirement ||
                  text.notSpecified}
              </strong>
            </div>

            <div>
              <small>
                {text.experience}
              </small>

              <strong>
                {job.experience_required}{' '}
                {text.years}
              </strong>
            </div>

            <div>
              <small>
                {text.deadline}
              </small>

              <strong>
                {formatDeadline(
                  job.deadline
                )}
              </strong>
            </div>
          </div>
        </Card>

        <Card>
          <h2>
            {text.applyNow}
          </h2>

          <Alert type="error">
            {error}
          </Alert>

          {resumes.length === 0 ? (
            <Alert>
              {text.uploadResume}
            </Alert>
          ) : (
            <div className="flex flex-col gap-2 mb-4">
              <label className="text-sm font-medium text-gray-300">
                {text.resume}
              </label>
              <select
                className="w-full rounded-lg bg-[#18181b] border border-gray-700 p-3 text-sm text-gray-200 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={resumeId}
                onChange={event =>
                  setResumeId(
                    event.target.value
                  )
                }
              >
                {resumes.map(resume => (
                  <option
                    value={resume.resume_id}
                    key={resume.resume_id}
                  >
                    {resume.file_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-2 mb-6">
            <label className="text-sm font-medium text-gray-300">
              {text.coverLetter}
            </label>
            <textarea
              rows={4}
              value={cover}
              onChange={event =>
                setCover(
                  event.target.value
                )
              }
              placeholder={
                text.coverPlaceholder
              }
              className="w-full rounded-lg bg-[#18181b] border border-gray-700 p-3 text-sm text-gray-200 placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
            />
          </div>

          <button
            className="btn primary full"
            type="button"
            disabled={busy}
            onClick={apply}
          >
            {busy
              ? text.submitting
              : text.submit}
          </button>
        </Card>
      </div>
    </>
  )
}
import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
} from '../components/UI'

const blank = {
  nationality: '',
  education_level: '',
  major: '',
  years_of_experience: 0,
  skills: '',
  preferred_job_type: '',
}

const profileText = {
  en: {
    title: 'Candidate Profile',
    subtitle:
      'Keep your qualifications accurate for better matching.',

    nationality: 'Nationality',
    nationalityPlaceholder: 'e.g. Bahraini',

    education: 'Education level',
    educationPlaceholder: 'e.g. Bachelor',

    major: 'Major',
    majorPlaceholder: 'e.g. Computer Science',

    experience: 'Years of experience',

    preferredJobType: 'Preferred job type',
    select: 'Select',
    fullTime: 'Full-time',
    partTime: 'Part-time',
    internship: 'Internship',
    remote: 'Remote',

    skills: 'Skills',
    skillsPlaceholder:
      'Python, SQL, React, communication',

    save: 'Save Profile',
    saving: 'Saving…',
    saved: 'Profile saved successfully.',
  },

  ar: {
    title: 'الملف الشخصي للمرشح',
    subtitle:
      'حافظ على دقة مؤهلاتك للحصول على مطابقة وظيفية أفضل.',

    nationality: 'الجنسية',
    nationalityPlaceholder: 'مثال: بحريني',

    education: 'المستوى التعليمي',
    educationPlaceholder: 'مثال: بكالوريوس',

    major: 'التخصص',
    majorPlaceholder: 'مثال: علوم الحاسب',

    experience: 'سنوات الخبرة',

    preferredJobType: 'نوع الوظيفة المفضل',
    select: 'اختر',
    fullTime: 'دوام كامل',
    partTime: 'دوام جزئي',
    internship: 'تدريب',
    remote: 'عن بُعد',

    skills: 'المهارات',
    skillsPlaceholder:
      'Python, SQL, React, التواصل',

    save: 'حفظ الملف',
    saving: 'جارٍ الحفظ…',
    saved: 'تم حفظ الملف الشخصي بنجاح.',
  },
}

export default function CandidateProfile() {
  const [form, setForm] = useState(blank)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { language } = useLanguage()
  const text = profileText[language]

  useEffect(() => {
    api
      .get('/candidate/profile')
      .then(response => {
        setForm({
          ...blank,
          ...response.data,
        })
      })
      .catch(error => {
        setError(errorMessage(error))
      })
  }, [])

  const save = async event => {
    event.preventDefault()

    setBusy(true)
    setError('')
    setMsg('')

    try {
      await api.put('/candidate/profile', {
        ...form,
        years_of_experience: Number(
          form.years_of_experience
        ),
      })

      setMsg(text.saved)
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title={text.title}
        subtitle={text.subtitle}
      />

      <Card className="form-card">
        <Alert type="success">
          {msg}
        </Alert>

        <Alert type="error">
          {error}
        </Alert>

        <form
          className="grid-form"
          onSubmit={save}
        >
          <label>
            {text.nationality}

            <input
              value={form.nationality || ''}
              onChange={event =>
                setForm({
                  ...form,
                  nationality: event.target.value,
                })
              }
              placeholder={text.nationalityPlaceholder}
            />
          </label>

          <label>
            {text.education}

            <input
              value={form.education_level || ''}
              onChange={event =>
                setForm({
                  ...form,
                  education_level: event.target.value,
                })
              }
              placeholder={text.educationPlaceholder}
            />
          </label>

          <label>
            {text.major}

            <input
              value={form.major || ''}
              onChange={event =>
                setForm({
                  ...form,
                  major: event.target.value,
                })
              }
              placeholder={text.majorPlaceholder}
            />
          </label>

          <label>
            {text.experience}

            <input
              type="number"
              min="0"
              value={form.years_of_experience}
              onChange={event =>
                setForm({
                  ...form,
                  years_of_experience:
                    event.target.value,
                })
              }
            />
          </label>

          <label>
            {text.preferredJobType}

            <select
              value={form.preferred_job_type || ''}
              onChange={event =>
                setForm({
                  ...form,
                  preferred_job_type:
                    event.target.value,
                })
              }
            >
              <option value="">
                {text.select}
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
          </label>

          <label className="full-span">
            {text.skills}

            <textarea
              rows="5"
              value={form.skills || ''}
              onChange={event =>
                setForm({
                  ...form,
                  skills: event.target.value,
                })
              }
              placeholder={text.skillsPlaceholder}
            />
          </label>

          <div className="full-span">
            <button
              className="btn primary"
              disabled={busy}
            >
              {busy
                ? text.saving
                : text.save}
            </button>
          </div>
        </form>
      </Card>
    </>
  )
}
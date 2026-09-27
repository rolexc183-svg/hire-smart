import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
} from '../components/UI'

const blank = {
  company_name: '',
  company_industry: '',
  company_location: '',
  company_description: '',
}

const profileText = {
  en: {
    title: 'Company Profile',
    subtitle: 'Information shown with your job vacancies.',

    companyName: 'Company name',
    companyNamePlaceholder: 'Enter company name',

    industry: 'Industry',
    industryPlaceholder: 'e.g. Technology',

    location: 'Location',
    locationPlaceholder: 'e.g. Manama, Bahrain',

    description: 'Company description',
    descriptionPlaceholder:
      'Tell candidates about your company, culture, and work environment.',

    save: 'Save Profile',
    saving: 'Saving…',

    saved: 'Company profile saved.',
  },

  ar: {
    title: 'ملف الشركة',
    subtitle: 'المعلومات التي ستظهر مع الوظائف المنشورة.',

    companyName: 'اسم الشركة',
    companyNamePlaceholder: 'أدخل اسم الشركة',

    industry: 'مجال الشركة',
    industryPlaceholder: 'مثال: تقنية المعلومات',

    location: 'الموقع',
    locationPlaceholder: 'مثال: المنامة، البحرين',

    description: 'وصف الشركة',
    descriptionPlaceholder:
      'اكتب نبذة عن الشركة وثقافتها وبيئة العمل فيها.',

    save: 'حفظ الملف',
    saving: 'جارٍ الحفظ…',

    saved: 'تم حفظ ملف الشركة بنجاح.',
  },
}

export default function RecruiterProfile() {
  const [form, setForm] = useState(blank)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { language } = useLanguage()
  const text = profileText[language]

  useEffect(() => {
    api
      .get('/recruiter/profile')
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
      await api.put('/recruiter/profile', form)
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
            {text.companyName}

            <input
              required
              value={form.company_name || ''}
              onChange={event =>
                setForm({
                  ...form,
                  company_name: event.target.value,
                })
              }
              placeholder={text.companyNamePlaceholder}
            />
          </label>

          <label>
            {text.industry}

            <input
              value={form.company_industry || ''}
              onChange={event =>
                setForm({
                  ...form,
                  company_industry: event.target.value,
                })
              }
              placeholder={text.industryPlaceholder}
            />
          </label>

          <label>
            {text.location}

            <input
              value={form.company_location || ''}
              onChange={event =>
                setForm({
                  ...form,
                  company_location: event.target.value,
                })
              }
              placeholder={text.locationPlaceholder}
            />
          </label>

          <label className="full-span">
            {text.description}

            <textarea
              rows="6"
              value={form.company_description || ''}
              onChange={event =>
                setForm({
                  ...form,
                  company_description: event.target.value,
                })
              }
              placeholder={text.descriptionPlaceholder}
            />
          </label>

          <div className="full-span">
            <button
              className="btn primary"
              disabled={busy}
            >
              {busy ? text.saving : text.save}
            </button>
          </div>
        </form>
      </Card>
    </>
  )
}
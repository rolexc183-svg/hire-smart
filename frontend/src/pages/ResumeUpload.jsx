import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
} from '../components/UI'

const resumeText = {
  en: {
    title: 'Resume',
    subtitle:
      'Upload PDF or DOCX. Hire Smart extracts structured information for matching.',

    uploadTitle: 'Upload a resume',
    chooseFile: 'Choose PDF or DOCX',
    maxSize: 'Maximum 5 MB',

    uploadAnalyze: 'Upload & Analyze',
    uploading: 'Analyzing…',

    success: 'Resume parsed successfully.',
    skillsFound: 'Skills found',
    noneDetected: 'none detected',

    yourResumes: 'Your resumes',
    noResume: 'No resume uploaded yet.',

    skills: 'Skills',
    education: 'Education',
    experience: 'Experience',

    notDetected: 'Not detected',
  },

  ar: {
    title: 'السيرة الذاتية',
    subtitle:
      'ارفع ملف PDF أو DOCX وسيقوم Hire Smart باستخراج المعلومات المنظمة لاستخدامها في المطابقة الوظيفية.',

    uploadTitle: 'رفع السيرة الذاتية',
    chooseFile: 'اختر ملف PDF أو DOCX',
    maxSize: 'الحد الأقصى 5 ميجابايت',

    uploadAnalyze: 'رفع وتحليل',
    uploading: 'جارٍ التحليل…',

    success: 'تم تحليل السيرة الذاتية بنجاح.',
    skillsFound: 'المهارات المكتشفة',
    noneDetected: 'لم يتم اكتشاف مهارات',

    yourResumes: 'السير الذاتية الخاصة بك',
    noResume: 'لم يتم رفع أي سيرة ذاتية بعد.',

    skills: 'المهارات',
    education: 'التعليم',
    experience: 'الخبرة',

    notDetected: 'لم يتم اكتشافه',
  },
}

export default function ResumeUpload() {
  const [file, setFile] = useState(null)
  const [items, setItems] = useState([])
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { language } = useLanguage()
  const text = resumeText[language]

  const load = async () => {
    try {
      const response = await api.get('/resumes')
      setItems(response.data)
      setError('')
    } catch (error) {
      setError(errorMessage(error))
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const upload = async event => {
    event.preventDefault()

    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setError(language === 'ar' ? 'حجم الملف يتجاوز 5 ميجابايت.' : 'File exceeds the 5 MB limit.')
      return
    }

    setBusy(true)
    setError('')
    setMsg('')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const { data } = await api.post(
        '/resumes/upload',
        formData
      )

      setMsg(
        `${text.success} ${text.skillsFound}: ${
          data.parsed_skills || text.noneDetected
        }`
      )

      setFile(null)

      await load()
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

      <div className="two-col">
        <Card>
          <h2>
            {text.uploadTitle}
          </h2>

          <Alert type="success">
            {msg}
          </Alert>

          <Alert type="error">
            {error}
          </Alert>

          <form onSubmit={upload}>
            <label className="file-drop">
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={event =>
                  setFile(
                    event.target.files?.[0] || null
                  )
                }
              />

              <strong>
                {file
                  ? file.name
                  : text.chooseFile}
              </strong>

              <small>
                {text.maxSize}
              </small>
            </label>

            <button
              className="btn primary"
              disabled={!file || busy}
            >
              {busy
                ? text.uploading
                : text.uploadAnalyze}
            </button>
          </form>
        </Card>

        <Card>
          <h2>
            {text.yourResumes}
          </h2>

          {items.length === 0 ? (
            <p className="muted">
              {text.noResume}
            </p>
          ) : (
            items.map(item => (
              <div
                className="resume-item"
                key={item.resume_id}
              >
                <strong>
                  {item.file_name}
                </strong>

                <small>
                  {text.skills}:{' '}
                  {item.parsed_skills ||
                    text.notDetected}
                </small>

                <small>
                  {text.education}:{' '}
                  {item.parsed_education ||
                    text.notDetected}
                </small>

                <small>
                  {text.experience}:{' '}
                  {item.parsed_experience ||
                    text.notDetected}
                </small>
              </div>
            ))
          )}
        </Card>
      </div>
    </>
  )
}
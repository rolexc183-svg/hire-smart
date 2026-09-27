import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
} from '../components/UI'

const blank = {
  job_title: '',
  job_description: '',
  required_skills: '',
  education_requirement: 'Bachelor',
  experience_required: 0,
  job_type: 'Full-time',
  location: '',
  deadline: '',
}

const jobFormText = {
  en: {
    title: 'Post a Job',
    subtitle:
      'Define clear requirements so the AI score remains explainable.',

    jobTitle: 'Job title',
    jobTitlePlaceholder: 'e.g. Python Developer',

    jobType: 'Job type',

    jobTypes: {
      'Full-time': 'Full-time',
      'Part-time': 'Part-time',
      Internship: 'Internship',
      Remote: 'Remote',
    },

    description: 'Description',
    descriptionPlaceholder:
      'Describe the role, responsibilities, and expectations.',

    requiredSkills: 'Required skills',
    skillsPlaceholder: 'Python, SQL, FastAPI, Git',

    education: 'Education requirement',
    educationPlaceholder: 'e.g. Bachelor',

    experience: 'Experience required (years)',

    location: 'Location',
    locationPlaceholder: 'e.g. Manama, Bahrain',

    deadline: 'Deadline',

    assessmentTitle: 'Assessment questions',
    assessmentDescription:
      'Expected keywords help the prototype score text answers transparently.',

    questionPlaceholder: 'Question',
    keywordsPlaceholder:
      'Expected keywords: Python, teamwork',

    weightPlaceholder: 'Weight',

    addQuestion: '+ Add Question',

    publish: 'Publish Job',
    publishing: 'Publishing…',

    defaultQuestion:
      'Describe your experience relevant to this role.',
  },

  ar: {
    title: 'نشر وظيفة',
    subtitle:
      'حدد المتطلبات بوضوح حتى يبقى تقييم الذكاء الاصطناعي قابلًا للتفسير.',

    jobTitle: 'المسمى الوظيفي',
    jobTitlePlaceholder: 'مثال: مطور Python',

    jobType: 'نوع الوظيفة',

    jobTypes: {
      'Full-time': 'دوام كامل',
      'Part-time': 'دوام جزئي',
      Internship: 'تدريب',
      Remote: 'عن بُعد',
    },

    description: 'وصف الوظيفة',
    descriptionPlaceholder:
      'اكتب وصفًا للوظيفة والمسؤوليات والمتطلبات.',

    requiredSkills: 'المهارات المطلوبة',
    skillsPlaceholder: 'Python, SQL, FastAPI, Git',

    education: 'المؤهل التعليمي المطلوب',
    educationPlaceholder: 'مثال: بكالوريوس',

    experience: 'الخبرة المطلوبة (بالسنوات)',

    location: 'الموقع',
    locationPlaceholder: 'مثال: المنامة، البحرين',

    deadline: 'الموعد النهائي',

    assessmentTitle: 'أسئلة التقييم',
    assessmentDescription:
      'تساعد الكلمات المفتاحية المتوقعة النظام على تقييم الإجابات النصية بشكل واضح وقابل للتفسير.',

    questionPlaceholder: 'السؤال',
    keywordsPlaceholder:
      'الكلمات المتوقعة: Python، العمل الجماعي',

    weightPlaceholder: 'الوزن',

    addQuestion: '+ إضافة سؤال',

    publish: 'نشر الوظيفة',
    publishing: 'جارٍ النشر…',

    defaultQuestion:
      'صف خبرتك المتعلقة بهذه الوظيفة.',
  },
}

export default function JobForm() {
  const { language } = useLanguage()
  const text = jobFormText[language]

  const [form, setForm] = useState(blank)

  const [questions, setQuestions] = useState([
    {
      question_text:
        language === 'ar'
          ? jobFormText.ar.defaultQuestion
          : jobFormText.en.defaultQuestion,
      expected_keywords: '',
      weight: 1,
    },
  ])

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const navigate = useNavigate()

  const setQuestion = (index, key, value) => {
    setQuestions(
      questions.map((question, currentIndex) =>
        currentIndex === index
          ? {
              ...question,
              [key]: value,
            }
          : question
      )
    )
  }

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        question_text: '',
        expected_keywords: '',
        weight: 1,
      },
    ])
  }

  const submit = async event => {
    event.preventDefault()

    setBusy(true)
    setError('')

    try {
      await api.post('/recruiter/jobs', {
        ...form,

        experience_required: Number(
          form.experience_required
        ),

        deadline:
          form.deadline || null,

        assessment_questions: questions
          .filter(question =>
            question.question_text.trim()
          )
          .map(question => ({
            ...question,
            weight: Number(question.weight),
          })),
      })

      navigate('/recruiter/jobs')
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
        <Alert type="error">
          {error}
        </Alert>

        <form
          className="grid-form"
          onSubmit={submit}
        >
          <label>
            {text.jobTitle}

            <input
              required
              value={form.job_title}
              onChange={event =>
                setForm({
                  ...form,
                  job_title: event.target.value,
                })
              }
              placeholder={text.jobTitlePlaceholder}
            />
          </label>

          <label>
            {text.jobType}

            <select
              value={form.job_type}
              onChange={event =>
                setForm({
                  ...form,
                  job_type: event.target.value,
                })
              }
            >
              <option value="Full-time">
                {text.jobTypes['Full-time']}
              </option>

              <option value="Part-time">
                {text.jobTypes['Part-time']}
              </option>

              <option value="Internship">
                {text.jobTypes.Internship}
              </option>

              <option value="Remote">
                {text.jobTypes.Remote}
              </option>
            </select>
          </label>

          <label className="full-span">
            {text.description}

            <textarea
              rows="6"
              required
              value={form.job_description}
              onChange={event =>
                setForm({
                  ...form,
                  job_description: event.target.value,
                })
              }
              placeholder={text.descriptionPlaceholder}
            />
          </label>

          <label className="full-span">
            {text.requiredSkills}

            <input
              value={form.required_skills}
              onChange={event =>
                setForm({
                  ...form,
                  required_skills: event.target.value,
                })
              }
              placeholder={text.skillsPlaceholder}
            />
          </label>

          <label>
            {text.education}

            <input
              value={form.education_requirement}
              onChange={event =>
                setForm({
                  ...form,
                  education_requirement:
                    event.target.value,
                })
              }
              placeholder={text.educationPlaceholder}
            />
          </label>

          <label>
            {text.experience}

            <input
              type="number"
              min="0"
              value={form.experience_required}
              onChange={event =>
                setForm({
                  ...form,
                  experience_required:
                    event.target.value,
                })
              }
            />
          </label>

          <label>
            {text.location}

            <input
              value={form.location}
              onChange={event =>
                setForm({
                  ...form,
                  location: event.target.value,
                })
              }
              placeholder={text.locationPlaceholder}
            />
          </label>

          <label>
            {text.deadline}

            <input
              type="date"
              value={form.deadline}
              onChange={event =>
                setForm({
                  ...form,
                  deadline: event.target.value,
                })
              }
            />
          </label>

          <div className="full-span">
            <h3>
              {text.assessmentTitle}
            </h3>

            <p className="muted">
              {text.assessmentDescription}
            </p>

            {questions.map((question, index) => (
              <div
                className="question-builder"
                key={index}
              >
                <input
                  placeholder={text.questionPlaceholder}
                  value={question.question_text}
                  onChange={event =>
                    setQuestion(
                      index,
                      'question_text',
                      event.target.value
                    )
                  }
                />

                <input
                  placeholder={text.keywordsPlaceholder}
                  value={question.expected_keywords}
                  onChange={event =>
                    setQuestion(
                      index,
                      'expected_keywords',
                      event.target.value
                    )
                  }
                />

                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={question.weight}
                  title={text.weightPlaceholder}
                  onChange={event =>
                    setQuestion(
                      index,
                      'weight',
                      event.target.value
                    )
                  }
                />
              </div>
            ))}

            <button
              type="button"
              className="btn small ghost"
              onClick={addQuestion}
            >
              {text.addQuestion}
            </button>
          </div>

          <div className="full-span">
            <button
              className="btn primary"
              disabled={busy}
            >
              {busy
                ? text.publishing
                : text.publish}
            </button>
          </div>
        </form>
      </Card>
    </>
  )
}
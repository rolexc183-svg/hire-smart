import { useEffect, useState } from 'react'
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
} from '../components/UI'

const assessmentText = {
  en: {
    title: 'Assessment',
    subtitle: 'Complete the job assessment',

    loading: 'Loading assessment…',

    noQuestions:
      'No assessment questions are configured for this job.',

    answerPlaceholder:
      'Write your answer here…',

    answerRequired:
      'Please answer every question.',

    submit: 'Submit Assessment',
    submitting: 'Submitting…',
  },

  ar: {
    title: 'التقييم',
    subtitle: 'أكمل تقييم الوظيفة',

    loading: 'جارٍ تحميل التقييم…',

    noQuestions:
      'لا توجد أسئلة تقييم مضافة لهذه الوظيفة.',

    answerPlaceholder:
      'اكتب إجابتك هنا…',

    answerRequired:
      'يرجى الإجابة عن جميع الأسئلة.',

    submit: 'إرسال التقييم',
    submitting: 'جارٍ إرسال التقييم…',
  },
}

export default function Assessment() {
  const { applicationId } = useParams()
  const { state } = useLocation()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const { language } = useLanguage()
  const text = assessmentText[language]

  const [questions, setQuestions] = useState(
    state?.questions || []
  )

  const [answers, setAnswers] = useState({})
  const [error, setError] = useState('')

  const [loading, setLoading] = useState(
    !state?.questions?.length
  )

  const [busy, setBusy] = useState(false)

  const jobId =
    state?.jobId ||
    searchParams.get('jobId')

  useEffect(() => {
    if (questions.length || !jobId) {
      setLoading(false)
      return
    }

    api
      .get(`/jobs/${jobId}/questions`)
      .then(response => {
        setQuestions(response.data)
      })
      .catch(error => {
        setError(errorMessage(error))
      })
      .finally(() => {
        setLoading(false)
      })
  }, [jobId, questions.length])

  const updateAnswer = (
    questionId,
    value
  ) => {
    setAnswers(current => ({
      ...current,
      [questionId]: value,
    }))
  }

  const submit = async () => {
    setError('')

    if (loading || busy) {
      return
    }

    const hasMissingAnswer =
      questions.some(
        question =>
          !(
            answers[
              question.question_id
            ] || ''
          ).trim()
      )

    if (hasMissingAnswer) {
      setError(text.answerRequired)
      return
    }

    setBusy(true)

    try {
      await api.post(
        `/applications/${applicationId}/answers`,
        {
          answers: questions.map(
            question => ({
              question_id:
                question.question_id,

              answer_text:
                answers[
                  question.question_id
                ],
            })
          ),
        }
      )

      navigate(
        '/candidate/applications'
      )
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
        subtitle={
          state?.jobTitle ||
          text.subtitle
        }
      />

      <Card className="form-card">
        <Alert type="error">
          {error}
        </Alert>

        {loading ? (
          <p className="muted">
            {text.loading}
          </p>
        ) : questions.length === 0 ? (
          <p className="muted">
            {text.noQuestions}
          </p>
        ) : (
          questions.map(
            (question, index) => (
              <label
                className="assessment-q"
                key={question.question_id}
              >
                <span>
                  {index + 1}.{' '}
                  {question.question_text}
                </span>

                <textarea
                  rows="5"
                  value={
                    answers[
                      question.question_id
                    ] || ''
                  }
                  onChange={event =>
                    updateAnswer(
                      question.question_id,
                      event.target.value
                    )
                  }
                  placeholder={
                    text.answerPlaceholder
                  }
                />
              </label>
            )
          )
        )}

        <button
          className="btn primary"
          type="button"
          onClick={submit}
          disabled={
            loading ||
            busy ||
            questions.length === 0
          }
        >
          {busy
            ? text.submitting
            : text.submit}
        </button>
      </Card>
    </>
  )
}
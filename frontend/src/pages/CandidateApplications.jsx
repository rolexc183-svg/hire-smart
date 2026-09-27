import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
  ScoreBar,
} from '../components/UI'

const applicationsText = {
  en: {
    title: 'Applications',
    subtitle:
      'Track each application and view your explainable AI evaluation when available.',

    application: 'Application',
    status: 'Status',
    submitted: 'Submitted',
    aiScore: 'AI Score',
    rank: 'Rank',
    explanation: 'Explanation',

    pendingAssessment: 'Pending assessment',
    completeAssessment: 'Complete assessment',
    view: 'View',
    noApplications: 'No applications yet.',

    statuses: {
      pending: 'Pending',
      submitted: 'Submitted',
      shortlisted: 'Shortlisted',
      accepted: 'Accepted',
      rejected: 'Rejected',
      withdrawn: 'Withdrawn',
    },
  },

  ar: {
    title: 'الطلبات',
    subtitle:
      'تابع حالة كل طلب واطلع على تقييم الذكاء الاصطناعي القابل للتفسير عند توفره.',

    application: 'الطلب',
    status: 'الحالة',
    submitted: 'تاريخ التقديم',
    aiScore: 'نتيجة الذكاء الاصطناعي',
    rank: 'الترتيب',
    explanation: 'التفسير',

    pendingAssessment: 'بانتظار التقييم',
    completeAssessment: 'إكمال التقييم',
    view: 'عرض',
    noApplications: 'لا توجد طلبات حتى الآن.',

    statuses: {
      pending: 'قيد المراجعة',
      submitted: 'تم التقديم',
      shortlisted: 'القائمة المختصرة',
      accepted: 'مقبول',
      rejected: 'مرفوض',
      withdrawn: 'تم السحب',
    },
  },
}

export default function CandidateApplications() {
  const [apps, setApps] = useState([])
  const [evals, setEvals] = useState({})
  const [error, setError] = useState('')

  const { language } = useLanguage()
  const text = applicationsText[language]

  useEffect(() => {
    api
      .get('/candidate/applications')
      .then(async response => {
        setApps(response.data)

        const pairs = await Promise.all(
          response.data.map(async application => {
            try {
              const evaluation = await api.get(
                `/applications/${application.application_id}/evaluation`
              )

              return [
                application.application_id,
                evaluation.data,
              ]
            } catch {
              return [
                application.application_id,
                null,
              ]
            }
          })
        )

        setEvals(
          Object.fromEntries(pairs)
        )
      })
      .catch(error => {
        setError(errorMessage(error))
      })
  }, [])

  const translateStatus = status => {
    return text.statuses[status] || status
  }

  const formatDate = date => {
    return new Date(date).toLocaleDateString(
      language === 'ar'
        ? 'ar-BH'
        : 'en-US'
    )
  }

  return (
    <>
      <PageHeader
        title={text.title}
        subtitle={text.subtitle}
      />

      <Alert type="error">
        {error}
      </Alert>

      <Card>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>
                  {text.application}
                </th>

                <th>
                  {text.status}
                </th>

                <th>
                  {text.submitted}
                </th>

                <th>
                  {text.aiScore}
                </th>

                <th>
                  {text.rank}
                </th>

                <th>
                  {text.explanation}
                </th>
              </tr>
            </thead>

            <tbody>
              {apps.map(application => {
                const evaluation =
                  evals[application.application_id]

                let explanation = null

                if (evaluation) {
                  try {
                    explanation = JSON.parse(
                      evaluation.score_explanation
                    )
                  } catch {
                    explanation =
                      evaluation.score_explanation
                  }
                }

                return (
                  <tr
                    key={application.application_id}
                  >
                    <td>
                      <strong>
                        {application.job_title}
                      </strong>

                      <small>
                        {application.application_id.slice(
                          0,
                          8
                        )}
                        …
                      </small>
                    </td>

                    <td>
                      <span
                        className={`status ${application.application_status}`}
                      >
                        {translateStatus(
                          application.application_status
                        )}
                      </span>
                    </td>

                    <td>
                      {formatDate(
                        application.submitted_at
                      )}
                    </td>

                    <td>
                      {evaluation ? (
                        <ScoreBar
                          value={
                            evaluation.overall_score
                          }
                        />
                      ) : (
                        <span className="muted">
                          {text.pendingAssessment}
                        </span>
                      )}
                    </td>

                    <td>
                      {evaluation?.ranking_position ||
                        '—'}
                    </td>

                    <td>
                      {evaluation ? (
                        <details>
                          <summary>
                            {text.view}
                          </summary>

                          <pre className="explain compact">
                            {typeof explanation ===
                            'string'
                              ? explanation
                              : JSON.stringify(
                                  explanation,
                                  null,
                                  2
                                )}
                          </pre>
                        </details>
                      ) : (
                        <Link
                          className="btn small primary"
                          to={`/applications/${application.application_id}/assessment?jobId=${application.job_id}`}
                        >
                          {text.completeAssessment}
                        </Link>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {apps.length === 0 && (
          <p className="muted">
            {text.noApplications}
          </p>
        )}
      </Card>
    </>
  )
}
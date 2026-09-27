import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
  ScoreBar,
} from '../components/UI'

const rankingText = {
  en: {
    title: 'AI Candidate Ranking',
    subtitle:
      'Candidates remain anonymous until shortlisted or accepted.',

    overall: 'Overall',

    profile: 'Job-relevant profile',
    educationMissing: 'Education not provided',
    experience: 'years experience',

    skills: 'Skills',
    experienceScore: 'Experience',
    education: 'Education',
    assessment: 'Assessment',
    resumeQuality: 'Resume quality',

    explanation: 'Score explanation',

    shortlist: 'Shortlist',
    accept: 'Accept',
    reject: 'Reject',
    revealIdentity: 'Reveal identity',

    noPhone: 'No phone',
    nationalityMissing: 'Nationality not provided',

    noApplications: 'No evaluated applications yet.',

    statuses: {
      pending: 'Pending',
      submitted: 'Submitted',
      shortlisted: 'Shortlisted',
      accepted: 'Accepted',
      rejected: 'Rejected',
    },
  },

  ar: {
    title: 'ترتيب المرشحين بالذكاء الاصطناعي',
    subtitle:
      'تبقى هوية المرشحين مخفية حتى يتم إدراجهم في القائمة المختصرة أو قبولهم.',

    overall: 'النتيجة الإجمالية',

    profile: 'الملف المرتبط بالوظيفة',
    educationMissing: 'لم يتم إدخال المؤهل التعليمي',
    experience: 'سنوات خبرة',

    skills: 'المهارات',
    experienceScore: 'الخبرة',
    education: 'التعليم',
    assessment: 'التقييم',
    resumeQuality: 'جودة السيرة الذاتية',

    explanation: 'تفسير النتيجة',

    shortlist: 'إضافة للقائمة المختصرة',
    accept: 'قبول',
    reject: 'رفض',
    revealIdentity: 'إظهار الهوية',

    noPhone: 'لا يوجد رقم هاتف',
    nationalityMissing: 'لم يتم إدخال الجنسية',

    noApplications: 'لا توجد طلبات تم تقييمها حتى الآن.',

    statuses: {
      pending: 'قيد المراجعة',
      submitted: 'تم التقديم',
      shortlisted: 'القائمة المختصرة',
      accepted: 'مقبول',
      rejected: 'مرفوض',
    },
  },
}

export default function Ranking() {
  const { jobId } = useParams()

  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [identity, setIdentity] = useState({})

  const { language } = useLanguage()
  const text = rankingText[language]

  const load = async () => {
    try {
      const response = await api.get(
        `/recruiter/jobs/${jobId}/ranking`
      )

      setRows(response.data)
      setError('')
    } catch (error) {
      setError(errorMessage(error))
    }
  }

  useEffect(() => {
    void load()
  }, [jobId])

  const update = async (application, status) => {
    try {
      await api.patch(
        `/recruiter/applications/${application.application_id}/status`,
        { status }
      )
      if (status !== 'shortlisted' && status !== 'accepted') {
        setIdentity(current => {
          const next = { ...current }
          delete next[application.application_id]
          return next
        })
      }

      await load()
    } catch (error) {
      setError(errorMessage(error))
    }
  }

  const reveal = async application => {
    try {
      const { data } = await api.get(
        `/recruiter/applications/${application.application_id}/identity`
      )

      setIdentity(current => ({
        ...current,
        [application.application_id]: data,
      }))
    } catch (error) {
      setError(errorMessage(error))
    }
  }

  const translateStatus = status => {
    return text.statuses[status] || status
  }

  const experienceText = years => {
    const value = Number(years || 0)

    if (language === 'ar') {
      return `${value} ${text.experience}`
    }

    return `${value} ${text.experience}`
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

      {rows.map(row => (
        <Card
          className="ranking-card"
          key={row.application_id}
        >
          <div className="ranking-head">
            <div className="rank-badge">
              #{row.ranking_position || '—'}
            </div>

            <div>
              <h2>
                {row.candidate_code}
              </h2>

              <span
                className={`status ${row.status}`}
              >
                {translateStatus(row.status)}
              </span>
            </div>

            <div className="overall">
              <small>
                {text.overall}
              </small>

              <strong>
                {Number(
                  row.overall_score || 0
                ).toFixed(1)}
                %
              </strong>
            </div>
          </div>

          <div className="anonymous-profile">
            <strong>
              {text.profile}
            </strong>

            <span>
              {row.candidate_profile?.education_level ||
                text.educationMissing}

              {row.candidate_profile?.major
                ? ` • ${row.candidate_profile.major}`
                : ''}
            </span>

            <span>
              {experienceText(
                row.candidate_profile?.years_of_experience
              )}
            </span>

            <div className="chips">
              {(row.candidate_profile?.skills || '')
                .split(',')
                .filter(Boolean)
                .slice(0, 8)
                .map(skill => (
                  <span key={skill}>
                    {skill.trim()}
                  </span>
                ))}
            </div>
          </div>

          <div className="score-grid">
            <div>
              <span>
                {text.skills}
              </span>

              <ScoreBar
                value={row.skills_match_score || 0}
              />
            </div>

            <div>
              <span>
                {text.experienceScore}
              </span>

              <ScoreBar
                value={row.experience_score || 0}
              />
            </div>

            <div>
              <span>
                {text.education}
              </span>

              <ScoreBar
                value={row.education_score || 0}
              />
            </div>

            <div>
              <span>
                {text.assessment}
              </span>

              <ScoreBar
                value={row.assessment_score || 0}
              />
            </div>

            <div>
              <span>
                {text.resumeQuality}
              </span>

              <ScoreBar
                value={row.resume_quality_score || 0}
              />
            </div>
          </div>

          <details>
            <summary>
              {text.explanation}
            </summary>

            <pre className="explain">
              {JSON.stringify(
                row.score_explanation,
                null,
                2
              )}
            </pre>
          </details>

          <div className="actions">
            <button
              className="btn small"
              type="button"
              onClick={() =>
                update(row, 'shortlisted')
              }
            >
              {text.shortlist}
            </button>

            <button
              className="btn small ghost"
              type="button"
              onClick={() =>
                update(row, 'accepted')
              }
            >
              {text.accept}
            </button>

            <button
              className="btn small danger"
              type="button"
              onClick={() =>
                update(row, 'rejected')
              }
            >
              {text.reject}
            </button>

            {['shortlisted', 'accepted'].includes(
              row.status
            ) && (
              <button
                className="btn small ghost"
                type="button"
                onClick={() => reveal(row)}
              >
                {text.revealIdentity}
              </button>
            )}
          </div>

          {identity[row.application_id] && (
            <div className="identity-box">
              <strong>
                {
                  identity[row.application_id]
                    .full_name
                }
              </strong>

              <span>
                {
                  identity[row.application_id]
                    .email
                }
              </span>

              <span>
                {identity[row.application_id]
                  .phone_number ||
                  text.noPhone}
              </span>

              <span>
                {identity[row.application_id]
                  .nationality ||
                  text.nationalityMissing}
              </span>
            </div>
          )}
        </Card>
      ))}

      {rows.length === 0 && (
        <Card>
          <p className="muted">
            {text.noApplications}
          </p>
        </Card>
      )}
    </>
  )
}
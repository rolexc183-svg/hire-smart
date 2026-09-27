import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
} from '../components/UI'

const notificationsText = {
  en: {
    title: 'Notifications',
    subtitle:
      'Application updates and system messages.',

    noNotifications:
      'No notifications yet.',

    statuses: {
      pending: 'Pending',
      submitted: 'Submitted',
      shortlisted: 'Shortlisted',
      accepted: 'Accepted',
      rejected: 'Rejected',
    },
  },

  ar: {
    title: 'الإشعارات',
    subtitle:
      'تحديثات طلبات التوظيف ورسائل النظام.',

    noNotifications:
      'لا توجد إشعارات حتى الآن.',

    statuses: {
      pending: 'قيد المراجعة',
      submitted: 'تم التقديم',
      shortlisted: 'القائمة المختصرة',
      accepted: 'مقبول',
      rejected: 'مرفوض',
    },
  },
}

export default function Notifications() {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  const { language } = useLanguage()
  const text = notificationsText[language]

  const load = async () => {
    try {
      const response = await api.get('/notifications')

      setItems(response.data)
      setError('')
    } catch (error) {
      setError(errorMessage(error))
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const read = async notification => {
    if (notification.is_read) {
      return
    }

    try {
      await api.patch(
        `/notifications/${notification.notification_id}/read`
      )

      await load()
    } catch (error) {
      setError(errorMessage(error))
    }
  }

  const formatDate = date => {
    return new Date(date).toLocaleString(
      language === 'ar'
        ? 'ar-BH'
        : 'en-US'
    )
  }

  const translateTitle = title => {
    if (language !== 'ar') {
      return title
    }

    const titles = {
      'Application submitted':
        'تم إرسال طلب التقديم',

      'Application status updated':
        'تم تحديث حالة الطلب',

      'Application update':
        'تحديث على طلب التقديم',

      'New application':
        'طلب توظيف جديد',

      'Candidate shortlisted':
        'تمت إضافة المرشح للقائمة المختصرة',

      'Candidate accepted':
        'تم قبول المرشح',

      'Candidate rejected':
        'تم رفض المرشح',
    }

    return titles[title] || title
  }

  const translateMessage = message => {
    if (
      language !== 'ar' ||
      !message
    ) {
      return message
    }

    let translated = message

    translated = translated.replace(
      /Application submitted/gi,
      'تم إرسال طلب التقديم'
    )

    translated = translated.replace(
      /Application status updated/gi,
      'تم تحديث حالة الطلب'
    )

    translated = translated.replace(
      /\bshortlisted\b/gi,
      text.statuses.shortlisted
    )

    translated = translated.replace(
      /\baccepted\b/gi,
      text.statuses.accepted
    )

    translated = translated.replace(
      /\brejected\b/gi,
      text.statuses.rejected
    )

    translated = translated.replace(
      /\bpending\b/gi,
      text.statuses.pending
    )

    translated = translated.replace(
      /\bsubmitted\b/gi,
      text.statuses.submitted
    )

    return translated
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
        {items.map(notification => (
          <button
            key={notification.notification_id}
            type="button"
            className={`notification ${
              notification.is_read
                ? 'read'
                : ''
            }`}
            onClick={() =>
              read(notification)
            }
          >
            <div>
              <strong>
                {translateTitle(
                  notification.notification_title
                )}
              </strong>

              <p>
                {translateMessage(
                  notification.notification_message
                )}
              </p>

              <small>
                {formatDate(
                  notification.created_at
                )}
              </small>
            </div>

            {!notification.is_read && (
              <i />
            )}
          </button>
        ))}

        {items.length === 0 && (
          <p className="muted">
            {text.noNotifications}
          </p>
        )}
      </Card>
    </>
  )
}
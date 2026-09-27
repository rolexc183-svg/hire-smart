import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api'
import { useLanguage } from '../LanguageContext'
import {
  Alert,
  Card,
  PageHeader,
  Stat,
} from '../components/UI'

const adminText = {
  en: {
    title: 'Admin Dashboard',
    subtitle: 'Manage accounts and system access.',

    users: 'Users',
    candidates: 'Candidates',
    recruiters: 'Recruiters',
    activeAccounts: 'Active Accounts',

    name: 'Name',
    email: 'Email',
    role: 'Role',
    status: 'Status',
    action: 'Action',

    activate: 'Activate',
    deactivate: 'Deactivate',

    roles: {
      candidate: 'Candidate',
      recruiter: 'Recruiter',
      admin: 'Administrator',
    },

    statuses: {
      active: 'Active',
      inactive: 'Inactive',
    },
  },

  ar: {
    title: 'لوحة تحكم المسؤول',
    subtitle: 'إدارة الحسابات وصلاحيات الوصول إلى النظام.',

    users: 'المستخدمون',
    candidates: 'المرشحون',
    recruiters: 'مسؤولو التوظيف',
    activeAccounts: 'الحسابات النشطة',

    name: 'الاسم',
    email: 'البريد الإلكتروني',
    role: 'الدور',
    status: 'الحالة',
    action: 'الإجراء',

    activate: 'تفعيل',
    deactivate: 'تعطيل',

    roles: {
      candidate: 'مرشح',
      recruiter: 'مسؤول توظيف',
      admin: 'مسؤول النظام',
    },

    statuses: {
      active: 'نشط',
      inactive: 'غير نشط',
    },
  },
}

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')

  const { language } = useLanguage()
  const text = adminText[language]

  const load = () =>
    api
      .get('/admin/users')
      .then(response => {
        setUsers(response.data)
      })
      .catch(error => {
        setError(errorMessage(error))
      })

  useEffect(() => {
    void load()
  }, [])

  const toggle = async user => {
    try {
      await api.patch(
        `/admin/users/${user.user_id}/status`,
        {
          account_status:
            user.account_status === 'active'
              ? 'inactive'
              : 'active',
        }
      )

      void load()
    } catch (error) {
      setError(errorMessage(error))
    }
  }

  const translateRole = role => {
    return text.roles[role] || role
  }

  const translateStatus = status => {
    return text.statuses[status] || status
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

      <div className="stats-grid">
        <Stat
          label={text.users}
          value={users.length}
        />

        <Stat
          label={text.candidates}
          value={
            users.filter(
              user => user.role === 'candidate'
            ).length
          }
        />

        <Stat
          label={text.recruiters}
          value={
            users.filter(
              user => user.role === 'recruiter'
            ).length
          }
        />

        <Stat
          label={text.activeAccounts}
          value={
            users.filter(
              user => user.account_status === 'active'
            ).length
          }
        />
      </div>

      <Card>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{text.name}</th>
                <th>{text.email}</th>
                <th>{text.role}</th>
                <th>{text.status}</th>
                <th>{text.action}</th>
              </tr>
            </thead>

            <tbody>
              {users.map(user => (
                <tr key={user.user_id}>
                  <td>
                    {user.full_name}
                  </td>

                  <td>
                    {user.email}
                  </td>

                  <td>
                    {translateRole(user.role)}
                  </td>

                  <td>
                    <span
                      className={`status ${user.account_status}`}
                    >
                      {translateStatus(
                        user.account_status
                      )}
                    </span>
                  </td>

                  <td>
                    <button
                      className="btn small ghost"
                      disabled={user.role === 'admin'}
                      onClick={() => toggle(user)}
                    >
                      {user.account_status === 'active'
                        ? text.deactivate
                        : text.activate}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
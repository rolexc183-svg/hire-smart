from datetime import date, timedelta
from io import BytesIO
from docx import Document
from .conftest import auth_header
from app.services.evaluator import effective_experience, resume_quality


def register(client, name, email, role):
    r = client.post('/auth/register', json={
        'full_name': name, 'email': email, 'password': 'StrongPass123!', 'role': role
    })
    assert r.status_code == 201, r.text
    return r.json()['access_token'], r.json()['user']


def test_job_filters_cover_experience_and_education(client):
    recruiter_token, _ = register(client, 'Filter Recruiter', 'filter-recruiter@example.com', 'recruiter')
    candidate_token, _ = register(client, 'Filter Candidate', 'filter-candidate@example.com', 'candidate')
    client.put('/recruiter/profile', headers=auth_header(recruiter_token), json={'company_name': 'Filter Co'})
    base = {
        'job_description': 'A sufficiently detailed job description for filtering tests.',
        'required_skills': 'Python, SQL',
        'job_type': 'Full-time',
        'location': 'Bahrain',
        'deadline': str(date.today() + timedelta(days=30)),
        'assessment_questions': [],
    }
    junior = client.post('/recruiter/jobs', headers=auth_header(recruiter_token), json={
        **base, 'job_title': 'Junior Analyst', 'education_requirement': 'Bachelor', 'experience_required': 1
    }).json()
    client.post('/recruiter/jobs', headers=auth_header(recruiter_token), json={
        **base, 'job_title': 'Senior Analyst', 'education_requirement': 'Master', 'experience_required': 5
    })

    r = client.get('/jobs', headers=auth_header(candidate_token), params={'experience': 2, 'education': 'Bachelor'})
    assert r.status_code == 200
    ids = {j['job_id'] for j in r.json()}
    assert junior['job_id'] in ids
    assert all(j['experience_required'] <= 2 for j in r.json())

    # A higher education level should still match jobs requiring a lower level.
    higher = client.get('/jobs', headers=auth_header(candidate_token), params={'experience': 6, 'education': 'Master'})
    assert higher.status_code == 200
    assert junior['job_id'] in {j['job_id'] for j in higher.json()}


def test_no_question_answer_endpoint_persists_evaluation(client):
    recruiter_token, _ = register(client, 'NoQ Recruiter', 'noq-recruiter@example.com', 'recruiter')
    candidate_token, _ = register(client, 'NoQ Candidate', 'noq-candidate@example.com', 'candidate')
    client.put('/recruiter/profile', headers=auth_header(recruiter_token), json={'company_name': 'NoQ Co'})
    job = client.post('/recruiter/jobs', headers=auth_header(recruiter_token), json={
        'job_title': 'Support Specialist',
        'job_description': 'Provide technical support and communicate clearly with users.',
        'required_skills': 'communication',
        'education_requirement': 'Diploma',
        'experience_required': 0,
        'job_type': 'Full-time',
        'assessment_questions': [],
    }).json()
    app = client.post(f"/jobs/{job['job_id']}/apply", headers=auth_header(candidate_token), json={}).json()
    # Calling the answer endpoint on a no-question job should still leave a persisted evaluation.
    r = client.post(f"/applications/{app['application_id']}/answers", headers=auth_header(candidate_token), json={'answers': []})
    assert r.status_code == 200
    stored = client.get(f"/applications/{app['application_id']}/evaluation", headers=auth_header(candidate_token))
    assert stored.status_code == 200
    assert stored.json()['application_id'] == app['application_id']


def test_parsed_experience_fallback_and_resume_quality_ignores_contact_identity():
    assert effective_experience(0, '3 years') == 3
    assert effective_experience(2, '7 years') == 2
    text_without_email = (
        'Professional Summary\nSkills: Python SQL\nEducation: Bachelor\nExperience: 2 years\n'
        'Projects: Built web applications and dashboards. ' * 12
    )
    assert resume_quality(text_without_email) == 100.0


def test_admin_endpoint_cannot_deactivate_admin(client):
    admin_login = client.post('/auth/login', json={'email': 'admin@test.com', 'password': 'Admin123!'})
    assert admin_login.status_code == 200
    token = admin_login.json()['access_token']
    me = admin_login.json()['user']
    r = client.patch(f"/admin/users/{me['user_id']}/status", headers=auth_header(token), json={'account_status': 'inactive'})
    assert r.status_code == 400

from io import BytesIO
from datetime import date, timedelta
import fitz
from .conftest import auth_header


def register(client, name, email, role):
    r = client.post('/auth/register', json={
        'full_name': name, 'email': email, 'password': 'StrongPass123!', 'role': role
    })
    assert r.status_code == 201, r.text
    return r.json()['access_token'], r.json()['user']


def test_root_health_and_auth_errors(client):
    assert client.get('/').json()['message'] == 'Hire Smart API is running'
    assert client.get('/health').json() == {'status': 'ok'}
    assert client.get('/auth/me').status_code == 401
    bad = client.post('/auth/login', json={'email': 'nobody@example.com', 'password': 'WrongPassword123!'})
    assert bad.status_code == 401
    invalid_role = client.post('/auth/register', json={
        'full_name': 'Invalid Role', 'email': 'invalid-role@example.com', 'password': 'StrongPass123!', 'role': 'admin'
    })
    assert invalid_role.status_code == 400


def test_duplicate_registration_and_inactive_login(client):
    token, user = register(client, 'Dup User', 'dup@example.com', 'candidate')
    dup = client.post('/auth/register', json={
        'full_name': 'Dup User', 'email': 'dup@example.com', 'password': 'StrongPass123!', 'role': 'candidate'
    })
    assert dup.status_code == 409

    # Admin created by lifespan can manage account status.
    admin_login = client.post('/auth/login', json={'email': 'admin@test.com', 'password': 'Admin123!'})
    assert admin_login.status_code == 200, admin_login.text
    admin_token = admin_login.json()['access_token']
    users = client.get('/admin/users', headers=auth_header(admin_token))
    assert users.status_code == 200
    target = next(u for u in users.json() if u['email'] == 'dup@example.com')
    off = client.patch(f"/admin/users/{target['user_id']}/status", headers=auth_header(admin_token), json={'account_status': 'inactive'})
    assert off.status_code == 200 and off.json()['account_status'] == 'inactive'
    blocked = client.post('/auth/login', json={'email': 'dup@example.com', 'password': 'StrongPass123!'})
    assert blocked.status_code == 403
    on = client.patch(f"/admin/users/{target['user_id']}/status", headers=auth_header(admin_token), json={'account_status': 'active'})
    assert on.status_code == 200


def test_job_filters_updates_and_expiration(client):
    recruiter_token, _ = register(client, 'Recruiter Extra', 'recruiter-extra@example.com', 'recruiter')
    candidate_token, _ = register(client, 'Candidate Extra', 'candidate-extra@example.com', 'candidate')
    client.put('/recruiter/profile', headers=auth_header(recruiter_token), json={
        'company_name': 'Extra Co', 'company_industry': 'Tech', 'company_location': 'Manama', 'company_description': 'Test'
    })
    payload = {
        'job_title': 'Data Analyst',
        'job_description': 'Analyze datasets and create dashboards for business decisions.',
        'required_skills': 'SQL, Excel, Power BI',
        'education_requirement': 'Bachelor',
        'experience_required': 1,
        'job_type': 'Full-time',
        'location': 'Manama',
        'deadline': str(date.today() + timedelta(days=20)),
        'assessment_questions': []
    }
    created = client.post('/recruiter/jobs', headers=auth_header(recruiter_token), json=payload)
    assert created.status_code == 201, created.text
    job = created.json(); jid = job['job_id']

    listing = client.get('/jobs', headers=auth_header(candidate_token), params={'q': 'SQL', 'job_type': 'Full-time', 'location': 'Manama'})
    assert listing.status_code == 200
    assert any(j['job_id'] == jid for j in listing.json())

    update = client.put(f'/recruiter/jobs/{jid}', headers=auth_header(recruiter_token), json={'status': 'closed'})
    assert update.status_code == 200 and update.json()['status'] == 'closed'
    listing2 = client.get('/jobs', headers=auth_header(candidate_token))
    assert all(j['job_id'] != jid for j in listing2.json())

    invalid_status = client.put(f'/recruiter/jobs/{jid}', headers=auth_header(recruiter_token), json={'status': 'strange'})
    assert invalid_status.status_code == 400
    past = client.post('/recruiter/jobs', headers=auth_header(recruiter_token), json={**payload, 'job_title':'Past Job', 'deadline': str(date.today()-timedelta(days=1))})
    assert past.status_code == 400


def test_pdf_resume_and_notification_mark_read(client):
    token, _ = register(client, 'PDF Candidate', 'pdfcandidate@example.com', 'candidate')
    client.put('/candidate/profile', headers=auth_header(token), json={
        'nationality':'Bahrain','education_level':'Bachelor','major':'IT','years_of_experience':1,'skills':'Python, SQL','preferred_job_type':'Full-time'
    })
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((72,72), 'Skills: Python SQL Git\nEducation: Bachelor IT\nExperience: 1 year\nEmail: pdfcandidate@example.com')
    data = doc.tobytes(); doc.close()
    r = client.post('/resumes/upload', headers=auth_header(token), files={'file':('cv.pdf', data, 'application/pdf')})
    assert r.status_code == 201, r.text
    assert 'python' in r.json()['parsed_skills'].lower()

    notes = client.get('/notifications', headers=auth_header(token))
    assert notes.status_code == 200
    # no note is required just for resume upload; exercise empty notification list safely
    if notes.json():
        nid = notes.json()[0]['notification_id']
        mark = client.patch(f'/notifications/{nid}/read', headers=auth_header(token))
        assert mark.status_code == 200 and mark.json()['is_read'] is True

    bad_type = client.post('/resumes/upload', headers=auth_header(token), files={'file':('cv.txt', b'hello', 'text/plain')})
    assert bad_type.status_code == 400

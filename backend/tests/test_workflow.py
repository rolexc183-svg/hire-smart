from io import BytesIO
from docx import Document
from .conftest import auth_header


def register(client, name, email, role):
    r = client.post('/auth/register', json={
        'full_name': name,
        'email': email,
        'password': 'StrongPass123!',
        'phone_number': '+97300000000',
        'role': role,
    })
    assert r.status_code == 201, r.text
    return r.json()['access_token']


def make_docx_bytes():
    doc = Document()
    doc.add_heading('Professional Resume', 0)
    doc.add_paragraph('Email: candidate@example.com')
    doc.add_heading('Skills', level=1)
    doc.add_paragraph('Python, SQL, React, Git, FastAPI')
    doc.add_heading('Education', level=1)
    doc.add_paragraph('Bachelor of Information Technology')
    doc.add_heading('Experience', level=1)
    doc.add_paragraph('2 years software development experience')
    doc.add_paragraph('Built web applications and APIs using Python, SQL, React and FastAPI. ' * 8)
    stream = BytesIO()
    doc.save(stream)
    return stream.getvalue()


def test_complete_candidate_recruiter_flow(client):
    candidate_token = register(client, 'Candidate One', 'candidate1@example.com', 'candidate')
    recruiter_token = register(client, 'Recruiter One', 'recruiter1@example.com', 'recruiter')

    r = client.put('/candidate/profile', headers=auth_header(candidate_token), json={
        'nationality': 'Bahrain',
        'education_level': 'Bachelor of Information Technology',
        'major': 'Information Technology',
        'years_of_experience': 2,
        'skills': 'Python, SQL, React, Git, FastAPI',
        'preferred_job_type': 'Full-time',
    })
    assert r.status_code == 200

    r = client.put('/recruiter/profile', headers=auth_header(recruiter_token), json={
        'company_name': 'Smart Tech',
        'company_industry': 'Technology',
        'company_location': 'Bahrain',
        'company_description': 'Technology company',
    })
    assert r.status_code == 200

    job_payload = {
        'job_title': 'Python Developer',
        'job_description': 'Build and maintain web APIs and recruitment platform services.',
        'required_skills': 'Python, SQL, FastAPI, Git',
        'education_requirement': 'Bachelor',
        'experience_required': 2,
        'job_type': 'Full-time',
        'location': 'Bahrain',
        'assessment_questions': [
            {
                'question_text': 'Describe your experience building Python APIs.',
                'expected_keywords': 'Python, API, FastAPI',
                'weight': 1.0,
            },
            {
                'question_text': 'How do you work with SQL databases?',
                'expected_keywords': 'SQL, database',
                'weight': 1.0,
            },
        ],
    }
    r = client.post('/recruiter/jobs', headers=auth_header(recruiter_token), json=job_payload)
    assert r.status_code == 201, r.text
    job_id = r.json()['job_id']

    data = make_docx_bytes()
    r = client.post('/resumes/upload', headers=auth_header(candidate_token), files={
        'file': ('candidate.docx', data, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    })
    assert r.status_code == 201, r.text
    resume = r.json()
    assert 'python' in resume['parsed_skills'].lower()
    resume_id = resume['resume_id']

    r = client.post(f'/jobs/{job_id}/apply', headers=auth_header(candidate_token), json={
        'resume_id': resume_id,
        'cover_letter': 'I am interested in this position.',
    })
    assert r.status_code == 201, r.text
    app_id = r.json()['application_id']

    # Duplicate applications are blocked.
    dup = client.post(f'/jobs/{job_id}/apply', headers=auth_header(candidate_token), json={'resume_id': resume_id})
    assert dup.status_code == 409

    r = client.get(f'/jobs/{job_id}/questions', headers=auth_header(candidate_token))
    assert r.status_code == 200
    qs = r.json()
    answers = [
        {'question_id': qs[0]['question_id'], 'answer_text': 'I built Python APIs with FastAPI for multiple team projects and used testing and Git.'},
        {'question_id': qs[1]['question_id'], 'answer_text': 'I use SQL databases, write queries, design tables, and connect applications to PostgreSQL.'},
    ]
    r = client.post(f'/applications/{app_id}/answers', headers=auth_header(candidate_token), json={'answers': answers})
    assert r.status_code == 200, r.text
    ev = r.json()
    assert 0 <= ev['overall_score'] <= 100
    assert ev['ranking_position'] == 1
    assert ev['skills_match_score'] > 70

    # Recruiter sees anonymized ranking, not identity.
    r = client.get(f'/recruiter/jobs/{job_id}/ranking', headers=auth_header(recruiter_token))
    assert r.status_code == 200
    ranking = r.json()
    assert ranking[0]['candidate_code'].startswith('CAND-')
    assert 'full_name' not in ranking[0]

    # Identity is blocked before shortlisting.
    r = client.get(f'/recruiter/applications/{app_id}/identity', headers=auth_header(recruiter_token))
    assert r.status_code == 403

    r = client.patch(f'/recruiter/applications/{app_id}/status', headers=auth_header(recruiter_token), json={'status': 'shortlisted'})
    assert r.status_code == 200

    r = client.get(f'/recruiter/applications/{app_id}/identity', headers=auth_header(recruiter_token))
    assert r.status_code == 200
    assert r.json()['full_name'] == 'Candidate One'

    r = client.get('/notifications', headers=auth_header(candidate_token))
    assert r.status_code == 200
    messages = [x['notification_message'] for x in r.json()]
    assert any('shortlisted' in m for m in messages)

    r = client.get('/candidate/recommendations', headers=auth_header(candidate_token))
    assert r.status_code == 200
    # Other tests can create additional open jobs in the shared test database.
    # Verify this job is recommended without assuming it must be the first one.
    recommended_job = next(item for item in r.json() if item['job_id'] == job_id)
    assert recommended_job['match_percentage'] > 70


def test_role_protection(client):
    candidate_token = register(client, 'Candidate Two', 'candidate2@example.com', 'candidate')
    r = client.post('/recruiter/jobs', headers=auth_header(candidate_token), json={
        'job_title': 'Invalid',
        'job_description': 'This should never be created by candidate.',
        'required_skills': 'Python',
        'job_type': 'Full-time',
    })
    assert r.status_code == 403

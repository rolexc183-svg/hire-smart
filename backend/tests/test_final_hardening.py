"""Regression tests added during final project review."""
from .conftest import auth_header
from app.services.evaluator import skill_score


def _register(client, role, suffix):
    response = client.post('/auth/register', json={
        'full_name': f'Final Review {role}',
        'email': f'{role}-{suffix}@example.com',
        'password': 'StrongPass123!',
        'role': role,
    })
    assert response.status_code == 201, response.text
    return auth_header(response.json()['access_token'])


def test_assessment_rubric_is_private_and_repeated_submission_is_blocked(client):
    recruiter = _register(client, 'recruiter', 'rubric')
    candidate = _register(client, 'candidate', 'rubric')
    result = client.post('/recruiter/jobs', headers=recruiter, json={
        'job_title': 'Backend Developer',
        'job_description': 'Build and maintain Python APIs for a recruiting platform.',
        'required_skills': 'Python, SQL',
        'experience_required': 1,
        'job_type': 'Remote',
        'assessment_questions': [{
            'question_text': 'How would you test a backend service?',
            'expected_keywords': 'pytest, integration, unit',
            'weight': 2,
        }],
    })
    assert result.status_code == 201, result.text
    job_id = result.json()['job_id']
    prompts = client.get(f'/jobs/{job_id}/questions', headers=candidate)
    assert prompts.status_code == 200, prompts.text
    assert len(prompts.json()) == 1
    assert 'expected_keywords' not in prompts.json()[0]
    assert 'question_text' in prompts.json()[0]
    question_id = prompts.json()[0]['question_id']
    application = client.post(f'/jobs/{job_id}/apply', headers=candidate, json={})
    assert application.status_code == 201, application.text
    app_id = application.json()['application_id']
    answers = {'answers': [{'question_id': question_id, 'answer_text': 'I write pytest unit tests and integration tests.'}]}
    first = client.post(f'/applications/{app_id}/answers', headers=candidate, json=answers)
    assert first.status_code == 200, first.text
    repeat = client.post(f'/applications/{app_id}/answers', headers=candidate, json=answers)
    assert repeat.status_code == 409, repeat.text
    still_evaluated = client.get(f'/applications/{app_id}/evaluation', headers=candidate)
    assert still_evaluated.json()['overall_score'] == first.json()['overall_score']


def test_mislabeled_or_empty_resumes_are_rejected(client):
    candidate = _register(client, 'candidate', 'badresume')
    for filename, payload in [
        ('fake.pdf', b'not really a pdf'),
        ('fake.docx', b'not a zip document'),
        ('empty.pdf', b''),
    ]:
        result = client.post('/resumes/upload', headers=candidate, files={'file': (filename, payload)})
        assert result.status_code == 400, (filename, result.text)


def test_skill_matching_uses_whole_skill_phrases():
    _, matched, missing, _ = skill_score('SQL, Go', 'NoSQL, Django', '')
    assert matched == []
    assert missing == ['go', 'sql']


def test_recruiter_status_response_does_not_disclose_cover_letter(client):
    recruiter = _register(client, 'recruiter', 'statusprivacy')
    candidate = _register(client, 'candidate', 'statusprivacy')
    job = client.post('/recruiter/jobs', headers=recruiter, json={
        'job_title': 'Privacy Analyst',
        'job_description': 'Review the privacy of applicant data in recruitment.',
        'job_type': 'Full-time',
    }).json()
    application = client.post(f"/jobs/{job['job_id']}/apply", headers=candidate, json={
        'cover_letter': 'My name and private contact details should stay private.'
    }).json()
    response = client.patch(f"/recruiter/applications/{application['application_id']}/status",
                            headers=recruiter, json={'status': 'pending'})
    assert response.status_code == 200, response.text
    assert set(response.json()) == {'application_id', 'application_status'}
    assert 'cover_letter' not in response.text
    assert 'candidate_id' not in response.text


def test_docx_tables_are_parsed(tmp_path):
    from docx import Document
    from app.services.resume_parser import extract_text
    file = tmp_path / 'cv.docx'
    document = Document()
    table = document.add_table(rows=1, cols=2)
    table.cell(0, 0).text = 'Skills'
    table.cell(0, 1).text = 'Python, SQL'
    document.save(file)
    assert 'Python, SQL' in extract_text(str(file), 'docx')

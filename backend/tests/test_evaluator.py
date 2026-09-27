from app.services.evaluator import skill_score, experience_score, education_score, resume_quality, answer_score


def test_skill_score_prefers_matching_required_skills():
    score, matched, missing, sim = skill_score('Python, SQL, React, FastAPI', 'Python, SQL, React', '')
    assert set(matched) == {'python', 'sql', 'react'}
    assert missing == ['fastapi']
    assert 60 <= score <= 90


def test_experience_score_caps_at_100():
    assert experience_score(3, 2) == 100.0
    assert experience_score(1, 2) == 50.0
    assert experience_score(0, 0) == 100.0


def test_education_score():
    assert education_score('Bachelor of IT', 'Bachelor') == 100.0
    assert education_score('Diploma', 'Bachelor') == 60.0
    assert education_score('High School', 'Master') == 25.0


def test_resume_quality_and_answer_scoring():
    text = ('Skills: Python SQL\nEducation: Bachelor of IT\nExperience: 2 years\n'
            'Email: candidate@example.com\n' + 'project experience ' * 40)
    assert resume_quality(text) == 100.0
    assert answer_score('I used Python and SQL to build APIs for a team project', 'Python, SQL') > 80

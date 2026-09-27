import os
import sys
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

os.environ['DATABASE_URL'] = 'sqlite:///./test_runtime.db'
os.environ['JWT_SECRET'] = 'test-secret-key-123456789-abcdefghijklmnopqrstuvwxyz'
os.environ['UPLOAD_DIR'] = 'test_uploads'
os.environ['ADMIN_EMAIL'] = 'admin@test.com'
os.environ['ADMIN_PASSWORD'] = 'Admin123!'

import pytest
from fastapi.testclient import TestClient
from app.database import Base, engine
from app.main import app


@pytest.fixture(scope='session', autouse=True)
def clean_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    yield

    Base.metadata.drop_all(bind=engine)

    # Close all database connections before deleting the SQLite file.
    engine.dispose()

    Path('test_runtime.db').unlink(missing_ok=True)
    shutil.rmtree('test_uploads', ignore_errors=True)


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


def auth_header(token: str):
    return {'Authorization': f'Bearer {token}'}
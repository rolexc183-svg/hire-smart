# تشغيل Hire Smart بسرعة — بالعربي

هذا الملف حق التشغيل على اللابتوب بعد فك الضغط.

## البرامج المطلوبة

- Python 3.12 أو 3.13
- Node.js 20 أو 22
- PostgreSQL + pgAdmin 4
- Visual Studio Code
- Git اختياري لكنه مستحسن

## 1) قاعدة البيانات

من pgAdmin أنشئي User وDatabase:

```sql
CREATE USER hiresmart WITH PASSWORD 'hiresmart_password';
CREATE DATABASE hire_smart_db OWNER hiresmart;
```

## 2) شغلي الـBackend

افتحي مجلد `backend` في Terminal:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

إذا اشتغل صح:

```text
http://localhost:8000/docs
```

راح تفتح صفحة Swagger وفيها كل الـAPI.

## 3) أضيفي بيانات Demo إذا تبين

بنفس Terminal حق الـBackend:

```powershell
python seed_demo.py
```

الحسابات:

```text
Candidate: candidate@demo.com
Password: Candidate123!

Recruiter: recruiter@demo.com
Password: Recruiter123!

Admin: admin@hiresmart.com
Password: Admin123!
```

غيّري Admin password داخل `.env` قبل أي استخدام حقيقي.

## 4) شغلي الـFrontend

افتحي Terminal ثاني داخل `frontend`:

```powershell
npm install
copy .env.example .env
npm run dev
```

افتحي:

```text
http://localhost:5173
```

## 5) الاختبار قبل العرض

من `backend`:

```powershell
pytest -q
```

لازم تشوفين الاختبارات Passed.

وبعدين من `frontend`:

```powershell
npm run build
```

إذا الاثنين نجحوا على لابتوبج، نجرب PostgreSQL والـCV والديمو النهائي خطوة بخطوة.

## أفضل سيناريو للمناقشة

سوي Recruiter job فيه Python/SQL/FastAPI، وسوي 3 Candidate accounts بمهارات مختلفة. كل واحد يرفع CV ويجاوب Assessment. بعدين افتحي Ranking من حساب Recruiter. أول شيء الأسماء تكون مخفية بصيغة `CAND-xxxxxx`. اختاري واحد Shortlisted وبعدها اضغطي Reveal identity. بهذه الحركة تبينين الـAI score والـranking والـanonymization والـnotifications في ديمو واحد.

**ملاحظة:** لا توجد داخل الملف النهائي مجلدات `node_modules` أو `dist` القديمة. شغّلي `npm install` على لابتوب Windows قبل بناء الواجهة. قد يحتاج PowerShell أمر `Set-ExecutionPolicy -Scope Process Bypass` إذا منع تفعيل البيئة الافتراضية. راجعي `FINAL_REVIEW_AR.md` لحدود الفحص.

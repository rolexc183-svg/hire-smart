"""Standalone CSS viewport smoke test for the Hire Smart layout components.

Runs without a JS production build; representative markup exercises the exact
layout classes in src/components/Layout.jsx and src/pages/Home.jsx.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
css = (ROOT / 'frontend/src/styles.css').read_text(encoding='utf-8')
css = css.replace(css.splitlines()[0], '', 1) if css.startswith('@import') else css

home = '''
<div class="landing">
  <header class="landing-nav">
    <div class="brand"><span class="brand-mark">H</span><span class="brand-copy"><strong>Hire Smart</strong><small>AI Recruitment</small></span></div>
    <div class="nav-actions"><button class="language-toggle">العربية</button><a class="btn ghost">Sign In</a><a class="btn primary">Get Started</a></div>
  </header>
  <section class="hero"><div class="hero-copy"><span class="eyebrow">AI-powered recruitment</span><h1><span class="grad-word">Smarter</span>, fairer, faster hiring.</h1><p>Hire Smart connects candidates and recruiters with explainable matching, anonymous first-stage screening, automated ranking, and intelligent job recommendations.</p><div class="hero-actions"><a class="btn primary large">Start with Hire Smart</a><a class="btn ghost large">Sign in</a></div><div class="trust-row"><span>✓ Explainable scores</span><span>✓ Bias-aware screening</span><span>✓ Remote workflow</span></div></div>
    <div class="hero-panel"><div class="mini-card"><span>AI match</span><strong>91%</strong><small>Strong skills & experience alignment</small></div><div class="mini-card"><span>Candidate</span><strong>CAND-91A2F0</strong><small>Identity hidden during initial screening</small></div><div class="mini-card"><span>Ranking</span><strong>#1</strong><small>Explainable weighted evaluation</small></div></div></section>
  <section class="features"><div><h3>For candidates</h3><p>Upload a CV, receive parsed skills, find suitable jobs, apply remotely, and track application status.</p></div><div><h3>For recruiters</h3><p>Post vacancies, review anonymous rankings, inspect score explanations, and shortlist candidates efficiently.</p></div><div><h3>Responsible AI</h3><p>Transparent scoring keeps qualifications central while sensitive identity data stays hidden.</p></div></section>
</div>'''
app = '''
<div class="app-shell"><button class="mobile-menu-btn" aria-label="Open navigation"><span></span><span></span><span></span></button><button class="sidebar-overlay"></button>
<aside class="sidebar glass-panel"><div class="sidebar-top"><div class="brand"><span class="brand-mark">H</span><span class="brand-copy"><strong>Hire Smart</strong><small>AI Recruitment</small></span></div><button class="sidebar-close">×</button></div><div class="sidebar-user-card"><div class="user-avatar">D</div><div class="sidebar-user-info"><span class="sidebar-user-name">Example Candidate</span><span class="sidebar-user-email">example@example.com</span></div></div><div class="role-pill role-candidate">Candidate</div><div class="nav-section-label">Workspace</div><nav class="sidebar-nav"><a class="nav-link active"><span class="nav-icon">⌂</span><span class="nav-label">Dashboard</span></a><a class="nav-link"><span class="nav-icon">⌕</span><span class="nav-label">Find Jobs</span></a><a class="nav-link"><span class="nav-icon">◉</span><span class="nav-label">Profile</span></a></nav><div class="sidebar-footer"><div class="sidebar-ai-card"><strong>Smart Matching</strong></div><button class="btn ghost sidebar-logout">Logout</button></div></aside>
<main class="content"><header class="dashboard-topbar glass-panel"><div class="topbar-intro"><span class="topbar-eyebrow">HIRE SMART · AI WORKSPACE</span><p class="topbar-message">Discover opportunities that match your potential.</p></div><div class="topbar-actions"><button class="language-toggle">العربية</button><div class="topbar-status">System online</div></div></header>
<div class="page-content"><div class="page-header"><div class="page-header-copy"><div class="page-header-accent"></div><div><h1>Candidate Dashboard</h1><p>Track applications and discover jobs matched to your profile.</p></div></div><div class="page-header-action"><a class="btn primary">Find Jobs</a></div></div><div class="stats-grid"><div class="stat-card glass-card"><div class="stat-label">Applications</div><div class="stat-value">14</div></div><div class="stat-card glass-card"><div class="stat-label">Uploaded Resumes</div><div class="stat-value">2</div></div><div class="stat-card glass-card"><div class="stat-label">Recommended Jobs</div><div class="stat-value">4</div></div><div class="stat-card glass-card"><div class="stat-label">Shortlisted</div><div class="stat-value">1</div></div></div><div class="two-col"><section class="card glass-card"><h2>Top recommendations</h2><div class="list-row">Python Developer</div><div class="list-row">Business Analyst</div></section><section class="card glass-card"><h2>Recent applications</h2><div class="table-wrap"><table><thead><tr><th>Application</th><th>Status</th><th>Submitted</th><th>AI Score</th></tr></thead><tbody><tr><td>Python Developer</td><td>Pending</td><td>2026</td><td>86%</td></tr></tbody></table></div></section></div></div></main></div>'''

if __name__ == '__main__':
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, args=['--no-sandbox','--disable-dev-shm-usage'])
        for name, markup in [('home', home), ('dashboard', app)]:
            for width in (320, 390, 768, 1024, 1440):
                for direction in ('ltr', 'rtl'):
                    page = browser.new_page(viewport={'width': width, 'height': 850}, device_scale_factor=1)
                    page.set_content(f'<html dir="{direction}"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>{css}</style></head><body>{markup}</body></html>')
                    page.wait_for_timeout(100)
                    data = page.evaluate('''() => ({
                      docWidth:document.documentElement.scrollWidth,
                      viewport:document.documentElement.clientWidth,
                      layout:document.querySelector('.content')?.getBoundingClientRect().width ?? null,
                      gridGap:document.querySelector('.page-content') && getComputedStyle(document.querySelector('.page-content')).gap,
                      pageFont:getComputedStyle(document.body).fontSize,
                    })''')
                    valid = data['docWidth'] <= data['viewport'] + 1 and (data['layout'] is None or data['layout'] > 180)
                    if name == 'dashboard' and direction == 'ltr' and width in (390, 1440):
                        page.screenshot(path=str(ROOT / 'qa' / f'{name}-{width}.png'), full_page=True)
                    if name == 'home' and direction == 'ltr' and width in (390, 1440):
                        page.screenshot(path=str(ROOT / 'qa' / f'{name}-{width}.png'), full_page=True)
                    results.append((name, width, direction, 'PASS' if valid else 'FAIL', data))
                    page.close()
        browser.close()
    for name,width,direction,status,data in results:
        print(f'{status} {name:9} {width:4} {direction:3} doc={data["docWidth"]} viewport={data["viewport"]} content={data["layout"]}')
    assert all(item[3] == 'PASS' for item in results), 'A representative layout overflows a viewport'
    print(f'Layout smoke test: {len(results)} representative viewport/direction cases passed')

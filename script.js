(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } },
  };

  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let pal = {};
  const readPal = () => { pal = { bg2: cssVar('--bg-2'), text: cssVar('--text'), muted: cssVar('--muted'), line: cssVar('--line'), soft: cssVar('--soft') }; };
  readPal();

  $('#year').textContent = new Date().getFullYear();

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------- nav + reveal ---------- */
  const nav = $('.nav');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), { passive: true });

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 70 + 'ms'; revealObs.observe(el); });

  const navLinks = $$('.nav-links a');
  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach((s) => sectionObs.observe(s));

  /* ---------- cursor glow + background grid ---------- */
  const glow = $('.cursor-glow');
  const mouse = { x: -999, y: -999 };
  const canvas = $('#bg-grid');
  const ctx = canvas.getContext('2d');
  let gridFrame = 0;
  function drawGrid() {
    if (gridFrame) return;
    gridFrame = requestAnimationFrame(() => {
      gridFrame = 0;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const gap = 32;
      for (let x = gap / 2; x < innerWidth; x += gap) {
        for (let y = gap / 2; y < innerHeight; y += gap) {
          const near = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 170);
          ctx.fillStyle = near > 0 ? pal.text : pal.muted;
          ctx.globalAlpha = near > 0 ? 0.18 + near * 0.6 : 0.18;
          ctx.beginPath();
          ctx.arc(x, y, 1 + near * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  }
  function resizeGrid() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawGrid();
  }
  if (finePointer && !reduced) {
    addEventListener('pointermove', (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      glow.classList.add('on');
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
      drawGrid();
    }, { passive: true });
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.16}px, ${(e.clientY - r.top - r.height / 2) * 0.22}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
  addEventListener('resize', resizeGrid);
  resizeGrid();

  /* ---------- hero ---------- */
  const roles = ['FastAPI & Flask services', 'NoSQL data models', 'Celery & Temporal workflows', 'auth & access control', 'payment systems', 'RAG pipelines'];
  const rotator = $('#rotator');
  (async function rotate() {
    for (let i = 0; ; i++) {
      const word = roles[i % roles.length];
      if (reduced) rotator.textContent = word;
      else {
        for (let n = rotator.textContent.length; n >= 0; n--) { rotator.textContent = rotator.textContent.slice(0, n); await sleep(24); }
        for (let n = 1; n <= word.length; n++) { rotator.textContent = word.slice(0, n); await sleep(50); }
      }
      await sleep(1800);
    }
  })();

  const heroScript = [
    ['cmd', 'whoami'],
    ['out', '<span class="t-green">karanjeet singh</span> · backend engineer · india'],
    ['cmd', 'cat stack.yml'],
    ['out', '<span class="t-violet">lang</span>:  python, sql\n<span class="t-violet">api</span>:   fastapi, flask, grpc\n<span class="t-violet">nosql</span>: mongodb, redis, elasticsearch\n<span class="t-violet">jobs</span>:  celery, temporal, rabbitmq\n<span class="t-violet">ship</span>:  docker, aws, nginx'],
    ['cmd', 'echo $ENERGY'],
    ['out', '<span class="t-orange">gym ✓  travel ✓  music ✓</span>'],
    ['cmd', ''],
  ];
  (async function typeHero() {
    const out = $('#hero-term');
    let html = '';
    for (const [kind, text] of heroScript) {
      if (kind === 'cmd') {
        html += '<span class="t-green">➜</span> <span class="t-violet">~</span> ';
        if (!text) { out.innerHTML = html + '<span class="caret"></span>'; break; }
        for (let n = 1; n <= text.length; n++) {
          out.innerHTML = html + esc(text.slice(0, n)) + '<span class="caret"></span>';
          await sleep(reduced ? 0 : 40 + Math.random() * 45);
        }
        html += esc(text) + '\n';
        await sleep(reduced ? 0 : 220);
      } else {
        html += text + '\n\n';
        out.innerHTML = html;
        await sleep(reduced ? 0 : 380);
      }
    }
  })();

  /* ---------- stats strip ---------- */
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, target = +el.dataset.count, suffix = el.dataset.suffix || '';
      const start = performance.now(), dur = reduced ? 1 : 1300;
      (function tick(now) {
        const p = Math.min(1, (now - start) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN') + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(start);
      countObs.unobserve(el);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach((el) => countObs.observe(el));
  const storyLine = $('#story-line');
  $$('.stat').forEach((s) => {
    const show = () => { storyLine.textContent = '› ' + s.dataset.story; };
    s.addEventListener('pointerenter', show);
    s.addEventListener('click', show);
  });

  /* ---------- work ---------- */
  const experience = {
    sde: [
      { t: 'Console, platform lead', m: '750+ commits', d: 'Built Console from scratch and lead a team of 3 engineers as the top contributor. I design the HLD/LLD, plan the work, review pull requests and own releases.', tags: ['HLD/LLD', 'code review', 'releases'] },
      { t: 'Access control', m: '270+ endpoints', d: 'Multi-tenant onboarding, per-client API permissions, plans and multi-stage approvals, behind an HMAC-signed proxy to the backend microservices.', tags: ['FastAPI', 'RBAC', 'HMAC'] },
      { t: 'Auth and security', m: 'JWT · 2FA · passkeys', d: 'JWT auth with refresh token rotation, Redis sessions, RBAC, TOTP 2FA and passkey login. API token rotation, IP whitelisting and alerts for logins from a new IP, device or location.', tags: ['JWT', 'Redis', 'TOTP', 'Passkeys'] },
      { t: 'Payments and billing', m: '5,000+ txns', d: 'Razorpay recharge, postpaid accounts and billing analytics. Fixed a double-credit race condition with a per-user Redis lock and an atomic MongoDB update.', tags: ['Razorpay', 'Redis lock', 'MongoDB'] },
      { t: 'Sales automation', m: '1,000+ PDFs/mo', d: 'A pipeline that creates proposal PDFs and agreements, grants the proposed APIs and syncs deals to Salesmate CRM.', tags: ['Jinja2', 'S3', 'CRM'] },
      { t: 'Async I/O migration', m: '+40% throughput', d: 'Moved 4 core modules to the Beanie async ODM on MongoDB and async httpx, taking blocking calls off the event loop.', tags: ['Beanie', 'MongoDB', 'asyncio'] },
      { t: 'Background jobs', m: '-50% failures', d: 'Fixed Celery worker failures, split work across queues and reviewed retries on 130+ Celery tasks. Temporal for resumable multi-step workflows.', tags: ['Celery', 'Temporal'] },
      { t: 'Performance and deployment', m: '2s → 500ms', d: 'MongoDB indexing, query rewrites and Redis caching. A Cloudflare pre-cache script for the docs page. Docker on AWS EC2 with Dokploy and Sentry.', tags: ['MongoDB', 'Redis', 'Docker', 'AWS'] },
      { t: 'Self-recharge', m: '200+ txns/day', d: 'Bank virtual-account recharge: webhook intake, UTR deduplication, whitelisted-remitter checks, Celery balance credit and invoice emails.', tags: ['webhooks', 'Celery', 'idempotency'] },
      { t: 'Microservice rollout and encryption', m: '50+ tenants', d: 'Rolled out a product microservice for sandbox and production with 50+ concurrent tenants, plus per-client RSA encryption of API payloads.', tags: ['microservice', 'RSA'] },
      { t: 'Document Intelligence (RAG)', m: '95% accuracy', d: 'A Q&A system that reads 500+ PDF batches and answers security questionnaires with sourced answers, using chunking, embeddings, vector search and an LLM relevance filter.', tags: ['RAG', 'embeddings', 'LLM'] },
      { t: 'SureReach', m: '10,000+ records', d: 'An enrichment service that turned LinkedIn URLs into contact records, with rate limiting and deduplication.', tags: ['Flask', 'rate limits'] },
    ],
    intern: [
      { t: 'Python Developer Intern', m: '15+ APIs', d: 'Built backend APIs in Python (FastAPI, MongoDB, Redis) for core features. Promoted to full-time SDE after 4 months.', tags: ['FastAPI', 'MongoDB', 'Redis'] },
    ],
  };
  const roleInfo = {
    sde: ['Software Development Engineer', 'Oct 2024 – now · platform lead, Console'],
    intern: ['Python Developer Intern', 'Jun 2024 – Sep 2024 · promoted in 4 months'],
  };
  const expPanel = $('#exp-panel');
  function renderRole(role) {
    const [title, when] = roleInfo[role];
    $('#exp-role').innerHTML = `<h3>${title} <em>@ Surepass</em></h3><p>${when}</p>`;
    expPanel.innerHTML = experience[role].map((c, i) => `
      <button class="exp-card" style="animation-delay:${i * 60}ms" aria-expanded="false">
        <div class="ec-top"><h4>${c.t}</h4><span class="ec-metric">${c.m}</span></div>
        <div class="ec-body"><div><p>${c.d}</p><div class="ec-tags">${c.tags.map((t) => `<span>${t}</span>`).join('')}</div></div></div>
        <span class="ec-more">+ open</span>
      </button>`).join('');
    $$('.exp-card', expPanel).forEach((card) => card.addEventListener('click', () => {
      const open = card.classList.toggle('open');
      card.setAttribute('aria-expanded', open);
      $('.ec-more', card).textContent = open ? '− close' : '+ open';
    }));
    $('#exp-fill').style.transform = `translateY(${Object.keys(experience).indexOf(role) * 100}%)`;
  }
  $$('.exp-tab').forEach((tab, _, all) => tab.addEventListener('click', () => {
    all.forEach((t) => t.classList.toggle('active', t === tab));
    renderRole(tab.dataset.role);
  }));
  renderRole('sde');

  /* ---------- demo tabs ---------- */
  $$('.demo-tab').forEach((tab, _, all) => tab.addEventListener('click', () => {
    all.forEach((t) => t.classList.toggle('active', t === tab));
    $$('.demo-panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === tab.dataset.demo));
  }));
  const log = (el, line, cls = '') => {
    el.innerHTML += `\n<span class="${cls}">${line}</span>`;
    el.scrollTop = el.scrollHeight;
  };

  /* request journey */
  const nodes = $$('#pipeline .node');
  const packet = $('#packet');
  const reqLog = $('#req-log');
  nodes.forEach((n) => n.addEventListener('click', () => { reqLog.innerHTML = `<span class="t-violet">${n.textContent}</span>: ${n.dataset.info}`; }));
  let reqBusy = false;
  $('#send-req').addEventListener('click', async () => {
    if (reqBusy) return;
    reqBusy = true;
    const warm = $('#warm-cache').checked;
    const pipe = $('#pipeline').getBoundingClientRect();
    reqLog.innerHTML = '<span class="t-muted">GET /production/api/v1/records/lookup</span>';
    nodes.forEach((n) => n.classList.remove('lit'));
    packet.style.opacity = 1;
    const steps = [
      ['', ''],
      ['JWT ok · Redis session matches', 't-green'],
      [warm ? 'Redis cache HIT · 1ms' : 'cache MISS · read MongoDB · 18ms', warm ? 't-green' : 't-yellow'],
      ['HMAC signed · pooled httpx', 't-green'],
      ['200 OK · Celery task queued', 't-green'],
    ];
    let total = 0;
    for (let i = 0; i < nodes.length; i++) {
      const r = nodes[i].getBoundingClientRect();
      packet.style.transition = reduced ? 'none' : 'left .42s cubic-bezier(.4,0,.2,1)';
      packet.style.left = r.left - pipe.left + r.width / 2 - 5.5 + 'px';
      await sleep(reduced ? 0 : 440);
      nodes[i].classList.add('lit');
      if (steps[i][0]) log(reqLog, '✓ ' + steps[i][0], steps[i][1]);
      total += i === 2 ? (warm ? 1 : 18) : i === 4 ? 140 : 2;
    }
    log(reqLog, `done in ~${total}ms`, 't-violet');
    await sleep(600);
    packet.style.opacity = 0;
    packet.style.transition = 'none';
    packet.style.left = '0px';
    reqBusy = false;
  });

  /* double-credit race */
  const raceLog = $('#race-log');
  let raceBusy = false;
  $('#fire-race').addEventListener('click', async () => {
    if (raceBusy) return;
    raceBusy = true;
    const lock = $('#use-lock').checked;
    const a = $('#hook-a'), b = $('#hook-b'), wallet = $('#wallet'), box = $('.wallet'), note = $('#wallet-note');
    [a, b].forEach((h) => { h.className = 'hook'; });
    box.classList.remove('bad', 'good');
    wallet.textContent = '₹0';
    note.textContent = 'expected ₹1,000';
    raceLog.innerHTML = '<span class="t-muted">2 webhooks · same UTR 4471 · ₹1,000</span>';
    await sleep(80);
    a.classList.add('arrive'); b.classList.add('arrive');
    await sleep(reduced ? 0 : 950);
    if (!lock) {
      log(raceLog, 'A: read balance ₹0', 't-muted');
      log(raceLog, 'B: read balance ₹0', 't-muted');
      await sleep(300);
      a.classList.add('bad'); b.classList.add('bad');
      log(raceLog, 'A: write ₹1,000', 't-yellow');
      log(raceLog, 'B: write ₹1,000 … again!', 't-red');
      wallet.textContent = '₹2,000';
      note.textContent = 'credited twice!';
      box.classList.add('bad');
    } else {
      log(raceLog, 'A: got Redis lock wallet:user_42', 't-green');
      b.classList.add('blocked');
      log(raceLog, 'B: waiting for lock…', 't-muted');
      await sleep(500);
      a.classList.add('ok');
      wallet.textContent = '₹1,000';
      log(raceLog, 'A: atomic $inc · UTR saved · unlock', 't-green');
      await sleep(400);
      log(raceLog, 'B: UTR 4471 already done → skip', 't-violet');
      b.classList.remove('blocked'); b.classList.add('ok');
      note.textContent = 'exactly once ✓';
      box.classList.add('good');
    }
    raceBusy = false;
  });

  /* celery queues */
  let qBusy = false;
  $('#enqueue').addEventListener('click', async () => {
    if (qBusy) return;
    qBusy = true;
    const retry = $('#use-retry').checked;
    const counts = { done: 0, retry: 0, failed: 0 };
    const paint = () => { $('#q-done').textContent = counts.done; $('#q-retry').textContent = counts.retry; $('#q-failed').textContent = counts.failed; };
    paint();
    const runs = [];
    for (let i = 0; i < 12; i++) {
      const track = i % 3 === 2 ? $('#q-analytics') : $('#q-main');
      runs.push((async () => {
        await sleep(i * 200);
        const task = document.createElement('span');
        task.className = 'task';
        track.appendChild(task);
        for (let attempt = 0; ; ) {
          task.style.transition = 'none';
          task.style.left = '-30px';
          void task.offsetWidth;
          task.style.transition = '';
          task.style.left = track.clientWidth - 48 + 'px';
          await sleep(reduced ? 0 : 1400);
          if (Math.random() >= 0.35) { task.classList.add('done'); counts.done++; break; }
          if (retry && attempt < 3) {
            attempt++; counts.retry++;
            task.classList.add('retry');
            paint();
            await sleep(reduced ? 0 : 250 * 2 ** attempt);
            continue;
          }
          task.classList.add('fail'); counts.failed++; break;
        }
        paint();
        await sleep(700);
        task.remove();
      })());
    }
    await Promise.all(runs);
    toast(counts.failed
      ? (retry ? `${counts.failed} task(s) failed after 3 retries. Rare, but it happens.` : `${counts.failed} task(s) failed. Turn retries on and run again.`)
      : `All 12 tasks done ✓${counts.retry ? ' (' + counts.retry + ' saved by retries)' : ''}`);
    qBusy = false;
  });

  /* RAG */
  const chunks = [
    ['policy p.4', 'Customer data is encrypted at rest with AES-256…'],
    ['infra p.2', 'Servers run in AWS ap-south-1…'],
    ['access p.7', 'Admin access requires TOTP 2FA…'],
    ['hr p.1', 'Yearly security training…'],
    ['logs p.3', 'Audit logs kept for 180 days…'],
    ['keys p.5', 'Keys rotated in a secrets manager…'],
    ['vendor p.9', 'Vendors reviewed every year…'],
    ['network p.2', 'TLS 1.2+ on all traffic…'],
  ];
  const ragQs = [
    { hits: [0, 5], a: 'Yes. Data is encrypted at rest with AES-256, and keys are rotated in a secrets manager.', src: 'policy p.4, keys p.5' },
    { hits: [2], a: 'Yes. Admin access requires TOTP two-factor authentication.', src: 'access p.7' },
    { hits: [4], a: 'Audit logs are kept for 180 days.', src: 'logs p.3' },
  ];
  const chunkBox = $('#rag-chunks');
  chunkBox.innerHTML = chunks.map(([s, t]) => `<div class="chunk"><b>${s}</b>${t}</div>`).join('');
  const chunkEls = $$('.chunk', chunkBox);
  let ragBusy = false;
  $$('.rag-q').forEach((btn, _, all) => btn.addEventListener('click', async () => {
    if (ragBusy) return;
    ragBusy = true;
    all.forEach((b) => b.classList.toggle('active', b === btn));
    const q = ragQs[+btn.dataset.q];
    const ragLog = $('#rag-log');
    chunkEls.forEach((c) => (c.className = 'chunk'));
    ragLog.innerHTML = '<span class="t-muted">embedding question… searching 8 chunks</span>';
    for (const c of chunkEls) {
      c.classList.add('scan');
      await sleep(reduced ? 0 : 100);
      c.classList.remove('scan');
    }
    chunkEls.forEach((c, i) => c.classList.add(q.hits.includes(i) ? 'hit' : 'miss'));
    log(ragLog, `${q.hits.length} chunk(s) kept by the relevance filter`, 't-violet');
    await sleep(reduced ? 0 : 300);
    log(ragLog, q.a, 't-green');
    log(ragLog, 'source: ' + q.src, 't-yellow');
    ragBusy = false;
  }));

  /* ---------- skills ---------- */
  const skills = {
    'Core': [
      ['Python', 95, 'My main language. Console and the RAG system are both Python.'],
      ['FastAPI', 95, '270+ endpoints in Console, plus internal services.'],
      ['Flask', 80, 'Smaller services and tools, like the SureReach enrichment service.'],
      ['NoSQL · MongoDB', 92, 'Data modelling, indexing and query tuning with MongoEngine, Beanie and PyMongo.'],
      ['Redis', 90, 'Sessions, caching, rate limits and per-user locks.'],
      ['Celery', 90, '130+ background tasks, split across queues, with retries and backoff.'],
      ['Temporal', 78, 'Resumable multi-step workflows that survive restarts.'],
      ['Docker', 85, 'Every service ships as containers.'],
    ],
    'Backend': [
      ['FastAPI', 95, '270+ endpoints in Console.'],
      ['Flask', 80, 'Lightweight services and internal tools.'],
      ['asyncio', 85, 'Async I/O migration that raised throughput by 40%.'],
      ['gRPC', 70, 'Protobuf contracts for service-to-service calls.'],
      ['System design', 85, 'HLD/LLD for Console and the features I lead.'],
      ['Microservices', 80, 'Console coordinates sandbox, production and other product microservices.'],
      ['SQL', 70, 'PostgreSQL queries and reporting.'],
    ],
    'NoSQL & Data': [
      ['MongoDB', 92, 'MongoEngine, Beanie and PyMongo, with indexing and query rewrites.'],
      ['Redis', 90, 'Sessions, caching, rate limits and locks.'],
      ['Elasticsearch', 75, 'Nginx-log analytics for low-balance alerts.'],
      ['Meilisearch', 80, 'Fast client search for the admin dashboard.'],
      ['PostgreSQL', 65, 'Relational data where it fits.'],
    ],
    'Async & Workflows': [
      ['Celery', 90, '130+ tasks across separate queues, with retries reviewed.'],
      ['Temporal', 78, 'Resumable multi-step workflows.'],
      ['RabbitMQ', 65, 'Message queues between services.'],
      ['Idempotency', 88, 'UTR dedup, so payments credit exactly once.'],
    ],
    'AI / LLM': [
      ['RAG pipelines', 85, 'Document Q&A over 500+ PDF batches at 95% accuracy.'],
      ['Embeddings', 80, 'Chunking and vector search for retrieval.'],
      ['OpenAI & Anthropic', 80, 'LLM answers with a relevance filter and sources.'],
    ],
    'Infra': [
      ['Docker', 85, 'Every service ships as containers.'],
      ['AWS EC2 / S3', 78, 'Hosting and file storage for Console.'],
      ['Nginx / Traefik', 75, 'Reverse proxies and routing.'],
      ['Cloudflare', 75, 'Pre-cache script: docs page from 2s to 500ms.'],
      ['Sentry & Dokploy', 72, 'Error tracking and deploys.'],
      ['Git', 90, '750+ commits on Console.'],
    ],
    'Security': [
      ['JWT & sessions', 92, 'Refresh-token rotation with Redis sessions.'],
      ['RBAC', 90, 'Role-based access across admin and client routes.'],
      ['2FA & Passkeys', 85, 'TOTP for admins and passkey login.'],
      ['HMAC signing', 85, 'Every proxied request to the backend APIs is signed.'],
    ],
    'Integrations': [
      ['Razorpay', 85, 'Recharge and billing for 5,000+ transactions.'],
      ['Bank webhooks', 85, 'Virtual-account self-recharge, 200+ a day.'],
      ['Mailgun', 80, 'All Console transactional emails.'],
      ['Salesmate & Zoho', 75, 'CRM deal sync from the sales pipeline.'],
      ['WhatsApp', 75, 'Low-balance alerts.'],
    ],
  };
  const level = (v) => (v >= 90 ? 'daily driver' : v >= 80 ? 'production-proven' : v >= 70 ? 'comfortable' : 'working knowledge');
  const tabBox = $('#skill-tabs'), chipBox = $('#skill-chips'), detail = $('#skill-detail');
  tabBox.innerHTML = Object.keys(skills).map((k, i) => `<button class="skill-tab${i ? '' : ' active'}" data-k="${k}">${k}</button>`).join('');
  function showSkill([name, lvl, where], chip) {
    $$('.skill', chipBox).forEach((c) => c.classList.toggle('active', c === chip));
    detail.innerHTML = `<h4>${name} <span class="chip">${level(lvl)}</span></h4><p>${where}</p><div class="sd-meter"><div></div></div>`;
    requestAnimationFrame(() => { $('.sd-meter div', detail).style.width = lvl + '%'; });
  }
  function renderSkills(k) {
    chipBox.innerHTML = skills[k].map(([name, lvl], i) => `<button class="skill" style="--lvl:${lvl}%;animation-delay:${i * 45}ms" data-i="${i}">${name}</button>`).join('');
    $$('.skill', chipBox).forEach((chip) => {
      const s = skills[k][+chip.dataset.i];
      chip.addEventListener('pointerenter', () => showSkill(s, chip));
      chip.addEventListener('focus', () => showSkill(s, chip));
      chip.addEventListener('click', () => showSkill(s, chip));
    });
    showSkill(skills[k][0], $('.skill', chipBox));
  }
  tabBox.addEventListener('click', (e) => {
    const b = e.target.closest('.skill-tab');
    if (!b) return;
    $$('.skill-tab', tabBox).forEach((t) => t.classList.toggle('active', t === b));
    renderSkills(b.dataset.k);
  });
  renderSkills('Core');

  /* ---------- terminal ---------- */
  const termOut = $('#term-out'), termIn = $('#term-in');
  const history = [];
  let hIdx = 0;
  const print = (html) => { termOut.innerHTML += `<div class="term-line">${html}</div>`; termOut.scrollTop = termOut.scrollHeight; };
  const commands = {
    help: () => `<span class="t-green">whoami</span>  <span class="t-green">work</span>  <span class="t-green">skills</span>  <span class="t-green">projects</span>
<span class="t-green">hobbies</span>  <span class="t-green">contact</span>  <span class="t-green">resume</span>  <span class="t-green">clear</span>
<span class="t-muted">…and a few hidden ones. try sudo.</span>`,
    whoami: () => 'Karanjeet Singh. Backend engineer at Surepass. I built Console from scratch and lead its team of 3. I like systems that never double-charge anyone.',
    work: () => `<span class="t-violet">SDE</span>     Oct 2024 – now   platform lead, Console
<span class="t-violet">Intern</span>  Jun – Sep 2024   promoted in 4 months`,
    skills: () => `<span class="t-violet">core</span>   python, fastapi, flask
<span class="t-violet">nosql</span>  mongodb, redis, elasticsearch, meilisearch
<span class="t-violet">jobs</span>   celery, temporal, rabbitmq
<span class="t-violet">ai</span>     rag, embeddings, vector search
<span class="t-violet">ship</span>   docker, aws, nginx, cloudflare`,
    projects: () => `<span class="t-green">Console</span>        10,000+ users · 270+ endpoints
<span class="t-green">RAG Q&amp;A</span>       500+ PDFs · 95% accuracy
<span class="t-green">Self-recharge</span>  200+ txns/day · exactly-once`,
    hobbies: () => 'gym · travel · music. Go <a href="#life" class="t-orange">try them</a>.',
    contact: () => '<a class="t-green" href="mailto:singhkaranjeet767@gmail.com">singhkaranjeet767@gmail.com</a>\n<a class="t-green" href="https://linkedin.com/in/karanjeet-singh-134752271" target="_blank" rel="noopener">linkedin.com/in/karanjeet-singh-134752271</a>',
    resume: () => { const a = document.createElement('a'); a.href = 'Karanjeet_Singh_Resume.pdf'; a.download = ''; a.click(); return 'downloading resume… ✓'; },
    ls: () => 'work/  skills/  projects/  hobbies/  resume.pdf  secrets.txt',
    'cat secrets.txt': () => 'nice try. the only secret is consistency.',
    coffee: () => 'brewing… done. productivity +20%',
    gym: () => { $('#life').scrollIntoView({ behavior: 'smooth' }); return 'taking you to the gym.'; },
    'sudo hire karanjeet': () => '<span class="t-green">[sudo] permission granted.</span> Good call. <a class="t-green" href="#contact">#contact</a>',
    sudo: () => '<span class="t-yellow">usage: sudo hire karanjeet</span>',
    'rm -rf /': () => '<span class="t-red">nope.</span> I write the code that blocks this.',
    clear: () => { termOut.innerHTML = ''; return null; },
  };
  commands.experience = commands.work;
  function run(raw) {
    const cmd = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    print(`<span class="t-green">guest:~$</span> ${esc(raw)}`);
    if (!cmd) return;
    history.push(raw); hIdx = history.length;
    const fn = commands[cmd];
    const res = fn ? fn() : `command not found: ${esc(cmd)}. type <span class="t-green">help</span>`;
    if (res) print(res);
  }
  print('<span class="t-muted">welcome! type</span> <span class="t-green">help</span><span class="t-muted">. ↑↓ history, tab completes.</span>');
  $('#term-form').addEventListener('submit', (e) => { e.preventDefault(); run(termIn.value); termIn.value = ''; });
  termIn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hIdx = Math.max(0, hIdx - 1); termIn.value = history[hIdx]; }
    if (e.key === 'ArrowDown' && history.length) { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); termIn.value = history[hIdx] || ''; }
    if (e.key === 'Tab') {
      const v = termIn.value.trim().toLowerCase();
      const match = v && Object.keys(commands).find((c) => c.startsWith(v));
      if (match) { e.preventDefault(); termIn.value = match; }
    }
  });
  $('.play-term').addEventListener('click', () => termIn.focus({ preventScroll: true }));
  const openTerm = () => {
    $('.play-term').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => termIn.focus({ preventScroll: true }), reduced ? 0 : 600);
  };
  const typing = () => /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  addEventListener('keydown', (e) => { if (e.key === '`' && !typing()) { e.preventDefault(); openTerm(); } });

  /* ---------- gym: overhead press ---------- */
  const lerp = (a, b, t) => a + (b - a) * t;
  const lifter = $('.lifter');
  const parts = { ual: $('#ua-l'), fal: $('#fa-l'), uar: $('#ua-r'), far: $('#fa-r') };
  const line = (el, x1, y1, x2, y2) => { el.setAttribute('x1', x1); el.setAttribute('y1', y1); el.setAttribute('x2', x2); el.setAttribute('y2', y2); };
  function pose(t) {
    const sx = 88, sy = 64;
    const ex = lerp(72, 74, t), ey = lerp(86, 38, t);
    const hx = lerp(66, 68, t), hy = lerp(66, 12, t);
    line(parts.ual, sx, sy, ex, ey); line(parts.fal, ex, ey, hx, hy);
    line(parts.uar, 200 - sx, sy, 200 - ex, ey); line(parts.far, 200 - ex, ey, 200 - hx, hy);
    $('#barbell').setAttribute('transform', `translate(0 ${hy})`);
    $('#mouth').setAttribute('d', t > 0.6 ? 'M96 51 L104 51' : 'M96 50 Q100 52 104 50');
    lifter.classList.toggle('strain', t > 0.7);
  }
  pose(0);
  let reps = 0, lifting = false;
  const gymLines = ['Light weight.', 'Form check ✓', 'Keep going…', 'Halfway there.', 'Feel the burn.', 'Breathe out on the push.', 'Almost.', 'Two more.', 'Last one.'];
  function animate(from, to, dur) {
    return new Promise((done) => {
      if (reduced) { pose(to); return done(); }
      const start = performance.now();
      (function frame(now) {
        const p = Math.min(1, (now - start) / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        pose(lerp(from, to, e));
        if (p < 1) requestAnimationFrame(frame); else done();
      })(start);
    });
  }
  $('#lift').addEventListener('click', async () => {
    if (lifting) return;
    lifting = true;
    reps = reps >= 10 ? 0 : reps;
    await animate(0, 1, 320 + reps * 25);
    await sleep(reduced ? 0 : 90);
    await animate(1, 0, 260);
    reps++;
    $('#reps').textContent = reps;
    $('#rep-fill').style.width = reps * 10 + '%';
    if (reps >= 10) $('#gym-msg').textContent = 'New PR. Same consistency I bring to work.';
    else $('#gym-msg').textContent = gymLines[reps - 1];
    lifting = false;
  });

  /* ---------- travel: flying game ---------- */
  const game = $('#game'), g = game.getContext('2d'), overlay = $('#game-overlay');
  const cities = ['Manali', 'Goa', 'Leh', 'Jaipur', 'Rishikesh', 'Udaipur', 'Munnar', 'Shimla', 'Varanasi', 'Andaman', 'Darjeeling', 'Hampi', 'Bali', 'Dubai', 'Bangkok', 'Swiss Alps'];
  let W = 320, H = 190, state, raf = 0, last = 0, running = false;
  let best = +(store.get('ks-best') || 0);
  $('#best').textContent = best;
  function sizeGame() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = game.clientWidth || 320; H = game.clientHeight || 190;
    game.width = W * dpr; game.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!running) drawGame();
  }
  function reset() {
    state = { y: H / 2, vy: 0, obs: [], spawn: 0, stamps: 0, got: [], speed: 2.1, pops: [], trail: [], t: 0 };
    $('#stamps').textContent = 0;
  }
  function spawn() {
    const gap = Math.max(70, 86 - state.stamps * 1.5);
    const cy = 30 + gap / 2 + Math.random() * (H - 60 - gap);
    const o = { x: W + 20, w: 40, top: cy - gap / 2, bot: cy + gap / 2, stamp: Math.random() < 0.75 ? { y: cy, city: cities[Math.floor(Math.random() * cities.length)] } : null };
    state.obs.push(o);
  }
  function flap() {
    if (!running) return;
    state.vy = -3.3;
  }
  function crash() {
    running = false;
    cancelAnimationFrame(raf);
    if (state.stamps > best) { best = state.stamps; store.set('ks-best', best); $('#best').textContent = best; }
    const list = state.got.slice(-4).join(', ');
    overlay.innerHTML = `<b>${state.stamps ? `${state.stamps} destination${state.stamps > 1 ? 's' : ''} collected` : 'Bumpy landing.'}</b><span>${list || 'Tap to flap and fly through the gaps.'}</span><button class="btn btn-small btn-energy" id="game-start">Fly again</button>`;
    overlay.classList.remove('hide');
    $('#game-start').addEventListener('click', start);
    $('#travel-msg').textContent = state.stamps >= 5 ? 'Now that is a trip.' : 'New places reset my head. Help me collect a few.';
  }
  function start() {
    sizeGame();
    reset();
    overlay.classList.add('hide');
    running = true;
    last = performance.now();
    state.vy = -2.5;
    game.focus({ preventScroll: true });
    raf = requestAnimationFrame(loop);
  }
  function loop(now) {
    const dt = Math.min(2.5, (now - last) / 16.67);
    last = now;
    const s = state;
    s.t += dt;
    s.vy = Math.min(4.2, s.vy + 0.16 * dt);
    s.y += s.vy * dt;
    if (s.y < 8) { s.y = 8; s.vy = Math.max(0, s.vy); }
    s.spawn -= dt;
    if (s.spawn <= 0) { spawn(); s.spawn = Math.max(62, 88 - s.stamps * 2); }
    s.speed = 2.1 + Math.min(1.4, s.stamps * 0.08);
    const px = W * 0.22;
    for (const o of s.obs) {
      o.x -= s.speed * dt;
      if (px + 8 > o.x && px - 8 < o.x + o.w && (s.y - 6 < o.top || s.y + 6 > o.bot)) return crash();
      if (o.stamp && Math.hypot(px - (o.x + o.w / 2), s.y - o.stamp.y) < 16) {
        s.stamps++; s.got.push(o.stamp.city);
        s.pops.push({ x: o.x + o.w / 2, y: o.stamp.y, text: '+ ' + o.stamp.city, life: 50 });
        $('#stamps').textContent = s.stamps;
        $('#travel-msg').textContent = `Landed in ${o.stamp.city}.`;
        o.stamp = null;
      }
    }
    s.obs = s.obs.filter((o) => o.x + o.w > -10);
    if (s.y > H - 6) return crash();
    s.trail.push({ x: px - 10, y: s.y, life: 18 });
    s.trail = s.trail.filter((p) => (p.x -= s.speed * dt, (p.life -= dt) > 0));
    s.pops = s.pops.filter((p) => (p.y -= 0.5 * dt, (p.life -= dt) > 0));
    drawGame();
    raf = requestAnimationFrame(loop);
  }
  function drawGame() {
    g.globalAlpha = 1;
    g.fillStyle = pal.bg2; g.fillRect(0, 0, W, H);
    const t = state ? state.t : 0;
    g.fillStyle = pal.muted; g.globalAlpha = 0.55;
    for (let i = 0; i < 26; i++) {
      const x = (((i * 97) % W) - (t * 0.3 * ((i % 3) + 1))) % W;
      g.fillRect((x + W) % W, (i * 53) % (H - 40), 1.4, 1.4);
    }
    g.globalAlpha = 1; g.fillStyle = pal.line;
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) g.lineTo(x, H - 26 - Math.sin((x + t * 0.8) / 30) * 10);
    g.lineTo(W, H); g.fill();
    if (!state) return;
    for (const o of state.obs) {
      g.fillStyle = pal.muted;
      g.beginPath(); g.roundRect(o.x, -12, o.w, o.top + 12, 12); g.fill();
      for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(o.x + 8 + k * 12, o.top - 2, 9, 0, Math.PI * 2); g.fill(); }
      g.beginPath(); g.moveTo(o.x - 8, H); g.lineTo(o.x + o.w / 2, o.bot); g.lineTo(o.x + o.w + 8, H); g.fill();
      g.fillStyle = pal.text;
      g.beginPath(); g.moveTo(o.x + o.w / 2 - 9, o.bot + 14); g.lineTo(o.x + o.w / 2, o.bot); g.lineTo(o.x + o.w / 2 + 9, o.bot + 14); g.fill();
      if (o.stamp) {
        g.fillStyle = pal.soft;
        g.beginPath(); g.arc(o.x + o.w / 2, o.stamp.y - 2, 6, Math.PI, 0); g.lineTo(o.x + o.w / 2, o.stamp.y + 9); g.fill();
        g.fillStyle = pal.bg2; g.beginPath(); g.arc(o.x + o.w / 2, o.stamp.y - 2, 2.2, 0, Math.PI * 2); g.fill();
      }
    }
    g.fillStyle = pal.soft;
    for (const p of state.trail) { g.globalAlpha = p.life / 30; g.beginPath(); g.arc(p.x, p.y, 2, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
    const px = W * 0.22;
    g.save(); g.translate(px, state.y); g.rotate(Math.max(-0.5, Math.min(0.7, state.vy / 7)));
    g.fillStyle = pal.text;
    g.beginPath(); g.ellipse(0, 0, 11, 4.5, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-2, 0); g.lineTo(-7, -9); g.lineTo(2, -1); g.fill();
    g.beginPath(); g.moveTo(-2, 0); g.lineTo(-6, 8); g.lineTo(2, 1); g.fill();
    g.beginPath(); g.moveTo(-9, -1); g.lineTo(-13, -7); g.lineTo(-8, -1); g.fill();
    g.fillStyle = pal.bg2; g.beginPath(); g.arc(5, -1, 1.6, 0, Math.PI * 2); g.fill();
    g.restore();
    g.font = '500 11px Inter, sans-serif';
    g.fillStyle = pal.text;
    for (const p of state.pops) { g.globalAlpha = p.life / 50; g.fillText(p.text, p.x - 20, p.y - 12); }
    g.globalAlpha = 1;
  }
  game.addEventListener('pointerdown', (e) => { e.preventDefault(); flap(); });
  addEventListener('keydown', (e) => {
    if (running && (e.code === 'Space' || e.key === 'ArrowUp') && !typing()) { e.preventDefault(); flap(); }
  });
  $('#game-start').addEventListener('click', start);
  document.addEventListener('visibilitychange', () => { if (document.hidden && running) crash(); });
  addEventListener('resize', () => { if (!running) sizeGame(); });
  reset();
  sizeGame();

  /* ---------- music ---------- */
  const tracks = [
    { name: 'Deploy Friday', bpm: 78, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]] },
    { name: 'Green Pipeline', bpm: 84, chords: [[50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 55, 59], [53, 57, 60, 64]] },
    { name: 'Midnight Refactor', bpm: 72, chords: [[52, 55, 59, 62], [48, 52, 55, 59], [50, 53, 57, 60], [47, 50, 54, 57]] },
  ];
  let actx, master, analyser, loopTimer, trackIdx = 0, playing = false, eqFrame;
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  function ensureAudio() {
    if (actx) return;
    actx = new (window.AudioContext || window.webkitAudioContext)();
    master = actx.createGain(); master.gain.value = 0.18;
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
    analyser = actx.createAnalyser(); analyser.fftSize = 64;
    master.connect(lp); lp.connect(analyser); analyser.connect(actx.destination);
  }
  function note(freq, t, dur, type = 'triangle', vol = 0.12) {
    const o = actx.createOscillator(), gn = actx.createGain();
    o.type = type; o.frequency.value = freq;
    gn.gain.setValueAtTime(0, t);
    gn.gain.linearRampToValueAtTime(vol, t + 0.04);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn); gn.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function kick(t) {
    const o = actx.createOscillator(), gn = actx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
    gn.gain.setValueAtTime(0.9, t); gn.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(gn); gn.connect(master); o.start(t); o.stop(t + 0.32);
  }
  function hat(t) {
    const buf = actx.createBuffer(1, actx.sampleRate * 0.05, actx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = actx.createBufferSource(), gn = actx.createGain(), hp = actx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 6000; gn.gain.value = 0.12;
    s.buffer = buf; s.connect(hp); hp.connect(gn); gn.connect(master); s.start(t);
  }
  function scheduleBar(at, bar) {
    const tr = tracks[trackIdx], beat = 60 / tr.bpm, chord = tr.chords[bar % tr.chords.length];
    chord.forEach((n) => note(midi(n), at, beat * 4, 'triangle', 0.07));
    note(midi(chord[0] - 12), at, beat * 2, 'sine', 0.2);
    note(midi(chord[0] - 12), at + beat * 2, beat * 2, 'sine', 0.16);
    for (let b = 0; b < 4; b++) {
      if (b % 2 === 0) kick(at + b * beat);
      hat(at + b * beat + beat / 2);
      if (Math.random() < 0.6) note(midi(chord[(b + bar) % 4] + 12), at + b * beat + beat * 0.25, beat * 0.9, 'sine', 0.05);
    }
    return beat * 4;
  }
  function startLoop() {
    let bar = 0, at = actx.currentTime + 0.05;
    const tick = () => {
      while (at < actx.currentTime + 1.2) at += scheduleBar(at, bar++);
      loopTimer = setTimeout(tick, 300);
    };
    tick();
  }
  const bars = $$('#eq span');
  function drawEq() {
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    bars.forEach((b, i) => { b.style.height = Math.max(8, (data[i + 1] / 255) * 100) + '%'; });
    eqFrame = requestAnimationFrame(drawEq);
  }
  function stopMusic() {
    playing = false;
    clearTimeout(loopTimer);
    cancelAnimationFrame(eqFrame);
    if (master) master.gain.setTargetAtTime(0, actx.currentTime, 0.1);
    $('#vinyl').classList.remove('spin');
    bars.forEach((b) => (b.style.height = '8%'));
    $('#play-music').textContent = 'Play';
  }
  async function playMusic() {
    ensureAudio();
    await actx.resume();
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setTargetAtTime(0.18, actx.currentTime, 0.1);
    playing = true;
    startLoop();
    drawEq();
    $('#vinyl').classList.add('spin');
    $('#play-music').textContent = 'Pause';
  }
  $('#play-music').addEventListener('click', () => (playing ? stopMusic() : playMusic()));
  $('#next-track').addEventListener('click', () => {
    trackIdx = (trackIdx + 1) % tracks.length;
    $('#track').textContent = tracks[trackIdx].name;
    if (playing) { clearTimeout(loopTimer); startLoop(); }
    toast('Now playing: ' + tracks[trackIdx].name);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stopMusic(); });

  /* ---------- hackathon clock ---------- */
  const clock = $('#hack-clock');
  const clockObs = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    clockObs.disconnect();
    const total = 48 * 3600, start = performance.now(), dur = reduced ? 1 : 2400;
    (function frame(now) {
      const p = Math.min(1, (now - start) / dur);
      const left = Math.round(total * (1 - p));
      const pad = (n) => String(n).padStart(2, '0');
      clock.textContent = p < 1 ? `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}` : '48h ✓';
      if (p < 1) requestAnimationFrame(frame);
    })(start);
  }, { threshold: 0.8 });
  clockObs.observe(clock);

  /* ---------- contact ---------- */
  $('#hire-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const name = f.get('name').trim(), company = f.get('company').trim(), message = f.get('message').trim();
    const resp = $('#api-resp');
    resp.textContent = 'sending…';
    await sleep(reduced ? 0 : 500);
    resp.textContent = '201 Created · opening your email app';
    const subject = `Hello from ${name}${company ? ' (' + company + ')' : ''}`;
    location.href = `mailto:singhkaranjeet767@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message + '\n\n— ' + name)}`;
  });

  /* ---------- theme ---------- */
  const themeBtn = $('#theme-toggle');
  const root = document.documentElement;
  const paintTheme = () => { themeBtn.textContent = root.dataset.theme === 'light' ? 'dark' : 'light'; };
  function toggleTheme() {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    store.set('ks-theme', root.dataset.theme);
    paintTheme();
    readPal();
    drawGrid();
    if (!running) drawGame();
  }
  themeBtn.addEventListener('click', toggleTheme);
  paintTheme();

  /* ---------- local time + scroll progress ---------- */
  const timeEl = $('#local-time');
  const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
  const tickTime = () => { timeEl.textContent = timeFmt.format(new Date()); };
  tickTime();
  setInterval(tickTime, 20000);

  const progress = $('#progress');
  const paintProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', paintProgress, { passive: true });
  paintProgress();

  /* ---------- command menu (Ctrl/Cmd + K) ---------- */
  const palette = $('#palette'), palIn = $('#palette-in'), palList = $('#palette-list');
  const go = (id) => () => $(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const actions = [
    ['Work', 'section', go('#work')],
    ['Demos', 'section', go('#demos')],
    ['Skills', 'section', go('#skills')],
    ['Off the clock', 'section', go('#life')],
    ['Contact', 'section', go('#contact')],
    ['Download resume', 'file', () => commands.resume()],
    ['Copy email address', 'action', () => navigator.clipboard.writeText('singhkaranjeet767@gmail.com').then(() => toast('Email copied'), () => toast('singhkaranjeet767@gmail.com'))],
    ['Open LinkedIn', 'link', () => open('https://linkedin.com/in/karanjeet-singh-134752271', '_blank', 'noopener')],
    ['Open GitHub', 'link', () => open('https://github.com/Karn313', '_blank', 'noopener')],
    ['Switch theme', 'action', toggleTheme],
    ['Open terminal', 'action', openTerm],
  ];
  let palItems = [], palSel = 0;
  function paintPalette() {
    const q = palIn.value.trim().toLowerCase();
    palItems = actions.filter(([name]) => name.toLowerCase().includes(q));
    palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
    palList.innerHTML = palItems.length
      ? palItems.map(([name, kind], i) => `<li class="${i === palSel ? 'sel' : ''}" data-i="${i}">${name}<small>${kind}</small></li>`).join('')
      : '<li class="none">No match</li>';
  }
  function closePalette() { palette.classList.remove('open'); }
  function openPalette() {
    palette.classList.add('open');
    palIn.value = ''; palSel = 0;
    paintPalette();
    palIn.focus();
  }
  function runPalette(i) {
    const item = palItems[i];
    if (!item) return;
    closePalette();
    item[2]();
  }
  $('#open-palette').addEventListener('click', openPalette);
  palIn.addEventListener('input', () => { palSel = 0; paintPalette(); });
  palIn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (palItems.length) palSel = (palSel + (e.key === 'ArrowDown' ? 1 : -1) + palItems.length) % palItems.length;
      paintPalette();
    }
    if (e.key === 'Enter') { e.preventDefault(); runPalette(palSel); }
  });
  palList.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) runPalette(+li.dataset.i); });
  palette.addEventListener('click', (e) => { if (e.target === palette) closePalette(); });
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.classList.contains('open') ? closePalette() : openPalette(); }
    if (e.key === 'Escape') closePalette();
  });
})();

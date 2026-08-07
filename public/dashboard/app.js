document.addEventListener('DOMContentLoaded', () => {
  const state = {
    token: localStorage.getItem('jwt_token'),
    user: null,
    apiKeys: [],
    isRegistering: false,
    activeKeyForTesting: null,
  };

  // DOM Elements
  const heroSection = document.getElementById('hero-section');
  const dashboardView = document.getElementById('dashboard-view');
  const navAuth = document.getElementById('nav-auth');
  const authModal = document.getElementById('auth-modal');
  const authForm = document.getElementById('auth-form');
  const modalTitle = document.getElementById('modal-title');
  const nameGroup = document.getElementById('name-group');
  const authErrorMsg = document.getElementById('auth-error-msg');
  const authToggleLink = document.getElementById('auth-toggle-link');
  const authTogglePrompt = document.getElementById('auth-toggle-prompt');

  // Key modal
  const keyModal = document.getElementById('key-modal');
  const newApiKeyValue = document.getElementById('new-api-key-value');
  const btnCopyKey = document.getElementById('btn-copy-key');
  const btnCreateKey = document.getElementById('btn-create-key');
  const btnCloseKeyModal = document.getElementById('btn-close-key-modal');
  const keyModalCloseBtn = document.getElementById('key-modal-close-btn');

  // Dashboard Stats
  const userNameDisplay = document.getElementById('user-name-display');
  const currentPlanBadge = document.getElementById('current-plan-badge');
  const statUsageCount = document.getElementById('stat-usage-count');
  const usageProgressFill = document.getElementById('usage-progress-fill');
  const statKeysCount = document.getElementById('stat-keys-count');
  const statRateLimit = document.getElementById('stat-rate-limit');
  const apiKeysTableBody = document.getElementById('api-keys-table-body');
  const consoleOutput = document.getElementById('console-output');

  // Initialize
  if (state.token) {
    loadProfileAndDashboard();
  }

  // Auth Toggle Modal (Login / Register)
  function openAuthModal(isRegister = false) {
    state.isRegistering = isRegister;
    authErrorMsg.classList.add('hidden');
    authForm.reset();

    if (isRegister) {
      modalTitle.textContent = 'Buat Akun Developer';
      nameGroup.classList.remove('hidden');
      document.getElementById('input-name').required = true;
      document.getElementById('auth-submit-btn').textContent = 'Daftar Sekarang';
      authTogglePrompt.textContent = 'Sudah punya akun?';
      authToggleLink.textContent = 'Masuk';
    } else {
      modalTitle.textContent = 'Masuk ke Dashboard';
      nameGroup.classList.add('hidden');
      document.getElementById('input-name').required = false;
      document.getElementById('auth-submit-btn').textContent = 'Masuk';
      authTogglePrompt.textContent = 'Belum punya akun?';
      authToggleLink.textContent = 'Daftar sekarang';
    }

    authModal.classList.remove('hidden');
  }

  // Global Event Listener Delegation for Modals & Buttons
  document.addEventListener('click', (e) => {
    const loginBtn = e.target.closest('#btn-login-nav');
    const registerBtn = e.target.closest('#btn-register-nav');
    const heroBtn = e.target.closest('#hero-get-started');
    const closeBtn = e.target.closest('#modal-close-btn');

    if (loginBtn) {
      e.preventDefault();
      openAuthModal(false);
    } else if (registerBtn || heroBtn) {
      e.preventDefault();
      openAuthModal(true);
    } else if (closeBtn) {
      e.preventDefault();
      authModal.classList.add('hidden');
    }
  });

  authToggleLink.addEventListener('click', (e) => {
    e.preventDefault();
    openAuthModal(!state.isRegistering);
  });

  // Auth Form Submit
  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    authErrorMsg.classList.add('hidden');

    const email = document.getElementById('input-email').value;
    const password = document.getElementById('input-password').value;
    const name = document.getElementById('input-name').value;

    const endpoint = state.isRegistering ? '/api/v1/auth/register' : '/api/v1/auth/login';
    const payload = state.isRegistering ? { email, password, name } : { email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Terjadi kesalahan');
      }

      state.token = data.data.token;
      localStorage.setItem('jwt_token', state.token);

      authModal.classList.add('hidden');

      if (data.data.apiKey) {
        showNewKeyModal(data.data.apiKey);
      }

      loadProfileAndDashboard();
    } catch (err) {
      authErrorMsg.textContent = err.message;
      authErrorMsg.classList.remove('hidden');
    }
  });

  // Load Profile & Usage Stats
  async function loadProfileAndDashboard() {
    try {
      const res = await fetch('/api/v1/account/profile', {
        headers: { Authorization: `Bearer ${state.token}` },
      });

      if (!res.ok) {
        throw new Error('Session expired');
      }

      const data = await res.json();
      state.user = data.data.user;

      navAuth.innerHTML = `
        <span style="margin-right: 1rem; color: #9ca3af;">${state.user.email}</span>
        <button class="btn btn-outline btn-sm" id="btn-logout">Keluar</button>
      `;
      document.getElementById('btn-logout').addEventListener('click', logout);

      heroSection.classList.add('hidden');
      dashboardView.classList.remove('hidden');

      userNameDisplay.textContent = state.user.name;
      currentPlanBadge.textContent = `${state.user.plan.name.toUpperCase()} PLAN`;
      statRateLimit.textContent = `${state.user.plan.rateLimitPerMinute} req/menit`;

      fetchUsageStats();
      fetchApiKeys();
      initChart();
    } catch (err) {
      logout();
    }
  }

  function logout() {
    localStorage.removeItem('jwt_token');
    state.token = null;
    state.user = null;
    heroSection.classList.remove('hidden');
    dashboardView.classList.add('hidden');
    navAuth.innerHTML = `
      <button class="btn btn-outline" id="btn-login-nav">Masuk</button>
      <button class="btn btn-primary" id="btn-register-nav">Daftar Gratis</button>
    `;
  }

  async function fetchUsageStats() {
    try {
      const res = await fetch('/api/v1/account/usage', {
        headers: { Authorization: `Bearer ${state.token}` },
      });
      const data = await res.json();
      if (data.success) {
        const usage = data.data.currentUsage;
        const limit = data.data.monthlyLimit;
        const percentage = Math.min(100, Math.round((usage / limit) * 100));

        statUsageCount.textContent = `${usage.toLocaleString()} / ${limit.toLocaleString()}`;
        usageProgressFill.style.width = `${percentage}%`;
      }
    } catch (e) {
      console.error(e);
    }
  }

  let usageChartInstance = null;
  function initChart() {
    const ctx = document.getElementById('usageChart');
    if (!ctx || typeof Chart === 'undefined') return;

    if (usageChartInstance) {
      usageChartInstance.destroy();
    }

    const labels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    const dataUsage = [120, 190, 300, 250, 420, 380, 510];
    const dataLatency = [45, 42, 38, 40, 35, 33, 30];

    usageChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Total Request',
            data: dataUsage,
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99, 102, 241, 0.15)',
            fill: true,
            tension: 0.4,
          },
          {
            label: 'Latency (ms)',
            data: dataLatency,
            borderColor: '#06b6d4',
            borderDash: [5, 5],
            fill: false,
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#9ca3af' } },
        },
        scales: {
          x: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        },
      },
    });
  }

  const DEMO_KEY = 'apigw_live_demo1234567890abcdef1234567890';

  async function fetchApiKeys() {
    try {
      const res = await fetch('/api/v1/account/keys', {
        headers: { Authorization: `Bearer ${state.token}` },
      });
      const data = await res.json();
      if (data.success) {
        state.apiKeys = data.data;
        statKeysCount.textContent = `${state.apiKeys.length} Key`;
        renderApiKeysTable(state.apiKeys);

        if (!state.activeKeyForTesting) {
          state.activeKeyForTesting = DEMO_KEY;
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  function renderApiKeysTable(keys) {
    if (keys.length === 0) {
      apiKeysTableBody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-4 text-muted">Belum ada API key. Klik "+ Buat Key Baru" di atas.</td>
        </tr>
      `;
      return;
    }

    apiKeysTableBody.innerHTML = keys
      .map(
        (k) => `
      <tr>
        <td class="font-bold">${k.name}</td>
        <td><code>${k.keyPrefix}...</code></td>
        <td><span class="${k.isActive ? 'text-success' : 'text-danger'}">${k.isActive ? '● Aktif' : '○ Revoked'}</span></td>
        <td>${k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString('id-ID') : 'Belum pernah'}</td>
        <td>${new Date(k.createdAt).toLocaleDateString('id-ID')}</td>
        <td>
          ${
            k.isActive
              ? `<button class="btn btn-outline btn-sm btn-revoke" data-id="${k.id}">Revoke</button>`
              : '<span class="text-muted">-</span>'
          }
        </td>
      </tr>
    `
      )
      .join('');

    document.querySelectorAll('.btn-revoke').forEach((btn) => {
      btn.addEventListener('click', (e) => revokeKey(e.target.dataset.id));
    });
  }

  btnCreateKey.addEventListener('click', async () => {
    const name = prompt('Masukkan nama untuk API Key baru:', 'Secondary Key');
    if (!name) return;

    try {
      const res = await fetch('/api/v1/account/keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${state.token}`,
        },
        body: JSON.stringify({ name }),
      });

      const data = await res.json();
      if (data.success) {
        showNewKeyModal(data.data.rawKey);
        fetchApiKeys();
      }
    } catch (err) {
      alert(err.message);
    }
  });

  async function revokeKey(keyId) {
    if (!confirm('Apakah kamu yakin ingin me-revoke API Key ini? Key yang sudah di-revoke tidak bisa digunakan lagi.')) {
      return;
    }

    try {
      const res = await fetch(`/api/v1/account/keys/${keyId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${state.token}` },
      });
      const data = await res.json();
      if (data.success) {
        fetchApiKeys();
      }
    } catch (err) {
      alert(err.message);
    }
  }

  function showNewKeyModal(rawKey) {
    state.activeKeyForTesting = rawKey;
    newApiKeyValue.textContent = rawKey;
    keyModal.classList.remove('hidden');
  }

  btnCopyKey.addEventListener('click', () => {
    navigator.clipboard.writeText(newApiKeyValue.textContent);
    btnCopyKey.textContent = 'Copied!';
    setTimeout(() => (btnCopyKey.textContent = 'Copy'), 2000);
  });

  btnCloseKeyModal.addEventListener('click', () => keyModal.classList.add('hidden'));
  keyModalCloseBtn.addEventListener('click', () => keyModal.classList.add('hidden'));

  // Live Service Tester Button Handler
  document.querySelectorAll('.test-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const endpoint = btn.dataset.endpoint;
      const dashConsole = document.getElementById('dash-console-output') || consoleOutput;
      const dashLatency = document.getElementById('dash-test-latency-badge');

      if (dashConsole) dashConsole.textContent = `// Sending request to ${endpoint}...`;
      if (dashLatency) dashLatency.textContent = 'Latency: measuring...';

      const apiKeyHeader = state.activeKeyForTesting || DEMO_KEY;
      const startTime = Date.now();

      try {
        const res = await fetch(endpoint, {
          headers: { 'X-API-Key': apiKeyHeader },
        });

        const duration = Date.now() - startTime;
        const data = await res.json();

        const isCached = data.meta?.cached ? ' (Redis HIT)' : ' (MISS)';
        if (dashLatency) dashLatency.textContent = `Latency: ${duration}ms${isCached}`;
        if (dashConsole) dashConsole.textContent = JSON.stringify(data, null, 2);
      } catch (err) {
        if (dashConsole) dashConsole.textContent = `// Error: ${err.message}`;
        if (dashLatency) dashLatency.textContent = 'Latency: Error';
      }
    });
  });

  // API Catalog Code Generator Logic
  let currentSelectedSvc = 'weather';
  let currentSelectedLang = 'curl';

  function updateCodeSnippetDisplay() {
    const key = state.activeKeyForTesting || 'apigw_live_demo1234567890abcdef1234567890';
    const baseUrl = window.location.origin + '/api/v1';

    const snippets = {
      weather: {
        curl: `curl -X GET "${baseUrl}/weather/forecast?adm4=31.71.03.1001" \\\n  -H "X-API-Key: ${key}"`,
        js: `const ApiGatewayClient = require('@apigateway/sdk');\n\nconst gateway = new ApiGatewayClient('${key}', {\n  baseUrl: '${baseUrl}'\n});\n\nconst forecast = await gateway.weather.getForecast({ adm4: '31.71.03.1001' });\nconsole.log(forecast.data);`,
        python: `import requests\n\nurl = "${baseUrl}/weather/forecast?adm4=31.71.03.1001"\nheaders = {"X-API-Key": "${key}"}\n\nresponse = requests.get(url, headers=headers)\nprint(response.json())`,
      },
      earthquake: {
        curl: `curl -X GET "${baseUrl}/earthquake/latest" \\\n  -H "X-API-Key: ${key}"`,
        js: `const ApiGatewayClient = require('@apigateway/sdk');\nconst gateway = new ApiGatewayClient('${key}');\n\nconst gempa = await gateway.earthquake.getLatest();\nconsole.log(gempa.data);`,
        python: `import requests\n\nresponse = requests.get("${baseUrl}/earthquake/latest", headers={"X-API-Key": "${key}"})\nprint(response.json())`,
      },
      prayer: {
        curl: `curl -X GET "${baseUrl}/prayer/times?city=Jakarta&country=Indonesia" \\\n  -H "X-API-Key: ${key}"`,
        js: `const ApiGatewayClient = require('@apigateway/sdk');\nconst gateway = new ApiGatewayClient('${key}');\n\nconst times = await gateway.prayer.getTimes({ city: 'Jakarta' });\nconsole.log(times.data);`,
        python: `import requests\n\nresponse = requests.get("${baseUrl}/prayer/times?city=Jakarta", headers={"X-API-Key": "${key}"})\nprint(response.json())`,
      },
      anime: {
        curl: `curl -X GET "${baseUrl}/anime/search?q=Naruto&limit=5" \\\n  -H "X-API-Key: ${key}"`,
        js: `const ApiGatewayClient = require('@apigateway/sdk');\nconst gateway = new ApiGatewayClient('${key}');\n\nconst anime = await gateway.anime.search({ q: 'Naruto', limit: 5 });\nconsole.log(anime.data);`,
        python: `import requests\n\nresponse = requests.get("${baseUrl}/anime/search?q=Naruto", headers={"X-API-Key": "${key}"})\nprint(response.json())`,
      },
      movie: {
        curl: `curl -X GET "${baseUrl}/movies/popular" \\\n  -H "X-API-Key: ${key}"`,
        js: `const ApiGatewayClient = require('@apigateway/sdk');\nconst gateway = new ApiGatewayClient('${key}');\n\nconst movies = await gateway.movies.getPopular();\nconsole.log(movies.data);`,
        python: `import requests\n\nresponse = requests.get("${baseUrl}/movies/popular", headers={"X-API-Key": "${key}"})\nprint(response.json())`,
      },
      currency: {
        curl: `curl -X GET "${baseUrl}/currency/convert?from=USD&to=IDR&amount=100" \\\n  -H "X-API-Key: ${key}"`,
        js: `const ApiGatewayClient = require('@apigateway/sdk');\nconst gateway = new ApiGatewayClient('${key}');\n\nconst result = await gateway.currency.convert({ from: 'USD', to: 'IDR', amount: 100 });\nconsole.log(result.data);`,
        python: `import requests\n\nresponse = requests.get("${baseUrl}/currency/convert?from=USD&to=IDR&amount=100", headers={"X-API-Key": "${key}"})\nprint(response.json())`,
      },
    };

    const codeText = snippets[currentSelectedSvc]?.[currentSelectedLang] || '// Select a service';
    document.querySelectorAll('.code-snippet-target').forEach((el) => {
      el.textContent = codeText;
    });
  }

  document.querySelectorAll('.svc-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.svc-tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      currentSelectedSvc = tab.dataset.svc;
      updateCodeSnippetDisplay();
    });
  });

  document.querySelectorAll('.lang-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.lang-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      currentSelectedLang = tab.dataset.lang;
      updateCodeSnippetDisplay();
    });
  });

  // Live Service Tester & IDE Execution Handler
  const btnRunLiveTest = document.getElementById('btn-run-live-test');
  const testLatencyBadge = document.getElementById('test-latency-badge');

  const endpointMap = {
    weather: '/api/v1/weather/forecast?adm4=31.71.03.1001',
    earthquake: '/api/v1/earthquake/latest',
    prayer: '/api/v1/prayer/times?city=Jakarta',
    anime: '/api/v1/anime/top',
    movie: '/api/v1/movies/popular',
    currency: '/api/v1/currency/convert?from=USD&to=IDR&amount=100',
  };

  if (btnRunLiveTest) {
    btnRunLiveTest.addEventListener('click', async () => {
      const endpoint = endpointMap[currentSelectedSvc] || '/api/v1/weather/forecast';
      consoleOutput.textContent = `// Executing GET ${endpoint}...`;
      testLatencyBadge.textContent = 'Latency: measuring...';

      const apiKeyHeader = state.activeKeyForTesting || DEMO_KEY;
      const startTime = Date.now();

      try {
        const res = await fetch(endpoint, {
          headers: { 'X-API-Key': apiKeyHeader },
        });

        const duration = Date.now() - startTime;
        const data = await res.json();

        const isCached = data.meta?.cached ? ' (Redis HIT)' : ' (MISS)';
        testLatencyBadge.textContent = `Latency: ${duration}ms${isCached}`;
        consoleOutput.textContent = JSON.stringify(data, null, 2);
      } catch (err) {
        consoleOutput.textContent = `// Error: ${err.message}`;
        testLatencyBadge.textContent = 'Latency: Error';
      }
    });
  }

  document.querySelectorAll('#btn-copy-code').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const box = e.target.closest('.code-guide-box, .sticky-ide, .ide-container');
      const target = box ? box.querySelector('.code-snippet-target') : document.querySelector('.code-snippet-target');
      if (target) {
        navigator.clipboard.writeText(target.textContent);
        btn.textContent = 'Copied!';
        setTimeout(() => (btn.textContent = '📋 Copy Code'), 2000);
      }
    });
  });

  // Dashboard Sub-Navigation Tab Switcher
  document.querySelectorAll('.dash-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.dash-tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const targetTab = tab.dataset.tab;
      document.querySelectorAll('.dash-tab-content').forEach((content) => {
        if (content.id === `tab-content-${targetTab}`) {
          content.classList.remove('hidden');
        } else {
          content.classList.add('hidden');
        }
      });
    });
  });

  updateCodeSnippetDisplay();
});

(function (root) {
  'use strict';

  const API_URL = 'https://xutlsvcwhonwmuchrmir.supabase.co/functions/v1/max-auth';
  let session = null;
  let started = false;

  function showFailure() {
    const reveal = () => {
      root.document.documentElement.classList.remove('max-auth-pending');
      if (root.document.getElementById('max-auth-error')) return;
      const panel = root.document.createElement('section');
      panel.id = 'max-auth-error';
      panel.setAttribute('role', 'alert');
      panel.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px;background:#0f1730;color:#f5ead0;font:16px/1.5 sans-serif;text-align:center';
      panel.innerHTML = '<div style="max-width:420px"><div style="font-size:42px">🦁</div><h2>Не удалось проверить запуск MAX</h2><p>Пожалуйста, закройте игру и откройте её снова через MAX. Если проблема повторится, попробуйте позже.</p><button id="max-auth-retry" style="padding:12px 20px;border:1px solid #c99b52;border-radius:12px;background:#c99b52;color:#17213a;font-weight:700">Повторить</button></div>';
      root.document.body.appendChild(panel);
      root.document.getElementById('max-auth-retry')?.addEventListener('click', () => root.location.reload());
    };
    if (root.document.body) reveal();
    else root.document.addEventListener('DOMContentLoaded', reveal, { once: true });
  }

  async function authenticate() {
    if (!root.MPPlatform?.isMax) return { ok: true, skipped: true };
    const initData = String(root.WebApp?.initData || '');
    if (!initData) throw new Error('MAX launch data is missing');
    const response = await root.fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      credentials: 'omit',
      body: JSON.stringify({ initData })
    });
    if (!response.ok) throw new Error('MAX authentication failed');
    const result = await response.json();
    if (!result?.ok || typeof result.token !== 'string' || !result.token) {
      throw new Error('MAX authentication response is invalid');
    }
    session = Object.freeze({
      token: result.token,
      expiresAt: Number(result.expires_at) || 0,
      user: result.user || null
    });
    root.MPMaxSession = Object.freeze({
      getToken: () => session?.token || null,
      getUser: () => session?.user || null,
      getExpiresAt: () => session?.expiresAt || 0
    });
    return { ok: true, user: session.user, expiresAt: session.expiresAt };
  }

  async function start() {
    if (started) return root.MPMaxSession ? { ok: true } : { ok: false };
    started = true;
    if (!root.MPPlatform?.isMax) return { ok: true, skipped: true };
    root.document.documentElement.classList.add('max-auth-pending');
    try {
      const result = await authenticate();
      root.document.documentElement.classList.remove('max-auth-pending');
      return result;
    } catch (error) {
      showFailure();
      return { ok: false, error: 'MAX authentication unavailable' };
    }
  }

  root.MPMaxAuth = Object.freeze({ start, authenticate });
  if (root.MPPlatform?.isMax) {
    const run = () => { void start(); };
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', run, { once: true });
    else run();
  }
})(window);

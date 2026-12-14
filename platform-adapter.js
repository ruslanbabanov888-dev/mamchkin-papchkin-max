// Platform boundary for the independent MAX edition.
// MAX Bridge documents window.WebApp; Telegram is only a legacy fallback.
(function (root) {
  'use strict';

  const maxApp = root.WebApp || null;
  const telegramApp = maxApp ? null : (root.Telegram && root.Telegram.WebApp) || null;
  const host = maxApp ? 'max' : telegramApp ? 'telegram' : 'browser';

  function getLaunchData() {
    if (host === 'max') return String(maxApp.initData || '');
    if (host === 'telegram') return String(telegramApp.initData || '');
    return '';
  }

  function ready() {
    if (host === 'max') {
      document.documentElement.classList.add('max-mini-app');
      return;
    }
    if (host === 'telegram') {
      try {
        telegramApp.ready?.();
        telegramApp.expand?.();
        document.documentElement.classList.add('telegram-mini-app');
      } catch (error) {
        console.warn('Telegram Mini App initialization skipped', error);
      }
    }
  }

  function openExternal(url) {
    const target = String(url || '');
    if (!/^https:\/\//i.test(target)) throw new TypeError('Only HTTPS external links are allowed');
    if (host === 'max' && typeof maxApp.openLink === 'function') {
      return maxApp.openLink(target);
    }
    if (host === 'telegram' && typeof telegramApp.openLink === 'function') {
      return telegramApp.openLink(target);
    }
    return root.open(target, '_blank', 'noopener,noreferrer');
  }

  root.MPPlatform = Object.freeze({
    host,
    isMax: host === 'max',
    isTelegram: host === 'telegram',
    isBrowser: host === 'browser',
    platform: host === 'max' ? String(maxApp.platform || '') : host === 'telegram' ? String(telegramApp.platform || '') : 'browser',
    version: host === 'max' ? String(maxApp.version || '') : host === 'telegram' ? String(telegramApp.version || '') : '',
    getLaunchData,
    ready,
    openExternal
  });
})(window);

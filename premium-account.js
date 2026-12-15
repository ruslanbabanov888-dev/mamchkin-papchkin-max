// MAX edition intentionally has no Telegram Premium dependency.
// MAX subscriptions and entitlements will be implemented separately when MAX payments are ready.
(function () {
  'use strict';

  const status = {
    isPremium: false,
    isAdmin: false,
    telegramUserId: null,
    expiresAt: null,
    linked: false,
    checked: true,
    autoRenew: false
  };

  function settingsHtml() {
    // Never show Telegram account linking, Telegram Stars, or Telegram Premium in MAX.
    return '';
  }

  async function refresh() {
    // No Telegram endpoint or cross-platform account lookup in the independent MAX app.
    status.checked = true;
    return { ...status };
  }

  async function requireAccess() {
    // Add-on decks remain available until a native MAX entitlement system is implemented.
    return true;
  }

  window.MPPremiumAccount = {
    settingsHtml,
    refresh,
    requireAccess,
    status
  };
})();

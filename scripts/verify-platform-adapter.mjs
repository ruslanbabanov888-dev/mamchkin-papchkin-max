import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../platform-adapter.js', import.meta.url), 'utf8');

function load(windowObject) {
  const classes = [];
  const context = {
    window: windowObject,
    document: { documentElement: { classList: { add: value => classes.push(value) } } },
    console
  };
  vm.runInNewContext(source, context);
  return { api: windowObject.MPPlatform, classes };
}

{
  let telegramReady = 0;
  let telegramExpand = 0;
  let maxOpened = '';
  const { api, classes } = load({
    WebApp: { initData: 'signed-max-launch-data', platform: 'android', version: '26.1.0', openLink: url => { maxOpened = url; } },
    Telegram: { WebApp: { initData: 'telegram-data', platform: 'android', ready: () => telegramReady++, expand: () => telegramExpand++ } },
    open: () => { throw new Error('Browser fallback must not be used for MAX'); }
  });
  assert.equal(api.host, 'max');
  assert.equal(api.isMax, true);
  assert.equal(api.isTelegram, false);
  assert.equal(api.getLaunchData(), 'signed-max-launch-data');
  api.ready();
  api.openExternal('https://example.com');
  assert.equal(maxOpened, 'https://example.com');
  assert.deepEqual(classes, ['max-mini-app']);
  assert.equal(telegramReady, 0);
  assert.equal(telegramExpand, 0);
}

{
  let ready = 0;
  let expanded = 0;
  const { api, classes } = load({
    Telegram: { WebApp: { initData: 'signed-telegram-data', platform: 'ios', ready: () => ready++, expand: () => expanded++ } },
    open: () => null
  });
  assert.equal(api.host, 'telegram');
  assert.equal(api.getLaunchData(), 'signed-telegram-data');
  api.ready();
  assert.equal(ready, 1);
  assert.equal(expanded, 1);
  assert.deepEqual(classes, ['telegram-mini-app']);
}

{
  let opened = '';
  const { api } = load({ open: (url, target, features) => { opened = [url, target, features].join('|'); } });
  assert.equal(api.host, 'browser');
  assert.equal(api.getLaunchData(), '');
  api.openExternal('https://example.com/path');
  assert.equal(opened, 'https://example.com/path|_blank|noopener,noreferrer');
  assert.throws(() => api.openExternal('javascript:alert(1)'), /HTTPS/);
}


{
  const { api } = load({
    Telegram: { WebApp: { initData: '', platform: 'unknown' } },
    location: { search: '', hash: '' },
    open: () => null
  });
  assert.equal(api.host, 'browser', 'Telegram SDK presence alone must not identify a Telegram session');
  assert.equal(api.isTelegram, false);
}

{
  const { api } = load({
    Capacitor: { isNativePlatform: () => true, Plugins: { Browser: { open: () => 'native-open' } } },
    open: () => { throw new Error('Android should use native Browser plugin'); }
  });
  assert.equal(api.host, 'android');
  assert.equal(api.isAndroid, true);
  assert.equal(api.openExternal('https://example.com'), 'native-open');
}

console.log('Platform adapter checks passed.');

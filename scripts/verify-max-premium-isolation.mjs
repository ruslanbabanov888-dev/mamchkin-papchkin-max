import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../premium-account.js', import.meta.url), 'utf8');
let networkCalls = 0;
const window = {
  fetch: async () => { networkCalls++; throw new Error('MAX must not call Telegram services'); }
};
vm.runInNewContext(source, { window, Promise });

const account = window.MPPremiumAccount;
assert.ok(account, 'MAX account adapter must be available');
assert.equal(account.settingsHtml(), '', 'MAX settings must not show Telegram Premium or linking UI');
assert.equal(await account.requireAccess(), true, 'MAX add-on decks must not be blocked by Telegram Premium');
const status = await account.refresh();
assert.equal(status.checked, true, 'MAX access state should be locally resolved');
assert.equal(networkCalls, 0, 'MAX must not call Telegram Premium endpoints');
console.log('MAX premium isolation: OK');

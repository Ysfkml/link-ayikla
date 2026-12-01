import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { cleanLink } from '../src/clean-link.mjs';

const cli = fileURLToPath(new URL('../bin/link-ayikla.mjs', import.meta.url));

test('removes known tracking parameters while preserving the rest of the original link', () => {
  assert.deepEqual(
    cleanLink('https://EXAMPLE.org/%c3%a7?item=a%20b&FBCLID=1&item=a+b&%75tm_source=chat&view=#örnek'),
    { kind: 'ok', link: 'https://EXAMPLE.org/%c3%a7?item=a%20b&item=a+b&view=#örnek' },
  );
  assert.deepEqual(
    cleanLink('https://example.org/path?utm_source=chat#abc'),
    { kind: 'ok', link: 'https://example.org/path#abc' },
  );
  const unchanged = 'https://example.org/path?ref=readme&empty&#utm_source=anchor';
  assert.deepEqual(cleanLink(unchanged), { kind: 'ok', link: unchanged });
});

test('refuses likely credential and signed URLs without returning the original', () => {
  for (const link of [
    'https://example.org/path?utm_medium=social&mcp%5Ftoken=private-value',
    'https://example.org/path?X-Amz-Signature=private-value',
    'https://example.org/#access_token=private-value',
    'https://example.org/#access_token=private-value?state=ok',
    'https://example.org/#/callback?Refresh_Token=private-value',
    'https://user:private-value@example.org/',
  ]) {
    assert.deepEqual(cleanLink(link), { kind: 'sensitive' });
  }
});

test('rejects malformed and unsupported links', () => {
  for (const link of ['javascript:alert(1)', '//example.org', 'https:///example.org/', 'https://example.org/a b', 'https://example.org/?%zz=1']) {
    assert.deepEqual(cleanLink(link), { kind: 'invalid' });
  }
});

test('prints clean links from Windows-style stdin without disclosing rejected input', () => {
  const result = spawnSync(process.execPath, [cli], {
    input: '\r\nhttps://example.org/?mcp_token=private-value\r\nhttps://example.org/?id=1&fbclid=2\r\n',
    encoding: 'utf8',
  });
  assert.equal(result.status, 2);
  assert.equal(result.stdout, 'https://example.org/?id=1\n');
  assert.match(result.stderr, /^2\. bağlantı atlandı\./);
  assert.doesNotMatch(result.stderr, /private-value|mcp_token|example\.org/);
});

test('accepts URL arguments and reports empty piped input', () => {
  const fromArgument = spawnSync(process.execPath, [cli, 'https://example.org/?gclid=1'], { encoding: 'utf8' });
  assert.equal(fromArgument.status, 0);
  assert.equal(fromArgument.stdout, 'https://example.org/\n');

  const empty = spawnSync(process.execPath, [cli], { input: '\r\n', encoding: 'utf8' });
  assert.equal(empty.status, 1);
  assert.equal(empty.stdout, '');
});

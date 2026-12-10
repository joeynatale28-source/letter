// No secret may live in the repo or the browser code; Letter never requests the full-access Gmail scope.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const files = execSync('git ls-files -co --exclude-standard', { cwd: ROOT }).toString().split('\n').filter(f => f && !f.startsWith('tests/'));
const read = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch { return ''; } };
test('no service-role keys, secret keys or OAuth client secrets in the repo', () => {
  for (const f of files) {
    const s = read(f);
    assert.doesNotMatch(s, /sb_secret_[A-Za-z0-9_-]{8,}/, f);
    assert.doesNotMatch(s, /GOCSPX-[A-Za-z0-9_-]{8,}/, f);                       // Google client secret
    assert.doesNotMatch(s, /client_secret\s*[:=]\s*['"][^'"\s]{8,}['"]/i, f);
    for (const jwt of s.match(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g) || []) {
      const payload = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString());
      assert.notEqual(payload.role, 'service_role', f + ' contains a service-role key');
    }
  }
});
test('browser code only knows the public project URL and publishable key', () => {
  for (const f of files.filter(f => /\.(js|html)$/.test(f) && !f.startsWith('supabase/'))) {
    const s = read(f);
    assert.doesNotMatch(s, /SERVICE_ROLE|service_role|GOOGLE_CLIENT_SECRET|MS_CLIENT_SECRET/, f);
    assert.doesNotMatch(s, /googleapis\.com\/gmail|graph\.microsoft\.com/, f + ' must not call Gmail/Graph from the browser');
    assert.doesNotMatch(s, /usihrcucnreecynewgbd/, f + ' must not point at Daylight\'s Supabase project');
  }
});
test('the full-access Gmail scope is never requested', () => {
  const mail = read('supabase/functions/_shared/mail.ts');
  const scopes = mail.slice(mail.indexOf('GMAIL_SCOPES = ['), mail.indexOf(']', mail.indexOf('GMAIL_SCOPES = [')));
  assert.doesNotMatch(scopes, /mail\.google\.com/);
  assert.match(scopes, /gmail\.readonly/); assert.match(scopes, /gmail\.modify/); assert.match(scopes, /gmail\.send/);
  for (const f of files.filter(f => f !== 'supabase/functions/_shared/mail.ts')) assert.doesNotMatch(read(f), /https:\/\/mail\.google\.com\//, f);
});
test('Letter only trashes: no permanent delete calls to Gmail or Graph', () => {
  const mail = read('supabase/functions/_shared/mail.ts');
  assert.doesNotMatch(mail, /method:\s*'DELETE'/);
  assert.doesNotMatch(mail, /batchDelete|\/permanentDelete/);
});

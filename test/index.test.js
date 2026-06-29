import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { auditDeprecationPolicyDocs, formatReport, parseArgs } from '../src/index.js';

const good = readFileSync(new URL('../examples/good.md', import.meta.url), 'utf8');
const bad = readFileSync(new URL('../examples/bad.md', import.meta.url), 'utf8');

test('good deprecation policy docs score highly', () => {
  const report = auditDeprecationPolicyDocs(good, { minScore: 90 });
  assert.equal(report.passed, true);
  assert.equal(report.score, 100);
});

test('bad docs fail with recommendations', () => {
  const report = auditDeprecationPolicyDocs(bad, { minScore: 80 });
  assert.equal(report.passed, false);
  assert.ok(report.score < 25);
  assert.ok(report.recommendations.some(r => r.includes('Deprecation')));
});

test('warnings catch deprecation rough edges', () => {
  const report = auditDeprecationPolicyDocs('deprecated endpoint Sunset end-of-life EOL retire breaking removed incompatible SDK client library integration.', { minScore: 1 });
  assert.ok(report.warnings.length >= 3);
});

test('formats readable report', () => {
  assert.match(formatReport(auditDeprecationPolicyDocs(bad)), /api-deprecation-policy-doctor score/);
});

test('parses args', () => {
  assert.deepEqual(parseArgs(['docs.md', '--min-score', '90', '--json']), { file: 'docs.md', minScore: 90, json: true, help: false, expectFail: false });
});

const CHECKS = [
  { id: 'deprecation-scope', points: 10, message: 'Defines what is deprecated.', test: t => /(deprecated|deprecation)/i.test(t) && /(endpoint|field|parameter|version|feature|resource)/i.test(t) },
  { id: 'timeline', points: 10, message: 'Documents timeline and dates.', test: t => /(timeline|date|effective|sunset|end-of-life|EOL|retire|after)/i.test(t) && /\b20\d{2}-\d{2}-\d{2}\b|\b20\d{2}\b/i.test(t) },
  { id: 'headers', points: 10, message: 'Documents Deprecation/Sunset headers.', test: t => /(Deprecation:|Sunset:|Link:|rel="deprecation"|rel="sunset"|deprecation header|sunset header)/i.test(t) },
  { id: 'replacement', points: 9, message: 'Provides replacement/alternative.', test: t => /(replacement|alternative|use .* instead|migrate to|new endpoint|successor)/i.test(t) },
  { id: 'migration-steps', points: 10, message: 'Gives concrete migration steps.', test: t => /(migration|migrate|step 1|steps|checklist|before\/after|diff)/i.test(t) },
  { id: 'breaking-changes', points: 8, message: 'Explains breaking changes.', test: t => /(breaking change|breaking|removed|changed behavior|incompatible|contract change)/i.test(t) },
  { id: 'examples', points: 9, message: 'Includes before/after examples.', test: t => /(before|after|curl|```bash|```json|old|new)/i.test(t) && /(deprecated|migrate|replacement|v2)/i.test(t) },
  { id: 'client-impact', points: 7, message: 'Explains client impact.', test: t => /(impact|affected|clients|SDK|integration|downtime|failure|risk)/i.test(t) },
  { id: 'communication', points: 7, message: 'Documents communication channels.', test: t => /(email|changelog|release notes|dashboard|webhook|status page|notification|announce)/i.test(t) },
  { id: 'grace-period', points: 6, message: 'Defines grace period and enforcement.', test: t => /(grace period|warning period|enforce|enforcement|blocked|410|426|400|final)/i.test(t) },
  { id: 'sdk-versioning', points: 5, message: 'Covers SDK/version compatibility.', test: t => /(SDK|client library|version|semver|minimum version|upgrade)/i.test(t) },
  { id: 'observability', points: 5, message: 'Mentions usage/diagnostics.', test: t => /(usage|logs|dashboard|metrics|request id|trace|audit|who is affected)/i.test(t) },
  { id: 'support', points: 4, message: 'Provides support/escalation path.', test: t => /(support|contact|help|escalation|extension|exception|enterprise)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditDeprecationPolicyDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(deprecated|deprecation)/i.test(text) && !/(replacement|alternative|migrate to|use .* instead)/i.test(text)) warnings.push('Deprecation docs should provide a recommended replacement.');
  if (/(Sunset|end-of-life|EOL|retire)/i.test(text) && !/(date|timeline|grace period|enforcement)/i.test(text)) warnings.push('Sunset docs should include exact dates, grace period, and enforcement behavior.');
  if (/(breaking|removed|incompatible)/i.test(text) && !/(migration|before|after|checklist|step)/i.test(text)) warnings.push('Breaking changes need concrete migration steps and before/after examples.');
  if (/(SDK|client library|integration)/i.test(text) && !/(version|upgrade|semver|minimum)/i.test(text)) warnings.push('Client impact docs should include SDK/client library version guidance.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'deprecation-scope': 'Clearly identify deprecated endpoints, fields, parameters, versions, features, or resources.',
    timeline: 'Add exact deprecation, warning, sunset, and end-of-life dates using YYYY-MM-DD.',
    headers: 'Document Deprecation and Sunset headers plus Link rel="deprecation" or rel="sunset" when used.',
    replacement: 'Provide the recommended replacement endpoint, field, version, or workflow.',
    'migration-steps': 'Add a migration checklist with step-by-step actions and validation guidance.',
    'breaking-changes': 'Explain breaking changes, removed behavior, incompatible contracts, and failure modes.',
    examples: 'Add before/after curl or JSON examples comparing old deprecated usage to the new replacement.',
    'client-impact': 'Describe affected clients, SDKs, integrations, downtime risk, and runtime symptoms.',
    communication: 'List communication channels such as changelog, release notes, dashboard banners, email, webhooks, and status page.',
    'grace-period': 'Define grace period, warning period, enforcement date, and final HTTP status behavior such as 410 or 426.',
    'sdk-versioning': 'Document minimum SDK/client library versions, semver compatibility, and upgrade commands.',
    observability: 'Explain how customers can find usage, logs, affected requests, metrics, request IDs, and trace data.',
    support: 'Provide support, escalation, extension, exception, or enterprise contact guidance.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-deprecation-policy-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}

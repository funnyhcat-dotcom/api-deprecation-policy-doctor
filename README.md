# api-deprecation-policy-doctor

A tiny zero-dependency CLI that grades API deprecation and migration documentation. It helps teams communicate deprecated endpoints, fields, parameters, versions, replacement paths, timelines, headers, migration steps, and final enforcement without surprising developers.

## Why people use it

Deprecation docs should answer:

- What exactly is deprecated?
- When was it deprecated and when will it sunset?
- Are `Deprecation` and `Sunset` headers returned?
- What is the replacement?
- What are the migration steps?
- Which clients and SDK versions are affected?
- What happens after the grace period?

`api-deprecation-policy-doctor` turns those into a repeatable score.

## Run

```bash
npx api-deprecation-policy-doctor docs/deprecations.md
npx api-deprecation-policy-doctor README.md --min-score 90
npx api-deprecation-policy-doctor docs/deprecations.md --json
```

No dependencies. Node.js 18+.

## What it checks

- Deprecation scope: endpoints, fields, parameters, versions, resources, features
- Exact timeline and YYYY-MM-DD dates
- `Deprecation`, `Sunset`, and `Link` headers
- Replacement endpoint/field/version/workflow
- Concrete migration checklist
- Breaking changes and final enforcement behavior
- Before/after examples
- Client impact, SDKs, integrations, downtime risk
- Communication channels: changelog, release notes, email, dashboard, webhooks, status page
- Grace period and HTTP status behavior such as `410` or `426`
- SDK/client library version guidance
- Usage dashboards, logs, metrics, request ids, trace ids
- Support, escalation, extension, and enterprise exception guidance

## CLI

```text
api-deprecation-policy-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]
```

Exit codes:

- `0` passes the minimum score
- `1` fails the minimum score
- `2` invalid CLI usage or unreadable file

## Development

```bash
npm test
npm run check
```

## License

MIT

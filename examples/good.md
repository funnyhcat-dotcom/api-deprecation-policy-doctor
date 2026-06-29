# API deprecation policy

This document explains how deprecated API endpoints, fields, parameters, features, and versions are announced, migrated, and finally removed.

## Current deprecations

| Deprecated item | Replacement | Deprecation date | Sunset / EOL date | Impact |
|---|---|---:|---:|---|
| `GET /v1/charges` endpoint | `GET /v2/payments` | 2026-06-01 | 2027-06-01 | SDK and direct REST clients must migrate. |
| `customer.email_verified` field | `customer.email.status` | 2026-07-15 | 2027-01-15 | Field will be removed from responses. |
| `expand=legacy_balance` parameter | `include=balance` | 2026-08-01 | 2027-02-01 | Old parameter returns a warning. |

## Deprecation and Sunset headers

Deprecated responses include `Deprecation`, `Sunset`, and `Link` headers.

```http
HTTP/1.1 200 OK
Deprecation: true
Sunset: Tue, 01 Jun 2027 00:00:00 GMT
Link: <https://docs.example.com/deprecations/charges-v1>; rel="deprecation"
Link: <https://docs.example.com/migrate/payments-v2>; rel="sunset"
```

## Migration steps

Migration checklist for `GET /v1/charges`:

1. Upgrade SDKs to JavaScript SDK `4.2.0` or later, Python SDK `5.1.0` or later, or any semver-compatible client library that supports `/v2/payments`.
2. Replace `GET /v1/charges?customer_id=cus_123` with `GET /v2/payments?customer_id=cus_123`.
3. Update field mapping: `charge.id` becomes `payment.id`, `charge.amount` becomes `payment.amount_cents`, and `charge.created` becomes `payment.created_at`.
4. Run integration tests in test mode.
5. Monitor the dashboard usage report until deprecated request count is zero.

Before:

```bash
curl 'https://api.example.com/v1/charges?customer_id=cus_123'
```

After:

```bash
curl 'https://api.example.com/v2/payments?customer_id=cus_123'
```

## Breaking changes and enforcement

The `/v2/payments` contract is not fully backward compatible: field names changed, pagination uses cursor tokens, and deleted payments return `410 Gone` instead of `404 Not Found`. During the warning grace period, deprecated endpoints continue to work with warnings. After the final enforcement date, removed endpoints return `410 Gone` or `426 Upgrade Required` with migration links.

```json
{
  "error": {
    "code": "endpoint_sunset",
    "message": "GET /v1/charges has been sunset. Migrate to GET /v2/payments.",
    "details": {
      "sunset_date": "2027-06-01",
      "migration_url": "https://docs.example.com/migrate/payments-v2",
      "request_id": "req_123"
    }
  }
}
```

## Communication and observability

Customers are notified through changelog entries, release notes, dashboard banners, email, webhook notifications, and status page advisories. The dashboard shows usage metrics, affected clients, request logs, request id, trace id, and who is affected by each deprecated endpoint or field.

## Support and exceptions

Enterprise customers can contact support for migration help, escalation, temporary extension requests, or exception review. Extensions are not guaranteed and require an approved migration plan.

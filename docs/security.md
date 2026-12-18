# Security baseline and production checklist

## Implemented

- PokéAPI and PostgreSQL modules are marked server-only.
- Browser code does not receive database credentials or call the upstream API directly.
- Server Actions validate untrusted `FormData` with shared Zod schemas.
- Database queries use parameterized PostgreSQL templates.
- Custom resource slugs use UUIDs rather than user-controlled names.
- Server Action origins are restricted to the configured browser-facing origin.
- User input lengths and numeric ranges are constrained by runtime schemas and database checks.

## Required before public production

The current brief does not define users, roles, or ownership rules. Custom-create actions are therefore open in this starter. Do not expose them publicly without completing the following:

1. Add authentication using the organization's approved identity provider.
2. Authorize create/update/delete actions on the server, not only in the UI.
3. Add creator and tenant ownership to custom records.
4. Add rate limits, bot/abuse protection, and request-size limits.
5. Add moderation/reporting if user-generated names or descriptions are public.
6. Add audit logs for changes and administrative actions.
7. Use managed secrets and rotate credentials.
8. Use TLS for database connections and restrict database network access.
9. Add dependency scanning, secret scanning, and container/image scanning in CI.
10. Establish backups, retention, and disaster-recovery procedures.

## Error handling

Do not return SQL errors, connection strings, upstream response bodies, or stack traces to the browser. Log diagnostic details on the server and return a generic actionable message to the user.

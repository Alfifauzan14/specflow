# Go REST API implementation preferences

- Validate request bodies and parameters against the locked API contract before
  writing data. Reject invalid input explicitly; do not silently substitute
  defaults for malformed values.
- Pass the request context to database and outbound calls. Apply appropriate
  deadlines and cancel derived contexts; do not use a background context for
  work that should stop when the request is cancelled.
- Wrap internal errors with operation context using `%w` where callers need
  to inspect the cause. Map expected errors to the documented HTTP responses
  without returning sensitive internal details to clients.
- Use parameterized queries and explicit transactions for related writes.
  Preserve idempotency and concurrency behavior from the locked schema.
- Run `go vet ./...` and `go test -race ./...` in addition to the project's
  required build and test commands. Record failures and keep the task unchecked
  until all canonical verification gates pass.

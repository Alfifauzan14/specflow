# Laravel + Blade/Inertia slice preferences

- Validate every incoming request through dedicated `FormRequest` classes with
  explicit `authorize()` and `rules()` methods. Never pass `$request->all()`
  directly into `Model::create()` or `Model::update()`.
- Enforce role and ownership authorization via Laravel `Policy` or `Gate`
  checks on every mutating or tenant-scoped endpoint. Scope Eloquent queries to
  the authenticated user or tenant to prevent IDOR.
- Pass explicit, minimal props into Blade views and `Inertia::render(...)`
  using API Resources or DTO arrays. Never serialize raw models containing
  hidden fields, tokens, or internal columns into page props or shared Inertia
  middleware.
- Implement explicit loading, empty, validation-error, and authorization-error
  states across Blade templates or Inertia page components.
- Add Pest or PHPUnit feature tests covering the happy path, invalid input
  (`422`), and unauthorized access (`403`), and run `php artisan test` before
  marking the single selected task complete. Preserve all canonical security,
  testing, and manual release Hard Gates.

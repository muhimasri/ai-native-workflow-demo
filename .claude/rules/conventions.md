# Conventions

## Server (`server/`)

Layering, top to bottom. Each layer only calls the one below it.

| Layer | Folder | Job | Reference file |
| --- | --- | --- | --- |
| Routes | `src/routes/` | Map method + path to a controller, apply validation middleware | `src/routes/health.routes.js` |
| Controllers | `src/controllers/` | Read the validated request, call a service, shape the response | `src/controllers/health.controller.js` |
| Services | `src/services/` | Business rules. No `req`/`res`. Return `null` for expected failures | (first one is added with sign-up) |
| Repositories | `src/repositories/` | Storage only. The only place that touches the store | (first one is added with sign-up) |

- Validate every request body with a Zod schema through `validateBody` (`src/middleware/validate-body.js`).
- Errors: throw `AppError(status, code, message)` from `src/errors.js`. The error handler turns it into `{ error: { code, message } }`. Never leak stack traces or internal messages.
- Success responses return the resource itself, never an envelope like `{ success: true, data }`.

## Client (`client/`)

- Components render; hooks own data access; `src/api/client.js` is the only place that calls `fetch`.
- One folder per feature under `src/features/<feature>/` with its component, hook and tests.
- Forms: controlled inputs, field-level error messages under each input, `aria-invalid` and `aria-describedby` set when a field has an error.
- No server data copied into `useState` beyond what the form owns.

# Architecture

A React client talks to a Node/Express API over JSON. In development Vite proxies `/api` to the server on port 3001.

```mermaid
flowchart LR
  subgraph Client["client/ (React + Vite)"]
    C1["components: render"] --> C2["hooks: own data access"] --> C3["api/client.js: the only fetch"]
  end
  subgraph Server["server/ (Express)"]
    S1["routes + validateBody"] --> S2["controllers"] --> S3["services: business rules"] --> S4["repositories: storage"]
  end
  C3 -- "JSON over /api" --> S1
```

- **Server layering:** routes → controllers → services → repositories. Each layer only calls the one below it.
- **Errors:** services return `null` for expected failures; controllers throw `AppError`; one error handler shapes `{ error: { code, message } }`.
- **Storage:** an in-memory repository behind an interface, so a database can replace it without touching services.
- **Legacy:** `server/src/legacy/` and `client/src/legacy/` predate these conventions. See `.claude/rules/legacy-areas.md`.

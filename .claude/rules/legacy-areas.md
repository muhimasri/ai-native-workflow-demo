# Legacy Areas: Do Not Imitate

Patterns here are not precedent for new code, even when they sit right next to the code you're writing.

1. **New code is always new-style.** Follow `conventions.md`.
2. **Leave legacy code alone** except for the lines the task needs to change.
3. **Migrate only when the spec says so.** If a task can't be done cleanly without migrating a legacy piece, stop and ask.
4. Plans and specs list any legacy code the work touches, so the developer can decide.

## Legacy in this repo

- `server/src/legacy/contact.js`: an old contact-form handler with inline validation, a `{ success, data }` envelope and `console.log` error handling. Don't copy any of it.
- `client/src/legacy/OldContactForm.jsx`: fetches inside `useEffect` and keeps server data in component state. Don't copy it.

# Testing

- Server: Vitest + Supertest against `createApp()`. Every route covers success, validation failure (400) and each documented error status.
- Client: Vitest + Testing Library. Query by role and label, never by class name or test id when a role exists. Use `userEvent`, not `fireEvent`.
- Services are tested directly with a fresh in-memory repository per test.
- Each task adds the tests for its own behaviour. There is no "write tests" task at the end.
- Never weaken, skip (`.skip`, `.only`, `.todo`) or delete an existing test to get green. If a test looks wrong, stop and ask.

# DEMO-13: Sign up with Google

**Type:** Story | **Priority:** Medium | **Epic:** Accounts | **Depends on:** DEMO-12

## Description

As a new visitor, I want to sign up with my Google account so I don't need another password.

## Acceptance criteria

- A "Continue with Google" button appears on the sign-up form.
- Signing in with Google creates an account, or reuses the one with the same email.
- If Google sign-in fails, the visitor sees an error and can still use the email form.

## Notes

The Google client ID comes from configuration. Tokens must be verified on the server.

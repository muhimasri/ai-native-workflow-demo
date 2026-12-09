import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import SignUpForm from "./SignUpForm.jsx";

function mockFetchOnce(status, body) {
  globalThis.fetch = vi.fn().mockResolvedValueOnce({ ok: status < 400, status, json: async () => body });
}

async function fillAndSubmit(email, password) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Create account" }));
}

describe("SignUpForm", () => {
  afterEach(() => vi.restoreAllMocks());

  it("posts the values and shows the confirmation", async () => {
    mockFetchOnce(201, { id: "1", email: "ana@example.com", createdAt: "2026-12-08T00:00:00.000Z" });
    render(<SignUpForm />);

    await fillAndSubmit("ana@example.com", "a-long-enough-password");

    expect(await screen.findByRole("status")).toHaveTextContent("Account created for ana@example.com.");
    expect(fetch).toHaveBeenCalledWith("/api/signup", expect.objectContaining({ method: "POST" }));
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ email: "ana@example.com", password: "a-long-enough-password" });
    expect(screen.queryByRole("form", { name: "Create your account" })).not.toBeInTheDocument();
  });

  it("shows client-side errors under each input and sends nothing", async () => {
    globalThis.fetch = vi.fn();
    render(<SignUpForm />);

    await fillAndSubmit("ana@", "short");

    const email = screen.getByLabelText("Email");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Enter a valid email address");
    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Password must be at least 12 characters");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("shows the server's field errors under the matching input", async () => {
    mockFetchOnce(400, { error: { code: "VALIDATION_FAILED", message: "Some fields are invalid", fields: { email: "Enter a valid email address" } } });
    render(<SignUpForm />);

    await fillAndSubmit("ana@example.com", "a-long-enough-password");

    expect(await screen.findByText("Enter a valid email address")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Enter a valid email address");
    expect(screen.getByLabelText("Password")).not.toHaveAttribute("aria-invalid");
  });

  it("shows the conflict message and keeps what the user typed", async () => {
    mockFetchOnce(409, { error: { code: "CONFLICT", message: "An account with this email already exists" } });
    render(<SignUpForm />);

    await fillAndSubmit("ana@example.com", "a-long-enough-password");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "An account with this email already exists. Use a different email or sign in.",
    );
    expect(screen.getByLabelText("Email")).toHaveValue("ana@example.com");
    expect(screen.getByLabelText("Password")).toHaveValue("a-long-enough-password");
  });

  it("drops a stale server error once the client finds new errors", async () => {
    mockFetchOnce(400, { error: { code: "VALIDATION_FAILED", message: "Some fields are invalid", fields: { email: "Enter a valid email address" } } });
    render(<SignUpForm />);
    const user = userEvent.setup();

    await fillAndSubmit("ana@example.com", "a-long-enough-password");
    await screen.findByText("Enter a valid email address");

    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), "short");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Password must be at least 12 characters");
    expect(screen.queryByText("Enter a valid email address")).not.toBeInTheDocument();
  });

  describe("pending and failure states", () => {
    it("disables the button while the request is in flight and sends one request", async () => {
      let resolve;
      globalThis.fetch = vi.fn(() => new Promise((r) => (resolve = r)));
      render(<SignUpForm />);
      const user = userEvent.setup();
      await user.type(screen.getByLabelText("Email"), "ana@example.com");
      await user.type(screen.getByLabelText("Password"), "a-long-enough-password");

      await user.click(screen.getByRole("button", { name: "Create account" }));
      const pending = screen.getByRole("button", { name: "Creating account…" });
      expect(pending).toBeDisabled();
      await user.click(pending);
      expect(fetch).toHaveBeenCalledTimes(1);

      resolve({ ok: true, status: 201, json: async () => ({ id: "1", email: "ana@example.com" }) });
      expect(await screen.findByRole("status")).toHaveTextContent("Account created for ana@example.com.");
    });

    it("shows a generic message on a 500 and re-enables the button", async () => {
      mockFetchOnce(500, { error: { code: "INTERNAL", message: "Something went wrong" } });
      render(<SignUpForm />);

      await fillAndSubmit("ana@example.com", "a-long-enough-password");

      expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong. Please try again.");
      expect(screen.getByRole("button", { name: "Create account" })).toBeEnabled();
    });

    it("shows a generic message when the network fails and re-enables the button", async () => {
      globalThis.fetch = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch"));
      render(<SignUpForm />);

      await fillAndSubmit("ana@example.com", "a-long-enough-password");

      expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong. Please try again.");
      expect(screen.getByRole("button", { name: "Create account" })).toBeEnabled();
    });
  });
});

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
});

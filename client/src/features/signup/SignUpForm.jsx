import { useState } from "react";
import { useSignUp } from "./useSignUp.js";
import { validateSignUp } from "./validateSignUp.js";

/**
 * One labelled input with its error message wired for screen readers.
 * @param {{ id: string, label: string, error?: string } & import("react").InputHTMLAttributes<HTMLInputElement>} props
 */
function Field({ id, label, error, ...inputProps }) {
  const errorId = `${id}-error`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={error ? "true" : undefined} aria-describedby={error ? errorId : undefined} {...inputProps} />
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

/** Sign-up form: email and password, replaced by a confirmation on success. */
export default function SignUpForm() {
  const [values, setValues] = useState({ email: "", password: "" });
  const [clientErrors, setClientErrors] = useState({});
  const { status, user, fieldErrors, formError, signUp } = useSignUp();

  if (status === "success") {
    return <p role="status">Account created for {user.email}.</p>;
  }

  const submitting = status === "submitting";
  const errors = Object.keys(clientErrors).length > 0 ? clientErrors : fieldErrors;

  function update(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  function submit(event) {
    event.preventDefault();
    if (submitting) return;
    const found = validateSignUp(values);
    setClientErrors(found);
    if (Object.keys(found).length === 0) signUp(values);
  }

  return (
    <form onSubmit={submit} noValidate aria-label="Create your account">
      {formError && (
        <p role="alert" className="form-error">
          {formError}
        </p>
      )}
      <Field id="signup-email" label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={update} error={errors.email} />
      <Field
        id="signup-password"
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        value={values.password}
        onChange={update}
        error={errors.password}
      />
      <button type="submit" disabled={submitting}>
        {submitting ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}

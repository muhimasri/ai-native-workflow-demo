import { useState } from "react";
import { useSignUp } from "./useSignUp.js";

/** Sign-up form: email and password, replaced by a confirmation on success. */
export default function SignUpForm() {
  const [values, setValues] = useState({ email: "", password: "" });
  const { status, user, signUp } = useSignUp();

  if (status === "success") {
    return <p role="status">Account created for {user.email}.</p>;
  }

  function update(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  function submit(event) {
    event.preventDefault();
    signUp(values);
  }

  return (
    <form onSubmit={submit} noValidate aria-label="Create your account">
      <div className="field">
        <label htmlFor="signup-email">Email</label>
        <input id="signup-email" name="email" type="email" autoComplete="email" value={values.email} onChange={update} />
      </div>
      <div className="field">
        <label htmlFor="signup-password">Password</label>
        <input id="signup-password" name="password" type="password" autoComplete="new-password" value={values.password} onChange={update} />
      </div>
      <button type="submit">Create account</button>
    </form>
  );
}

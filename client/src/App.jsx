import SignUpForm from "./features/signup/SignUpForm.jsx";

/** Root component: page shell with the sign-up form. */
export default function App() {
  return (
    <main className="page">
      <h1>Acme</h1>
      <p>Create your account to get started.</p>
      <SignUpForm />
    </main>
  );
}

import { createApp } from "./app.js";
import { createGoogleVerifier } from "./services/google-verifier.js";

const port = Number(process.env.PORT ?? 3001);
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleVerifier = googleClientId ? createGoogleVerifier(googleClientId) : undefined;

createApp({ googleVerifier }).listen(port, () => console.log(`API listening on http://localhost:${port}`));

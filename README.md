# MachMate frontend (new)

This is a standalone React/Vite client. It does not import code from `frontend/`; the only files reused are the MachMate logo and manufacturing photos in `public/assets/`.

## Run locally

1. Install Node.js 20.19+ or 22.12+.
2. From this directory, run `npm install`.
3. Start Django at `http://localhost:8000`, then start the client with `npm run dev`. Development uses that API origin from `.env.development` so the session cookie stays on the same site.

For a production bundle, run `npm run build`. Set `VITE_API_HOST` to the deployed backend origin when building (see `.env.example`). The Django backend must allow the frontend origin in its CORS and CSRF settings and serve the API routes used by this client.

The frontend includes public pages, login, signup with email OTP verification, forgot-password recovery, buyer project posting and quotation review, maker opportunity search and quotation submission, account/company profiles, and a subscription overview.

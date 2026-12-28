# STEAM Bootcamp — backend

Saves registrations and contact messages, handles payment, sends emails,
and has a protected admin area. It also serves the website itself.

## Run it on your computer
```
cd backend
npm install        # first time only
npm start
```
Open http://localhost:3000. Stop it with Ctrl+C.

Everything runs locally:
- **Database:** built in (`backend/data`), nothing to install.
- **Payment:** a test page (`PAYMENT_PROVIDER=mock`), no real money.
- **Emails:** saved as files in `backend/outbox` instead of being sent.

## Admin area
1. Stop the server, then create an account (it asks for a password):
   ```
   npm run create-admin -- yourname owner
   ```
   Roles: `owner` (everything) or `viewer` (no FIN numbers, ID documents or export).
2. Add the printed key to an authenticator app (Google / Microsoft Authenticator).
3. Start the server and open http://localhost:3000/admin

Security: scrypt-hashed passwords, 2-step codes (TOTP) with replay protection,
account lock after 5 wrong tries (15 min), login rate limit per IP,
httpOnly + SameSite=Strict session cookie, CSRF token + origin check,
role checks, an audit log, and ID documents stored outside the public site.

## API
| Method | Path | What it does |
|---|---|---|
| POST | /api/register | form data `data` (JSON) + `file_0…file_5` images |
| GET | /pay/:id | test payment page |
| GET | /pay/retry/:registrationId | new payment after a failed one |
| POST | /api/contact | JSON: name, email, topic, message |
| GET | /api/stats | places left and the deadline |
| POST | /api/admin/login | username, password, 6-digit code |

## Moving online later
Fill in `.env`: `DATABASE_URL` (Neon or the company PostgreSQL),
`PUBLIC_URL`, `COOKIE_SECURE=true`, and the real payment and email settings.
Never commit `.env`.

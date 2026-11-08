# Foundation

A quiet, black-and-white personal tracking web application for **The Foundation Season** (Jul 1 → Dec 31, 2026).

## Stack

- **Framework:** Next.js 15 (App Router) + TypeScript (strict)
- **Styling:** Tailwind CSS v4 + CSS custom properties (monochrome light & dark tokens, San Francisco system typography)
- **Database:** MongoDB Atlas via Mongoose
- **Validation:** Zod on every Server Action and API payload
- **Auth:** Single-user passphrase (`bcryptjs` verification + `jose` signed `httpOnly` 30-day session cookie)

## Environment Variables

Create `.env.local` in the project root:

```env
MONGODB_URI=mongodb+srv://...
APP_PASSPHRASE_HASH=$2b$10$...
SESSION_SECRET=replace-with-a-32-character-secret
APP_TIMEZONE=Africa/Accra
```

To generate a bcrypt hash for your passphrase:

```bash
node -p "require('bcryptjs').hashSync('your-passphrase', 10)"
```

*(Default local dev passphrase configured in `.env.local`: `ao07`. Note: in `.env.local`, escape `$` as `\$` so Next.js does not interpolate bcrypt `$2b$10$...` segments as variables.)*

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Seed the database** (loads `docs/05-content-seed.md` into MongoDB)
   ```bash
   npm run seed
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) and sign in with your passphrase.

## Testing & Verification

- **Unit tests (`dates.ts` & `streaks.ts`):**
  ```bash
  npm test
  ```
- **Production build:**
  ```bash
  npm run build
  ```
- **End-to-end smoke test (Playwright):**
  ```bash
  npm run test:e2e
  ```

## Deployment

### Vercel
1. Push repository to GitHub and import into Vercel.
2. Set `MONGODB_URI`, `APP_PASSPHRASE_HASH`, `SESSION_SECRET`, and `APP_TIMEZONE` in Vercel Project Settings → Environment Variables.
3. Deploy.

### Docker (Self-hosted)
```bash
docker build -t foundation .
docker run -p 3000:3000 --env-file .env.local foundation
```


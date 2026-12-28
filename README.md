# Developer portfolio

The portfolio of Muhammad Qhair H. Chiong. Next.js, TypeScript, Tailwind CSS, Prisma and PostgreSQL.

## Status

| Part | State |
| --- | --- |
| Public site: home, project pages, contact form | Done |
| Dashboard: projects, skills, experience, education, services, inquiries, settings, uploads | Done |
| Admin sign in | Done |
| Putting it online (Vercel, Neon, Vercel Blob) | Next |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer (the LTS version) and a free [Neon](https://neon.com) account.

1. **Make the database.** In Neon, create a project named `portfolio`. Click **Connect** and copy the connection string.
2. **Install the packages.** Open a terminal in this folder and run `npm install`.
3. **Add your settings.** Copy `.env.example` and name the copy `.env`. Then fill it in:
   - `DATABASE_URL`: the string you copied (the one with `-pooler` in it).
   - `DIRECT_DATABASE_URL`: the same string without `-pooler`.
   - `BETTER_AUTH_SECRET`: run `npm run secret` and paste what it prints.
   - Leave `SITE_URL` as it is, and `BLOB_READ_WRITE_TOKEN` empty.
4. **Create the tables.** Run `npm run db:migrate`.
5. **Add the first content.** Run `npm run db:seed`. Running it again never overwrites anything.
6. **Make your admin account.** Run `npm run admin`, then type your email and a password of 12 or more characters.
7. **Start the site.** Run `npm run dev`. The site is at <http://localhost:3000> and the dashboard is at <http://localhost:3000/admin>.

`.env` holds your database password and your sign-in secret. It is already ignored by Git. Never upload it or paste it in a chat.

**Forgot your password?** Run `npm run admin` again with the same email. It sets a new one and signs out every device.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site while you work |
| `npm run check` | Looks for mistakes: lint, types and tests |
| `npm run build` | Makes the production version. It needs the database, because pages are built from it |
| `npm run admin` | Makes the admin account, or sets a new password |
| `npm run secret` | Prints a random secret for `.env` |
| `npm run db:view` | Opens the database in the browser |
| `npm run db:change` | Makes a new migration after you edit `prisma/schema.prisma` |

Changes from the dashboard show right away. If you change the database another way, the site can take up to an hour to notice.

## Where things are

| Folder | What is inside |
| --- | --- |
| `app/(site)` | The public pages |
| `app/admin` | Sign in and the dashboard |
| `components/` | Buttons, cards, forms, navigation |
| `lib/admin/resources.ts` | The fields of every dashboard list. Add a field here and in the schema |
| `lib/admin/actions.ts` | Everything the dashboard can change. Each action checks the session first |
| `lib/content.ts` | Every database read for the public site. Hidden items are filtered out here |
| `prisma/schema.prisma` | The tables |
| `prisma/content.ts` | The first content, used once by the seed |
| `tests/` | Tests |

## Security

- One admin account and no sign-up. Sign in is blocked for 5 minutes after 5 tries.
- The session is checked on the server in every dashboard page and action.
- The contact form allows 3 messages in 10 minutes from one visitor, and has a trap for bots.
- Uploads are checked by their real content. Pictures are redrawn, which removes hidden details such as location.
- Browsers may only load code from this site.

## Before launch

- Set your graduation year in the dashboard, under Education.
- Upload the corrected resume in Settings. Check it for private details first, because anyone can open it.
- Add real project screenshots. Hide real names in them.
- Publish PrintServeX only if the classmate agrees.
- Keep Services hidden while the site is on Vercel's free plan.
- On Vercel, set every value from `.env.example`. Use a new secret, your real `SITE_URL`, and a Vercel Blob token. Without the token, uploads do not work online.

## Version notes

Prisma stays on version 7 because Better Auth, the sign-in library, does not support Prisma 8 yet. `overrides` in `package.json` moves two of Prisma's own packages to versions without known security problems.

Icons: [Lucide](https://lucide.dev) (ISC). Fonts: Space Grotesk, Inter and JetBrains Mono (SIL Open Font License).

# Developer portfolio

The portfolio of Muhammad Qhair H. Chiong. Next.js, TypeScript, Tailwind CSS, Prisma and PostgreSQL.

## Status

| Part | State |
| --- | --- |
| Public site: home, project pages, contact form | Done |
| Dashboard: projects, tools, experience, education, certifications, services, inquiries, settings, uploads | Done |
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
| `npm run db:tools` | Adds common tools to the dashboard, all hidden. Publish only the ones you use |
| `npm run db:view` | Opens the database in the browser |
| `npm run db:change` | Makes a new migration after you edit `prisma/schema.prisma` |

Changes from the dashboard show right away. If you change the database another way, the site can take up to an hour to notice.

## Where things are

| Folder | What is inside |
| --- | --- |
| `app/(site)` | The public pages |
| `app/admin` | Sign in and the dashboard |
| `components/logo.tsx` | The QC logo. The browser and phone icons are `app/icon.svg` and `app/apple-icon.png` |
| `components/` | Buttons, cards, forms, navigation |
| `lib/admin/resources.ts` | The fields of every dashboard list. Add a field here and in the schema |
| `lib/admin/actions.ts` | Everything the dashboard can change. Each action checks the session first |
| `lib/notify.ts` | Emails you about a new inquiry. The text is in `lib/inquiry-email.ts` |
| `lib/project.ts` | The rules for what a project shows: live status, private code links, videos |
| `lib/link-check.ts` | Visits your live websites when you press "Check live websites" |
| `lib/tool-icons.ts` | Brand icons for the tools section |
| `lib/content.ts` | Every database read for the public site. Hidden items are filtered out here |
| `prisma/schema.prisma` | The tables |
| `prisma/content.ts` | The first content, used once by the seed |
| `tests/` | Tests |

## Showing a project

- **Status.** Live needs a website link and your confirmation that it works. Without both, no Live badge is shown.
- **Private code.** Tick "The repository is private". Visitors see the words, and the link never leaves the server.
- **Website check.** It runs only when you press the button in Projects, and the page shows the day of the last check. It never changes the status.
- **Videos.** YouTube, Vimeo and Loom play on the page, and load only after a visitor presses play.

## Certifications

Add one in the dashboard, under Certifications. The section stays off the site until the first one is published.

## Motion

The idea comes from the slanted blue tail of the logo. The same line draws the logo, shows the steps of a system and wipes in the other theme.

- **System flow line** (`components/flow-line.tsx`). Draws once when it enters the view. A dot travels it when you point at a card or reach it with the keyboard. Add 3 to 6 steps in the dashboard, under Projects, in "How it works, step by step".
- **Theme button** (`lib/theme-sweep.ts`). A slanted line crosses the page in 600ms with the new theme behind it. Other browsers change the theme at once.
- **LED wall** (`components/led-wall.tsx`). Square panels behind the portrait light up once, for about 1.5 seconds, when the page opens. It stands for work with a mobile LED wall crew.
- **Hero text** (`components/hero-text.tsx`). The title types itself once. When the introduction ends with a list like "a, b and c", the three words get a soft mark. Any other sentence stays plain.
- **Contact form** (`components/contact-form.tsx`). Only when the server has saved the message, the form fades out and a large check mark draws itself in its place. The panel keeps its height and the keyboard moves to "Message sent".
- **LED board** (`components/led-board.tsx`, letters in `lib/led-font.ts`). Shows the languages from the dashboard one after another, and starts again after the last one. It runs only while it is on the screen. The pause button stops it, and so does pressing a language. With reduced motion it does not run.
- **Timeline** (`app/components.css`). The blue line follows you down Experience and education, and back up. It is only CSS, tied to scrolling.
- **Project story** (`components/project-story.tsx`). On a project page the picture stays in place and changes with the part being read. It turns on by itself when a project has at least 3 pictures and 3 of these texts: problem, solution, challenges, outcome. The first picture goes with the first text, and so on. On phones each text has its own picture.
- **Copy email** (`components/copy-email.tsx`). The button says "Copied" for 2 seconds, and only when it worked.
- **Still on purpose.** Headings, the text of About me and the Contact panel do not move, because they are for reading. The form only answers what you do.

Most of it is CSS, with small scripts for scrolling, the menu line, the theme and the light in the first tile. Times and curves are at the top of `app/components.css`. Everything is visible without JavaScript, and movement is off for people who ask their device for less motion.

## Security

- One admin account and no sign-up. Sign in is blocked for 5 minutes after 5 tries.
- The session is checked on the server in every dashboard page and action.
- The contact form allows 3 messages in 10 minutes from one visitor, and has a trap for bots.
- A new inquiry is saved first, and then emailed to you with [Resend](https://resend.com) when `RESEND_API_KEY` and `INQUIRY_EMAIL` are set. The email is plain text, so nothing a visitor types can turn into a link that looks official. If the email fails, the message is still in the dashboard.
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

Icons: [Lucide](https://lucide.dev) (ISC) and [Simple Icons](https://simpleicons.org) (CC0). Brand names and logos belong to their owners. Fonts: Space Grotesk, Inter and JetBrains Mono (SIL Open Font License).

# Mystery Message

An anonymous messaging app built with Next.js. Sign up, share your profile link, and receive messages without knowing who sent them.

## Features

- Sign up with email verification (6-digit code, valid for 1 hour)
- Sign in with email or username (NextAuth credentials, JWT sessions)
- Forgot and reset password with an emailed code (valid for 15 minutes, stored hashed)
- Public profile page at `/u/<username>` for sending anonymous messages
- Message ideas generated with Google Gemini
- Dashboard to read messages, copy your profile link and turn the inbox on or off

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Database | MongoDB with Mongoose |
| Auth | NextAuth 4, bcryptjs |
| Validation and forms | Zod, React Hook Form |
| Email | Resend, React Email |
| AI | Google Gemini (`@google/genai`) |
| UI | Tailwind CSS 4, shadcn, Base UI, Lucide |

## Getting started

You need Node.js 20.9 or later, a MongoDB database, a Resend API key and a Gemini API key.

```bash
git clone https://github.com/Maheshs-Github/NextJs.git
cd NextJs/my-app
npm install
```

Create `my-app/.env.local`:

```env
MONGO_URI=your-mongodb-connection-string
NEXTAUTH_SECRET=a-long-random-string
RESEND_API_KEY=your-resend-api-key
GEMINI_API_KEY=your-gemini-api-key
```

Then start the development server and open <http://localhost:3000>:

```bash
npm run dev
```

> Emails are sent from `onboarding@resend.dev`, Resend's test sender, which only delivers to your own Resend account email. Verify a domain in Resend to email other users.

## API routes

| Route | Method | Purpose | Sign-in required |
|---|---|---|---|
| `/api/sign-up` | POST | Register and send a verification code | No |
| `/api/verify-code` | POST | Verify an account | No |
| `/api/check-username-unique` | GET | Check username availability | No |
| `/api/auth/[...nextauth]` | GET, POST | NextAuth handlers | No |
| `/api/forgot-password` | POST | Email a password reset code | No |
| `/api/reset-password` | POST | Set a new password using the code | No |
| `/api/send-message` | POST | Send an anonymous message | No |
| `/api/suggest-messages` | POST | Generate three message ideas | No |
| `/api/get-messages` | GET | List your messages, newest first | Yes |
| `/api/accept-messages` | GET, POST | Read or change inbox status | Yes |
| `/api/delete-message/[messageId]` | DELETE | Delete a message | Yes |
| `/api/test-db` | GET | Check the database connection | No |

## Project structure

```text
my-app/
├── components/      UI components
├── emails/          Email templates
└── src/
    ├── app/         Pages and API routes
    ├── lib/         Database, Gemini and Resend clients
    ├── models/      Mongoose models
    ├── schemas/     Zod schemas
    └── proxy.ts     Redirects for signed-in and signed-out users
Notes/               Learning notes
```

## Known issues

- Deleting a message does not work, and `npm run build` fails type checking. In Next.js 16, `params` is a Promise and must be awaited in `api/delete-message/[messageId]/route.ts`.

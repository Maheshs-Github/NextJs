### What is a Entry Point of the Project 


Your app’s **Next.js entry point is the App Router**, under [`src/app`](/D:/Learning/NextJs/my-app/src/app). For the site’s `/` home page, the main file is [`src/app/page.tsx`](/D:/Learning/NextJs/my-app/src/app/page.tsx).

### How it starts

In [`package.json`](/D:/Learning/NextJs/my-app/package.json), the `dev` script starts Next.js:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start"
}
```

So when you run:

```bash
npm run dev
```

Next.js finds the routes in `src/app` and renders the matching page.

### What happens at `/`

[`src/app/page.tsx`](/D:/Learning/NextJs/my-app/src/app/page.tsx) defines the home page:

```tsx
export default function Home() {
  return (
    <div>
      {/* Home page content */}
    </div>
  );
}
```

The `export default` component is what Next.js renders for the `/` URL.

### The shared layout

Next.js wraps that page in [`src/app/layout.tsx`](/D:/Learning/NextJs/my-app/src/app/layout.tsx), the root layout. It loads global styles and wraps every page with shared UI and providers:

```tsx
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
```

Here, `children` is the matched page—in this case, the `Home` component from `page.tsx`.

### Other routes

The folders under `src/app` define more URLs:

- `src/app/sign-in/page.tsx` → `/sign-in`
- `src/app/dashboard/page.tsx` → `/dashboard`
- `src/app/u/[username]/page.tsx` → `/u/<username>`
- `src/app/api/.../route.ts` → API endpoints

**In short:** `npm run dev` starts Next.js; `src/app/page.tsx` is the entry point for the home page; and `src/app/layout.tsx` wraps it with the app-wide layout.









### What is .env and .env.local


Both files store **environment variables**: configuration values your app reads when it runs, such as database connection strings and API keys. In your project, both files contain variables named `MONGO_URI`, `RESEND_API_KEY`, `NEXT_AUTH_SECRET`, and `GEMINI_API_KEY`. I’ve hidden their values here because they may be sensitive.

- **`.env`** holds project-wide defaults.
- **`.env.local`** is usually for your machine’s local settings. Next.js loads it with higher priority, so if the same variable appears in both files, the `.env.local` value takes precedence.

For example:

```env
# .env
MONGO_URI=mongodb://default-server/mydb
```

```env
# .env.local
MONGO_URI=mongodb://my-local-server/mydb
```

While developing locally, the app uses the value from `.env.local`.

Next.js makes these variables available to server-side code through `process.env`, for example:

```ts
const mongoUri = process.env.MONGO_URI;
```

**Security note:** Your `.gitignore` contains `.env*`, so Git should ignore both files. Keep private keys and secrets out of browser-side code; variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.











# Sign-in Flow in `my-app`

These notes describe how sign-in works in this Next.js app, from starting the form to loading the dashboard.

## 1. Start the app

Run this from the `my-app` folder:

```bash
npm run dev
```

In `package.json`, that command runs:

```json
"dev": "next dev"
```

Next.js starts its development server. When a browser requests a URL, Next.js matches it to a route under `src/app`.

## 2. Next.js finds the sign-in page

The sign-in page is:

```text
src/app/(auth)/sign-in/page.tsx
```

The `(auth)` directory is a route group. It organizes related pages but does not appear in the URL. So this file serves:

```text
/sign-in
```

The page is a client component because it starts with:

```tsx
"use client";
```

It needs to run in the browser to handle form input and navigation.

## 3. The root layout wraps the page

Next.js renders the matched page inside:

```text
src/app/layout.tsx
```

The root layout supplies shared UI and providers, including `AuthProvider`, which wraps the app in NextAuth’s `SessionProvider`:

```tsx
<AuthProvider>
  <Navbar />
  {children}
  <Toaster />
</AuthProvider>
```

Here, `children` is the matched page. For `/sign-in`, it is `SignInPage`; for `/dashboard`, it is `DashboardPage`.

The `SessionProvider` lets client components use `useSession()` to read the current session.

## 4. The sign-in form collects and validates input

The sign-in page creates a React Hook Form instance:

```tsx
const {
  register,
  handleSubmit,
  formState: { errors, isSubmitting },
} = useForm<SignInForm>({
  resolver: zodResolver(signInSchema),
  defaultValues: {
    identifier: "",
    password: "",
  },
});
```

The inputs are registered with the form:

```tsx
<input {...register("identifier")} />
<input {...register("password")} />
```

The `identifier` can be an email or username. The form uses `signInSchema` to validate the input.

When the user submits, this connects the form to the handler:

```tsx
<form onSubmit={handleSubmit(onSubmit)}>
```

React Hook Form validates the fields and, if they pass, calls:

```tsx
onSubmit(data)
```

The `data` object contains the entered identifier and password.

## 5. `onSubmit` asks NextAuth to sign in

The handler calls the NextAuth client function:

```tsx
const result = await signIn("credentials", {
  identifier: data.identifier,
  password: data.password,
  redirect: false,
  callbackUrl: "/dashboard",
});
```

- `"credentials"` selects the credentials provider configured in `options.ts`.
- `identifier` and `password` are sent to NextAuth.
- `callbackUrl` says where a successful sign-in should go.
- `redirect: false` means the handler receives a result and controls the navigation itself.

The `await` pauses `onSubmit` until NextAuth finishes processing the sign-in request.

## 6. The request reaches the NextAuth route

NextAuth’s App Router endpoint is:

```text
src/app/api/auth/[...nextauth]/route.ts
```

It creates a NextAuth handler using the configuration from `options.ts`:

```tsx
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
```

The catch-all route handles NextAuth endpoints under `/api/auth`. A credentials sign-in is sent to:

```text
/api/auth/callback/credentials
```

NextAuth’s client helper handles the request details, including CSRF protection.

## 7. The credentials provider checks the user

The provider is configured in:

```text
src/app/api/auth/[...nextauth]/options.ts
```

Its `authorize()` function decides whether the credentials are valid. In this app, it:

1. Connects to MongoDB with `dbConnect()`.
2. Finds a user by email or username.
3. Rejects the user if they do not exist or are not verified.
4. Compares the submitted password with the stored password hash.
5. Returns selected user information if all checks pass.

The password check is:

```tsx
const isPasswordCorrect = await bcrypt.compare(
  credentials.password,
  user.password
);

if (!isPasswordCorrect) return null;
```

Returning `null` means sign-in failed. Returning a user object means it succeeded:

```tsx
return {
  id: user._id.toString(),
  _id: user._id.toString(),
  username: user.username,
  isVerified: user.isVerified,
  isAcceptingMessages: user.isAcceptingMessage,
};
```

NextAuth’s Credentials provider checks the credentials you provide, but the app is responsible for looking up and managing its users.

## 8. The `jwt` callback stores custom fields in the token

The session strategy is JWT-based:

```tsx
session: {
  strategy: "jwt",
},
```

When a user signs in, NextAuth calls the `jwt` callback. The `user` argument is available at sign-in, so the callback copies the returned fields into the token:

```tsx
async jwt({ token, user }) {
  if (user) {
    token._id = user._id?.toString();
    token.isVerified = user.isVerified;
    token.isAcceptingMessages = user.isAcceptingMessages;
    token.username = user.username;
  }

  return token;
}
```

The callback returns the token so NextAuth can use it for the session. On later session checks, `user` may be absent, but the existing token still contains the saved fields.

## 9. The `session` callback exposes fields to the app

NextAuth calls the `session` callback to build the session object available to the app:

```tsx
async session({ session, token }) {
  if (token) {
    session.user._id = token._id;
    session.user.isVerified = token.isVerified;
    session.user.isAcceptingMessages = token.isAcceptingMessages;
    session.user.username = token.username;
  }

  return session;
}
```

This copies selected fields from the JWT onto `session.user`. Client components can then read them using `useSession()`:

```tsx
const { data: session } = useSession();
const username = session?.user?.username;
```

The custom fields are declared in `src/types/next-auth.d.ts` so TypeScript recognizes them on the session and JWT.

## 10. NextAuth signs and stores the session

The `secret` setting gives NextAuth the key it uses to sign and verify its token:

```tsx
secret: process.env.NEXTAUTH_SECRET,
```

The `.env` and `.env.local` files must use the matching variable name:

```env
NEXTAUTH_SECRET=your-secret-value
```

After successful sign-in, NextAuth sends a session cookie to the browser. The browser includes that cookie on later requests, allowing the app to recognize the signed-in user.

## 11. `onSubmit` handles the result

Because `redirect` is `false`, the sign-in handler decides what to do with the result:

```tsx
if (!result?.ok || result.error) {
  // Show an error toast
} else {
  // Show a success toast
  router.replace(result.url || "/dashboard");
  router.refresh();
}
```

- On failure, the page displays an error toast.
- On success, the page displays a success toast.
- `router.replace()` navigates to the returned URL, or `/dashboard` if no URL is returned.
- `router.refresh()` refreshes the current route’s Next.js data after navigation.

The submit button uses `isSubmitting` to show a loading state and prevent repeat submissions while the request is running.

## 12. The route guard checks access to the dashboard

When the browser navigates to `/dashboard`, `src/proxy.ts` checks for a valid NextAuth token.

```text
/dashboard request
  ├─ Valid token   → allow request through
  └─ No valid token → redirect to /sign-in
```

When a signed-in user visits `/sign-in` or `/`, the proxy redirects them to `/dashboard`.

## 13. The dashboard reads the session and loads data

The dashboard page is:

```text
src/app/dashboard/page.tsx
```

It reads the session:

```tsx
const { data: session, status } = useSession();
const username = session?.user?.username;
```

Once the session is authenticated, the dashboard requests its data from app API routes such as:

```text
/api/get-messages
/api/accept-messages
```

Those routes can use the session to identify which user’s data to return.

## Full flow

```text
npm run dev
  → Next.js starts
  → browser opens /sign-in
  → Next.js matches src/app/(auth)/sign-in/page.tsx
  → src/app/layout.tsx wraps the page
  → user submits the form
  → handleSubmit validates the fields
  → onSubmit calls signIn("credentials", ...)
  → NextAuth sends the request to its credentials callback
  → authorize() checks the user in MongoDB and verifies the password
  → jwt callback copies custom fields into the token
  → NextAuth sends the session cookie to the browser
  → session callback exposes selected token fields on session.user
  → onSubmit navigates to /dashboard
  → proxy checks the token
  → dashboard reads the session and loads messages/settings
```

## What each part is responsible for

| Part | Responsibility |
|---|---|
| Sign-in form | Collects the identifier and password |
| React Hook Form | Validates fields and calls `onSubmit` |
| `onSubmit` | Calls NextAuth, shows feedback, navigates after success |
| `authorize()` | Checks the user and password against MongoDB |
| `jwt` callback | Copies custom user fields into the JWT |
| `session` callback | Copies selected JWT fields onto `session.user` |
| NextAuth session cookie | Lets later requests identify the signed-in user |
| `proxy.ts` | Allows or redirects requests to protected routes |
| Dashboard page | Reads the session and requests dashboard data |









Here’s the flow in detail, following the implementation in your project.

## 1. The user opens the reset page

On the sign-in page, **Forgot password?** links to `/forgot-password`:

```tsx
<a href="/forgot-password">Forgot password?</a>
```

That page starts by asking for an email. After the user submits it, the page sends:

```tsx
await axios.post("/api/forgot-password", { email });
```

The page then shows the code and new-password fields. Submitting those sends:

```tsx
await axios.post("/api/reset-password", {
  email,
  code,
  password,
});
```

## 2. The app creates and emails a reset code

The first request is handled by `src/app/api/forgot-password/route.ts`.

The route checks that the email is a string, connects to MongoDB, then looks for a verified account. The search ignores capitalization:

```ts
const normalizedEmail = email.trim();

const user = await UserModel.findOne({
  email: { $regex: `^${escapeRegex(normalizedEmail)}$`, $options: "i" },
  isVerified: true,
});

if (!user) {
  return NextResponse.json(genericResponse);
}
```

If there’s no matching verified account, it returns a generic success message. This avoids revealing whether an email address has an account.

For a matching account, the API generates a random six-digit code and stores its SHA-256 hash with a 15-minute expiry:

```ts
const code = randomInt(100000, 1000000).toString();

user.passwordResetCode = createHash("sha256")
  .update(code)
  .digest("hex");

user.passwordResetExpiry = new Date(Date.now() + 15 * 60 * 1000);

await user.save();
```

The code and expiry fields are declared in the Mongoose user schema:

```ts
passwordResetCode: { type: String },
passwordResetExpiry: { type: Date },
```

Only the hash is stored in MongoDB. The original six-digit code is sent in the email:

```ts
const { error } = await resend.emails.send({
  from: "onboarding@resend.dev",
  to: user.email,
  subject: "Mystery Message | Password reset code",
  html: `<p>Hello ${user.username},</p>
    <p>Your password reset code is <strong>${code}</strong>.</p>
    <p>It expires in 15 minutes.</p>`,
});
```

If Resend returns an error, the API clears the saved reset code and expiry, then returns an error response. If Resend is using its testing sender, delivery is limited to the email address associated with your Resend account until you verify a domain.

## 3. The user submits the code and new password

The page sends the email, six-digit code, and new password to `POST /api/reset-password`. The route first validates the request:

```ts
if (
  typeof email !== "string" ||
  typeof code !== "string" ||
  !/^\d{6}$/.test(code) ||
  typeof password !== "string" ||
  password.length < 6
) {
  return NextResponse.json(
    { success: false, message: "Enter a valid email, six-digit code, and password of at least 6 characters." },
    { status: 400 }
  );
}
```

It then finds the verified account, again matching email without regard to capitalization. The route hashes the submitted code and compares it with the saved hash:

```ts
const submittedHash = createHash("sha256")
  .update(code)
  .digest();

const storedHash = user?.passwordResetCode
  ? Buffer.from(user.passwordResetCode, "hex")
  : Buffer.alloc(0);

const codeMatches =
  storedHash.length === submittedHash.length &&
  timingSafeEqual(storedHash, submittedHash);
```

It rejects the request if the account or saved code is missing, the code doesn’t match, or the expiry has passed:

```ts
if (
  !user ||
  !codeMatches ||
  !user.passwordResetExpiry ||
  user.passwordResetExpiry <= new Date()
) {
  return NextResponse.json(
    { success: false, message: "The reset code is invalid or expired. Request a new one." },
    { status: 400 }
  );
}
```

## 4. The app saves the new password

If the code is valid, the API hashes the new password with bcrypt, saves it, and clears the reset fields:

```ts
user.password = await bcrypt.hash(password, 10);
user.passwordResetCode = undefined;
user.passwordResetExpiry = undefined;

await user.save();
```

The API responds that the password was reset, and the page sends the user back to sign-in.

A new reset-code request replaces the previous code, so only the most recently emailed code works. The code expires after 15 minutes.
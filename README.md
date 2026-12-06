# Smart Expense Tracker (mobile app)

The iPhone and Android app for Smart Expense Tracker, built with React Native, Expo Router and TypeScript. It talks to the
Laravel backend in the `smart-expense-tracker` repository through its JSON API (see `docs/api.md` there).

## Features

Dashboard with insights, budgets and a 6-month trend; transactions with filters, search, add, edit and delete; accounts
and budgets; custom categories; smart rules; recurring transactions; settings (profile, password, account deletion).
Amounts are NPR with lakh/crore grouping.

## Setup

1. Install Node.js (LTS) and the Expo Go app on your phone.
2. `npm install`
3. Create `.env.local` (git-ignored) with your backend address:

   ```bash
   echo "EXPO_PUBLIC_API_URL=http://$(ipconfig getifaddr en0):8000/api/v1" > .env.local
   ```

4. Start the backend on all network interfaces, from the Laravel repo:

   ```bash
   php artisan serve --host=0.0.0.0 --port=8000
   ```

5. Start the app and open it in Expo Go (same Wi-Fi as your computer):

   ```bash
   npx expo start -c
   ```

## Scripts

| Command | What it does |
| --- | --- |
| `npm test` | unit tests for the money, amount and date helpers |
| `npx tsc --noEmit` | type-check |
| `npm run lint` | lint |

## Structure

- `src/app/` file-based routes (Expo Router): `(auth)` login and register, `(app)` tabs and the More stack
- `src/api/` the API client and response types
- `src/auth/` sign-in state and secure token storage
- `src/features/` data hooks and forms per feature
- `src/components/` shared UI building blocks
- `src/lib/` money, amount and date helpers (unit tested)

## Conventions

Money from the API is a string and is never used in floating-point arithmetic (`toCents`/`fromCents`). The auth token lives
only in secure storage. See `AGENTS.md` for the rules used when generating code.

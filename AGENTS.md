This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Project: Smart Expense Tracker (mobile app)
- React Native + Expo Router + TypeScript. The backend is the Laravel API in the sibling folder
  ../smart-expense-tracker; its reference is ../smart-expense-tracker/docs/api.md. Never invent endpoints; read that file.
- All network calls go through api() in src/api/client.ts. Money values from the API are strings with two decimals
  ("450.50"): never do floating-point arithmetic on them, and show them with formatMoney() from src/lib/money.ts
  (NPR, lakh grouping).
- The auth token is stored only through src/auth/token-storage.ts (expo-secure-store). Never log tokens or passwords.
- Style with the theme in src/theme (useColors) and the building blocks in src/components/ui.tsx. No hard-coded colours.
- Configuration comes from EXPO_PUBLIC_* variables in .env.local (git-ignored). Commit only .env.example.
- Do not install packages without asking. Use "npx expo install <package>" for Expo and React Native packages.
- Check your work with: npx tsc --noEmit && npm run lint

## Server data
- Fetch and cache server data with TanStack Query (client in src/lib/query.ts, provider in src/app/_layout.tsx).
  Put each feature's hooks in src/features/<feature>/, with query keys like ['dashboard'].
- After a change (add, edit or delete a transaction, budget and so on) invalidate the affected keys, at least
  ['dashboard'], so the home screen refreshes.
- The query cache is cleared on sign-out. Never keep one user's data after sign-out.
- Reusable UI lives in src/components (ui.tsx, section-card.tsx, transaction-row.tsx, budget-progress.tsx).
- For money arithmetic use toCents()/fromCents() from src/lib/money.ts, never floating-point maths on strings.

## Forms and lists
- Forms keep their state in useState, send a typed payload through api(), and show the server's per-field messages with
  ApiError.fieldError(). Amounts stay strings; never convert them to numbers for arithmetic.
- After any change to transactions call invalidateMoneyData(queryClient) from
  src/features/transactions/invalidate.ts, so the list, the dashboard and the account balances refresh.
- Lists use useInfiniteQuery with the API's pagination (meta.current_page / meta.last_page) and a FlatList.
- Pickers use OptionPicker, dates use DateField, and modal form screens use FormScreen.

## Accounts and budgets
- Accounts and budgets have no "show" endpoint: edit screens find the item in the cached list (useAccounts / useBudgets).
- After changing an account call invalidateAccounts(queryClient); after changing a budget call invalidateBudgets(queryClient).
- Accounts are archived, never deleted. A budget is one per expense category plus one overall budget.
- Use sanitizeAmount()/normalizeAmount() from src/lib/amount.ts for money text inputs.
- Screens that are not tabs live under the More tab (src/app/(app)/more/...) as a stack.

## Insights, smart rules and recurring
- Insights, rules and recurring screens live in the More stack (src/app/(app)/more/...). Their hooks are in
  src/features/insights, src/features/rules and src/features/recurring.
- An insight's action.target is a screen name, never a URL; open it with openInsightTarget().
- Transaction-changing mutations must also invalidate ['insights']. Use invalidateMoneyData, invalidateBudgets,
  invalidateRecurring or invalidateRules, which already do.
- Recurring edit screens find the item in the cached list; type, frequency and start date are fixed after creation.

## Settings
- Settings live in src/app/(app)/more/settings.tsx and use PATCH /user, PUT /user/password and DELETE /user.
- After a profile change call updateUser() from useAuth() so the rest of the app shows the new name and email.
- After deleting the account call signOut(); the server has already removed every token.
- Never run destructive tests (password change, account deletion) against a real account; use a throwaway user.

## Categories
- The Categories screen lives in src/app/(app)/more/categories/. Built-in categories (is_custom false) are read-only; the
  type of an own category cannot change.
- GET /categories returns per-user usage counts. Build the delete warning with deletionWarning() from
  src/features/categories/deletion-warning.ts.
- After changing a category call invalidateCategories(queryClient, removed). Deleting must pass true, because
  transactions, budgets, rules and recurring schedules that referenced it change too.

# CryptoPulse

A React Native (Expo SDK 57) take-home showcasing a live-polling Redux Toolkit
slice, a context/navigation architecture that avoids unnecessary re-renders,
and a FlashList-based stress test against the DIA Data asset directory.

## Getting started

```bash
npm install
npm run start
```

No API keys or backend required — both endpoints (Coinbase spot price, DIA
quoted assets) are public and unauthenticated.

## Architecture

- **`src/features/livePrice`** — `livePriceSlice` holds the current price and a
  capped 50-entry history ledger (`{ id, timestamp, price, currency }`).
  Polling is implemented with an RTK `createListenerMiddleware` listener
  (`livePricePolling.ts`) rather than a raw `setInterval`: the effect loops on
  `listenerApi.take(matcher, 10_000)`, which races the next `subscriptionStarted`
  / `subscriptionStopped` action against a 10s timeout. A currency switch or
  screen teardown dispatches one of those actions, the `take` resolves
  immediately, and the loop exits — no interval handle to forget to clear, no
  background leak when the user changes currency or leaves the screen.
- **`src/context/AppPreferencesContext.tsx`** — exposes two independent
  contexts, `AccentColorContext` and `FiatCurrencyContext`, instead of one
  combined value. `useFiatCurrency` feeds `useLivePricePolling`; `useAccentColor`
  feeds only presentational styling on the Dashboard.
- **`src/features/heavyLoad`** — fetches `/v1/quotedAssets`, flattens the nested
  payload into `FlatAsset`, and duplicates it up to 500+ rows
  (`buildStressTestDataset`) for the "Simulate Heavy Load" switch on the
  Dashboard.
- **`src/navigation`** — a single native-stack navigator (`Dashboard` →
  `History`) plus `useGuardedNavigation`, described below.

## Locking down double navigation

`useGuardedNavigation` (`src/navigation/useGuardedNavigation.ts`) wraps
`useNavigation()` and keeps its lock in **module scope**, not component state:

```ts
let lastPushTarget: string | null = null;
let lastPushAt = 0;
```

A `useRef`/`useState` flag only protects the one button it's attached to — two
different entry points that both target the same screen (a list row and a
header CTA, for example) can still race past a per-component guard. Because
the lock lives at module scope, every call site in the app shares the same
gate: any `navigate`/`push` to the same route within 750ms of the previous one
is silently dropped, regardless of which component fired it. Screens call
`useGuardedNavigation()` instead of `useNavigation()` and get the same
`navigate`/`push` API back, so there's no bespoke debouncing logic scattered
across individual buttons.

## Insulating the ledger list from context re-renders

Three things combine to keep the accent-color toggle from touching the
history list:

1. **Split contexts.** Accent and currency live in separate providers/contexts
   (see above), so a `useContext(AccentColorContext)` re-render never touches
   anything only subscribed to currency.
2. **The list never subscribes to the context at all.** `HistoryScreen` reads
   only from Redux (`state.livePrice.history`) — it doesn't call
   `useAccentColor()`, so React has no reason to re-render it when that
   context's provider value changes. Only the Dashboard's toggle button and
   price text, which actually call `useAccentColor()`, re-render.
3. **Memoized, stably-keyed rows.** `LedgerListItem` is wrapped in `React.memo`
   and keyed by the snapshot's `id`. Because the reducer appends new snapshots
   with `state.history.push(...)` / `.shift()` under Immer, every existing
   array entry keeps its original object reference — so even on a genuine
   10-second poll update, only the newly-inserted row mounts; the other 49
   recycled `FlashList` rows receive referentially-equal props and skip
   re-rendering.

## Performance stress test

Toggling "Simulate Heavy Load" fetches the DIA directory, flattens it, and
pads it out to 500+ rows, rendered through `FlashList` with a memoized
`AssetListItem` and a stable `key` extractor (`blockchain-address-index-copyN`).
This runs independently of the 10-second Redux price poll, so both can be
active — and scrolling — at the same time without contention.

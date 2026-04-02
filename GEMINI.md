## Project Overview

**OperixxTrade** is a single-file forex price alert web app. Users authenticate via Supabase, monitor live exchange rates, set price targets for 10 currency pairs, and receive instant Telegram notifications when those targets are hit. A background Supabase Edge Function ensures alerts fire even when the browser is closed.

**Scope is intentionally minimal:** authentication + Telegram alerts only. Do not add features outside this scope unless explicitly instructed.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Supabase Setup](#supabase-setup)
4. [Database Schema](#database-schema)
5. [Feature 1 — User Authentication](#feature-1--user-authentication)
6. [Feature 2 — Telegram Integration](#feature-2--telegram-integration)
7. [Feature 3 — Price Alerts & Notifications](#feature-3--price-alerts--notifications)
8. [Edge Functions](#edge-functions)
9. [Frontend Pages](#frontend-pages)
10. [Environment Variables](#environment-variables)
11. [Security & RLS Policies](#security--rls-policies)
12. [Deployment Checklist](#deployment-checklist)

---

## Tech Stack

| Layer        | Technology                                      |
|--------------|-------------------------------------------------|
| Frontend     | React + Vite + Tailwind CSS                     |
| Routing      | React Router (Client-side)                      |
| Backend      | Supabase (Auth, Database, Edge Functions)       |
| Database     | PostgreSQL (via Supabase)                       |
| Realtime     | Supabase Realtime                               |
| Notifications| Telegram Bot API                                |
| Price Feed   | Tiingo API (free tier, API key required)        |
| Deployment   | Vercel (frontend) + Supabase (backend)          |

---

## Project Structure

```
.
├── public/                    # Static public assets (favicon, etc.)
├── src/
│   ├── assets/                # Global styles and local images
│   ├── components/            # Reusable UI components
│   │   ├── AlertCard.tsx
│   │   ├── SetAlertModal.tsx
│   │   ├── CandlestickChart.tsx
│   │   ├── ProtectedRoute.tsx
│   │   ├── TelegramConnectButton.tsx
│   │   └── ToastNotification.tsx
│   ├── lib/                   # Utility functions and API clients
│   │   ├── supabase.ts        # Supabase client (consolidated for SPA)
│   │   ├── tiingoAPI.ts       # Tiingo forex price feed
│   │   └── telegram.ts        # Telegram Bot API helpers
│   ├── pages/                 # Top-level route components
│   │   ├── Login.tsx
│   │   ├── Signup.tsx
│   │   ├── Dashboard.tsx      # Main forex/alert page
│   │   └── Settings.tsx       # Telegram connection settings
│   ├── App.tsx                # Main layout and React Router configuration
│   └── main.tsx               # React application entry point
├── supabase/                  # Supabase backend configuration
│   ├── migrations/
│   │   ├── 001_auth_profiles.sql
│   │   ├── 002_alerts.sql
│   │   └── 003_telegram_accounts.sql
│   └── functions/
│       ├── check-alerts/index.ts  # Edge Function: checks prices vs targets
│       └── send-telegram/index.ts # Edge Function: sends Telegram message
├── index.html                 # Vite entry HTML
├── package.json               # Project dependencies and scripts
├── vite.config.ts             # Vite build configuration
├── .env                       # Environment variables
├── .gitignore                 # Git ignore file
└── GEMINI.md                  # Project documentation
```

---

## Supabase Setup

### 1. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. Note your **Project URL** and **Anon Key** from `Settings > API`.
3. Enable **Email Auth** under `Authentication > Providers > Email`.
   - Turn OFF "Confirm email" during development (optional).
   - Keep it ON for production.

### 2. Install Supabase CLI
```bash
npm install supabase --save-dev
npx supabase login
npx supabase init
npx supabase link --project-ref YOUR_PROJECT_REF
```

### 3. Initialize Supabase Client
```typescript
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

---

## Database Schema

### Migration 001 — User Profiles
```sql
-- supabase/migrations/001_auth_profiles.sql

CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### Migration 002 — Price Alerts
```sql
-- supabase/migrations/002_alerts.sql

CREATE TYPE alert_condition AS ENUM ('above', 'below');
CREATE TYPE alert_status    AS ENUM ('active', 'triggered', 'canceled');

CREATE TABLE alerts (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  pair           TEXT NOT NULL,          -- e.g. 'EUR/USD'
  condition      alert_condition NOT NULL,
  target_price   NUMERIC(18, 8) NOT NULL,
  current_price  NUMERIC(18, 8),
  status         alert_status DEFAULT 'active',
  notify_telegram BOOLEAN DEFAULT TRUE,
  triggered_at   TIMESTAMPTZ,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_alerts_user_id ON alerts(user_id);
CREATE INDEX idx_alerts_status  ON alerts(status);
CREATE INDEX idx_alerts_pair    ON alerts(pair);
```

### Migration 003 — Telegram Accounts
```sql
-- supabase/migrations/003_telegram_accounts.sql

CREATE TABLE telegram_accounts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  telegram_id BIGINT UNIQUE NOT NULL,       -- Telegram user ID
  username    TEXT,                          -- @username (optional)
  chat_id     BIGINT NOT NULL,               -- DM chat ID for sending messages
  linked_at   TIMESTAMPTZ DEFAULT NOW()
);

-- One-time-use tokens for linking Telegram accounts
CREATE TABLE telegram_link_tokens (
  token       TEXT PRIMARY KEY,              -- random 6-digit or UUID token
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  expires_at  TIMESTAMPTZ NOT NULL,
  used        BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Feature 1 — User Authentication

### Sign Up
```typescript
// src/pages/Signup.tsx — core logic
import { useNavigate } from 'react-router-dom'

const navigate = useNavigate()

const handleSignUp = async () => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name }   // stored in raw_user_meta_data → triggers profile insert
    }
  })

  if (error) return showError(error.message)
  navigate('/dashboard')
}
```

### Login
```typescript
// src/pages/Login.tsx — core logic
import { useNavigate } from 'react-router-dom'

const navigate = useNavigate()

const handleLogin = async () => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) return showError(error.message)
  navigate('/dashboard')
}
```

### Logout
```typescript
import { useNavigate } from 'react-router-dom'

const navigate = useNavigate()

await supabase.auth.signOut()
navigate('/login')
```

### Protected Route (replaces Next.js Middleware)
```typescript
// src/components/ProtectedRoute.tsx
import { Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function ProtectedRoute({ children }) {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })
  }, [])

  if (session === undefined) return null  // still loading
  if (!session) return <Navigate to="/login" replace />
  return children
}
```

Use it in `App.tsx` to guard the dashboard routes:
```typescript
// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import Login from './pages/Login'
import Signup from './pages/Signup'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"    element={<Login />} />
        <Route path="/signup"   element={<Signup />} />
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />
        <Route path="/dashboard/settings" element={
          <ProtectedRoute><Settings /></ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  )
}
```

---

## Feature 2 — Telegram Integration

### How the Flow Works
```
User clicks "Connect Telegram"
        ↓
Backend generates a unique 6-digit token (saved in telegram_link_tokens table)
        ↓
User is shown: "Send this code to @OXTradeBot on Telegram: 482910"
        ↓
User opens Telegram → sends the code to the bot
        ↓
Bot receives message → looks up the token → links the Telegram chat_id to the user
        ↓
User's telegram_accounts row is created → connection confirmed on website
```

### Step 1 — Create a Telegram Bot

1. Open Telegram → search **@BotFather**
2. Send `/newbot` → follow prompts → get your **Bot Token**
3. Save the token as `TELEGRAM_BOT_TOKEN` in your environment variables.

### Step 2 — Generate a Link Token (Supabase Edge Function)
```typescript
// supabase/functions/generate-telegram-token/index.ts
import { createClient } from '@supabase/supabase-js'

Deno.serve(async (req) => {
  const { user_id } = await req.json()
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // Generate a 6-digit token
  const token = Math.floor(100000 + Math.random() * 900000).toString()
  const expires_at = new Date(Date.now() + 10 * 60 * 1000).toISOString() // 10 min

  await supabase.from('telegram_link_tokens').insert({
    token,
    user_id,
    expires_at
  })

  return new Response(JSON.stringify({ token }), {
    headers: { 'Content-Type': 'application/json' }
  })
})
```

### Step 3 — Telegram Bot Webhook (Edge Function)
```typescript
// supabase/functions/telegram-webhook/index.ts
import { createClient } from '@supabase/supabase-js'

Deno.serve(async (req) => {
  const body = await req.json()
  const message = body?.message
  if (!message) return new Response('ok')

  const chatId     = message.chat.id
  const telegramId = message.from.id
  const username   = message.from.username
  const text       = message.text?.trim()

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // Check if the message is a valid 6-digit token
  if (/^\d{6}$/.test(text)) {
    const { data: tokenRow } = await supabase
      .from('telegram_link_tokens')
      .select('*')
      .eq('token', text)
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .single()

    if (!tokenRow) {
      await sendTelegramMessage(chatId, '❌ Invalid or expired token. Please generate a new one.')
      return new Response('ok')
    }

    // Link the account
    await supabase.from('telegram_accounts').upsert({
      user_id:     tokenRow.user_id,
      telegram_id: telegramId,
      username,
      chat_id:     chatId
    })

    // Mark token as used
    await supabase
      .from('telegram_link_tokens')
      .update({ used: true })
      .eq('token', text)

    await sendTelegramMessage(chatId, '✅ Your Telegram account has been linked to OperixxTrade! You will now receive forex price alerts here.')
  }

  return new Response('ok')
})

async function sendTelegramMessage(chatId: number, text: string) {
  const token = Deno.env.get('TELEGRAM_BOT_TOKEN')!
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text })
  })
}
```

### Step 4 — Register the Webhook

After deploying the edge function, register it with Telegram once:
```bash
curl "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook" \
  -d "url=https://<YOUR_PROJECT_REF>.supabase.co/functions/v1/telegram-webhook"
```

### Step 5 — Frontend Connect Button
```typescript
// src/components/TelegramConnectButton.tsx

const handleConnect = async () => {
  const { data: { user } } = await supabase.auth.getUser()

  // Call Supabase Edge Function directly (no Next.js API routes in Vite)
  const res = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-telegram-token`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id })
    }
  )
  const { token } = await res.json()

  setLinkToken(token)
  setShowInstructions(true)
  // Display: "Send this code to @OXTradeBot on Telegram: 482910"
  // Poll every 3s to check if telegram_accounts row now exists
}
```

---

## Feature 3 — Price Alerts & Notifications

### Tiingo API Overview

Tiingo provides institutional-quality forex data via a REST API. A free-tier account supports up to 50 requests/hour and covers all 10 required currency pairs. Sign up at [https://www.tiingo.com](https://www.tiingo.com) to obtain your API token.

- **Top-of-book (latest price):** `GET https://api.tiingo.com/tiingo/fx/top?tickers={ticker}&token={TIINGO_API_KEY}`
- **Historical OHLCV:** `GET https://api.tiingo.com/tiingo/fx/{ticker}/prices?startDate={date}&resampleFreq={freq}&token={TIINGO_API_KEY}`
- Pair format: lowercase, no slash — e.g. `eurusd`, `gbpusd`, `usdjpy`
- Response fields: `ticker`, `quoteTimestamp`, `bidPrice`, `askPrice`, `midPrice`

### Step 1 — Live Price Feed (Tiingo API)
```typescript
// src/lib/tiingoAPI.ts

const TIINGO_BASE_URL = 'https://api.tiingo.com/tiingo/fx'

// Maps display pair (EUR/USD) to Tiingo ticker (eurusd)
const PAIR_TO_TICKER: Record<string, string> = {
  'EUR/USD': 'eurusd',
  'GBP/USD': 'gbpusd',
  'USD/JPY': 'usdjpy',
  'USD/CHF': 'usdchf',
  'AUD/USD': 'audusd',
  'USD/CAD': 'usdcad',
  'NZD/USD': 'nzdusd',
  'EUR/GBP': 'eurgbp',
  'EUR/JPY': 'eurjpy',
  'GBP/JPY': 'gbpjpy',
}

// Reverse map: ticker → display pair
const TICKER_TO_PAIR: Record<string, string> = Object.fromEntries(
  Object.entries(PAIR_TO_TICKER).map(([pair, ticker]) => [ticker, pair])
)

/**
 * Fetch the latest mid-price for a single pair via Tiingo top-of-book endpoint.
 */
export async function fetchLatestPrice(pair: string): Promise<number | null> {
  const ticker = PAIR_TO_TICKER[pair]
  if (!ticker) return null

  const apiKey = import.meta.env.VITE_TIINGO_API_KEY
  const url = `${TIINGO_BASE_URL}/top?tickers=${ticker}&token=${apiKey}`

  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' }
    })
    if (!res.ok) throw new Error(`Tiingo error: ${res.status}`)
    const data: Array<{ ticker: string; midPrice: number; bidPrice: number; askPrice: number }> = await res.json()
    return data[0]?.midPrice ?? null
  } catch (err) {
    console.error(`Failed to fetch Tiingo price for ${pair}:`, err)
    return null
  }
}

/**
 * Fetch latest prices for multiple pairs in a single Tiingo request.
 * Returns a map of { 'EUR/USD': 1.0854, ... }
 */
export async function fetchBatchPrices(
  pairs: string[]
): Promise<Record<string, number>> {
  const apiKey = import.meta.env.VITE_TIINGO_API_KEY
  const tickers = pairs
    .map(p => PAIR_TO_TICKER[p])
    .filter(Boolean)
    .join(',')

  if (!tickers) return {}

  const url = `${TIINGO_BASE_URL}/top?tickers=${tickers}&token=${apiKey}`

  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' }
    })
    if (!res.ok) throw new Error(`Tiingo batch error: ${res.status}`)
    const data: Array<{ ticker: string; midPrice: number }> = await res.json()

    return data.reduce<Record<string, number>>((acc, item) => {
      const pair = TICKER_TO_PAIR[item.ticker]
      if (pair && item.midPrice) acc[pair] = item.midPrice
      return acc
    }, {})
  } catch (err) {
    console.error('Failed to fetch Tiingo batch prices:', err)
    return {}
  }
}

/**
 * Fetch historical OHLCV data for a pair (used for charts).
 * resampleFreq: '1min' | '5min' | '15min' | '30min' | '1hour' | '4hour' | '1day'
 */
export async function fetchHistoricalPrices(
  pair: string,
  startDate: string,       // 'YYYY-MM-DD'
  endDate: string,         // 'YYYY-MM-DD'
  resampleFreq = '1hour'
): Promise<Array<{ date: string; open: number; high: number; low: number; close: number }>> {
  const ticker = PAIR_TO_TICKER[pair]
  if (!ticker) return []

  const apiKey = import.meta.env.VITE_TIINGO_API_KEY
  const url =
    `${TIINGO_BASE_URL}/${ticker}/prices` +
    `?startDate=${startDate}&endDate=${endDate}` +
    `&resampleFreq=${resampleFreq}&token=${apiKey}`

  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' }
    })
    if (!res.ok) throw new Error(`Tiingo historical error: ${res.status}`)
    return await res.json()
  } catch (err) {
    console.error(`Failed to fetch Tiingo historical data for ${pair}:`, err)
    return []
  }
}

/**
 * Poll live prices for a list of pairs, invoking onPrice on each update.
 * Uses Tiingo's batch endpoint to minimise API calls.
 * Returns a cleanup function to stop polling.
 */
export function subscribeToPrices(
  pairs: string[],
  onPrice: (pair: string, price: number) => void,
  intervalMs = 30_000   // 30 s — respects Tiingo free-tier rate limits
): () => void {
  let active = true

  const poll = async () => {
    while (active) {
      const prices = await fetchBatchPrices(pairs)
      for (const [pair, price] of Object.entries(prices)) {
        onPrice(pair, price)
      }
      await new Promise(resolve => setTimeout(resolve, intervalMs))
    }
  }

  poll()
  return () => { active = false }
}
```

### Step 2 — Create an Alert
```typescript
// Supabase insert — called when user submits the Set Alert modal

const createAlert = async ({
  pair,           // e.g. 'EUR/USD'
  condition,      // 'above' | 'below'
  targetPrice
}) => {
  const { data: { user } } = await supabase.auth.getUser()

  const { error } = await supabase.from('alerts').insert({
    user_id:         user.id,
    pair,
    condition,
    target_price:    targetPrice,
    notify_telegram: true,
    status:          'active'
  })

  if (error) throw error
}
```

### Step 3 — Check Alerts (Scheduled Edge Function)

This function runs every 30 seconds via Supabase Cron (pg_cron) or an external cron trigger. It uses Tiingo's batch endpoint so all active pairs are fetched in a **single API call**, keeping usage well within the free-tier rate limit.

```typescript
// supabase/functions/check-alerts/index.ts
import { createClient } from '@supabase/supabase-js'

// Maps display pair to Tiingo ticker
const PAIR_TO_TICKER: Record<string, string> = {
  'EUR/USD': 'eurusd',
  'GBP/USD': 'gbpusd',
  'USD/JPY': 'usdjpy',
  'USD/CHF': 'usdchf',
  'AUD/USD': 'audusd',
  'USD/CAD': 'usdcad',
  'NZD/USD': 'nzdusd',
  'EUR/GBP': 'eurgbp',
  'EUR/JPY': 'eurjpy',
  'GBP/JPY': 'gbpjpy',
}

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // Fetch all active alerts
  const { data: alerts } = await supabase
    .from('alerts')
    .select(`
      *,
      profiles!inner(id),
      telegram_accounts(chat_id)
    `)
    .eq('status', 'active')

  if (!alerts?.length) return new Response('No active alerts')

  // Get unique pairs and build a comma-separated Tiingo tickers list
  const uniquePairs = [...new Set(alerts.map((a) => a.pair))]
  const tickers = uniquePairs
    .map((p) => PAIR_TO_TICKER[p])
    .filter(Boolean)
    .join(',')

  // Single batch request to Tiingo — much more efficient than one call per pair
  const tiingoToken = Deno.env.get('TIINGO_API_KEY')!
  const prices: Record<string, number> = {}

  try {
    const res = await fetch(
      `https://api.tiingo.com/tiingo/fx/top?tickers=${tickers}&token=${tiingoToken}`,
      { headers: { 'Content-Type': 'application/json' } }
    )

    if (!res.ok) throw new Error(`Tiingo API error: ${res.status}`)

    const data: Array<{ ticker: string; midPrice: number }> = await res.json()

    // Rebuild reverse map on the fly
    const TICKER_TO_PAIR = Object.fromEntries(
      Object.entries(PAIR_TO_TICKER).map(([pair, ticker]) => [ticker, pair])
    )

    for (const item of data) {
      const pair = TICKER_TO_PAIR[item.ticker]
      if (pair && item.midPrice) prices[pair] = item.midPrice
    }
  } catch (err) {
    console.error('Tiingo batch fetch failed:', err)
    return new Response('Failed to fetch prices from Tiingo', { status: 500 })
  }

  // Check each alert against the fetched prices
  for (const alert of alerts) {
    const currentPrice = prices[alert.pair]
    if (currentPrice === undefined) continue

    const isTriggered =
      (alert.condition === 'above' && currentPrice >= alert.target_price) ||
      (alert.condition === 'below' && currentPrice <= alert.target_price)

    if (isTriggered) {
      // Mark alert as triggered
      await supabase
        .from('alerts')
        .update({
          status:        'triggered',
          current_price: currentPrice,
          triggered_at:  new Date().toISOString()
        })
        .eq('id', alert.id)

      // Send Telegram notification if linked
      if (alert.notify_telegram && alert.telegram_accounts?.chat_id) {
        await sendTelegramAlert({
          chatId:       alert.telegram_accounts.chat_id,
          pair:         alert.pair,
          condition:    alert.condition,
          targetPrice:  alert.target_price,
          currentPrice
        })
      }
    }
  }

  return new Response('Alerts checked successfully')
})

async function sendTelegramAlert({
  chatId,
  pair,
  condition,
  targetPrice,
  currentPrice
}: {
  chatId: number
  pair: string
  condition: string
  targetPrice: number
  currentPrice: number
}) {
  const token = Deno.env.get('TELEGRAM_BOT_TOKEN')!
  const direction = condition === 'above' ? '📈 risen above' : '📉 fallen below'
  const text =
    `🔔 *Forex Alert Triggered!*\n\n` +
    `*${pair}* has ${direction} your target.\n\n` +
    `🎯 Target: ${targetPrice}\n` +
    `💱 Current: ${currentPrice.toFixed(5)}\n\n` +
    `_Powered by OperixxTrade_`

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id:    chatId,
      text,
      parse_mode: 'Markdown'
    })
  })
}
```

### Step 4 — Schedule the Check Function (pg_cron)

In the Supabase SQL editor, enable the cron job:
```sql
-- Run check-alerts every 30 seconds via pg_cron
SELECT cron.schedule(
  'check-price-alerts',
  '30 seconds',
  $$
    SELECT net.http_post(
      url   := 'https://<YOUR_PROJECT_REF>.supabase.co/functions/v1/check-alerts',
      headers := '{"Authorization": "Bearer <SERVICE_ROLE_KEY>"}'::jsonb
    );
  $$
);
```

---

## Edge Functions

| Function                  | Trigger         | Purpose                                        |
|---------------------------|-----------------|------------------------------------------------|
| `generate-telegram-token` | HTTP POST       | Creates a 6-digit link token for Telegram      |
| `telegram-webhook`        | Telegram POST   | Receives messages, validates token, links user |
| `check-alerts`            | Cron (30s)      | Fetches prices via Tiingo, checks targets, fires alerts |

Deploy all functions:
```bash
npx supabase functions deploy generate-telegram-token
npx supabase functions deploy telegram-webhook
npx supabase functions deploy check-alerts
```

---

## Frontend Pages

### `/signup` — Sign Up Page
- Fields: Full Name, Email, Password
- CTA: "Create Account"
- Link: "Already have an account? Login here"
- Right panel: testimonial carousel (lavender background)

### `/login` — Login Page
- Fields: Email, Password
- CTA: "Login"
- Link: "Don't have an account? Sign up here"
- Right panel: same testimonial carousel

### `/dashboard` — Main Forex & Alerts Page
- **Top bar:** EUR/USD rate ticker (Bid, Ask, 24H Change, Spread) — sourced from Tiingo `bidPrice` / `askPrice`
- **Chart section:** Line/candlestick chart via lightweight-charts or Recharts, populated from Tiingo historical endpoint
- **Tab selector:** Chart | Details | History | Info
- **Time range:** 1D | 7D | 1M | 3M | 6M | 1Y | ALL
- **"My Alerts" section:** Filterable by Active | Triggered | Canceled
- **"+ Set New Alert" button:** Modal with pair, condition, target price
- **Toast notifications:** In-app alert when target is hit (via Supabase Realtime)

### `/dashboard/settings` — Telegram Settings Page
- Show connection status (connected/not connected)
- "Connect Telegram" button → shows 6-digit token + instructions
- Option to disconnect Telegram

---

## Environment Variables

Create a `.env.local` file in the project root:
```env
# Supabase
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Tiingo (safe to expose to browser — read-only API token)
VITE_TIINGO_API_KEY=your-tiingo-api-token

# Only used in Edge Functions / server-side (never expose to client)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Telegram
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
TELEGRAM_BOT_USERNAME=OXTradeBot
```

Set Edge Function secrets in Supabase:
```bash
npx supabase secrets set TIINGO_API_KEY=your-tiingo-api-token
npx supabase secrets set TELEGRAM_BOT_TOKEN=your-bot-token
npx supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

> **Note:** The Tiingo API token is read-only and safe to include in client-side environment variables (prefixed `VITE_`). It cannot be used to write or modify account data.

---

## Security & RLS Policies

Enable Row Level Security on all tables and apply policies:
```sql
-- profiles: users can only read/update their own profile
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own profile only" ON profiles
  USING (auth.uid() = id);

-- alerts: users can only CRUD their own alerts
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own alerts only" ON alerts
  USING (auth.uid() = user_id);

-- telegram_accounts: users can only see their own linked account
ALTER TABLE telegram_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own telegram only" ON telegram_accounts
  USING (auth.uid() = user_id);

-- telegram_link_tokens: users can only see their own tokens
ALTER TABLE telegram_link_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own tokens only" ON telegram_link_tokens
  USING (auth.uid() = user_id);
```

---

## Deployment Checklist

- [ ] Supabase project created and configured
- [ ] Email auth enabled in Supabase dashboard
- [ ] All 3 SQL migrations run successfully
- [ ] RLS policies applied to all tables
- [ ] Tiingo account created and API token obtained from [https://www.tiingo.com](https://www.tiingo.com)
- [ ] Telegram bot created via @BotFather
- [ ] All 3 Edge Functions deployed
- [ ] Telegram webhook registered with correct URL
- [ ] pg_cron job scheduled for `check-alerts`
- [ ] Environment variables set in `.env.local` and Supabase secrets (`TIINGO_API_KEY`, `TELEGRAM_BOT_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY`)
- [ ] Frontend deployed to Vercel with env vars configured (including `VITE_TIINGO_API_KEY`)
- [ ] End-to-end test: Sign up → Connect Telegram → Set alert → Verify notification received

---

## Quick Start
```bash
# 1. Clone and install dependencies
git clone https://github.com/your-username/OperixxTrade.git
cd OperixxTrade
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Fill in Supabase URL, keys, Tiingo API token, and Telegram bot token

# 3. Run Supabase migrations
npx supabase db push

# 4. Deploy Edge Functions
npx supabase functions deploy --all

# 5. Register Telegram webhook
curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=<FUNCTION_URL>"

# 6. Start the development server
npm run dev
```

---

*Built with React · Vite · Supabase · Tiingo API · Telegram Bot API*
export const SUPPORTED_PAIRS: Record<string, { base: string; quote: string }> = {
  'eurusd': { base: 'EUR', quote: 'USD' },
  'gbpusd': { base: 'GBP', quote: 'USD' },
  'usdjpy': { base: 'USD', quote: 'JPY' },
  'usdchf': { base: 'USD', quote: 'CHF' },
  'audusd': { base: 'AUD', quote: 'USD' },
  'usdcad': { base: 'USD', quote: 'CAD' },
  'nzdusd': { base: 'NZD', quote: 'USD' },
  'eurgbp': { base: 'EUR', quote: 'GBP' },
  'eurjpy': { base: 'EUR', quote: 'JPY' },
  'gbpjpy': { base: 'GBP', quote: 'JPY' },
};

export type TickData = {
  ticker: string;
  date: string;
  bidPrice: number;
  askPrice: number;
  midPrice: number;
};

let ws: WebSocket | null = null;
let subscribers: ((tick: TickData) => void)[] = [];

export function subscribeToForexPrices(
  onPrice: (tick: TickData) => void
): () => void {
  subscribers.push(onPrice);

  if (!ws) {
    connectWebSocket();
  }

  return () => {
    subscribers = subscribers.filter((cb) => cb !== onPrice);
    if (subscribers.length === 0 && ws) {
      ws.close();
      ws = null;
    }
  };
}

function connectWebSocket() {
  const apiKey = import.meta.env.VITE_TIINGO_API_KEY;
  if (!apiKey) {
    console.error('Missing VITE_TIINGO_API_KEY environment variable. Using mock data fallback.');
    startMockDataFallback();
    return;
  }

  ws = new WebSocket('wss://api.tiingo.com/fx');

  ws.onopen = () => {
    console.log('Tiingo Forex WebSocket Connected');
    const subscribeMsg = {
      eventName: 'subscribe',
      authorization: apiKey,
      eventData: {
        thresholdLevel: 5, // Top of book
        tickers: Object.keys(SUPPORTED_PAIRS),
      },
    };
    ws?.send(JSON.stringify(subscribeMsg));
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      // Tiingo fx WebSocket message format:
      // data.messageType === 'A' (A = new data)
      // data.data = [messageType, ticker, date, bidPrice, askPrice, midPrice]
      if (data.messageType === 'A' && Array.isArray(data.data)) {
        const tickData = data.data;
        const ticker = tickData[1] as string;
        const date = tickData[2] as string;
        const bidPrice = tickData[3] as number;
        const askPrice = tickData[4] as number;
        const midPrice = tickData[5] as number;

        const tick: TickData = { ticker, date, bidPrice, askPrice, midPrice };
        subscribers.forEach((cb) => cb(tick));
      }
    } catch (err) {
      console.error('Error parsing Tiingo WS message', err);
    }
  };

  ws.onerror = (error) => {
    console.error('Tiingo WebSocket Error:', error);
  };

  ws.onclose = () => {
    console.log('Tiingo WebSocket Disconnected');
    // Reconnect logic if subscribers still exist
    if (subscribers.length > 0) {
      setTimeout(connectWebSocket, 5000);
    } else {
      ws = null;
    }
  };
}

// Fallback for demonstration when no API key is provided
let mockInterval: ReturnType<typeof setInterval> | null = null;
function startMockDataFallback() {
  if (mockInterval) return;
  mockInterval = setInterval(() => {
    if (subscribers.length === 0) {
      if (mockInterval) clearInterval(mockInterval);
      mockInterval = null;
      return;
    }

    const pairs = Object.keys(SUPPORTED_PAIRS);
    const randomPair = pairs[Math.floor(Math.random() * pairs.length)];
    const basePrice = randomPair.includes('jpy') ? 150 : 1.1;
    const midPrice = basePrice + (Math.random() * 0.02 - 0.01);
    
    const tick: TickData = {
      ticker: randomPair,
      date: new Date().toISOString(),
      bidPrice: midPrice - 0.0001,
      askPrice: midPrice + 0.0001,
      midPrice: midPrice,
    };
    subscribers.forEach((cb) => cb(tick));
  }, 2000);
}

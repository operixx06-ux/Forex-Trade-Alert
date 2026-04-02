import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import ReactApexChart from 'react-apexcharts';
import type { TickData } from '../lib/tiingoAPI';
import type { ApexOptions } from 'apexcharts';

type TimeFrame = '1D' | '7D' | '1M' | '3M' | '6M' | '1Y' | 'ALL';

interface ChartProps {
  currentPair: string;
  tickerData: TickData | null;
}

export default function Chart({ currentPair, tickerData }: ChartProps) {
  const [activeTimeframe, setActiveTimeframe] = useState<TimeFrame>('1M');
  const [series, setSeries] = useState<any[]>([]);

  useEffect(() => {
    const generateData = (days: number) => {
      const candleData = [];
      const volumeData = [];
      const time = Date.now() - days * 24 * 60 * 60 * 1000;
      let currentPrice = currentPair.includes('jpy') ? 150 : 1.1;

      for (let i = 0; i < days; i++) {
        const isGreen = Math.random() > 0.45;
        const volatility = currentPrice * 0.005; // 0.5% volatility
        
        const open = currentPrice;
        const close = isGreen ? open + (Math.random() * volatility) : open - (Math.random() * volatility);
        const high = Math.max(open, close) + (Math.random() * volatility * 0.5);
        const low = Math.min(open, close) - (Math.random() * volatility * 0.5);
        
        const t = time + i * 24 * 60 * 60 * 1000;

        candleData.push({
          x: t,
          y: [
            parseFloat(open.toFixed(5)),
            parseFloat(high.toFixed(5)),
            parseFloat(low.toFixed(5)),
            parseFloat(close.toFixed(5))
          ]
        });

        volumeData.push({
          x: t,
          y: Math.floor(Math.random() * 1000),
          fillColor: close >= open ? 'rgba(52, 211, 153, 0.4)' : 'rgba(251, 113, 133, 0.4)'
        });

        currentPrice = close;
      }
      return { candleData, volumeData };
    };

    let days = 30; // default 1M
    switch (activeTimeframe) {
      case '1D': days = 1; break;
      case '7D': days = 7; break;
      case '1M': days = 30; break;
      case '3M': days = 90; break;
      case '6M': days = 180; break;
      case '1Y': days = 365; break;
      case 'ALL': days = 1000; break;
    }
    
    let candleData: any[] = [];
    let volumeData: any[] = [];

    if (activeTimeframe === '1D') {
        const time = Date.now() - 24 * 60 * 60 * 1000;
        let currentPrice = currentPair.includes('jpy') ? 150 : 1.1;
        for (let i = 0; i < 24; i++) {
            const isGreen = Math.random() > 0.45;
            const volatility = currentPrice * 0.001;
            const open = currentPrice;
            const close = isGreen ? open + (Math.random() * volatility) : open - (Math.random() * volatility);
            const high = Math.max(open, close) + (Math.random() * volatility * 0.5);
            const low = Math.min(open, close) - (Math.random() * volatility * 0.5);
            const t = time + i * 60 * 60 * 1000;
            
            candleData.push({
                x: t,
                y: [
                  parseFloat(open.toFixed(5)),
                  parseFloat(high.toFixed(5)),
                  parseFloat(low.toFixed(5)),
                  parseFloat(close.toFixed(5))
                ]
            });

            volumeData.push({
              x: t,
              y: Math.floor(Math.random() * 1000),
              fillColor: close >= open ? 'rgba(52, 211, 153, 0.4)' : 'rgba(251, 113, 133, 0.4)'
            });
            currentPrice = close;
        }
    } else {
        const generated = generateData(days);
        candleData = generated.candleData;
        volumeData = generated.volumeData;
    }
    
    setSeries([
      {
        name: 'Candle',
        type: 'candlestick',
        data: candleData
      },
      {
        name: 'Volume',
        type: 'bar',
        data: volumeData
      }
    ]);

  }, [activeTimeframe, currentPair]);

  // Update chart with live ticks from Tiingo
  useEffect(() => {
    if (!tickerData) return;

    const t = new Date(tickerData.date).getTime();
    const price = tickerData.midPrice;

    setSeries(prev => {
      if (prev.length === 0) return prev;

      const newSeries = [...prev];
      const candleSeries = [...newSeries[0].data];
      
      if (candleSeries.length > 0) {
        const lastCandle = { ...candleSeries[candleSeries.length - 1] };
        lastCandle.y = [...lastCandle.y];
        
        lastCandle.y[1] = Math.max(lastCandle.y[1], price);
        lastCandle.y[2] = Math.min(lastCandle.y[2], price);
        lastCandle.y[3] = price;

        candleSeries[candleSeries.length - 1] = lastCandle;
        newSeries[0] = { ...newSeries[0], data: candleSeries };
      }

      return newSeries;
    });

  }, [tickerData]);

  const options: ApexOptions = {
    chart: {
      type: 'candlestick',
      height: 320,
      toolbar: { show: false },
      background: 'transparent',
      animations: { enabled: false },
      fontFamily: 'Inter, sans-serif',
    },
    plotOptions: {
      candlestick: {
        colors: {
          upward: '#34D399',
          downward: '#FB7185'
        },
        wick: {
          useFillColor: true,
        }
      },
      bar: {
        columnWidth: '80%',
      }
    },
    stroke: {
      width: [1, 0] // 1 for candlestick, 0 for bar
    },
    grid: {
      borderColor: '#F1F5F9',
      strokeDashArray: 0,
      xaxis: { lines: { show: true } },
      yaxis: { lines: { show: true } },
      padding: { top: 0, right: 0, bottom: 0, left: 10 }
    },
    xaxis: {
      type: 'datetime',
      labels: {
        style: { colors: '#64748B', fontSize: '11px', fontWeight: 600 },
        datetimeUTC: false,
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false }
    },
    yaxis: [
      {
        seriesName: 'Candle',
        labels: {
          style: { colors: '#64748B', fontSize: '11px', fontWeight: 600 },
          formatter: (value) => value.toFixed(5),
        },
        tooltip: { enabled: true }
      },
      {
        seriesName: 'Volume',
        show: false,
        max: (max) => max * 4 // Push volume bars to the bottom 25% of chart
      }
    ],
    tooltip: {
      theme: 'dark',
      shared: true,
      custom: [
        function({seriesIndex, dataPointIndex, w}) {
          if (!w.globals.seriesCandleO[seriesIndex]) return '';
          const o = w.globals.seriesCandleO[seriesIndex][dataPointIndex];
          const h = w.globals.seriesCandleH[seriesIndex][dataPointIndex];
          const l = w.globals.seriesCandleL[seriesIndex][dataPointIndex];
          const c = w.globals.seriesCandleC[seriesIndex][dataPointIndex];
          if (o === undefined) return '';
          return (
            '<div class="px-3 py-2 bg-slate-800 text-white rounded-lg shadow-xl text-xs font-mono">' +
            'O: <span class="text-slate-300">' + o.toFixed(5) + '</span><br/>' +
            'H: <span class="text-slate-300">' + h.toFixed(5) + '</span><br/>' +
            'L: <span class="text-slate-300">' + l.toFixed(5) + '</span><br/>' +
            'C: <span class="text-slate-300">' + c.toFixed(5) + '</span>' +
            '</div>'
          );
        },
        function({series, seriesIndex, dataPointIndex, w}) {
          if (!w.globals.series[seriesIndex]) return '';
          const vol = w.globals.series[seriesIndex][dataPointIndex];
          if (vol === undefined) return '';
          return '<div class="px-3 py-2 bg-slate-800 text-white rounded-lg shadow-xl text-xs font-mono">Vol: ' + vol + '</div>';
        }
      ]
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
    >
      
      {/* Chart Header Controls */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex bg-slate-50 rounded-lg p-1 gap-1">
          <button className="bg-indigo-500 text-white px-4 py-1.5 rounded-md text-[11px] font-bold tracking-wide shadow-sm">Chart</button>
          <button className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 px-4 py-1.5 rounded-md text-[11px] font-bold tracking-wide transition-colors">Depth</button>
          <button className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 px-4 py-1.5 rounded-md text-[11px] font-bold tracking-wide transition-colors">Funding</button>
          <button className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 px-4 py-1.5 rounded-md text-[11px] font-bold tracking-wide transition-colors">Details</button>
        </div>
        
        <div className="flex space-x-1 bg-slate-50 rounded-lg p-1">
          {(['1D', '7D', '1M', '3M', '6M', '1Y', 'ALL'] as TimeFrame[]).map((tf) => (
            <button 
              key={tf}
              onClick={() => setActiveTimeframe(tf)}
              className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition-colors ${
                activeTimeframe === tf ? 'bg-indigo-500 text-white shadow-sm' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chart Area */}
      <div className="w-full h-[320px]">
        {series.length > 0 && (
          <ReactApexChart 
            options={options} 
            series={series} 
            type="candlestick" 
            height={320} 
          />
        )}
      </div>

    </motion.div>
  );
}

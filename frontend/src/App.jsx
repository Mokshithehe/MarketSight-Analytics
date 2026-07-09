import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Activity, BarChart2, Layers } from 'lucide-react';

const COMPANIES = [
  { name: "Reliance Industries (NSE)", id: "RELIANCE" },
  { name: "Tata Consultancy Services (NSE)", id: "TCS" },
  { name: "HDFC Bank (NSE)", id: "HDFCBANK" },
  { name: "Infosys (NSE)", id: "INFY" },
  { name: "State Bank of India (NSE)", id: "SBIN" },
  { name: "Apple Inc. (NASDAQ)", id: "AAPL" },
  { name: "Microsoft Corp. (NASDAQ)", id: "MSFT" },
  { name: "NVIDIA Corp. (NASDAQ)", id: "NVDA" },
  { name: "Tesla Inc. (NASDAQ)", id: "TSLA" }
];

export default function App() {
  const [selectedTicker, setSelectedTicker] = useState("RELIANCE");
  const [forecastDays, setForecastDays] = useState(7);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const fetchMarketData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/forecast/${selectedTicker}?days=${forecastDays}`);
        if (!response.ok) throw new Error("Failed to fetch data from the analytics server.");
        const jsonPayload = await response.json();
        setData(jsonPayload);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMarketData();
  }, [selectedTicker, forecastDays]);

  // Combine historical and forecast data for a unified timeline view
  const getCombinedChartData = () => {
    if (!data) return [];
    const historical = data.historicalData.slice(-60).map(d => ({ ...d, type: 'Historical' }));
    const forecast = data.forecastData.map(d => ({ ...d, type: 'Forecast' }));
    return [...historical, ...forecast];
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 px-8 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-900" /> MarketSight Analytics
          </h1>
          <p className="text-xs text-slate-500">Institutional-Grade Financial Forecasting Platform</p>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto p-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar Controls */}
        <aside className="bg-white p-6 rounded-lg border border-slate-200 h-fit space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Asset Allocation
            </label>
            <select
              value={selectedTicker}
              onChange={(e) => setSelectedTicker(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-900"
            >
              {COMPANIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Forecast Horizon
              </label>
              <span className="text-xs font-medium text-slate-700">{forecastDays} Days</span>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              value={forecastDays}
              onChange={(e) => setForecastDays(parseInt(e.target.value))}
              className="w-full accent-blue-900"
            />
          </div>
        </aside>

        {/* Main Dashboard Area */}
        <main className="lg:col-span-3 space-y-6">
          {loading ? (
            <div className="h-96 flex items-center justify-center text-slate-500 text-sm">
              <Activity className="w-5 h-5 animate-spin mr-2 text-blue-900" /> Syncing with analytical processing framework...
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded text-sm">
              Server Error: {error}. Ensure your backend server running on port 8000 is active.
            </div>
          ) : data ? (
            <>
              {/* High Contrast KPI Dashboard Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-500 font-medium mb-1 flex items-center justify-between">
                    Closing Price <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">
                    {data.currency}{data.metrics.currentPrice.toLocaleString()}
                  </div>
                  <div className={`text-xs font-semibold mt-1 flex items-center gap-1 ${data.metrics.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {data.metrics.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {data.metrics.change >= 0 ? '+' : ''}{data.metrics.change.toFixed(2)} ({data.metrics.pctChange.toFixed(2)}%)
                  </div>
                </div>

                <div className="bg-white p-5 rounded border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-500 font-medium mb-1 flex items-center justify-between">
                    52-Week High <BarChart2 className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">
                    {data.currency}{data.metrics.high52.toLocaleString()}
                  </div>
                </div>

                <div className="bg-white p-5 rounded border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-500 font-medium mb-1 flex items-center justify-between">
                    52-Week Low <BarChart2 className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">
                    {data.currency}{data.metrics.low52.toLocaleString()}
                  </div>
                </div>

                <div className="bg-white p-5 rounded border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-500 font-medium mb-1 flex items-center justify-between">
                    Trading Volume <Activity className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">
                    {data.metrics.volume.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="border-b border-slate-200 flex gap-6">
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`pb-3 text-sm font-medium border-b-2 transition-all ${activeTab === "overview" ? "border-blue-900 text-blue-900 font-semibold" : "border-transparent text-slate-500 hover:text-slate-800"}`}
                >
                  Market Overview
                </button>
                <button
                  onClick={() => setActiveTab("forecast")}
                  className={`pb-3 text-sm font-medium border-b-2 transition-all ${activeTab === "forecast" ? "border-blue-900 text-blue-900 font-semibold" : "border-transparent text-slate-500 hover:text-slate-800"}`}
                >
                  Predictive Analytics
                </button>
              </div>

              {/* Interactive Chart Canvas */}
              <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activeTab === "overview" ? data.historicalData.slice(-90) : getCombinedChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={['auto', 'auto']} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '4px' }}
                      labelStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b' }}
                      itemStyle={{ fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line 
                      type="monotone" 
                      dataKey="price" 
                      name={activeTab === "overview" ? "Historical Close" : "Asset Trajectory"} 
                      stroke="#1e3a8a" 
                      strokeWidth={2} 
                      dot={false} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Trend Assessment Insight Block */}
              <div className="bg-slate-100 border-l-4 border-blue-950 p-4 text-sm text-slate-700 rounded-r">
                <span className="font-bold text-slate-900">Linear Trend Projection:</span> Based on historical matrix modeling, 
                the asset pricing velocity indicates an expected trend mapping location of <span className="font-semibold text-slate-950">{data.currency}{data.forecastData[data.forecastData.length - 1].price.toFixed(2)}</span> at the termination of the {forecastDays}-day tracking horizon.
              </div>
            </>
          ) : null}
        </main>
      </div>
    </div>
  );
}
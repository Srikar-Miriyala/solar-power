'use client';

import dynamic from 'next/dynamic';
import { KPICard } from '@/components/KPICard';
import { ForecastChart } from '@/components/ForecastChart';
import { Sun, Battery, Cloud, Zap, MapPin, ArrowUpRight, Leaf, Wind, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const Map = dynamic(() => import('@/components/Map'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-emerald-50/50 animate-pulse rounded-3xl" />
});

export default function Home() {
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [apiForecast, setApiForecast] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loc, setLoc] = useState("Jaipur, Rajasthan"); // Active location for fetching
  const [searchQuery, setSearchQuery] = useState("Jaipur, Rajasthan"); // Input state
  const [coordinates, setCoordinates] = useState({ lat: 26.9124, lng: 75.7873 }); // Default: Jaipur
  const [kpiData, setKpiData] = useState({
    currentOutput: 4.2,
    batteryLevel: 85,
    cloudCover: 15,
    accuracy: 99,
    insightTitle: "Optimal Conditions",
    insightText: "System operating at peak efficiency. Battery charging on schedule.",
    recommendation: "No action needed."
  });

  useEffect(() => {
    async function fetchData() {
      try {
        // Expanded mock geocoding
        const getCoordinates = (locationName: string) => {
          const lowerLoc = locationName.toLowerCase();
          if (lowerLoc.includes('hyderabad')) return { lat: 17.3850, lng: 78.4867 };
          if (lowerLoc.includes('delhi') || lowerLoc.includes('new delhi')) return { lat: 28.6139, lng: 77.2090 };
          if (lowerLoc.includes('mumbai')) return { lat: 19.0760, lng: 72.8777 };
          if (lowerLoc.includes('bangalore') || lowerLoc.includes('bengaluru')) return { lat: 12.9716, lng: 77.5946 };
          if (lowerLoc.includes('chennai')) return { lat: 13.0827, lng: 80.2707 };
          if (lowerLoc.includes('kolkata')) return { lat: 22.5726, lng: 88.3639 };
          if (lowerLoc.includes('vizag') || lowerLoc.includes('visakhapatnam')) return { lat: 17.6868, lng: 83.2185 };
          if (lowerLoc.includes('jaipur')) return { lat: 26.9124, lng: 75.7873 };
          if (lowerLoc.includes('pune')) return { lat: 18.5204, lng: 73.8567 };
          if (lowerLoc.includes('ahmedabad')) return { lat: 23.0225, lng: 72.5714 };

          // Default fallback: Hash string to lat/lng within India bounds roughly
          const seed = locationName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
          return {
            lat: 20 + (seed % 10),
            lng: 75 + (seed % 10)
          };
        };

        const newCoords = getCoordinates(loc);
        setCoordinates(newCoords);

        // Generate deterministic KPIs based on location seed
        const seed = loc.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

        // More varied data generation
        const cloudCover = seed % 60; // 0 - 60%
        const isCloudy = cloudCover > 30;
        const batteryLevel = 40 + (seed % 60); // 40 - 100%

        // Dynamic AI Insight & Viability
        let insightTitle = "Optimal Conditions";
        let insightText = "System operating at peak efficiency. Battery charging on schedule.";
        let recommendation = "No action needed.";

        // Calculate Viability Score (0-100) based on "annual" averages (simulated)
        // Less cloud cover + high base output = high viability
        const viabilityScore = Math.min(100, Math.max(0, 100 - cloudCover + (seed % 20)));
        let viabilityLabel = "Moderate Potential";
        let viabilityColor = "text-yellow-600";
        if (viabilityScore > 80) {
          viabilityLabel = "Excellent Potential";
          viabilityColor = "text-emerald-600";
        } else if (viabilityScore < 50) {
          viabilityLabel = "Low Potential";
          viabilityColor = "text-red-600";
        }

        if (isCloudy) {
          insightTitle = "Cloud Cover Alert";
          insightText = `High cloud cover (${cloudCover}%) detected. Solar output reduced.`;
          recommendation = "Switch to battery power to maintain load.";
        } else if (batteryLevel < 50) {
          insightTitle = "Low Battery Warning";
          insightText = `Battery levels are low (${batteryLevel}%).`;
          recommendation = "Reduce non-essential loads or draw from grid.";
        }

        const newKpis = {
          currentOutput: parseFloat((isCloudy ? 2.0 + (seed % 20) / 10 : 4.5 + (seed % 20) / 10).toFixed(1)),
          batteryLevel: batteryLevel,
          cloudCover: cloudCover,
          accuracy: 92 + (seed % 7),
          insightTitle,
          insightText,
          recommendation,
          viabilityScore,
          viabilityLabel,
          viabilityColor
        };
        setKpiData(newKpis);

        // Deterministic mock data based on location string
        const generateMockData = (loc: string) => {
          const now = new Date();
          now.setMinutes(0, 0, 0);
          const data = [];
          for (let i = -12; i < 12; i++) {
            const t = new Date(now.getTime() + i * 60 * 60 * 1000);

            // Varied curve shape
            const base = isCloudy ? 30 : 60;
            const variance = (seed % 10);
            const hourOffset = (i + 12 + (seed % 4)) * 0.2; // Shift peak time slightly

            // Add some "noise" to make graphs look different
            const noise = Math.sin(i * (seed % 3)) * 5;
            const val = Math.max(0, base + Math.sin(hourOffset) * (20 + variance) + noise);

            data.push({
              time: t.getHours() + ':00',
              actual: i < 0 ? val + (seed % 5) : null,
              predicted: i >= 0 ? val : null,
              lower: i >= 0 ? val * 0.8 : null,
              upper: i >= 0 ? val * 1.2 : null,
            });
          }
          return data;
        };

        try {
          const res = await fetch(`http://localhost:8000/api/v1/sites/site_1/forecast?horizon=1h&location=${loc}&lat=${newCoords.lat}&lng=${newCoords.lng}`);
          if (res.ok) {
            const data = await res.json();
            setForecastData(generateMockData(loc));
            setApiForecast(data.predicted_power_kw);

            // Use Real Data if available
            if (data.is_real_data) {
              const weather = data.weather_details;
              const isCloudy = weather.cloud_opacity > 20;

              // Dynamic AI Insight for Real Data
              let insightTitle = "Optimal Conditions";
              let insightText = "System operating at peak efficiency. Real-time weather data indicates clear skies.";
              let recommendation = "No action needed.";

              if (isCloudy) {
                insightTitle = "Cloud Cover Alert";
                insightText = `Real-time satellite data shows ${weather.cloud_opacity}% cloud opacity. Solar output is reduced.`;
                recommendation = "Switch to battery power to maintain load.";
              }

              setKpiData(prev => ({
                ...prev,
                currentOutput: data.predicted_power_kw, // Use the real calculated power
                cloudCover: weather.cloud_opacity,
                insightTitle,
                insightText,
                recommendation,
                dataSource: "Live Satellite Data",
                dataSourceColor: "text-emerald-600 bg-emerald-50"
              }));
            } else {
              // Fallback to synthetic if API fails or no data
              setKpiData(prev => ({
                ...prev,
                dataSource: "Synthetic Simulation",
                dataSourceColor: "text-amber-600 bg-amber-50"
              }));
            }
          } else {
            throw new Error('API failed');
          }
        } catch (e) {
          setForecastData(generateMockData(loc));
        }
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [loc]); // Re-run when active location changes

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setLoc(searchQuery);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <main className="min-h-screen hero-bg font-sans text-slate-800 pb-20">

      {/* Navigation */}
      <nav className="flex flex-col md:flex-row justify-between items-center px-8 py-6 max-w-[1400px] mx-auto gap-4">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-600 p-2 rounded-xl">
            <Leaf className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-serif font-bold text-emerald-900">SunSight</span>
        </div>
        <div className="flex items-center gap-2 bg-white/50 border border-emerald-100 rounded-full px-2 py-1 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all w-full md:w-auto">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="bg-transparent border-none px-3 py-1.5 text-sm focus:outline-none w-full md:w-64 placeholder-slate-400"
            placeholder="Search location..."
          />
          <button
            onClick={handleSearch}
            className="p-1.5 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#" className="hover:text-emerald-600 transition-colors">Dashboard</a>
          <a href="#" className="hover:text-emerald-600 transition-colors">Analytics</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-[1400px] mx-auto px-6 mb-16 pt-10 text-center relative">
        <div className="absolute top-0 right-0 md:right-10">
          <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-200">
            Simulation Mode
          </span>
        </div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-serif font-medium text-emerald-950 mb-6 leading-tight"
        >
          Clean Energy,<br />
          <span className="italic text-emerald-600">Green Future</span>
        </motion.h1>
        {/* ... */}
      </section>

      {/* Dashboard Grid */}
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Sidebar / Stats */}
          <div className="lg:col-span-3 space-y-6">
            {/* Accuracy Meter Card */}
            <div className="bg-emerald-900 text-white p-8 rounded-[32px] relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex justify-between items-end mb-2">
                  <h3 className="text-4xl font-serif">{kpiData.accuracy}<span className="text-2xl">%</span></h3>
                  <span className="text-emerald-300 text-sm mb-1">High Confidence</span>
                </div>
                <p className="text-emerald-200 text-sm mb-6">Forecast Accuracy</p>

                {/* Meter Visualization */}
                <div className="relative h-4 bg-emerald-950/50 rounded-full overflow-hidden mb-4">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${kpiData.accuracy}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-400 to-emerald-200 rounded-full"
                  />
                </div>

                <div className="flex justify-between text-xs text-emerald-400/80">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-800 rounded-full blur-3xl -mr-10 -mt-10"></div>
            </div>

            <KPICard
              title="Current Output"
              value={kpiData.currentOutput}
              unit="Megawatts"
              icon={Zap}
              trend={12}
              color="green"
              delay={0.2}
              trendLabel="Instantaneous power generation"
            />
            <KPICard
              title="Battery Level"
              value={kpiData.batteryLevel}
              unit="Percent"
              icon={Battery}
              trend={-5}
              color="blue"
              delay={0.3}
              trendLabel="Energy stored available for use"
            />

            {/* New Site Viability Card */}
            <div className="eco-card p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-serif font-bold text-slate-900">Site Viability</h3>
                <span className={`text-xs font-bold px-2 py-1 rounded-full bg-slate-100 ${kpiData.viabilityColor}`}>
                  {kpiData.viabilityLabel}
                </span>
              </div>
              <div className="flex items-end gap-2 mb-2">
                <span className="text-4xl font-serif font-bold text-slate-800">{kpiData.viabilityScore}</span>
                <span className="text-sm text-slate-500 mb-1">/ 100</span>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Suitability score for new solar installation based on historical irradiance and weather patterns.
              </p>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${kpiData.viabilityScore}%` }}
                  className={`h-full rounded-full ${kpiData.viabilityScore > 80 ? 'bg-emerald-500' : kpiData.viabilityScore > 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                />
              </div>
            </div>
          </div>

          {/* Center Main Content */}
          <div className="lg:col-span-6 space-y-8">
            {/* Map Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="h-[400px] eco-card p-2 relative group"
            >
              <div className="absolute top-6 left-6 z-[400] bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-bold text-emerald-900">Live Satellite</span>
                </div>
              </div>
              <div className="w-full h-full rounded-[20px] overflow-hidden">
                <Map lat={coordinates.lat} lng={coordinates.lng} locationName={loc} />
              </div>
            </motion.div>

            {/* Forecast Chart */}
            <ForecastChart data={forecastData} />
          </div>

          {/* Right Sidebar / Actions */}
          <div className="lg:col-span-3 space-y-6">
            <KPICard
              title="Cloud Cover"
              value={kpiData.cloudCover}
              unit="Percent"
              icon={Cloud}
              trend={-2}
              color="blue"
              delay={0.4}
              trendLabel="Sky opacity (0% is clear sky)"
            />

            <div className="eco-card p-6 bg-gradient-to-br from-emerald-50 to-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-100 rounded-lg text-emerald-700">
                  <Wind className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-emerald-950">{kpiData.insightTitle}</h3>
              </div>
              <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                {kpiData.insightText}
                <span className="font-semibold text-emerald-700 block mt-2">Recommendation:</span>
                {kpiData.recommendation}
              </p>
              <button className="w-full py-3 rounded-xl bg-white border border-emerald-100 text-emerald-700 text-sm font-semibold hover:bg-emerald-50 transition-colors flex items-center justify-center gap-2">
                View Details <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="eco-card p-6">
              <h3 className="font-serif font-bold text-slate-900 mb-4">Site Details</h3>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Location</span>
                  <span className="font-medium text-slate-900 truncate max-w-[150px]">{loc}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Capacity</span>
                  <span className="font-medium text-slate-900">5.0 MWp</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Data Source</span>
                  <span className={`font-medium px-2 py-0.5 rounded-full text-xs ${kpiData.dataSourceColor}`}>{kpiData.dataSource}</span>
                </div>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                * This is a demonstration prototype. Data is simulated for display purposes and should not be used for actual financial or engineering decisions without real-world telemetry integration.
              </p>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}

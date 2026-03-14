import React, { useEffect, useState } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";
import { Shield, ShieldAlert, ShieldCheck, Activity, Search, Bell, Settings } from "lucide-react";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function App() {
  const [stats, setStats] = useState(null);
  const [page, setPage] = useState(1);
  const limit = 20;

  useEffect(() => {
    const fetchStats = () => {
      axios.get(`http://localhost:3001/api/stats?page=${page}&limit=${limit}`)
        .then(res => setStats(res.data))
        .catch(err => {
          console.error("Failed to fetch API stats, using fallback mock data for UI visualization.", err);
          
          setStats({
            total: 15420,
            allowed: 12100,
            challenged: 2450,
            blocked: 870,
            page: page,
            totalPages: 10,
            recent: [
              { ip: "192.168.1.105", path: "/login", classification: "Normal User", decision: "allow", timestamp: Date.now() - 5000 },
              { ip: "45.22.11.9", path: "/api/data", classification: "Suspicious Bot", decision: "challenge", timestamp: Date.now() - 15000 },
              { ip: "103.44.2.1", path: "/admin", classification: "Malicious Actor", decision: "block", timestamp: Date.now() - 45000 },
              { ip: "8.8.8.8", path: "/", classification: "Search Engine", decision: "allow", timestamp: Date.now() - 120000 },
              { ip: "112.55.33.22", path: "/checkout", classification: "Scraping Bot", decision: "block", timestamp: Date.now() - 150000 },
            ]
          });
        });
    };
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, [page]);

  if (!stats) return (
    <div className="flex items-center justify-center min-h-screen bg-dashboard-bg">
      <div className="flex flex-col items-center gap-4">
        <Shield className="w-12 h-12 text-dashboard-accent animate-pulse" />
        <p className="text-slate-400 font-medium">Initializing Defense Systems...</p>
      </div>
    </div>
  );

  const chartData = {
    labels: ["Allowed", "Challenged", "Blocked"],
    datasets: [{
      label: "Request Volume",
      data: [stats.allowed, stats.challenged, stats.blocked],
      backgroundColor: ["#10b981", "#f59e0b", "#e11d48"],
      borderRadius: 6,
      borderSkipped: false,
      barThickness: 40,
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#f1f5f9',
        bodyColor: '#cbd5e1',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
      }
    },
    scales: {
      y: {
        grid: { color: '#334155', drawBorder: false },
        ticks: { color: '#94a3b8', font: { family: 'Inter' } },
        beginAtZero: true
      },
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { color: '#94a3b8', font: { family: 'Inter', weight: '500' } }
      }
    }
  };

  return (
    <div className="min-h-screen bg-dashboard-bg flex flex-col font-sans text-slate-200">
      
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-10 bg-dashboard-bg/80 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="p-2 bg-gradient-to-br from-dashboard-accent/20 to-dashboard-accent/5 rounded-xl border border-dashboard-accent/20 group-hover:border-dashboard-accent/40 transition-colors">
              <Shield className="w-6 h-6 text-dashboard-accent" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">AI Shield</h1>
              <p className="text-xs text-slate-400 font-medium">Enterprise Bot Protection</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative group hidden md:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-dashboard-accent transition-colors" />
              <input 
                type="text" 
                placeholder="Search IPs, Paths..." 
                className="bg-dashboard-card border border-slate-700 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-dashboard-accent focus:ring-1 focus:ring-dashboard-accent transition-all w-64 placeholder:text-slate-500"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 flex flex-col gap-8">
        
        {/* Page Header */}
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-white mb-1">Protection Overview</h2>
            <p className="text-slate-400 text-sm">Real-time traffic analysis and threat mitigation.</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-full border border-emerald-500/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            System Active
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            title="Total Requests" 
            value={stats.total.toLocaleString()} 
            icon={<Activity className="w-5 h-5 text-dashboard-accent" />}
            trend="+12%"
            trendUp={true}
            colorClass="from-dashboard-accent/20 to-transparent border-dashboard-accent/30"
          />
          <StatCard 
            title="Allowed Traffic" 
            value={stats.allowed.toLocaleString()} 
            icon={<ShieldCheck className="w-5 h-5 text-status-allowed" />}
            trend="+8%"
            trendUp={true}
            colorClass="from-status-allowed/20 to-transparent border-status-allowed/30"
          />
          <StatCard 
            title="Challenged" 
            value={stats.challenged.toLocaleString()} 
            icon={<ShieldAlert className="w-5 h-5 text-status-challenged" />}
            trend="-3%"
            trendUp={false}
            colorClass="from-status-challenged/20 to-transparent border-status-challenged/30"
          />
          <StatCard 
            title="Blocked Threats" 
            value={stats.blocked.toLocaleString()} 
            icon={<Shield className="w-5 h-5 text-status-blocked" />}
            trend="+24%"
            trendUp={true}
            colorClass="from-status-blocked/20 to-transparent border-status-blocked/30"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chart Section */}
          <div className="lg:col-span-1 bg-dashboard-card rounded-2xl border border-slate-800 p-6 shadow-xl flex flex-col self-start">
            <div className="mb-6">
              <h3 className="text-lg font-medium text-white">Traffic Distribution</h3>
              <p className="text-sm text-slate-400">Decision breakdown over the last 24 hours.</p>
            </div>
            <div className="h-[300px] relative w-full">
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>

          {/* Table Section */}
          <div className="lg:col-span-2 bg-dashboard-card rounded-2xl border border-slate-800 shadow-xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-800/20">
              <div>
                <h3 className="text-lg font-medium text-white">Recent Activity</h3>
                <p className="text-sm text-slate-400">Latest evaluated incoming requests.</p>
              </div>
              <button className="text-sm text-dashboard-accent hover:text-sky-300 font-medium transition-colors">
                View All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-slate-800/50 text-slate-400 font-medium border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4">IP Address</th>
                    <th className="px-6 py-4">Target Path</th>
                    <th className="px-6 py-4">Classification</th>
                    <th className="px-6 py-4">Decision</th>
                    <th className="px-6 py-4 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {stats.recent.map((r, i) => (
                    <tr key={i} className="hover:bg-slate-800/30 transition-colors group">
                      <td className="px-6 py-4 font-mono text-slate-300 group-hover:text-white transition-colors">{r.ip}</td>
                      <td className="px-6 py-4 text-slate-300">{r.path}</td>
                      <td className="px-6 py-4 text-slate-400">{r.classification}</td>
                      <td className="px-6 py-4">
                        <StatusBadge decision={r.decision} />
                      </td>
                      <td className="px-6 py-4 text-right text-slate-500">
                        {new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                  {stats.recent.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                        No recent activity recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination Controls */}
            <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-800/10">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 text-sm font-medium bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <div className="text-sm font-medium text-slate-400">
                Page <span className="text-white">{stats.page || page}</span> of <span className="text-white">{stats.totalPages || 1}</span>
              </div>
              <button 
                onClick={() => setPage(p => (!stats.totalPages || p < stats.totalPages) ? p + 1 : p)}
                disabled={stats.totalPages && page >= stats.totalPages}
                className="px-4 py-2 text-sm font-medium bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon, trend, trendUp, colorClass }) {
  return (
    <div className={`relative overflow-hidden bg-dashboard-card rounded-2xl border border-slate-800 p-6 shadow-lg group hover:border-slate-600 transition-colors`}>
      {/* Subtle top gradient glow based on status color */}
      <div className={`absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b ${colorClass} opacity-50`}></div>
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-700 shadow-inner">
            {icon}
          </div>
          <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
            trendUp ? 'text-emerald-400 bg-emerald-400/10' : 'text-rose-400 bg-rose-400/10'
          }`}>
            {trendUp ? '↑' : '↓'} {trend}
          </div>
        </div>
        <div>
          <h4 className="text-slate-400 text-sm font-medium mb-1">{title}</h4>
          <div className="text-3xl font-bold text-white tracking-tight">{value}</div>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ decision }) {
  const styles = {
    allow: "bg-status-allowed/10 text-status-allowed border-status-allowed/20",
    challenge: "bg-status-challenged/10 text-status-challenged border-status-challenged/20",
    block: "bg-status-blocked/10 text-status-blocked border-status-blocked/20"
  };

  const labels = {
    allow: "Allowed",
    challenge: "Challenged",
    block: "Blocked"
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${styles[decision] || "bg-slate-800 text-slate-300 border-slate-700"}`}>
      {labels[decision] || decision}
    </span>
  );
}

export default App;
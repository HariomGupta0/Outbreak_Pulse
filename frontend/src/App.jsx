import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MapDashboard from './components/MapDashboard';
import StatsPanel from './components/StatsPanel';
import AlertsFeed from './components/AlertsFeed';
import { ShieldAlert } from 'lucide-react';
import './index.css';

function App() {
  const [reports, setReports] = useState([]);
  const [clusters, setClusters] = useState([]);
  const [stats, setStats] = useState({ total_reports: 0, active_clusters: 0 });
  const [systemAlerts, setSystemAlerts] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');

  // Initialize with some 0s for the chart
  const [trendData, setTrendData] = useState(
    Array.from({ length: 15 }, (_, i) => ({ time: i, reports: 0 }))
  );

  const fetchData = async () => {
    try {
      const [repRes, cluRes, statRes] = await Promise.all([
        axios.get('http://localhost:8000/reports/?limit=300'),
        axios.get('http://localhost:8000/clusters/'),
        axios.get('http://localhost:8000/stats/')
      ]);
      setReports(repRes.data);
      setClusters(cluRes.data);
      setStats(statRes.data);

      // Update Trend Chart dynamically
      setTrendData(prev => {
        const newArr = [...prev, { time: new Date().toLocaleTimeString(), reports: statRes.data.total_reports }];
        if (newArr.length > 25) newArr.shift();
        return newArr;
      });
    } catch (err) {
      console.error("Failed to fetch data.", err);
    }
  };

  useEffect(() => {
    // Initial HTTP fetch
    fetchData();

    // Setup WebSockets for Real-Time updates
    const ws = new WebSocket('ws://localhost:8000/ws');

    ws.onopen = () => console.log("WebSocket Connected");

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'NEW_REPORT') {
          // A new report implies we should fetch the latest state
          fetchData();
        } else if (data.type === 'SYSTEM_ALERT') {
          // Feature 5 Alert System
          const newAlert = {
            message: data.message,
            lat: data.lat,
            lng: data.lng,
            time: new Date().toLocaleTimeString()
          };
          setSystemAlerts(prev => [newAlert, ...prev]);
          // Also fetch data since an alert implies new cases
          fetchData();
        }
      } catch (e) {
        console.error("WebSocket message error", e);
      }
    };

    ws.onclose = () => console.log("WebSocket Disconnected");

    return () => {
      ws.close();
    };
  }, []);

  // Filtering Logic
  const filteredReports = activeFilter === 'All'
    ? reports
    : reports.filter(r => r.detected_symptoms?.includes(activeFilter));

  const filteredClusters = activeFilter === 'All'
    ? clusters
    : clusters.filter(c => c.top_symptoms === activeFilter || c.symptoms?.includes(activeFilter));

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <header className="sidebar-header">
          <h1><ShieldAlert size={28} color="#ef4444" /> OutbreakPulse</h1>
          <p>Real-time AI Epidemic Intelligence</p>

          <div style={{ marginTop: '1rem' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>FILTER BY SYMPTOM</label>
            <select
              value={activeFilter}
              onChange={e => setActiveFilter(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--panel-border)', borderRadius: '4px', outline: 'none' }}
            >
              <option value="All">All Symptoms</option>
              <option value="fever">Fever</option>
              <option value="cough">Cough</option>
              <option value="nausea">Nausea</option>
              <option value="shortness of breath">Shortness of Breath</option>
            </select>
          </div>
        </header>

        <StatsPanel stats={stats} trendData={trendData} />
        <AlertsFeed reports={filteredReports} clusters={filteredClusters} systemAlerts={systemAlerts} />
      </aside>

      <main className="map-container">
        <MapDashboard clusters={filteredClusters} reports={filteredReports} />
      </main>
    </div>
  );
}

export default App;

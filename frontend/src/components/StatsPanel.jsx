import React from 'react';
import { Activity, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const StatsPanel = ({ stats, trendData }) => {
    return (
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h2 className="panel-title"><Activity size={16} /> Live Intelligence</h2>
            <div className="stat-grid">
                <div className="stat-item">
                    <span className="stat-value">{stats.total_reports}</span>
                    <span className="stat-label">Symptom Reports</span>
                </div>
                <div className="stat-item">
                    <span className="stat-value danger">{stats.active_clusters}</span>
                    <span className="stat-label">Critical Hotspots</span>
                </div>
            </div>

            {/* Trend Chart Feature */}
            <div style={{ marginTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1rem' }}>
                <h3 className="panel-title" style={{ fontSize: '0.75rem' }}><TrendingUp size={14} /> Anomaly Trend</h3>
                <div style={{ width: '100%', height: 120 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trendData}>
                            {/* Hide axes for a clean sparkline look */}
                            <XAxis dataKey="time" hide />
                            <YAxis hide domain={['auto', 'auto']} />
                            <Tooltip
                                contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '4px', fontSize: '0.8rem' }}
                                itemStyle={{ color: '#38bdf8' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="reports"
                                name="New Reports"
                                stroke="#38bdf8"
                                fill="#38bdf8"
                                fillOpacity={0.2}
                                strokeWidth={2}
                                isAnimationActive={true}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default StatsPanel;

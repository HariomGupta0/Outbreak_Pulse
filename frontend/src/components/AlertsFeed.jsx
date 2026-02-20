import React from 'react';
import { Bell, AlertTriangle } from 'lucide-react';

const AlertsFeed = ({ reports, clusters, systemAlerts }) => {
    // Get latest severe reports
    const severeReports = reports
        .filter(r => r.severity >= 2)
        .sort((a, b) => new Date(b.timestamp || Date.now()) - new Date(a.timestamp || Date.now()))
        .slice(0, 8);

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div className="glass-panel" style={{ background: 'transparent', border: 'none', padding: '0 1.5rem', boxShadow: 'none' }}>
                <h2 className="panel-title"><Bell size={16} /> Recent Alerts</h2>
            </div>

            <div className="alerts-container">

                {/* Render New System Alerts (WebSocket feature 5) */}
                {systemAlerts && systemAlerts.map((sysAlert, idx) => (
                    <div key={`sys-${idx}`} className="alert-card warning" style={{ borderLeftColor: '#ef4444', animation: 'slideIn 0.3s ease-out forwards' }}>
                        <div className="alert-header">
                            <span className="alert-user" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ef4444', fontWeight: 'bold' }}><AlertTriangle size={14} /> LIVE SYSTEM ALERT</span>
                            <span style={{ color: '#fca5a5' }}>{sysAlert.time}</span>
                        </div>
                        <div className="alert-body">
                            <strong>{sysAlert.message}</strong>
                        </div>
                    </div>
                ))}

                {clusters.length > 0 && systemAlerts?.length === 0 && (
                    <div className="alert-card warning">
                        <div className="alert-header">
                            <span className="alert-user" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><AlertTriangle size={14} /> System Alert</span>
                            <span>Active</span>
                        </div>
                        <div className="alert-body">
                            <strong>{clusters.length} active geographical anomaly clusters</strong> detected across monitored zones.
                        </div>
                    </div>
                )}

                {severeReports.map((report, idx) => (
                    <div key={idx} className={`alert-card ${report.severity >= 4 ? '' : 'info'}`}>
                        <div className="alert-header">
                            <span className="alert-user">Signal via {report.source}</span>
                            <span>Level {report.severity}</span>
                        </div>
                        <div className="alert-body">
                            "{report.original_text}"
                        </div>
                        {report.detected_symptoms && (
                            <div className="symptom-tag-container">
                                {report.detected_symptoms.split(',').map((sym, i) => {
                                    if (!sym) return null;
                                    return <span key={i} className="symptom-tag">{sym}</span>
                                })}
                            </div>
                        )}
                    </div>
                ))}

                {severeReports.length === 0 && (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', marginTop: '1rem' }}>
                        Listening for anomaly signals...
                    </p>
                )}
            </div>
        </div>
    );
};

export default AlertsFeed;

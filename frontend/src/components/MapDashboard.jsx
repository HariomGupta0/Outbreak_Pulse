import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Circle } from 'react-leaflet';

const MapDashboard = ({ clusters, reports }) => {
    // Center roughly on USA
    const center = [39.8283, -98.5795];

    return (
        <MapContainer center={center} zoom={4} zoomControl={false} style={{ height: "100%", width: "100%" }}>
            <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />

            {/* Render raw report dots faintly */}
            {reports.map((r, i) => (
                <CircleMarker
                    key={`rep-${i}`}
                    center={[r.latitude, r.longitude]}
                    radius={4}
                    pathOptions={{
                        color: '#38bdf8',
                        fillColor: '#38bdf8',
                        fillOpacity: 0.35,
                        weight: 0
                    }}
                >
                    <Popup>
                        <div style={{ color: '#333' }}>
                            <strong>Severity: {r.severity}</strong><br />
                            <em>"{r.original_text}"</em>
                        </div>
                    </Popup>
                </CircleMarker>
            ))}

            {/* Render Clusters */}
            {clusters.map((c, i) => {
                const color = c.severity_score >= 3.5 ? '#ef4444' : '#f59e0b';
                return (
                    <Circle
                        key={`clu-${i}`}
                        center={[c.latitude, c.longitude]}
                        radius={c.radius_km * 1200} // Convert roughly to meters for radius sizing visually
                        pathOptions={{
                            color: color,
                            fillColor: color,
                            fillOpacity: 0.25,
                            weight: 2
                        }}
                    >
                        <Popup>
                            <div style={{ color: '#333' }}>
                                <strong>⚠️ Active Hotspot</strong><br />
                                Reports in area: {c.report_count}<br />
                                Avg Severity: {c.severity_score.toFixed(1)}<br />
                                Top Symptom: <span style={{ textTransform: 'capitalize' }}>{c.top_symptoms}</span>
                            </div>
                        </Popup>
                    </Circle>
                )
            })}
        </MapContainer>
    );
};

export default MapDashboard;

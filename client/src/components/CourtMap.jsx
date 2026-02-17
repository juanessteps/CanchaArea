import React, { useState, useEffect } from 'react';
import { getCanchas } from '../services/api';
import './CourtMap.css';

export default function CourtMap({ onSelectCourt }) {
    const [canchas, setCanchas] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCanchas();
    }, []);

    async function loadCanchas() {
        try {
            const data = await getCanchas({});
            setCanchas(data.canchas || []);
        } catch (error) {
            console.error("Error loading courts for map:", error);
        } finally {
            setLoading(false);
        }
    }

    // Helper to find court data by approximate ID or name
    // We assume IDs 1-9 match Cancha 1-9 for this mapping
    const getCourt = (id) => canchas.find(c => c.id === id) || canchas.find(c => c.nombre.includes(id.toString()));

    const renderCourt = (id, classNameOverride) => {
        const court = getCourt(id);
        if (!court) return <div className={`court-node placeholder ${classNameOverride}`}>Cancha {id} (Offline)</div>;

        const isSynthetic = court.tipo_grama === 'Sintética';

        return (
            <div
                className={`court-node ${isSynthetic ? 'synthetic' : 'natural'} court-${id} ${classNameOverride}`}
                onClick={() => onSelectCourt(court)}
                title={`Click para reservar ${court.nombre}`}
            >
                <h4>{court.nombre}</h4>
                <div className="court-info">{court.tamano} - {court.tipo_grama}</div>
                <div className="court-price">${court.precio_hora.toLocaleString()}</div>
            </div>
        );
    };

    if (loading) return <div className="loading">Cargando Mapa...</div>;

    return (
        <div className="court-map-container">
            <h3 className="court-map-title">Mapa de Canchas</h3>
            <div className="map-layout">
                {/* Render courts by ID based on our CSS Grid layout */}
                {renderCourt(9)}
                {renderCourt(6)}
                {renderCourt(7)}
                {renderCourt(8)}
                {renderCourt(1)}
                {renderCourt(2)}
                {renderCourt(3)}
                {renderCourt(4)}
                {renderCourt(5)}
            </div>

            <div className="map-legend">
                <div className="legend-item">
                    <div className="legend-color" style={{ background: '#006064', border: '1px solid #4dd0e1' }}></div>
                    <span>Sintética</span>
                </div>
                <div className="legend-item">
                    <div className="legend-color" style={{ background: '#2e7d32', border: '1px solid #fff' }}></div>
                    <span>Natural</span>
                </div>
            </div>
        </div>
    );
}

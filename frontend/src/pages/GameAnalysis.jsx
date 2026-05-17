import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiService } from '../services/apiService';

import InventoryGraphCard from '../components/InventoryGraphCard';
import BacklogGraphCard from '../components/BacklogGraphCard';
import TotalCostGraphCard from '../components/TotalCostGraphCard';
import CostComparisonCard from '../components/CostComparisonCard';

const GameAnalysis = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [gameData, setGameData] = useState(null);
  const [loading, setLoading] = useState(true);

  const roleTranslations = {
    Retailer: 'Einzelhändler',
    Wholesaler: 'Großhändler',
    Distributor: 'Distributor',
    Factory: 'Fabrik'
  };

  useEffect(() => {
    const loadGameData = async () => {
      try {
        const data = await apiService.getGameById(id);
        setGameData(data);
      } catch (error) {
        console.error("Error loading analysis:", error);
      } finally {
        setLoading(false);
      }
    };
    loadGameData();
  }, [id]);

  if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}>Historische Daten werden analysiert...</div>;
  if (!gameData) return <div style={{ padding: '50px', textAlign: 'center' }}>Spielesitzung nicht gefunden.</div>;

  const lastStep = gameData.history[gameData.history.length - 1];
  const finalCosts = {
    Retailer: lastStep.RetailerTotalCost || 0,
    Wholesaler: lastStep.WholesalerTotalCost || 0,
    Distributor: lastStep.DistributorTotalCost || 0,
    Factory: lastStep.FactoryTotalCost || 0,
  };

  return (
    <div style={{ padding: '30px', backgroundColor: '#f9f9f9', minHeight: '100vh' }}>
      
      {/* STICKY HEADER BAR */}
      <div style={{ 
        position: 'sticky',      
        top: '0',               
        zIndex: 100,           
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '15px 25px', 
        backgroundColor: '#1a1a1a', 
        color: 'white', 
        borderRadius: '10px', 
        marginBottom: '25px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
      }}>
        <div>
          <small style={{ opacity: 0.7 }}>ANALYSEMODUS</small>
          <h3 style={{ margin: 0 }}>
            Rolle: {roleTranslations[gameData.role] || gameData.role} | {new Date(gameData.start_time).toLocaleDateString()}
          </h3>
        </div>
        <button 
          onClick={() => navigate('/dashboard')}
          style={{ 
            backgroundColor: '#444', 
            color: 'white', 
            border: 'none', 
            padding: '10px 20px', 
            borderRadius: '6px', 
            cursor: 'pointer', 
            fontWeight: 'bold',
            transition: 'background 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#555'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#444'}
        >
          ← Zurück zum Dashboard
        </button>
      </div>

      {/* REUSED CONFIGURATION SUMMARY */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', marginBottom: '25px' }}>
        <div style={summaryBoxStyle}>
          <small style={{ color: '#888' }}>LETZTE WOCHE</small>
          <div style={{ fontWeight: 'bold' }}>W{lastStep.week}</div>
        </div>
        <div style={summaryBoxStyle}>
          <small style={{ color: '#888' }}>GESAMTKOSTEN</small>
          <div style={{ fontWeight: 'bold', color: '#e74c3c' }}>€{(finalCosts.Retailer + finalCosts.Wholesaler + finalCosts.Distributor + finalCosts.Factory).toFixed(2)}</div>
        </div>
        <div style={summaryBoxStyle}>
          <small style={{ color: '#888' }}>LIEFERZEIT</small>
          <div style={{ fontWeight: 'bold' }}>{gameData.config.leadTime} Wochen</div>
        </div>
        <div style={summaryBoxStyle}>
          <small style={{ color: '#888' }}>ANFANGSBESTAND</small>
          <div style={{ fontWeight: 'bold' }}>{gameData.config.initialInventory} Einheiten</div>
        </div>
      </div>

      {/* GRAPH GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
        <CostComparisonCard costs={finalCosts} userRole={gameData.role} />
        <InventoryGraphCard history={gameData.history} userRole={gameData.role} />
        <BacklogGraphCard history={gameData.history} userRole={gameData.role} />
        <TotalCostGraphCard history={gameData.history} userRole={gameData.role} />
      </div>
    </div>
  );
};

const summaryBoxStyle = {
  padding: '12px',
  backgroundColor: '#ffffff',
  border: '1px solid #eee',
  borderRadius: '8px',
  textAlign: 'center',
};

export default GameAnalysis;
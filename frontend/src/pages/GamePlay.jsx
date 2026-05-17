import { useState, useEffect, useRef } from 'react';
import { useBlocker, useNavigate } from 'react-router-dom';

import { calculateNextWeek } from '../services/gameEngine';
import { apiService } from '../services/apiService';

import InfoCard from '../components/InfoCard';
import ClientInfoCard from '../components/ClientInfoCard';
import CostComparisonCard from '../components/CostComparisonCard';
import InventoryGraphCard from '../components/InventoryGraphCard';
import BacklogGraphCard from '../components/BacklogGraphCard';
import TotalCostGraphCard from '../components/TotalCostGraphCard';

function GamePlay({ gameData, onFinish }) {
  const navigate = useNavigate();
  const [showDialog, setShowDialog] = useState(false);
  const isExitingRef = useRef(false);

  const [currentWeek, setCurrentWeek] = useState(1);
  const [orderInput, setOrderInput] = useState(0);

  const startingOrder = gameData?.config.initialOrder ?? 4;

  const [inventoryHistory, setInventoryHistory] = useState([
    { 
      week: 0, 
      Retailer: gameData?.config.initialInventory || 12, 
      Wholesaler: gameData?.config.initialInventory || 12, 
      Distributor: gameData?.config.initialInventory || 12, 
      Factory: gameData?.config.initialInventory || 12,
      
      RetailerBacklog: 0,
      WholesalerBacklog: 0,
      DistributorBacklog: 0,
      FactoryBacklog: 0,

      RetailerOrder: startingOrder,
      WholesalerOrder: startingOrder,
      DistributorOrder: startingOrder,
      FactoryOrder: startingOrder,

      RetailerTotalCost: 0,
      WholesalerTotalCost: 0,
      DistributorTotalCost: 0,
      FactoryTotalCost: 0
    }
  ]);
  
  const [costs, setCosts] = useState({
    Retailer: 0,
    Wholesaler: 0,
    Distributor: 0,
    Factory: 0
  });

  const roleTranslations = {
    Retailer: 'Einzelhändler',
    Wholesaler: 'Großhändler',
    Distributor: 'Distributor',
    Factory: 'Fabrik'
  };

  const isGameOver = currentWeek > gameData.config.weeks;

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      currentLocation.pathname !== nextLocation.pathname && !isExitingRef.current
  );

  useEffect(() => {
    if (blocker.state === "blocked") setShowDialog(true);
  }, [blocker]);

  if (!gameData) return <div style={{ padding: '20px' }}>Sitzung wird geladen...</div>;

  const handleNextWeek = () => {
    if (currentWeek > gameData.config.weeks) return;

    const nextEntry = calculateNextWeek(inventoryHistory, orderInput, gameData);

    if (gameData.id) {
      apiService.saveGameStep(gameData.id, nextEntry.week, nextEntry);
    }

    setInventoryHistory(prev => [...prev, nextEntry]);

    setCosts({
      Retailer: nextEntry.RetailerTotalCost,
      Wholesaler: nextEntry.WholesalerTotalCost,
      Distributor: nextEntry.DistributorTotalCost,
      Factory: nextEntry.FactoryTotalCost,
    });

    setCurrentWeek(prev => prev + 1);
    setOrderInput(0);
  };

  const handleFinalExit = () => {
    isExitingRef.current = true;
    if (blocker.state === "blocked") blocker.proceed();
    onFinish();
    navigate('/', { replace: true });
  };

  const handleStay = () => {
    if (blocker.state === "blocked") {
      blocker.reset();
    }
    setShowDialog(false);
  };

  const statBoxStyle = {
    padding: '12px',
    backgroundColor: '#ffffff',
    border: '1px solid #eee',
    borderRadius: '8px',
    textAlign: 'center',
  };

  return (
    <div style={{ padding: '30px', backgroundColor: '#f9f9f9', minHeight: '100%' }}>
      
      {/* SECTION 1: HEADER (Role & Global Progress) */}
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
        marginBottom: '15px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
      }}>
        <div>
          <small style={{opacity: 0.7}}>ROLLE</small>
          <h3 style={{ margin: 0 }}>{roleTranslations[gameData.role] || gameData.role}</h3>
        </div>
        
        <div>
          <small style={{opacity: 0.7}}>FORTSCHRITT</small>
          <h3 style={{ margin: 0 }}>
            {isGameOver ? "Simulation Beendet" : `Woche ${currentWeek} / ${gameData.config.weeks}`}
          </h3>
        </div>

        <button 
          onClick={() => setShowDialog(true)} 
          style={{ 
            backgroundColor: '#e74c3c', 
            color: 'white', 
            border: 'none', 
            padding: '10px 20px', 
            borderRadius: '6px', 
            cursor: 'pointer', 
            fontWeight: 'bold' 
          }}
          onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
          onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
        >
          Spiel beenden
        </button>
      </div>

      {/* SECTION 2: CONFIGURATION BAR (The 4 Configs) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', marginBottom: '25px' }}>
        <div style={statBoxStyle}>
          <small style={{color: '#888'}}>ANFANGSBESTAND</small>
          <div style={{fontWeight: 'bold'}}>{gameData.config.initialInventory} Einheiten</div>
        </div>
        <div style={statBoxStyle}>
          <small style={{color: '#888'}}>LIEFERZEIT</small>
          <div style={{fontWeight: 'bold'}}>{gameData.config.leadTime} Wochen</div>
        </div>
        <div style={statBoxStyle}>
          <small style={{color: '#888'}}>LAGERKOSTEN</small>
          <div style={{fontWeight: 'bold'}}>€{gameData.config.holdingCost.toFixed(2)}</div>
        </div>
        <div style={statBoxStyle}>
          <small style={{color: '#888'}}>RÜCKSTANDSKOSTEN</small>
          <div style={{fontWeight: 'bold'}}>€{gameData.config.backlogCost.toFixed(2)}</div>
        </div>
      </div>

      {/* SECTION 3: ACTION ZONE */}
      {isGameOver ? (
        <div style={{ 
          backgroundColor: '#f8fafc', 
          padding: '25px', 
          borderRadius: '12px', 
          border: '2px dashed #e2e8f0', 
          marginBottom: '25px', 
          textAlign: 'center' 
        }}>
          <h4 style={{ margin: '0 0 5px 0', color: '#1e293b' }}> Die Simulation ist abgeschlossen!</h4>
          <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
            Alle Wochen wurden durchgespielt. Bitte klicken Sie oben auf <strong>Spiel beenden</strong>, um Ihre Ergebnisse zu speichern.
          </p>
        </div>
      ) : (
        <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '12px', border: '2px solid #000', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: 0 }}>Schritt 1: Bestellung aufgeben für Woche {currentWeek}</h4>
            <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '0.85rem' }}>Geben Sie die Anzahl der Einheiten ein, die Sie bei Ihrem Lieferanten bestellen möchten.</p>
          </div>
          <input 
            type="number" 
            value={orderInput} 
            onChange={(e) => setOrderInput(parseInt(e.target.value) || 0)}
            style={{ width: '100px', padding: '12px', fontSize: '1.2rem', textAlign: 'center', borderRadius: '8px', border: '1px solid #ddd' }}
          />
          <button 
            onClick={handleNextWeek}
            style={{ padding: '15px 30px', backgroundColor: '#000', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
            onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
            onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
          >
            Bestellen
          </button>
        </div>
      )}

      {/* Data cards */}
      <div style={{ 
        display: 'flex', 
        gap: '20px', 
        marginTop: '20px', 
        marginBottom: '20px',
        alignItems: 'stretch' 
      }}>
        {/* Main Info Card */}
        <div style={{ flex: 3 }}>
          <InfoCard 
            lastEntry={inventoryHistory[inventoryHistory.length - 1]} 
            userRole={gameData.role} 
          />
        </div>

        {/* Client Info Card */}
        <div style={{ flex: 1 }}>
          <ClientInfoCard 
            lastEntry={inventoryHistory[inventoryHistory.length - 1]} 
          />
        </div>
      </div>

      {/* SECTION 4: VISUALIZATION GRID*/}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
        <CostComparisonCard costs={costs} userRole={gameData.role} />
        <InventoryGraphCard history={inventoryHistory} userRole={gameData.role} />
        <BacklogGraphCard history={inventoryHistory} userRole={gameData.role} />
        <TotalCostGraphCard history={inventoryHistory} userRole={gameData.role} />
      </div>

      {/* Exit Dialog */}
      {showDialog && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '12px', textAlign: 'center', maxWidth: '400px' }} >
            <h3>Spiel beenden?</h3>
            <p>Ihr aktueller Fortschritt geht verloren.</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '20px' }}>
              <button onClick={handleStay} style={{ padding: '10px 20px', cursor: 'pointer', borderRadius: '6px', border: '1px solid #ccc' }}>Bleiben</button>
              <button onClick={handleFinalExit} style={{ padding: '10px 20px', backgroundColor: '#e74c3c', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Verlassen</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GamePlay;
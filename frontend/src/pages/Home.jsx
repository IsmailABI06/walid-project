import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { apiService } from '../services/apiService';

function Home({ onStart }) {
  const navigate = useNavigate();

  const defaults = {
    weeks: 26,
    initialInventory: 12,
    leadTime: 2,
    holdingCost: 0.5,
    backlogCost: 1.0,
    initialOrder: 4
  };

  const [selectedRole, setSelectedRole] = useState(null);
  const [config, setConfig] = useState({ ...defaults });
  const isReady = selectedRole !== null;

  const handleConfigChange = (field, value) => {
    setConfig({ ...config, [field]: parseFloat(value) || 0 });
  };

  const handleRandomRole = () => {
    const roles = ['Retailer', 'Wholesaler', 'Distributor', 'Factory'];
    const randomIndex = Math.floor(Math.random() * roles.length);
    setSelectedRole(roles[randomIndex]);
  };
  
  const handleBeginGame = async () => {
    try {
      const data = await apiService.createGame(selectedRole, config);
      
      const gameSession = {
        role: selectedRole,
        config: config,
        id: data.gameId
      };
      
      onStart(gameSession);
      navigate('/gameplay');
    } catch (error) {
      onStart({ role: selectedRole, config });
      navigate('/gameplay');
    }
  };

  const buttonTransition = {
    transition: 'transform 0.1s ease, background-color 0.2s ease',
  };

  const clickEffect = {
    onMouseDown: (e) => (e.currentTarget.style.transform = 'scale(0.96)'),
    onMouseUp: (e) => (e.currentTarget.style.transform = 'scale(1)'),
    onMouseLeave: (e) => (e.currentTarget.style.transform = 'scale(1)'),
  };

  const cardStyle = {
    flex: '1',
    maxWidth: '450px',
    minHeight: '260px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    padding: '24px',
    border: '1px solid #eee',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center'
  };

  const orSeparatorStyle = {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    margin: '15px 0',
    color: '#888',
    fontSize: '0.8rem',
    fontWeight: '600'
  };

  const lineStyle = {
    flex: 1,
    height: '1px',
    backgroundColor: '#eee'
  };

  const roleTranslations = {
    Retailer: 'Einzelhändler',
    Wholesaler: 'Großhändler',
    Distributor: 'Distributor',
    Factory: 'Fabrik'
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', width: '100%', maxWidth: '1000px' }}>
        
        {/* ROLE SELECTION CARD */}
        <div style={cardStyle}>
          <div style={{ width: '100%' }}>
            <h3 style={{ textAlign: 'center', borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', marginBottom: '15px' }}>Wählen Sie Ihre Rolle</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {['Retailer', 'Wholesaler', 'Distributor', 'Factory'].map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  {...clickEffect}
                  style={{
                    ...buttonTransition,
                    padding: '12px',
                    borderRadius: '8px',
                    border: '2px solid',
                    borderColor: selectedRole === role ? '#000' : '#e0e0e0',
                    backgroundColor: selectedRole === role ? '#000' : '#fff',
                    color: selectedRole === role ? '#fff' : '#000',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
                  onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
                >
                  {roleTranslations[role]}
                </button>
              ))}
            </div>
          </div>

          {/* THE OR SEPARATOR */}
          <div style={orSeparatorStyle}>
            <div style={lineStyle}></div>
            <span style={{ padding: '0 10px' }}>ODER</span>
            <div style={lineStyle}></div>
          </div>

          <button 
            onClick={handleRandomRole}
            {...clickEffect} 
            style={{ 
              ...buttonTransition,
              width: '100%', 
              padding: '8px',              
              backgroundColor: '#000',   
              color: '#fff',               
              borderRadius: '6px',         
              fontWeight: '600', 
              cursor: 'pointer',
              border: 'none'
            }}
            onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
            onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
          >
            Zufällige Rolle zuweisen
          </button>
        </div>

        {/* CONFIGURATION CARD */}
        <div style={cardStyle}>
          <div style={{ width: '100%' }}>
            <h3 style={{ textAlign: 'center', borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', marginBottom: '15px' }}>Konfiguration</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
               <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>Dauer (Wochen) <input type="number" value={config.weeks} onChange={(e) => handleConfigChange('weeks', e.target.value)} style={{width: '45px'}} /></label>
               <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>Lagerbestand <input type="number" value={config.initialInventory} onChange={(e) => handleConfigChange('initialInventory', e.target.value)} style={{width: '45px'}} /></label>
               <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>Lagerkosten (€) <input type="number" step="0.1" value={config.holdingCost} onChange={(e) => handleConfigChange('holdingCost', e.target.value)} style={{width: '45px'}} /></label>
               <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>Lieferrückstandskosten (€) <input type="number" step="0.1" value={config.backlogCost} onChange={(e) => handleConfigChange('backlogCost', e.target.value)} style={{width: '45px'}} /></label>
               <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>Erstbestellung <input type="number" value={config.initialOrder} onChange={(e) => handleConfigChange('initialOrder', e.target.value)} style={{width: '45px'}} /></label>
            </div>
          </div>
          <button 
            onClick={() => setConfig({ ...defaults })} 
            {...clickEffect} 
            style={{ 
              ...buttonTransition, 
              width: '100%', 
              padding: '8px', 
              backgroundColor: '#000', 
              color: '#fff', 
              borderRadius: '6px', 
              cursor: 'pointer',
              border: 'none', 
              fontWeight: '600'
            }}
            onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
            onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
          >
            Standardeinstellungen zurücksetzen ↺
          </button>
        </div>
      </div>

      <button 
        style={{ marginTop: '30px', padding: '15px 60px', fontSize: '1.2rem', fontWeight: '700', backgroundColor: isReady ? '#000' : '#ccc', color: '#fff', border: 'none', borderRadius: '8px', cursor: isReady ? 'pointer' : 'not-allowed' }}
        disabled={!isReady}
        onClick={handleBeginGame}
        onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
        onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
      >
        Spiel starten →
      </button>
    </div>
  );
}

export default Home;
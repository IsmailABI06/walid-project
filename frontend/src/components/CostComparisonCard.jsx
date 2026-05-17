import React from 'react';

function CostComparisonCard({ costs, userRole }) {
  const roleColors = {
    Retailer: "#000000",   
    Wholesaler: "#2ecc71", 
    Distributor: "#e74c3c", 
    Factory: "#3498db"    
  };

  const roleTranslations = {
    Retailer: 'Einzelhändler',
    Wholesaler: 'Großhändler',
    Distributor: 'Distributor',
    Factory: 'Fabrik'
  };

  const costValues = Object.values(costs);
  const maxCost = Math.max(...costValues, 50);
  const maxBarHeight = 260;

  const cardStyle = {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '20px',
    border: '1px solid #eee',
    minHeight: '320px',
    display: 'flex',
    flexDirection: 'column'
  };

  return (
    <div style={cardStyle}>
      <h4 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
        Kostenvergleich
      </h4>
      
      {/* Chart Visualization Area: Forms a rock-solid flat base floor line */}
      <div style={{ 
        flexGrow: 1, 
        display: 'flex', 
        alignItems: 'flex-end', 
        justifyContent: 'space-around', 
        padding: '20px 0 10px 0',
        borderBottom: '2px solid #eee',
        height: `${maxBarHeight}px`
      }}>
        {Object.entries(costs).map(([role, cost]) => (
          <div 
            key={role} 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'flex-end',
              alignItems: 'center', 
              width: '20%' 
            }}
          >
            {/* The Diagram Column Bar */}
            <div style={{ 
              width: '100%', 
              backgroundColor: roleColors[role] || "#ddd",
              height: `${(cost / maxCost) * maxBarHeight}px`, 
              borderRadius: '4px 4px 0 0',
              transition: 'height 0.4s ease-out',
              opacity: role === userRole ? 1 : 0.7,
              minHeight: '2px' 
            }}></div>
            
            {/* Cost indicators sitting cleanly right under their respective bars */}
            <span style={{ fontSize: '0.75rem', color: '#444', textAlign: 'center', display: 'block', marginTop: '6px' }}>
              €{cost.toFixed(0)}
            </span>
          </div>
        ))}
      </div>

      {/* Uniform Legend Block - Identical to InventoryGraphCard layout style with a Bold (SIE) */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', marginTop: '20px' }}>
        {Object.entries(roleColors).map(([role, color]) => (
          <div key={role} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem' }}>
            <div style={{ 
              width: '20px', 
              height: role === userRole ? '3px' : '0px', 
              backgroundColor: color,
              borderTop: role !== userRole ? `2px dotted ${color}` : 'none'
            }}></div>
            <span style={{ fontWeight: role === userRole ? 'bold' : 'normal', color: color, lineHeight: '1.2' }}>
              {role === userRole ? (
                <>
                  {roleTranslations[role].toUpperCase()}
                  <br />
                  <span style={{ fontWeight: 'bold', fontSize: '0.65rem' }}>(SIE)</span>
                </>
              ) : (
                roleTranslations[role]
              )}
            </span>
          </div>
        ))}
      </div>

    </div>
  );
}

export default CostComparisonCard;
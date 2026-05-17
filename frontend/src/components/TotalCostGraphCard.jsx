import React from 'react';

function TotalCostGraphCard({ history, userRole }) {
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

  const width = 500;
  const height = 200;
  const paddingLeft = 50;
  const paddingBottom = 40;
  const paddingTop = 20;
  const chartWidth = width * 0.9;
  const chartHeight = height - paddingBottom;
  
  const totalSteps = history.length - 1;

  const allCosts = history.flatMap(data => [
    data.RetailerTotalCost || 0,
    data.WholesalerTotalCost || 0,
    data.DistributorTotalCost || 0,
    data.FactoryTotalCost || 0
  ]);
  const maxCost = Math.max(...allCosts, 100);

  const renderLine = (roleName) => {
    const isChosen = roleName === userRole;
    if (totalSteps < 1) return null;

    const dataKey = `${roleName}TotalCost`;

    const points = history.map((data, index) => {
      const x = paddingLeft + (index / totalSteps) * (chartWidth - paddingLeft);
      const val = data[dataKey] || 0;
      
      const y = chartHeight - (val / maxCost) * (chartHeight - paddingTop);
      return `${x},${y}`;
    }).join(' ');

    return (
      <polyline
        key={roleName}
        points={points}
        fill="none"
        stroke={roleColors[roleName]}
        strokeWidth={isChosen ? "3" : "1.5"}
        strokeDasharray={isChosen ? "0" : "4,4"}
        style={{ transition: 'all 0.3s ease' }}
      />
    );
  };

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
        Entwicklung der Gesamtkosten (€)
      </h4>
      <div style={{ flexGrow: 1, position: 'relative', marginTop: '10px' }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
          
          {/* Y Axis Labels (Dynamic based on maxCost) */}
          <text x="5" y={chartHeight} fontSize="9" fill="#888">0</text>
          <text x="5" y={chartHeight - (0.5 * (chartHeight - paddingTop))} fontSize="9" fill="#888">
            {(maxCost / 2).toFixed(0)}
          </text>
          <text x="5" y={paddingTop} fontSize="9" fill="#888">
            {maxCost.toFixed(0)}
          </text>
          
          {/* Horizontal Grid Lines */}
          <line x1={paddingLeft} y1={chartHeight} x2={chartWidth} y2={chartHeight} stroke="#eee" />
          <line x1={paddingLeft} y1={chartHeight - (0.5 * (chartHeight - paddingTop))} x2={chartWidth} y2={chartHeight - (0.5 * (chartHeight - paddingTop))} stroke="#f9f9f9" />
          <line x1={paddingLeft} y1={paddingTop} x2={chartWidth} y2={paddingTop} stroke="#f9f9f9" />

          {/* Dynamic X Axis Weeks Labels */}
          {history.map((_, index) => {
            const xPos = paddingLeft + (index / (totalSteps || 1)) * (chartWidth - paddingLeft);
            if (totalSteps > 15 && index % 2 !== 0 && index !== totalSteps) return null;

            return (
              <g key={`axis-x-${index}`}>
                <line x1={xPos} y1={chartHeight} x2={xPos} y2={chartHeight + 5} stroke="#eee" />
                <text x={xPos} y={chartHeight + 15} fontSize="8" fill="#888" textAnchor="middle">W{index}</text>
              </g>
            );
          })}

          {Object.keys(roleColors).map(role => renderLine(role))}
        </svg>

        {/* Legend */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', marginTop: '20px' }}>
          {Object.entries(roleColors).map(([role, color]) => (
            <div key={role} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem' }}>
              <div style={{ 
                width: '20px', 
                height: role === userRole ? '3px' : '0px', 
                backgroundColor: color,
                borderTop: role !== userRole ? `2px dotted ${color}` : 'none'
              }}></div>
              <span style={{ fontWeight: role === userRole ? 'bold' : 'normal', color: color }}>
                {role === userRole ? roleTranslations[role].toUpperCase() + ' (SIE)' : roleTranslations[role]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TotalCostGraphCard;
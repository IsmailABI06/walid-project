import React from 'react';

const InfoCard = ({ lastEntry, userRole }) => {
  if (!lastEntry) return null;

  const roles = ['Retailer', 'Wholesaler', 'Distributor', 'Factory'];

  const roleTranslations = {
    Retailer: 'Einzelhändler',
    Wholesaler: 'Großhändler',
    Distributor: 'Distributor',
    Factory: 'Fabrik'
  };

  const containerStyle = {
    backgroundColor: '#ffffff', 
    padding: '20px',
    borderRadius: '12px',
    border: '1px solid #eee', 
    marginTop: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)' 
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '15px'
  };

  return (
    <div style={containerStyle}>
      <h4 style={{ 
        margin: '0 0 15px 0', 
        color: '#333', 
        borderBottom: '1px solid #eee', 
        paddingBottom: '10px',
        fontSize: '1rem'
      }}>
        Daten: Woche {lastEntry.week}
      </h4>
      
      <div style={gridStyle}>
        {roles.map((role) => {
          const isUser = role === userRole;
          const displayRoleName = roleTranslations[role] || role;
          
          return (
            <div key={role} style={{ 
              padding: '10px', 
              borderRadius: '8px', 
              backgroundColor: isUser ? '#f3f4f6' : 'transparent',
              border: isUser ? '1px solid #e5e7eb' : '1px solid transparent'
            }}>
              <div style={{ 
                fontWeight: 'bold', 
                fontSize: '0.85rem', 
                marginBottom: '8px',
                color: isUser ? '#000' : '#666'
              }}>
                {isUser ? displayRoleName.toUpperCase() + ' (SIE)' : displayRoleName}
              </div>
              
              <div style={{ fontSize: '0.8rem', lineHeight: '1.6' }}>
                <div>Lagerbestand: <strong>{lastEntry[role]}</strong></div>
                
                <div>Lieferrückstand: <strong style={{ 
                  color: lastEntry[`${role}Backlog`] > 0 ? '#e74c3c' : '#2ecc71' 
                }}>
                  {lastEntry[`${role}Backlog`]}
                </strong></div>
                
                <div>Bestellung: <strong>{lastEntry[`${role}Order`]}</strong></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default InfoCard;
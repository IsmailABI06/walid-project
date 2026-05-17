import React from 'react';

const ClientInfoCard = ({ lastEntry }) => {
  if (!lastEntry) return null;

  const containerStyle = {
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '12px',
    border: '1px solid #eee',
    marginTop: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center'
  };

  const labelStyle = {
    fontSize: '0.75rem',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: '0.02em',
    marginBottom: '4px'
  };

  const valueStyle = {
    fontSize: '1.4rem',
    fontWeight: 'bold',
    color: '#000',
    marginBottom: '15px'
  };

  return (
    <div style={containerStyle}>
      {/* Dynamic Title matched to InfoCard style */}
      <h4 style={{ 
        margin: '0 0 15px 0', 
        color: '#333', 
        borderBottom: '1px solid #eee', 
        paddingBottom: '10px',
        fontSize: '1rem'
      }}>
        Kundendaten
      </h4>

      <div>
        {/* Section: Client Inquiry (Customer Demand) */}
        <div style={labelStyle}>Kundenanfrage</div>
        <div style={valueStyle}>
          {lastEntry.customerDemand ?? 0} <span style={{fontSize: '0.8rem', fontWeight: 'normal'}}>Einheiten</span>
        </div>

        {/* Section: Incoming Delivery */}
        <div style={labelStyle}>Nächste Lieferung</div>
        <div style={{ ...valueStyle, color: '#2ecc71', marginBottom: 0 }}>
          {lastEntry.userIncomingShipment ?? 0} <span style={{fontSize: '0.8rem', fontWeight: 'normal'}}>Einheiten</span>
        </div>
      </div>
    </div>
  );
};

export default ClientInfoCard;
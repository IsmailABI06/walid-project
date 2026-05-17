import React, { useEffect, useState } from 'react';
import { apiService } from '../services/apiService';
import { useNavigate } from 'react-router-dom';
import { FaTrash } from 'react-icons/fa';

const Dashboard = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [gameToDelete, setGameToDelete] = useState(null);

  const roleTranslations = {
    Retailer: 'Einzelhändler',
    Wholesaler: 'Großhändler',
    Distributor: 'Distributor',
    Factory: 'Fabrik'
  };

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const data = await apiService.getAllGames();
        setGames(data);
      } catch (error) {
        console.error("Error loading dashboard:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGames();
  }, []);

  const tableHeaderStyle = {
    backgroundColor: '#1a1a1a',
    color: 'white',
    padding: '12px',
    textAlign: 'left',
    fontSize: '0.85rem',
    fontWeight: '600',
    textTransform: 'uppercase'
  };

  const cellStyle = {
    padding: '12px',
    borderBottom: '1px solid #eee',
    fontSize: '0.9rem'
  };

  const handleDeleteClick = (gameId, e) => {
    e.stopPropagation(); 
    setGameToDelete(gameId);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!gameToDelete) return;

    try {
      await apiService.deleteGame(gameToDelete);
      setGames(prevGames => prevGames.filter(game => game.id !== gameToDelete));
    } catch (error) {
      console.error("Error trying to delete game session:", error);
      alert("Das Spiel konnte nicht gelöscht werden.");
    } finally {
      setShowDeleteDialog(false);
      setGameToDelete(null);
    }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Historische Daten werden geladen...</div>;

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Spielhistorie-Dashboard</h2>
        <button 
          onClick={() => navigate('/')}
          style={{ fontWeight: 'bold', padding: '10px 20px', backgroundColor: '#000', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
          onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
          onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
        >
          Neues Spiel
        </button>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflow: 'hidden', border: '1px solid #eee' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={tableHeaderStyle}>Rolle</th>
              <th style={tableHeaderStyle}>Datum</th>
              <th style={tableHeaderStyle}>Wochen</th>
              <th style={tableHeaderStyle}>Lagerbestand</th>
              <th style={tableHeaderStyle}>Erstbestellung</th>
              <th style={tableHeaderStyle}>Lieferzeit</th>
              <th style={tableHeaderStyle}>Lagerkosten (€)</th>
              <th style={tableHeaderStyle}>Aktion</th>
            </tr>
          </thead>
          <tbody>
            {games.length === 0 ? (
              <tr><td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: '#888' }}>Noch keine Spiele gespielt.</td></tr>
            ) : (
              games.map((game) => (
                <tr key={game.id} className="table-row-hover">
                  <td style={{ ...cellStyle, fontWeight: 'bold', color: '#1a1a1a' }}>{roleTranslations[game.role] || game.role}</td>
                  
                  <td style={cellStyle}>
                    {new Date(game.start_time).toLocaleDateString(undefined, { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  
                  <td style={cellStyle}>{game.config.weeks}</td>
                  <td style={cellStyle}>{game.config.initialInventory}</td>
                  <td style={cellStyle}>{game.config.initialOrder}</td>
                  <td style={cellStyle}>{game.config.leadTime}</td>
                  <td style={cellStyle}>€{game.config.holdingCost.toFixed(2)}</td>
                  
                  <td style={cellStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button 
                        onClick={() => navigate(`/dashboard/${game.id}`)}
                        style={{ 
                          padding: '8px 16px', 
                          backgroundColor: '#000', 
                          color: '#fff', 
                          border: 'none', 
                          borderRadius: '6px', 
                          cursor: 'pointer', 
                          fontSize: '0.8rem',
                          fontWeight: '600',
                          transition: 'opacity 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
                        onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
                      >
                        Analyse anzeigen →
                      </button>
                      
                      <button
                        onClick={(e) => handleDeleteClick(game.id, e)}
                        title="Sitzungsprotokoll löschen"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#888888',
                          cursor: 'pointer',
                          padding: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.1rem',
                          transition: 'transform 0.1s, color 0.2s'
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.color = '#e74c3c';
                          e.currentTarget.style.transform = 'scale(1.1)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.color = '#888888';
                          e.currentTarget.style.transform = 'scale(1)';
                        }}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Dialog */}
      {showDeleteDialog && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '12px', textAlign: 'center', maxWidth: '400px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#1a1a1a' }}>Spielaufzeichnung löschen?</h3>
            <p style={{ margin: '0 0 20px 0', color: '#666', fontSize: '0.95rem', lineHeight: '1.4' }}>
              Sind Sie sicher?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
              <button 
                onClick={() => { setShowDeleteDialog(false); setGameToDelete(null); }} 
                style={{ padding: '10px 20px', cursor: 'pointer', borderRadius: '6px', border: '1px solid #ccc', backgroundColor: '#fff', fontWeight: '500' }}
              >
                Abbrechen
              </button>
              <button 
                onClick={handleConfirmDelete} 
                style={{ padding: '10px 20px', backgroundColor: '#e74c3c', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Löschen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
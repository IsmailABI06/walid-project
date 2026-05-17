import { useState, useMemo } from 'react';
import { createBrowserRouter, RouterProvider, Link, Outlet } from 'react-router-dom';
import logo from './assets/logo.png';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import GamePlay from './pages/GamePlay';
import GameAnalysis from './pages/GameAnalysis';

function RootLayout({ gameStarted }) {
  const drawerWidth = '260px';
  const headerHeight = '70px';

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* SIDEBAR */}
      <aside style={{ width: drawerWidth, backgroundColor: '#1a1a1a', color: 'white', padding: '20px', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: '80px', marginBottom: '30px', display: 'flex', justifyContent: 'center' }}>
          <img src={logo} alt="Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
        </div>
        <nav>
          <Link to="/" style={{ color: 'white', textDecoration: 'none', display: 'block', padding: '15px 0' }}>Home</Link>
          <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none', display: 'block', padding: '15px 0' }}>Dashboard</Link>
          {gameStarted && (
            <Link to="/gameplay" style={{ color: 'white', textDecoration: 'none', display: 'block', padding: '15px 0', borderTop: '1px solid #333' }}>
              Game Play
            </Link>
          )}
        </nav>
      </aside>

      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <header style={{ height: headerHeight, backgroundColor: '#1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid #eee', flexShrink: 0 }}>
          <h2 style={{ margin: 0, color: '#fff', fontWeight: '500' }}>MIT Beer Game - Simulation</h2>
        </header>
        
        <main style={{ flexGrow: 1, overflowY: 'auto', overflowX: 'hidden', backgroundColor: '#ffffff' }}>
          <Outlet /> 
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameData, setGameData] = useState(null);

  const router = useMemo(() => createBrowserRouter([
    {
      path: "/",
      element: <RootLayout gameStarted={gameStarted} />,
      children: [
        { 
          path: "/", 
          element: <Home onStart={(data) => {
            setGameData(data);
            setGameStarted(true);
          }} /> 
        },
        { path: "/dashboard", element: <Dashboard /> },
        { path: "/dashboard/:id", element: <GameAnalysis /> },
        
        { 
          path: "/gameplay", 
          element: <GamePlay 
            gameData={gameData}
            onFinish={() => {
              setGameStarted(false);
              setGameData(null);
            }} 
          /> 
        },
      ],
    },
  ]), [gameStarted, gameData]);

  return <RouterProvider router={router} />;
}
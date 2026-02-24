import { useState, useEffect } from 'react';
import Map from './components/Map';
import './App.css';

function App() {
  const [isBackendOnline, setIsBackendOnline] = useState(false);

  useEffect(() => {
    // Verificar se o backend está online
    fetch('/api/v1/health')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'healthy') {
          setIsBackendOnline(true);
        }
      })
      .catch(() => setIsBackendOnline(false));
  }, []);

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>🌆 Urban Platform</h1>
          <p>Dados Urbanos em Tempo Real - Porto Alegre</p>
          <div className="status">
            <span className={`status-dot ${isBackendOnline ? 'online' : 'offline'}`}></span>
            <span>{isBackendOnline ? 'API Online' : 'API Offline'}</span>
          </div>
        </div>
      </header>
      
      <main className="main">
        <Map />
      </main>
      
      <div className="legend">
        <h3>Camadas</h3>
        <div className="legend-item">
          <span className="legend-icon bus">🚌</span>
          <span>Ônibus em Tempo Real</span>
        </div>
        <div className="legend-item">
          <span className="legend-icon camera">📹</span>
          <span>Câmeras de Trânsito</span>
        </div>
        <div className="legend-item">
          <span className="legend-icon air">🌫️</span>
          <span>Qualidade do Ar</span>
        </div>
        <div className="legend-item">
          <span className="legend-icon traffic">🚦</span>
          <span>Semáforos</span>
        </div>
      </div>
    </div>
  );
}

export default App;

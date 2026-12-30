import React from 'react';
import ReactDOM from 'react-dom/client';
import { LazyMotion, domMax } from 'motion/react';
import App from './App.jsx';
import { GyroProvider } from './context/GyroContext.jsx';
import './index.css';
import './holo.css';

// Recover automatically if a new deploy replaced a lazy-loaded JS chunk while the tab was open
window.addEventListener('vite:preloadError', () => {
  const key = 'lamina_chunk_reload_once';
  if (!window.sessionStorage.getItem(key)) {
    window.sessionStorage.setItem(key, '1');
    window.location.reload();
  }
});

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Erro inesperado' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ maxWidth: 480, margin: '64px auto', padding: 24, textAlign: 'center' }}>
          <h1 style={{ fontWeight: 800, marginBottom: 8 }}>Algo deu errado</h1>
          <p style={{ color: '#5c5b55', marginBottom: 18 }}>{this.state.message}</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => window.location.reload()}
          >
            Recarregar aplicativo
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <LazyMotion features={domMax}>
        <GyroProvider>
          <App />
        </GyroProvider>
      </LazyMotion>
    </ErrorBoundary>
  </React.StrictMode>
);

import { useContext } from 'react';
import { AuthContext } from './context/auth-context';
import { Login } from './components/Login';
import { Wallet } from './components/Wallet';
import './index.css';

function AppContent() {
  const { isAuthenticated } = useContext(AuthContext);

  return isAuthenticated ? <Wallet /> : <Login />;
}

function App() {
  return <AppContent />;
}

export default App;

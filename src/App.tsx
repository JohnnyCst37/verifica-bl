import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminPage } from './pages/AdminPage';
import { ConferenciaPage } from './pages/ConferenciaPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ConferenciaPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

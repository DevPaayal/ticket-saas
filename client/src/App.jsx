import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register'; // Import the new component
import Tickets from './pages/Tickets';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} /> {/* Add this route */}
      <Route path="/tickets" element={<Tickets />} />
    </Routes>
  );
}

export default App;
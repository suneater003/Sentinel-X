import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import Landing from './pages/Landing';
import Instructor from './pages/Instructor';
import Commander from './pages/Commander';
import LandTeam from './pages/LandTeam';
import AirTeam from './pages/AirTeam';
import CyberTeam from './pages/CyberTeam';
import AAR from './pages/AAR';

const App: React.FC = () => {
  return (
    <SocketProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/instructor" element={<Instructor />} />
        <Route path="/commander" element={<Commander />} />
        <Route path="/team/land" element={<LandTeam />} />
        <Route path="/team/air" element={<AirTeam />} />
        <Route path="/team/cyber" element={<CyberTeam />} />
        <Route path="/aar" element={<AAR />} />
      </Routes>
    </SocketProvider>
  );
};

export default App;

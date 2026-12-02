import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import SummitBlockDoc from './pages/SummitBlockDoc';
import { SpeedInsights } from '@vercel/speed-insights/react';
import SmoothScrollProvider from './components/motion/SmoothScrollProvider';

function App() {
  return (
    <SmoothScrollProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/summit-block/doc" element={<SummitBlockDoc />} />
          <Route path="/summit-block" element={<Navigate to="/summit-block/doc" replace />} />
        </Routes>
      </BrowserRouter>
      <SpeedInsights />
    </SmoothScrollProvider>
  );
}

export default App;
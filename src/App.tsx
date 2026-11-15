import React from 'react';
import { Outlet } from 'react-router-dom';

import './App.scss';
import ScrollToTop from './hooks/ScrollTop';
import SeoManager from './components/SeoManager';

export const App: React.FC = () => {
  return (
    <div className="App">
      <ScrollToTop />
      <SeoManager />
      <Outlet />
    </div>
  );
}

export default App;

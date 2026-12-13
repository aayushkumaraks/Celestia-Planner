import React from 'react';
import ReactDOM from 'react-dom/client';
import '../../src/ui/index.css';
import { App } from '../../src/ui/App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App mode="sidepanel" />
  </React.StrictMode>,
);

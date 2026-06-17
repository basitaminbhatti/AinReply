import React from 'react';
import { createRoot } from 'react-dom/client';
import { OptionsApp } from './App';
import './options.css';

const root = document.getElementById('root')!;
createRoot(root).render(
  <React.StrictMode>
    <OptionsApp />
  </React.StrictMode>
);

// Puts the React Map screen into the V4 page, and takes it out again.
// The V4 engine loads this file only when the Map menu is opened, so the map library
// is not downloaded for people who never open it.
import { createElement, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import FarmerMap from './FarmerMap.jsx';
import './map.css';

export function mountFarmerMap(host) {
  const root = createRoot(host);
  root.render(createElement(StrictMode, null, createElement(FarmerMap)));
  return () => root.unmount();
}

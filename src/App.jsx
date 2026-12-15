import { useEffect } from 'react';
import SvgDefs from './components/SvgDefs.jsx';
import LoginScreen from './components/LoginScreen.jsx';
import PortalShell from './components/PortalShell.jsx';
import Toast from './components/Toast.jsx';
import { startV4 } from './legacy/v4-engine.js';

/*
 * React draws the page frame (the same markup as the V4 file).
 * Once it is on the page, the V4 engine takes over: it fills the login page,
 * handles login, and draws every screen inside the frame.
 * App never re-renders, so React does not touch what the engine draws.
 */
export default function App() {
  useEffect(() => {
    startV4();
  }, []);

  return (
    <>
      <SvgDefs />
      <LoginScreen />
      <PortalShell />
      <Toast />
    </>
  );
}

import { useEffect } from 'react';
import { STAC_API_URL } from './constants/endpoints';

export default function App() {
  useEffect(() => {
    console.log('[veda-map] STAC_API_URL:', STAC_API_URL);
  }, []);

  return (
    <div className="app-root">
      <h1>NO&#x2082; VEDA Viewer &#x2014; Phase 1</h1>
    </div>
  );
}

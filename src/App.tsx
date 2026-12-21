import { useCallback, useState } from 'react';
import type { ZoneId } from './data/xalapaZones';
import { XalapaScene } from './components/map/XalapaScene';
import { MapHUD } from './components/hud/MapHUD';

export function App() {
  const [activeZone, setActiveZone] = useState<ZoneId>('overview');
  const [transitionTrigger, setTransitionTrigger] = useState(0);

  const handleSelectZone = useCallback((id: ZoneId) => {
    setActiveZone(id);
    setTransitionTrigger((n) => n + 1);
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#e5dfd2]">
      <XalapaScene
        activeZone={activeZone}
        transitionTrigger={transitionTrigger}
        onSelectZone={handleSelectZone}
      />
      <MapHUD activeZone={activeZone} onSelectZone={handleSelectZone} />
    </main>
  );
}

export default App;

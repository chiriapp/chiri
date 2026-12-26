import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect, useState } from 'react';

export const useWindowFullscreen = () => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const window = getCurrentWindow();
    let disposed = false;

    const updateFullscreen = async () => {
      const fullscreen = await window.isFullscreen();
      if (!disposed) setIsFullscreen(fullscreen);
    };

    void updateFullscreen();
    const unlistenPromise = window.onResized(() => {
      void updateFullscreen();
    });

    return () => {
      disposed = true;
      void unlistenPromise.then((unlisten) => unlisten());
    };
  }, []);

  return isFullscreen;
};

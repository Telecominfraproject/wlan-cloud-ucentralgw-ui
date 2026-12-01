import React from 'react';

/**
 * Runs `callback` exactly once for the lifetime of the component, also under React.StrictMode,
 * which mounts components twice in development and would otherwise run a plain
 * `useEffect(..., [])` twice. Use it for side effects that must not be repeated, such as
 * redeeming a single-use code.
 *
 * The callback from the first render is used; later renders do not re-run or replace it.
 */
export const useOnce = (callback: () => void) => {
  const hasRun = React.useRef(false);
  const callbackRef = React.useRef(callback);

  React.useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;
    callbackRef.current();
  }, []);
};

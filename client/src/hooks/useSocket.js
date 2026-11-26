import { useEffect } from 'react';
import { onAvailabilityUpdated } from '../socket/socket';

/**
 * Subscribe to real-time room availability events.
 * @param {(event: Object) => void} handler - Called on each availability:updated event
 */
export function useAvailabilityUpdates(handler) {
  useEffect(() => {
    const unsubscribe = onAvailabilityUpdated(handler);
    return unsubscribe;   // cleanup on unmount
  }, [handler]);
}
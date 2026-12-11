import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { AlertIcon } from './Icons';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div className="offline-banner" role="status">
      <AlertIcon />
      <span>You are offline. Some actions will fail until your connection returns.</span>
    </div>
  );
}

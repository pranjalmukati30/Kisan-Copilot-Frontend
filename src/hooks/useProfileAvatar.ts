import { useEffect, useState } from 'react';
import type { AuthUser } from '../types';
import { fetchAuthenticatedBlobUrl } from '../services/api';

export const DEFAULT_AVATAR = '/assets/images/farmer_avatar.png';

// A single authenticated image source is shared by every view. The user object
// changes after an upload even when the API returns the same avatar endpoint.
export function useProfileAvatar(user: AuthUser | null) {
  const [src, setSrc] = useState(DEFAULT_AVATAR);
  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;
    setSrc(DEFAULT_AVATAR);
    if (user?.profile?.avatar_url) {
      fetchAuthenticatedBlobUrl(user.profile.avatar_url).then((url) => {
        if (cancelled) URL.revokeObjectURL(url);
        else {
          objectUrl = url;
          setSrc(url);
        }
      }).catch(() => { if (!cancelled) setSrc(DEFAULT_AVATAR); });
    }
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [user]);
  return src;
}

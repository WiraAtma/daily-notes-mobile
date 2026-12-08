import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { useAuth } from '@/providers/auth-provider';
import { getProfile } from '@/services/profile';
import type { UserProfile } from '@/types/api';
import { getErrorMessage } from '@/utils/errors';

/**
 * Loads the authenticated user's profile (name and email) from `/profile`.
 */
export function useProfile() {
  const { accessToken } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isFocused = useRef(false);

  const loadProfile = useCallback(async () => {
    if (!accessToken) {
      if (isFocused.current) {
        setProfile(null);
        setIsLoading(false);
      }
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await getProfile(accessToken);
      if (isFocused.current) setProfile(data);
    } catch (cause) {
      if (isFocused.current) setError(getErrorMessage(cause));
    } finally {
      if (isFocused.current) setIsLoading(false);
    }
  }, [accessToken]);

  useFocusEffect(
    useCallback(() => {
      isFocused.current = true;
      void loadProfile();
      return () => {
        isFocused.current = false;
      };
    }, [loadProfile]),
  );

  const refresh = useCallback(() => void loadProfile(), [loadProfile]);
  return { profile, isLoading, error, refresh };
}

import { apiRequest } from './api';
import type { UserProfile } from '@/types/api';

export async function getProfile(token: string): Promise<UserProfile> {
  const response = await apiRequest<UserProfile>('/profile', { token });
  return {
    name: response.name,
    email: response.email,
  };
}

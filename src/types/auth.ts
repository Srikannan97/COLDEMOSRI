export type UserRole = 'admin' | 'coach' | 'couple_creator' | 'couple_invitee' | 'tester' | 'support' | 'developer';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  profile: UserProfile;
}

export interface UserProfile {
  id: string;
  email: string;
  role: string;
  first_name?: string;
  last_name?: string;
  created_at: string;
  updated_at: string;
}
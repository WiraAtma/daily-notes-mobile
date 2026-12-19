import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useProfile } from '@/hooks/use-profile';
import { SkeletonPulse } from '@/components/ui/skeleton-pulse';
import { useAuth } from '@/providers/auth-provider';
import { getErrorMessage } from '@/utils/errors';
import { MaxContentWidth, Spacing } from '@/constants/theme';

function getInitials(name: string | undefined) {
  if (!name) return 'DN';

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const { profile, isLoading, error, refresh } = useProfile();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
    } catch (cause) {
      Alert.alert('Gagal keluar', getErrorMessage(cause));
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.container}>
          <View style={styles.hero}>
            <View style={styles.avatarRing}>
              <View style={styles.avatar}>
                {isLoading ? (
                  <SkeletonPulse>
                    <View style={styles.avatarSkeleton} />
                  </SkeletonPulse>
                ) : (
                  <Text style={styles.avatarText}>{getInitials(profile?.name)}</Text>
                )}
              </View>
            </View>

            {isLoading ? (
              <SkeletonPulse>
                <View style={styles.heroTextSkeleton}>
                  <View style={styles.heroNameSkeleton} />
                  <View style={styles.heroEmailSkeleton} />
                </View>
              </SkeletonPulse>
            ) : profile ? (
              <>
                <Text style={styles.heroName}>{profile.name}</Text>
                <Text style={styles.heroEmail}>{profile.email}</Text>
              </>
            ) : (
              <Text style={styles.heroTitle}>Akun Anda</Text>
            )}

            <View style={styles.badge}>
              <View style={styles.badgeDot} />
              <Text style={styles.badgeText}>Aktif</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informasi akun</Text>

            {isLoading ? (
              <SkeletonPulse>
                <View style={styles.card}>
                  <View style={styles.field}>
                    <View style={[styles.fieldIcon, styles.skeletonIcon]} />
                    <View style={styles.fieldText}>
                      <View style={[styles.skeletonBlock, styles.skeletonLabel]} />
                      <View style={[styles.skeletonBlock, styles.skeletonValue]} />
                    </View>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.field}>
                    <View style={[styles.fieldIcon, styles.skeletonIcon]} />
                    <View style={styles.fieldText}>
                      <View style={[styles.skeletonBlock, styles.skeletonLabel]} />
                      <View style={[styles.skeletonBlock, styles.skeletonValue]} />
                    </View>
                  </View>
                </View>
              </SkeletonPulse>
            ) : error ? (
              <View style={styles.statusCard}>
                <View style={styles.errorIcon}>
                  <Ionicons name="cloud-offline-outline" size={22} color="#B42318" />
                </View>
                <Text accessibilityRole="alert" style={styles.errorText}>
                  {error}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={refresh}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.retryButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons name="refresh" size={16} color="#315FEA" />
                  <Text style={styles.retryText}>Coba lagi</Text>
                </Pressable>
              </View>
            ) : profile ? (
              <View style={styles.card}>
                <View style={styles.field}>
                  <View style={styles.fieldIcon}>
                    <Ionicons name="person-outline" size={18} color="#315FEA" />
                  </View>
                  <View style={styles.fieldText}>
                    <Text style={styles.label}>Name</Text>
                    <Text selectable style={styles.value}>{profile.name}</Text>
                  </View>
                </View>
                <View style={styles.divider} />
                <View style={styles.field}>
                  <View style={styles.fieldIcon}>
                    <Ionicons name="mail-outline" size={18} color="#315FEA" />
                  </View>
                  <View style={styles.fieldText}>
                    <Text style={styles.label}>Email</Text>
                    <Text selectable style={styles.value}>{profile.email}</Text>
                  </View>
                </View>
              </View>
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={isSigningOut}
            onPress={handleSignOut}
            style={({ pressed }) => [
              styles.signOutButton,
              pressed && styles.pressed,
              isSigningOut && styles.disabled,
            ]}
          >
            {isSigningOut ? (
              <ActivityIndicator color="#B42318" />
            ) : (
              <>
                <View style={styles.signOutIcon}>
                  <Ionicons name="log-out-outline" size={20} color="#B42318" />
                </View>
                <Text style={styles.signOutText}>Keluar</Text>
                <Ionicons name="chevron-forward" size={18} color="#B42318" />
              </>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7F8FC' },
  scrollContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingTop: 18,
    paddingBottom: 20,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: '#315FEA',
  },
  avatarRing: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#253FA8',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  avatarSkeleton: {
    width: '100%',
    height: '100%',
    borderRadius: 41,
    backgroundColor: '#4968C9',
  },
  heroTextSkeleton: {
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  heroNameSkeleton: {
    width: 168,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#4968C9',
  },
  heroEmailSkeleton: {
    width: 124,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#4968C9',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
  },
  heroName: {
    marginTop: 14,
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },
  heroTitle: {
    marginTop: 14,
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  heroEmail: {
    marginTop: 4,
    color: '#E7ECFF',
    fontSize: 13,
  },
  badge: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  badgeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#86EFAC',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    marginBottom: 10,
    color: '#111827',
    fontSize: 14,
    fontWeight: '800',
  },
  skeletonBlock: {
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E8EBF2',
  },
  skeletonLabel: { width: 58 },
  skeletonValue: { width: '78%', height: 16 },
  skeletonIcon: { backgroundColor: '#E8EBF2' },
  statusCard: {
    minHeight: 150,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: '#F3C7C7',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  errorIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FDECEC',
  },
  errorText: {
    color: '#B42318',
    fontSize: 13,
    textAlign: 'center',
  },
  retryButton: {
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#EDF2FF',
  },
  retryText: {
    color: '#315FEA',
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    borderWidth: 1,
    borderColor: '#E1E5ED',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  fieldIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EDF2FF',
  },
  fieldText: {
    flex: 1,
    gap: 3,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
    backgroundColor: '#E1E5ED',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  signOutButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    backgroundColor: '#FFF7F7',
  },
  signOutIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.6 },
  signOutText: {
    flex: 1,
    color: '#B42318',
    fontSize: 15,
    fontWeight: '700',
  },
});

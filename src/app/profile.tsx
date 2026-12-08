import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useProfile } from '@/hooks/use-profile';
import { useAuth } from '@/providers/auth-provider';
import { getErrorMessage } from '@/utils/errors';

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
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.profileSection}>
          {isLoading ? (
            <View style={styles.statusBox}>
              <ActivityIndicator color="#315FEA" />
            </View>
          ) : error ? (
            <View style={styles.statusBox}>
              <Text accessibilityRole="alert" style={styles.errorText}>
                {error}
              </Text>
              <Pressable onPress={refresh} hitSlop={8}>
                <Text style={styles.retryText}>Coba lagi</Text>
              </Pressable>
            </View>
          ) : profile ? (
            <View style={styles.card}>
              <View style={styles.field}>
                <Text style={styles.label}>Name</Text>
                <Text style={styles.value}>{profile.name}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.field}>
                <Text style={styles.label}>Email</Text>
                <Text style={styles.value}>{profile.email}</Text>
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
              <Ionicons name="log-out-outline" size={20} color="#B42318" />
              <Text style={styles.signOutText}>Keluar</Text>
            </>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
  },
  profileSection: {
    flex: 1,
  },
  statusBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  errorText: {
    color: '#B42318',
    fontSize: 13,
    textAlign: 'center',
  },
  retryText: {
    color: '#315FEA',
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    borderWidth: 1,
    borderColor: '#E1E5ED',
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
  },
  field: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
  },
  divider: {
    height: 1,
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
    justifyContent: 'center',
    gap: 9,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    backgroundColor: '#FFF7F7',
  },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.6 },
  signOutText: { color: '#B42318', fontSize: 15, fontWeight: '700' },
});

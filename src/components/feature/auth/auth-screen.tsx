import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DailyNotesIcon } from '@/components/ui/daily-notes-icon';
import { useAuth } from '@/providers/auth-provider';
import { getErrorMessage } from '@/utils/errors';

type AuthScreenProps = {
  mode: 'login' | 'register';
};

export function AuthScreen({ mode }: AuthScreenProps) {
  const isRegister = mode === 'register';
  const { signIn, register, error: authError, clearError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    clearError();
    setError(null);

    if (isRegister && !name.trim()) {
      setError('Nama wajib diisi.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }
    if (isRegister && password !== confirmPassword) {
      setError('Konfirmasi password tidak sama.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password);
      } else {
        await signIn(email.trim(), password);
      }
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brand}>
            <DailyNotesIcon size={40} borderRadius={13} />
            <View>
              <Text style={styles.brandName}>Daily Notes</Text>
              <Text style={styles.brandCaption}>Simpan ide, satu hari setiap kali.</Text>
            </View>
          </View>

          <View style={styles.main}>
            <View style={styles.intro}>
              <View style={styles.eyebrow}>
                <View style={styles.eyebrowDot} />
                <Text style={styles.eyebrowText}>
                  {isRegister ? 'MULAI MENCATAT' : 'SENANG BERTEMU KEMBALI'}
                </Text>
              </View>
              <Text style={styles.title}>
                {isRegister ? 'Mulai menulis hari ini.' : 'Catatanmu, selalu dekat.'}
              </Text>
              <Text style={styles.subtitle}>
                {isRegister
                  ? 'Buat akun untuk menyimpan ide dan hal pentingmu.'
                  : 'Masuk dan lanjutkan cerita yang sudah kamu mulai.'}
              </Text>
            </View>

            <View style={styles.formCard}>
              <Text style={styles.formTitle}>
                {isRegister ? 'Buat akun baru' : 'Masuk ke akun'}
              </Text>
              <Text style={styles.formHint}>
                {isRegister
                  ? 'Isi data berikut untuk memulai.'
                  : 'Masukkan email dan password kamu.'}
              </Text>

              <View style={styles.form}>
                {isRegister ? (
                  <View style={styles.inputRow}>
                    <Ionicons name="person-outline" size={19} color="#64748B" />
                    <TextInput
                      accessibilityLabel="Nama"
                      autoCapitalize="words"
                      onChangeText={setName}
                      placeholder="Nama lengkap"
                      placeholderTextColor="#94A3B8"
                      returnKeyType="next"
                      style={styles.input}
                      value={name}
                    />
                  </View>
                ) : null}

                <View style={styles.inputRow}>
                  <Ionicons name="mail-outline" size={19} color="#64748B" />
                  <TextInput
                    accessibilityLabel="Email"
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    onChangeText={setEmail}
                    placeholder="Email"
                    placeholderTextColor="#94A3B8"
                    returnKeyType="next"
                    style={styles.input}
                    textContentType="emailAddress"
                    value={email}
                  />
                </View>

                <View style={styles.inputRow}>
                  <Ionicons name="lock-closed-outline" size={19} color="#64748B" />
                  <TextInput
                    accessibilityLabel="Password"
                    autoCapitalize="none"
                    onChangeText={setPassword}
                    placeholder="Password (minimal 8 karakter)"
                    placeholderTextColor="#94A3B8"
                    returnKeyType={isRegister ? 'next' : 'done'}
                    secureTextEntry={!isPasswordVisible}
                    style={styles.input}
                    textContentType={isRegister ? 'newPassword' : 'password'}
                    value={password}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      isPasswordVisible ? 'Sembunyikan password' : 'Tampilkan password'
                    }
                    onPress={() => setIsPasswordVisible((visible) => !visible)}
                    hitSlop={8}
                    style={styles.passwordToggle}
                  >
                    <Ionicons
                      name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color="#64748B"
                    />
                  </Pressable>
                </View>

                {isRegister ? (
                  <View style={styles.inputRow}>
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={19}
                      color="#64748B"
                    />
                    <TextInput
                      accessibilityLabel="Konfirmasi password"
                      autoCapitalize="none"
                      onChangeText={setConfirmPassword}
                      onSubmitEditing={handleSubmit}
                      placeholder="Konfirmasi password"
                      placeholderTextColor="#94A3B8"
                      returnKeyType="done"
                      secureTextEntry={!isConfirmPasswordVisible}
                      style={styles.input}
                      textContentType="newPassword"
                      value={confirmPassword}
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        isConfirmPasswordVisible
                          ? 'Sembunyikan konfirmasi password'
                          : 'Tampilkan konfirmasi password'
                      }
                      onPress={() =>
                        setIsConfirmPasswordVisible((visible) => !visible)
                      }
                      hitSlop={8}
                      style={styles.passwordToggle}
                    >
                      <Ionicons
                        name={
                          isConfirmPasswordVisible
                            ? 'eye-off-outline'
                            : 'eye-outline'
                        }
                        size={20}
                        color="#64748B"
                      />
                    </Pressable>
                  </View>
                ) : null}

                {error || authError ? (
                  <View style={styles.errorBox}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={18}
                      color="#B42318"
                    />
                    <Text accessibilityRole="alert" style={styles.error}>
                      {error ?? authError}
                    </Text>
                  </View>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  disabled={isSubmitting}
                  onPress={handleSubmit}
                  style={({ pressed }) => [
                    styles.submitButton,
                    pressed && styles.pressed,
                    isSubmitting && styles.disabled,
                  ]}
                >
                  {isSubmitting ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.submitText}>
                      {isRegister ? 'Buat akun' : 'Masuk'}
                    </Text>
                  )}
                </Pressable>

                <View style={styles.switchRow}>
                  <Text style={styles.switchText}>
                    {isRegister ? 'Sudah punya akun? ' : 'Belum punya akun? '}
                  </Text>
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => router.replace(isRegister ? '/login' : '/register')}
                  >
                    <Text style={styles.switchAction}>
                      {isRegister ? 'Masuk' : 'Daftar'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>

          <Text style={styles.footer}>
            Semua catatanmu, tertata dalam satu tempat.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F7FB' },
  keyboard: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 24,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  brandName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  brandCaption: {
    marginTop: 2,
    fontSize: 11,
    color: '#64748B',
  },
  main: {
    width: '100%',
    marginTop: 36,
    marginBottom: 24,
  },
  intro: {
    marginBottom: 22,
  },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  eyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#315FEA',
  },
  eyebrowText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#315FEA',
  },
  title: {
    fontSize: 31,
    lineHeight: 38,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: '#111827',
  },
  subtitle: {
    marginTop: 9,
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
  },
  formCard: {
    padding: 20,
    borderWidth: 1,
    borderColor: '#E6EAF2',
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  formHint: {
    marginTop: 5,
    marginBottom: 18,
    color: '#64748B',
    fontSize: 13,
    lineHeight: 19,
  },
  form: {
    width: '100%',
  },
  inputRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    backgroundColor: '#F9FAFC',
  },
  input: {
    flex: 1,
    minHeight: 52,
    paddingVertical: 10,
    color: '#111827',
    fontSize: 14,
  },
  passwordToggle: {
    width: 32,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
  },
  error: {
    flex: 1,
    color: '#B42318',
    fontSize: 13,
    lineHeight: 19,
  },
  submitButton: {
    minHeight: 54,
    marginTop: 3,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#315FEA',
  },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.6 },
  submitText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 19,
  },
  switchText: { color: '#64748B', fontSize: 13 },
  switchAction: { color: '#315FEA', fontSize: 13, fontWeight: '800' },
  footer: {
    color: '#94A3B8',
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 17,
  },
});

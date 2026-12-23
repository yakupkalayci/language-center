import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { AxiosError } from 'axios';
import { useRef, useState, type ComponentRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { getErrorMessage, getErrorReason, type ApiErrorMessage } from '@/api/errors';
import { Alert, AppText, Button, Card, IconChip, Input, Screen, SegmentedControl } from '@/components/ui';
import { GoogleLinkForm } from '@/features/auth/GoogleLinkForm';
import { GoogleSignInButton } from '@/features/auth/GoogleSignInButton';
import { isGoogleSignInAvailable, requestGoogleCredential } from '@/lib/google';
import { rules } from '@/lib/validation';
import { useAuthStore } from '@/store/auth';
import { palette, spacing } from '@/theme';

type Mode = 'login' | 'register';
type InputRef = ComponentRef<typeof TextInput>;
type FormValues = { firstName: string; lastName: string; email: string; password: string };

const EMPTY: FormValues = { firstName: '', lastName: '', email: '', password: '' };

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login');
  const [serverError, setServerError] = useState<ApiErrorMessage | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  // Google e-postası şifreli bir hesaba aitse dolu olur: bağlamak için şifre istenir.
  const [linkCredential, setLinkCredential] = useState<string | null>(null);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const signIn = useAuthStore((s) => s.signIn);
  const signUp = useAuthStore((s) => s.signUp);

  const lastNameRef = useRef<InputRef>(null);
  const emailRef = useRef<InputRef>(null);
  const passwordRef = useRef<InputRef>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ defaultValues: EMPTY, mode: 'onTouched' });

  const isLogin = mode === 'login';

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    reset(EMPTY);
    setServerError(null);
    setMode(next);
  };

  // Başarılı girişte Stack.Protected kullanıcıyı ana sayfaya kendisi taşır.
  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      if (isLogin) {
        await signIn(values.email, values.password);
      } else {
        await signUp(values);
      }
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  });

  const onGoogle = async () => {
    setServerError(null);
    setGoogleLoading(true);
    let credential: string | null = null;
    try {
      credential = await requestGoogleCredential();
      if (credential) await signInWithGoogle(credential);
    } catch (err) {
      if (getErrorReason(err) === 'GOOGLE_LINK_REQUIRED') setLinkCredential(credential);
      else setServerError(getErrorMessage(err));
    }
    setGoogleLoading(false);
  };

  const cancelLink = () => {
    setServerError(null);
    setLinkCredential(null);
  };

  const onLink = async (password: string) => {
    if (!linkCredential) return;
    setServerError(null);
    try {
      await signInWithGoogle(linkCredential, password);
    } catch (err) {
      setServerError(getErrorMessage(err));
      // Google kimliğinin süresi dolduysa şifre yeterli olmaz: baştan başlanır.
      if (err instanceof AxiosError && err.response?.status === 401) setLinkCredential(null);
    }
  };

  if (linkCredential) {
    return (
      <Screen scroll edges={['top', 'bottom']}>
        <View style={styles.header}>
          <IconChip name="link" size={56} />
          <AppText variant="pageTitle" align="center">
            Google hesabını bağla
          </AppText>
        </View>
        <GoogleLinkForm error={serverError} onSubmit={onLink} onCancel={cancelLink} />
      </Screen>
    );
  }

  return (
    <Screen scroll edges={['top', 'bottom']}>
      <View style={styles.header}>
        <IconChip name="translate" size={56} />
        <AppText variant="eyebrow">My Language Center</AppText>
        <AppText variant="pageTitle" align="center">
          {isLogin ? 'Tekrar hoş geldin' : 'Hesabını oluştur'}
        </AppText>
        <AppText variant="muted" align="center">
          {isLogin ? 'Kaldığın yerden devam et.' : 'Ücretsiz. Tüm özellikler açık.'}
        </AppText>
      </View>

      <Card style={styles.card}>
        <SegmentedControl
          value={mode}
          onChange={switchMode}
          options={[
            { value: 'login', label: 'Giriş yap' },
            { value: 'register', label: 'Kayıt ol' },
          ]}
        />

        {serverError ? <Alert title={serverError.title} description={serverError.description} /> : null}

        {!isLogin && (
          <View style={styles.row}>
            <View style={styles.flex}>
              <Controller
                control={control}
                name="firstName"
                rules={rules.name}
                render={({ field }) => (
                  <Input
                    label="Ad"
                    placeholder="Adın"
                    autoComplete="given-name"
                    textContentType="givenName"
                    returnKeyType="next"
                    onSubmitEditing={() => lastNameRef.current?.focus()}
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={errors.firstName?.message}
                  />
                )}
              />
            </View>
            <View style={styles.flex}>
              <Controller
                control={control}
                name="lastName"
                rules={rules.name}
                render={({ field }) => (
                  <Input
                    ref={lastNameRef}
                    label="Soyad"
                    placeholder="Soyadın"
                    autoComplete="family-name"
                    textContentType="familyName"
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={errors.lastName?.message}
                  />
                )}
              />
            </View>
          </View>
        )}

        <Controller
          control={control}
          name="email"
          rules={rules.email}
          render={({ field }) => (
            <Input
              ref={emailRef}
              label="E-posta"
              placeholder="E-posta adresin"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType={isLogin ? 'username' : 'emailAddress'}
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          rules={isLogin ? rules.passwordLogin : rules.passwordRegister}
          render={({ field }) => (
            <Input
              ref={passwordRef}
              label="Şifre"
              placeholder="Şifren"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              textContentType={isLogin ? 'password' : 'newPassword'}
              returnKeyType="go"
              onSubmitEditing={() => onSubmit()}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.password?.message}
              hint={isLogin ? undefined : 'En az 8 karakter; büyük harf, küçük harf, rakam ve özel karakter (@$!%*?&).'}
              rightElement={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  onPress={() => setShowPassword((v) => !v)}
                  style={styles.eye}
                  hitSlop={4}
                >
                  <MaterialIcons
                    name={showPassword ? 'visibility-off' : 'visibility'}
                    size={22}
                    color={palette.ink[500]}
                  />
                </Pressable>
              }
            />
          )}
        />

        <Button
          title={isLogin ? 'Giriş yap' : 'Hesap oluştur'}
          variant="primary"
          size="lg"
          fullWidth
          loading={isSubmitting}
          disabled={googleLoading}
          onPress={() => onSubmit()}
        />

        {isGoogleSignInAvailable && (
          <GoogleSignInButton loading={googleLoading} disabled={isSubmitting} onPress={onGoogle} />
        )}
      </Card>

      <View style={styles.footer}>
        <AppText variant="muted">{isLogin ? 'Hesabın yok mu?' : 'Zaten hesabın var mı?'}</AppText>
        <Button
          title={isLogin ? 'Kayıt ol' : 'Giriş yap'}
          variant="ghost"
          size="sm"
          onPress={() => switchMode(isLogin ? 'register' : 'login')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { alignItems: 'center', gap: spacing[2], marginTop: spacing[6], marginBottom: spacing[6] },
  card: { gap: spacing[4] },
  row: { flexDirection: 'row', gap: spacing[3] },
  eye: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[1], marginTop: spacing[4] },
});

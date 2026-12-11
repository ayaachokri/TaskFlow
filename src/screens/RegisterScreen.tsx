import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { localize } from '../utils/messages';
import { useTranslation } from '../hooks/useTranslation';
import { AuthStackParamList } from '../navigation/types';
import { registerUser } from '../services/authService';
import { validateRegisterForm, RegisterFormErrors } from '../utils/validation';
import { Button, Card, Input, Screen, Text, space } from '../design';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  async function handleRegister() {
    const validationErrors = validateRegisterForm(displayName, email, password, confirmPassword);
    setErrors(validationErrors);
    setAuthError(null);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    const result = await registerUser(email.trim(), password, displayName.trim());
    setLoading(false);
    if (result.error) setAuthError(result.error);
    // Success: AuthContext listener flips `user`, RootNavigator swaps to the app stack.
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen title={t('createAccount')} subtitle={t('registerSubtitle')} onBack={() => navigation.goBack()} backLabel={t('back')}>
        <Input label={t('fullName')} value={displayName} onChangeText={setDisplayName} error={localize(errors.displayName, t)} autoCapitalize="words" textContentType="name" containerStyle={{ marginBottom: space.xl }} />
        <Input label={t('email')} value={email} onChangeText={setEmail} error={localize(errors.email, t)} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" containerStyle={{ marginBottom: space.xl }} />
        <Input label={t('password')} hint={t('passwordHint')} value={password} onChangeText={setPassword} error={localize(errors.password, t)} secureTextEntry autoCapitalize="none" textContentType="newPassword" containerStyle={{ marginBottom: space.xl }} />
        <Input label={t('confirmPassword')} placeholder={t('reenterPassword')} value={confirmPassword} onChangeText={setConfirmPassword} error={localize(errors.confirmPassword, t)} secureTextEntry autoCapitalize="none" textContentType="newPassword" containerStyle={{ marginBottom: space.xl }} />

        {!!authError && (
          <Card tone="coral" padding={space.md} style={{ marginBottom: space.lg }}>
            <Text tone="onSticker" accessibilityLiveRegion="polite">{localize(authError, t)}</Text>
          </Card>
        )}

        <Button label={t('createAccount')} onPress={handleRegister} loading={loading} />

        <Pressable onPress={() => navigation.navigate('Login')} accessibilityRole="link" style={{ marginTop: space.xl, alignItems: 'center', minHeight: 44, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Text tone="muted">{t('haveAccount')} </Text>
            <Text tone="primary" style={{ fontFamily: 'DMSans_700Bold', textDecorationLine: 'underline' }}>{t('logIn')}</Text>
          </View>
        </Pressable>
      </Screen>
    </KeyboardAvoidingView>
  );
}

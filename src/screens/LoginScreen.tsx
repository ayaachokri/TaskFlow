import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { localize } from '../utils/messages';
import { useTranslation } from '../hooks/useTranslation';
import { AuthStackParamList } from '../navigation/types';
import { loginUser } from '../services/authService';
import { validateLoginForm, LoginFormErrors } from '../utils/validation';
import { Button, Card, Input, Screen, Text, space } from '../design';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  async function handleLogin() {
    const validationErrors = validateLoginForm(email, password);
    setErrors(validationErrors);
    setAuthError(null);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    const result = await loginUser(email.trim(), password);
    setLoading(false);
    if (result.error) setAuthError(result.error);
    // On success AuthContext updates `user` and RootNavigator swaps to the app stack.
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen title={t('welcomeBack')} subtitle={t('loginSubtitle')} onBack={() => navigation.goBack()} backLabel={t('back')}>
        <Input label={t('email')} value={email} onChangeText={setEmail} error={localize(errors.email, t)} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" containerStyle={{ marginBottom: space.xl }} />
        <Input label={t('password')} value={password} onChangeText={setPassword} error={localize(errors.password, t)} secureTextEntry autoCapitalize="none" textContentType="password" containerStyle={{ marginBottom: space.xl }} />

        {!!authError && (
          <Card tone="coral" padding={space.md} style={{ marginBottom: space.lg }}>
            <Text tone="onSticker" accessibilityLiveRegion="polite">{localize(authError, t)}</Text>
          </Card>
        )}

        <Button label={t('logIn')} onPress={handleLogin} loading={loading} />

        <Pressable onPress={() => navigation.navigate('Register')} accessibilityRole="link" style={{ marginTop: space.xl, alignItems: 'center', minHeight: 44, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Text tone="muted">{t('noAccount')} </Text>
            <Text tone="primary" style={{ fontFamily: 'DMSans_700Bold', textDecorationLine: 'underline' }}>{t('signUp')}</Text>
          </View>
        </Pressable>
      </Screen>
    </KeyboardAvoidingView>
  );
}

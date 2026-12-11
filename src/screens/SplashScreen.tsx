import React from 'react';
import { View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from '../hooks/useTranslation';
import { AuthStackParamList } from '../navigation/types';
import Logo from '../components/Logo';
import { Button, Screen, Text, space } from '../design';

type Props = NativeStackScreenProps<AuthStackParamList, 'Splash'>;

export default function SplashScreen({ navigation }: Props) {
  const { t } = useTranslation();
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Logo size={112} />
        <Text variant="display" style={{ marginTop: space.xxl, textAlign: 'center' }}>TaskFlow</Text>
        <Text tone="muted" style={{ marginTop: space.md, textAlign: 'center', maxWidth: 280 }}>{t('tagline')}</Text>
      </View>
      <View style={{ gap: space.md }}>
        <Button label={t('logIn')} onPress={() => navigation.navigate('Login')} />
        <Button label={t('signUp')} onPress={() => navigation.navigate('Register')} variant="secondary" />
      </View>
    </Screen>
  );
}

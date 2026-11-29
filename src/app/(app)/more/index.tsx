import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useAuth } from '@/auth/auth-context';
import { MenuRow } from '@/components/menu-row';
import { ScrollScreen } from '@/components/scroll-screen';
import { AppText, Button, Card } from '@/components/ui';
import { useColors } from '@/theme';

export default function MoreScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const colors = useColors();

  function confirmSignOut() {
    Alert.alert('Sign out', 'Sign out of this device?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => void signOut() },
    ]);
  }

  return (
    <ScrollScreen>
      <AppText variant="title">More</AppText>

      <Card>
        <AppText variant="muted">Signed in as</AppText>
        <AppText variant="heading">{user?.name}</AppText>
        <AppText variant="muted">{user?.email}</AppText>
      </Card>

      <Card style={{ gap: 0 }}>
        <MenuRow
          icon="pie-chart-outline"
          title="Budgets"
          hint="Monthly spending limits"
          onPress={() => router.push('/more/budgets')}
        />
        <View style={{ height: 1, backgroundColor: colors.line }} />
        <MenuRow icon="bar-chart-outline" title="Insights" hint="Coming soon" disabled />
        <View style={{ height: 1, backgroundColor: colors.line }} />
        <MenuRow icon="sparkles-outline" title="Smart rules" hint="Coming soon" disabled />
        <View style={{ height: 1, backgroundColor: colors.line }} />
        <MenuRow icon="repeat" title="Recurring" hint="Coming soon" disabled />
      </Card>

      <Button title="Sign out" variant="secondary" onPress={confirmSignOut} />
    </ScrollScreen>
  );
}
import { useRouter } from 'expo-router';
import { Alert, View } from 'react-native';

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
        <MenuRow
          icon="bar-chart-outline"
          title="Insights"
          hint="How this month compares"
          onPress={() => router.push('/more/insights')}
        />
        <View style={{ height: 1, backgroundColor: colors.line }} />
        <MenuRow
          icon="pricetag-outline"
          title="Categories"
          hint="Your own categories"
          onPress={() => router.push('/more/categories')}
        />
        <View style={{ height: 1, backgroundColor: colors.line }} />
        <MenuRow
          icon="sparkles-outline"
          title="Smart rules"
          hint="Automatic categories"
          onPress={() => router.push('/more/rules')}
        />
        <View style={{ height: 1, backgroundColor: colors.line }} />
        <MenuRow
          icon="repeat"
          title="Recurring"
          hint="Rent, salary, subscriptions"
          onPress={() => router.push('/more/recurring')}
        />
        <View style={{ height: 1, backgroundColor: colors.line }} />
        <MenuRow
          icon="settings-outline"
          title="Settings"
          hint="Profile, password, delete account"
          onPress={() => router.push('/more/settings')}
        />
      </Card>

      <Button title="Sign out" variant="secondary" onPress={confirmSignOut} />
    </ScrollScreen>
  );
}
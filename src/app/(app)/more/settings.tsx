import Constants from 'expo-constants';
import { useState } from 'react';
import { Alert } from 'react-native';

import { api, ApiError } from '@/api/client';
import type { User } from '@/api/types';
import { useAuth } from '@/auth/auth-context';
import { ScrollScreen } from '@/components/scroll-screen';
import { SectionCard } from '@/components/section-card';
import { AppText, Button, Field } from '@/components/ui';
import { API_URL } from '@/config';
import { useColors } from '@/theme';

function toApiError(caught: unknown): ApiError {
  return caught instanceof ApiError ? caught : new ApiError(0, 'Something went wrong. Please try again.');
}

function hasFieldErrors(error: ApiError | null): boolean {
  return error !== null && Object.keys(error.errors).length > 0;
}

function ProfileCard() {
  const { user, updateUser } = useAuth();
  const colors = useColors();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const unchanged = name.trim() === user?.name && email.trim().toLowerCase() === user?.email;

  async function save() {
    setBusy(true);
    setError(null);
    setSaved(false);

    try {
      const response = await api<{ data: User }>('/user', {
        method: 'PATCH',
        body: { name: name.trim(), email: email.trim() },
      });

      updateUser(response.data);
      setName(response.data.name);
      setEmail(response.data.email);
      setSaved(true);
    } catch (caught) {
      setError(toApiError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SectionCard title="Profile">
      <Field
        label="Name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setSaved(false);
        }}
        autoCapitalize="words"
        autoComplete="name"
        error={error?.fieldError('name')}
      />
      <Field
        label="Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setSaved(false);
        }}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        textContentType="username"
        error={error?.fieldError('email')}
      />
      {error && !hasFieldErrors(error) ? <AppText variant="error">{error.message}</AppText> : null}
      {saved ? <AppText style={{ color: colors.accent, fontSize: 13 }}>Profile saved.</AppText> : null}
      <Button
        title="Save profile"
        onPress={() => void save()}
        loading={busy}
        disabled={unchanged || !name.trim() || !email.trim()}
      />
    </SectionCard>
  );
}

function PasswordCard() {
  const colors = useColors();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    setDone(false);

    try {
      await api('/user/password', {
        method: 'PUT',
        body: { current_password: current, password: next, password_confirmation: confirmation },
      });

      setCurrent('');
      setNext('');
      setConfirmation('');
      setDone(true);
    } catch (caught) {
      setError(toApiError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SectionCard title="Password">
      <Field
        label="Current password"
        value={current}
        onChangeText={setCurrent}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        error={error?.fieldError('current_password')}
      />
      <Field
        label="New password"
        value={next}
        onChangeText={setNext}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        error={error?.fieldError('password')}
      />
      <Field
        label="Confirm new password"
        value={confirmation}
        onChangeText={setConfirmation}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />
      {error && !hasFieldErrors(error) ? <AppText variant="error">{error.message}</AppText> : null}
      {done ? (
        <AppText style={{ color: colors.accent, fontSize: 13 }}>
          Password updated. Your other devices were signed out.
        </AppText>
      ) : null}
      <Button
        title="Update password"
        onPress={() => void save()}
        loading={busy}
        disabled={!current || !next || !confirmation}
      />
    </SectionCard>
  );
}

function DeleteCard() {
  const { signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function runDelete() {
    setBusy(true);
    setError(null);

    try {
      await api('/user', { method: 'DELETE', body: { password } });
      await signOut();
    } catch (caught) {
      setError(toApiError(caught));
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert(
      'Delete your account?',
      'This permanently deletes your account and ALL your accounts, transactions, budgets, rules and recurring schedules. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete everything',
          style: 'destructive',
          onPress: () => {
            void runDelete();
          },
        },
      ],
    );
  }

  return (
    <SectionCard title="Delete account">
      <AppText variant="muted">
        This permanently deletes your account and everything in it. Enter your password to confirm.
      </AppText>
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        error={error?.fieldError('password')}
      />
      {error && !hasFieldErrors(error) ? <AppText variant="error">{error.message}</AppText> : null}
      <Button title="Delete my account" variant="danger" onPress={confirmDelete} loading={busy} disabled={!password} />
    </SectionCard>
  );
}

function AboutCard() {
  return (
    <SectionCard title="About">
      <AppText variant="muted">Version {Constants.expoConfig?.version ?? '1.0.0'}</AppText>
      {__DEV__ ? <AppText variant="small">Server: {API_URL || 'not set'}</AppText> : null}
    </SectionCard>
  );
}

export default function SettingsScreen() {
  return (
    <ScrollScreen>
      <ProfileCard />
      <PasswordCard />
      <DeleteCard />
      <AboutCard />
    </ScrollScreen>
  );
}

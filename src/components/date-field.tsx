import DateTimePicker, { DateTimePickerAndroid, DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Platform, Pressable, useColorScheme, View } from 'react-native';

import { AppText } from '@/components/ui';
import { formatDay, parseIsoDate, toIsoDate } from '@/lib/dates';
import { radius, useColors } from '@/theme';

/** A date picker that reads and writes "YYYY-MM-DD" strings. */
export function DateField({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  error?: string;
}) {
  const colors = useColors();
  const scheme = useColorScheme();
  const date = parseIsoDate(value);

  const handleChange = (_event: DateTimePickerEvent, selected?: Date) => {
    if (selected) {
      onChange(toIsoDate(selected));
    }
  };

  return (
    <View style={{ gap: 6 }}>
      <AppText variant="muted">{label}</AppText>

      {Platform.OS === 'ios' ? (
        <View style={{ alignItems: 'flex-start' }}>
          <DateTimePicker
            value={date}
            mode="date"
            display="compact"
            themeVariant={scheme === 'light' ? 'light' : 'dark'}
            onChange={handleChange}
          />
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => DateTimePickerAndroid.open({ value: date, mode: 'date', onChange: handleChange })}
          style={{
            backgroundColor: colors.surface2,
            borderColor: colors.line,
            borderWidth: 1,
            borderRadius: radius.md,
            paddingHorizontal: 14,
            paddingVertical: 12,
          }}>
          <AppText>{formatDay(value, true)}</AppText>
        </Pressable>
      )}

      {error ? <AppText variant="error">{error}</AppText> : null}
    </View>
  );
}
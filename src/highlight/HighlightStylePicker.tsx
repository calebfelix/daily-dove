import { Pressable, View } from 'react-native';

import { Chip, Label } from '@/components/ui';
import { UI_FONT } from '@/constants/fonts';
import { useStore } from '@/store/store';
import type { HighlightStrength, HighlightStyle } from '@/store/types';
import { HighlightedText } from './HighlightedText';
import { HIGHLIGHT_STRENGTHS, HIGHLIGHT_STYLES } from './shapes';

type Props = {
  style: HighlightStyle;
  strength: HighlightStrength;
  /** Color id used for the samples. */
  color: string;
  onChange: (patch: { style?: HighlightStyle; strength?: HighlightStrength }) => void;
};

/** Style (with a live sample of each) and strength. */
export function HighlightStylePicker({ style, strength, color, onChange }: Props) {
  const { theme } = useStore();
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {HIGHLIGHT_STYLES.map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            accessibilityLabel={`${s.label} highlight`}
            accessibilityState={{ selected: s.id === style }}
            onPress={() => onChange({ style: s.id })}
            style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 14, borderWidth: 2, borderColor: s.id === style ? theme.accent : theme.border }}>
            <HighlightedText
              seed={s.id}
              highlight={{ color, style: s.id, strength }}
              style={{ fontFamily: UI_FONT, fontSize: 19, lineHeight: 32, color: theme.text }}>
              {s.label}
            </HighlightedText>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        <Label muted size={13}>Strength</Label>
        {HIGHLIGHT_STRENGTHS.map((s) => (
          <Chip key={s.id} label={s.label} active={s.id === strength} onPress={() => onChange({ strength: s.id })} />
        ))}
      </View>
    </View>
  );
}

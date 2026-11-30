import { Pressable, View } from 'react-native';

import { Label } from '@/components/ui';
import { useStore } from '@/store/store';
import { PaperBackground } from './PaperBackground';
import { PAPERS } from './papers';

/** A swatch of every paper in the current theme. */
export function PaperPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { theme } = useStore();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {PAPERS.map((p) => (
        <Pressable
          key={p.id}
          accessibilityRole="button"
          accessibilityLabel={`${p.label} paper`}
          accessibilityState={{ selected: p.id === value }}
          onPress={() => onChange(p.id)}
          style={{ alignItems: 'center', gap: 4, width: 76 }}>
          <View style={{ width: 76, height: 96, borderRadius: 12, overflow: 'hidden', borderWidth: p.id === value ? 3 : 1, borderColor: p.id === value ? theme.accent : theme.border }}>
            <PaperBackground paperId={p.id} />
            {/* A few rules, so the lined paper can be recognized in its swatch. */}
            {p.ruled && [24, 40, 56, 72].map((top) => <View key={top} style={{ position: 'absolute', top, left: 0, right: 0, height: 1, backgroundColor: theme.text, opacity: 0.18 }} />)}
          </View>
          <Label size={12} bold={p.id === value} numberOfLines={1}>{p.label}</Label>
        </Pressable>
      ))}
    </View>
  );
}

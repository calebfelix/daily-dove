import { View } from 'react-native';

import { THEMES } from '@/constants/themes';
import { TRANSLATIONS } from '@/data/bible';
import { useNivKey } from '@/online/key';
import { useStore } from '@/store/store';
import type { Settings } from '@/store/types';
import { Chip, FontPicker, IconButton, Label } from './ui';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function Stepper({ label, value, onMinus, onPlus }: { label: string; value: string; onMinus: () => void; onPlus: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Label style={{ flex: 1 }}>{label}</Label>
      <IconButton icon="remove" label={`Decrease ${label}`} onPress={onMinus} />
      <Label bold style={{ width: 44, textAlign: 'center' }}>{value}</Label>
      <IconButton icon="add" label={`Increase ${label}`} onPress={onPlus} />
    </View>
  );
}

/** Translation, theme, text size and font. Used by the reader sheet and the Settings tab. */
export function ReadingSettings() {
  const { data, update } = useStore();
  const niv = useNivKey();
  const s = data.settings;
  const set = (patch: Partial<Settings>) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));

  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 8 }}>
        <Label bold>Translation</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TRANSLATIONS.map((t) => (
            <Chip key={t.id} label={t.name} active={s.translation === t.id} onPress={() => set({ translation: t.id })} />
          ))}
          {niv.available && <Chip label="NIV (needs internet)" active={s.translation === 'niv'} onPress={() => set({ translation: 'niv' })} />}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Label bold>Theme</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {THEMES.map((t) => (
            <Chip key={t.id} label={t.label} active={s.themeId === t.id} onPress={() => set({ themeId: t.id })} />
          ))}
        </View>
      </View>
      <Stepper label="Text size" value={String(s.fontSize)} onMinus={() => set({ fontSize: clamp(s.fontSize - 1, 13, 36) })} onPlus={() => set({ fontSize: clamp(s.fontSize + 1, 13, 36) })} />
      <Stepper
        label="Line spacing"
        value={s.lineSpacing.toFixed(1)}
        onMinus={() => set({ lineSpacing: clamp(Math.round((s.lineSpacing - 0.1) * 10) / 10, 1.2, 2.4) })}
        onPlus={() => set({ lineSpacing: clamp(Math.round((s.lineSpacing + 0.1) * 10) / 10, 1.2, 2.4) })}
      />
      <View style={{ gap: 8 }}>
        <Label bold>Reading font</Label>
        <FontPicker value={s.fontId} onChange={(fontId) => set({ fontId })} />
      </View>
    </View>
  );
}

import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Pressable, View, useWindowDimensions } from 'react-native';

import { Card, Screen } from '@/components/Screen';
import { Button, Label } from '@/components/ui';
import { cardLabel, offlineTranslation, refLabel, translationShort, verseText } from '@/data/bible';
import { verseOfDay } from '@/data/verseOfDay';
import { createDesign, useStore } from '@/store/store';
import { CARD_RATIO, DesignCard } from '@/studio/DesignCard';
import { StaticSticker } from '@/studio/StickerLayer';

export default function StudioScreen() {
  const { data, update } = useStore();
  const window = useWindowDimensions();
  const [today, setToday] = useState(verseOfDay);

  // Refresh the daily verse when the app comes back on a new day.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => state === 'active' && setToday(verseOfDay()));
    return () => sub.remove();
  }, []);

  const translation = offlineTranslation(data.settings.translation);
  const designs = Object.values(data.designs).sort((a, b) => b.updatedAt - a.updatedAt);
  const thumb = Math.floor((Math.min(window.width, 640) - 40 - 12) / 2);

  const open = (id: string) => router.push({ pathname: '/editor/[id]', params: { id } });
  const decorate = () => {
    const design = createDesign(today, translation);
    update((d) => ({ ...d, designs: { ...d.designs, [design.id]: design } }));
    open(design.id);
  };

  return (
    <Screen title="Studio">
      <Card>
        <Label muted bold size={12}>TODAY’S DOVE</Label>
        <Label size={18} style={{ lineHeight: 26 }}>{verseText(translation, today)}</Label>
        <Label muted size={13}>{refLabel(today)} · {translationShort(translation)}</Label>
        <Button icon="color-wand" label="Decorate this verse" onPress={decorate} />
      </Card>

      <Label bold size={20}>My cards</Label>
      {designs.length === 0 && <Label muted>Nothing yet. Decorate today’s verse, or tap any verse in Read and choose Decorate.</Label>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {designs.map((design) => (
          <Pressable key={design.id} accessibilityRole="button" accessibilityLabel={`Open card ${cardLabel(design.verseKey, design.verses)}`} onPress={() => open(design.id)}>
            <View pointerEvents="none">
              <DesignCard design={design} width={thumb}>
                {design.stickers.map((s) => <StaticSticker key={s.uid} item={s} width={thumb} height={thumb * CARD_RATIO} />)}
              </DesignCard>
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

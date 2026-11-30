import { useState } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { ReadingSettings } from '@/components/ReadingSettings';
import { Card, Screen } from '@/components/Screen';
import { Button, Label } from '@/components/ui';
import { DOVE_MARK } from '@/constants/logo';
import { NivKeyCard } from '@/online/NivKeyCard';
import { useStore } from '@/store/store';
import { TRANSLATIONS } from '@/data/bible';
import { UpdateCard } from '@/update/UpdateCard';
import { exportBackup, mergeBackup, pickBackup } from '@/utils/backup';

export default function SettingsScreen() {
  const { data, update } = useStore();
  const [status, setStatus] = useState<string | null>(null);

  const run = async (task: () => Promise<string | null>) => {
    setStatus(null);
    try {
      setStatus(await task());
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'Something went wrong.');
    }
  };

  return (
    <Screen title="Settings">
      <Card>
        <ReadingSettings />
      </Card>

      <NivKeyCard />

      <Card>
        <Label bold>Backup</Label>
        <Label muted size={13}>
          Your notes, highlights, stickers and cards are stored only on this device. Save a backup file to keep them safe or move them to a new phone.
        </Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Button icon="cloud-upload-outline" label="Save backup" onPress={() => run(async () => { await exportBackup(data); return 'Backup file created.'; })} />
          <Button
            outline
            icon="cloud-download-outline"
            label="Restore"
            onPress={() => run(async () => {
              const backup = await pickBackup();
              if (!backup) return null;
              update((current) => mergeBackup(current, backup));
              return 'Backup added to what you already have.';
            })}
          />
        </View>
        {status && <Label size={13}>{status}</Label>}
      </Card>

      <UpdateCard />

      <View style={{ alignItems: 'center', gap: 6, paddingVertical: 12 }}>
        <SvgXml xml={DOVE_MARK} width={88} height={88} />
        <Label bold size={18}>Daily Dove</Label>
        <Label muted size={13}>a little peace, every day</Label>
        <Label muted size={12} style={{ textAlign: 'center' }}>
          Scripture: {TRANSLATIONS.map((t) => t.name).join(', ')}. Fonts from Google Fonts.
        </Label>
      </View>
    </Screen>
  );
}

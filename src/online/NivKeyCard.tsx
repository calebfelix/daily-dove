import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Card } from '@/components/Screen';
import { Button, Label } from '@/components/ui';
import { UI_FONT } from '@/constants/fonts';
import { NIV_ENABLED } from '@/data/translations';
import { useStore } from '@/store/store';
import { removeKey, saveKey, useNivKey } from './key';
import { MAX_SAVED_CHAPTERS } from './chapterCache';
import { OFFLINE_SUPPORTED, clearOffline } from './offlineStore';
import { checkNiv } from './youversion';

const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

/** Hidden while online NIV is paused. */
export function NivKeyCard() {
  return NIV_ENABLED ? <KeyForm /> : null;
}

/** Settings card where users enter their own YouVersion App Key. The saved key is never shown again. */
function KeyForm() {
  const { theme, update } = useStore();
  const { hasSavedKey } = useNivKey();
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (task: () => Promise<string>) => {
    if (busy) return;
    setBusy(true);
    try {
      setStatus(await task());
    } catch (e) {
      setStatus(message(e));
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run(async () => {
      await saveKey(draft);
      setDraft('');
      setStatus('Key saved. Checking NIV…');
      try {
        await checkNiv();
        update((d) => ({ ...d, settings: { ...d.settings, translation: 'niv' } }));
        return 'NIV is ready and selected.';
      } catch (e) {
        return `Key saved, but NIV did not load. ${message(e)}`;
      }
    });

  return (
    <Card>
      <Label bold>NIV App Key (optional)</Label>
      <Label muted size={13}>
        Use your own key from platform.youversion.com, with the NIV license accepted. It is saved only on this device and is not in backups.{' '}
        {OFFLINE_SUPPORTED
          ? `Chapters you open are kept encrypted for offline reading: up to ${MAX_SAVED_CHAPTERS}, for 30 days each.`
          : 'NIV needs internet here.'}
      </Label>
      {hasSavedKey && <Label size={13}>A key is saved on this device.</Label>}
      <TextInput
        accessibilityLabel="YouVersion App Key"
        value={draft}
        onChangeText={setDraft}
        placeholder={hasSavedKey ? 'Paste a new key to replace it' : 'Paste your App Key'}
        placeholderTextColor={theme.muted}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, color: theme.text, fontFamily: UI_FONT, fontSize: 15 }}
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button icon="key-outline" label={busy ? 'Please wait…' : 'Save key'} onPress={save} />
        {hasSavedKey && (
          <Button
            outline
            icon="trash-outline"
            label="Remove key"
            onPress={() => run(async () => {
              await removeKey();
              return 'Key removed from this device.';
            })}
          />
        )}
      </View>
      {OFFLINE_SUPPORTED && (
        <Button
          outline
          icon="close-circle-outline"
          label="Delete saved NIV chapters"
          onPress={() => run(async () => {
            await clearOffline();
            return 'Saved NIV chapters deleted.';
          })}
        />
      )}
      {status && <Label size={13}>{status}</Label>}
    </Card>
  );
}

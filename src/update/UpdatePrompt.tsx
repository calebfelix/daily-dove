import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { Button, Label, Sheet } from '@/components/ui';
import { UPDATES_SUPPORTED, checkForUpdate, downloadUpdate, type Update } from './updates';

const AGAIN_AFTER = 60 * 60 * 1000;

export function UpdateSheet({ update, onClose }: { update: Update; onClose: () => void }) {
  const [failed, setFailed] = useState(false);
  return (
    <Sheet visible onClose={onClose} title="A new Daily Dove is here">
      <Label>Version {update.versionName} is ready.</Label>
      {!!update.notes && <Label muted>{update.notes}</Label>}
      <Label muted size={13}>
        Download it, open the file and choose Update. Install over this app without uninstalling, so your notes and cards stay.
      </Label>
      <Button icon="download-outline" label="Download update" onPress={() => downloadUpdate(update).catch(() => setFailed(true))} />
      <Button outline label="Later" onPress={onClose} />
      {failed && <Label size={13}>Could not open the download. {update.apkUrl}</Label>}
    </Sheet>
  );
}

/** Checks when the app opens or returns to the screen. Offline failures stay silent. */
export function UpdatePrompt() {
  const [update, setUpdate] = useState<Update | null>(null);
  const lastCheck = useRef(0);
  const dismissed = useRef(0);

  useEffect(() => {
    if (!UPDATES_SUPPORTED) return;
    const check = () => {
      if (Date.now() - lastCheck.current < AGAIN_AFTER) return;
      lastCheck.current = Date.now();
      checkForUpdate()
        .then((found) => {
          if (found && found.versionCode !== dismissed.current) setUpdate(found);
        })
        .catch(() => {
          lastCheck.current = 0;
        });
    };
    check();
    const sub = AppState.addEventListener('change', (state) => state === 'active' && check());
    return () => sub.remove();
  }, []);

  if (!update) return null;
  return (
    <UpdateSheet
      update={update}
      onClose={() => {
        dismissed.current = update.versionCode;
        setUpdate(null);
      }}
    />
  );
}

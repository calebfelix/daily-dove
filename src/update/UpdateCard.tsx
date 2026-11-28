import { useState } from 'react';

import { Card } from '@/components/Screen';
import { Button, Label } from '@/components/ui';
import { UpdateSheet } from './UpdatePrompt';
import { UPDATES_SUPPORTED, checkForUpdate, installedVersion, type Update } from './updates';

/** Settings card with a manual update check. */
export function UpdateCard() {
  const [status, setStatus] = useState<string | null>(null);
  const [update, setUpdate] = useState<Update | null>(null);
  if (!UPDATES_SUPPORTED) return null;

  const check = () => {
    setStatus('Checking…');
    checkForUpdate()
      .then((found) => {
        setUpdate(found);
        setStatus(found ? null : 'You have the latest version.');
      })
      .catch((e: unknown) => setStatus(e instanceof Error ? e.message : 'Could not check for updates.'));
  };

  return (
    <Card>
      <Label bold>App updates</Label>
      <Label muted size={13}>Installed version {installedVersion}</Label>
      <Button outline icon="refresh" label="Check for updates" onPress={check} />
      {status && <Label size={13}>{status}</Label>}
      {update && <UpdateSheet update={update} onClose={() => setUpdate(null)} />}
    </Card>
  );
}

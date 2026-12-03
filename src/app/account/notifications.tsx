import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { Panel } from '@/components/app/blocks';
import { Switch } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

const SETTINGS = [
  'Quotes and questions on your projects',
  'New messages',
  'Orders shipped and delivered',
  'New work from makers you follow',
  'Weekly digest',
  'News and offers',
];

/** AC4 · Notifications. */
export default function NotificationSettingsScreen() {
  const [on, setOn] = useState<Record<string, boolean>>({
    [SETTINGS[0]]: true,
    [SETTINGS[1]]: true,
    [SETTINGS[2]]: true,
    [SETTINGS[3]]: true,
    [SETTINGS[4]]: false,
    [SETTINGS[5]]: false,
  });
  return (
    <AppScreen title="Notifications" tab="profile">
      <Panel>
        {SETTINGS.map((s) => (
          <Switch key={s} label={s} value={on[s]} onValueChange={(v) => setOn({ ...on, [s]: v })} />
        ))}
      </Panel>
      <Txt variant="caption" color="inkMuted">
        {"Deal updates can't be turned off, so nobody misses a deadline or a payment."}
      </Txt>
    </AppScreen>
  );
}

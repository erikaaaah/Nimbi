import { View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { DashedButton, ListRow, notYet } from '@/components/app/blocks';
import { Txt } from '@/components/ds/theme';

/**
 * AC3 · Payment methods. Adding a card is not built: card details are only ever entered
 * through the payment provider's own form, never stored by Hallola.
 */
export default function PaymentMethodsScreen() {
  return (
    <AppScreen title="Payment methods" tab="profile">
      <View>
        <ListRow label="Visa ••••4417" value="Default" />
        <ListRow label="Apple Pay" />
      </View>
      <DashedButton label="+ Add a card" onPress={() => notYet('Adding a card')} />
      <Txt variant="caption" color="inkMuted">
        Deposits for commissions are held until the costume arrives, then released to the maker.
      </Txt>
    </AppScreen>
  );
}

import { View } from 'react-native';

import { Pill, TopBar } from '@/components/top-bar';
import { Body, Button, Card, Placeholder, Screen, Small, Title } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { skillGapOptions } from '@/data/mock';

/** 09b · Skill gap. Learn it, design around it, or hand one step to a maker. */
export default function SkillGapScreen() {
  return (
    <Screen header={<TopBar title="Skill gap" />}>
      <View style={{ alignItems: 'flex-end' }}>
        <Pill label="read this page" inverted />
      </View>
      <Placeholder caption="Tap it on your avatar · the shoulder loops, where the machine stitch goes" height={260} />
      <Title>The shoulder loops need machine sewing</Title>
      <Body>
        You marked machine sewing as something you want to learn. Three ways forward. The original design stays saved.
      </Body>

      {skillGapOptions.map((o) => (
        <Card key={o.name} title={o.name}>
          <Small>{o.body}</Small>
          <Small style={{ fontWeight: '600', marginTop: Spacing.one }}>{o.delta}</Small>
          <Button label={o.action} style={{ alignSelf: 'flex-start', marginTop: Spacing.two }} />
        </Card>
      ))}

      <Small>
        Gaps only show for things you have not marked as something you can do. Change your skills any time on the tool
        rack.
      </Small>
    </Screen>
  );
}

import { StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { color, space, type } from '@/design/tokens';

interface Props {
  illustration?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
}

export function EmptyState({ illustration, title, body, action }: Props) {
  return (
    <View style={styles.wrap} accessibilityLabel={title}>
      {illustration ? <View style={styles.art}>{illustration}</View> : null}
      <Text style={styles.title}>{title}</Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
    gap: space.md,
  },
  art: { marginBottom: space.sm },
  title: { ...type.h2, textAlign: 'center' },
  body: { ...type.body, color: color.muted, textAlign: 'center' },
  action: { marginTop: space.md, width: '100%' },
});

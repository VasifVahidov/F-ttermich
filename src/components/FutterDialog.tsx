import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { color, radius, space, type } from '@/design/tokens';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  title: string;
  body?: string;
  actions: ReactNode;
}

/**
 * A calm confirmation dialog. No "Oops!"; the tone comes from copy the
 * caller passes in (spec §17).
 */
export function FutterDialog({ visible, onDismiss, title, body, actions }: Props) {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onDismiss}
      accessibilityViewIsModal
    >
      <Pressable style={styles.scrim} onPress={onDismiss} accessibilityRole="button" accessibilityLabel="Close dialog">
        <Pressable style={styles.card} onPress={() => { /* absorb */ }}>
          <Text style={styles.title}>{title}</Text>
          {body ? <Text style={styles.body}>{body}</Text> : null}
          <View style={styles.actions}>{actions}</View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: color.surface,
    borderRadius: radius.lg,
    padding: space.xl,
    gap: space.md,
  },
  title: { ...type.h2 },
  body: { ...type.body, color: color.muted },
  actions: { flexDirection: 'row', gap: space.sm, justifyContent: 'flex-end', marginTop: space.md, flexWrap: 'wrap' },
});

import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import { ArrowBack } from '@/illustrations/icons';
import { MoreIcon } from '@/illustrations/HomeArt';
import {
  KnowledgeScene,
  TipScene,
  type KnowledgeSceneKind,
  type TipSceneKind,
} from '@/illustrations/TipsArt';
import type { TipContent } from '@/domain/types';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function TipDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const mobile = width < 620;
  const { tips, lang } = useAppState();
  const item = tips.find((tip) => tip.id === id);

  if (!item) {
    return (
      <AppBackground bottomNav={<AppBottomNav active="tips" />}>
        <View style={styles.headerBar}>
          <Pressable style={({ pressed }) => [styles.squareButton, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/tips')}>
            <ArrowBack size={27} />
          </Pressable>
        </View>
        <View style={styles.missingCard}>
          <Text style={styles.missingTitle}>{lang === 'de' ? 'Inhalt nicht installiert' : 'Content not installed'}</Text>
          <Text style={styles.missingText}>{lang === 'de'
            ? 'Dieser Tipp gehört möglicherweise zu einem deaktivierten oder entfernten Inhaltspaket.'
            : 'This tip may belong to a disabled or removed content pack.'}</Text>
        </View>
      </AppBackground>
    );
  }

  const title = item.title[lang];
  const summary = item.summary[lang];
  const body = item.body?.[lang] ?? [summary];

  return (
    <AppBackground bottomNav={<AppBottomNav active="tips" />}>
      <View style={styles.page}>
        <View style={styles.headerBar}>
          <Pressable style={({ pressed }) => [styles.squareButton, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/tips')}>
            <ArrowBack size={27} />
          </Pressable>
          <Pressable style={({ pressed }) => [styles.squareButton, pressed && styles.pressed]} onPress={() => router.push('/settings')}>
            <MoreIcon size={25} />
          </Pressable>
        </View>

        <View style={[styles.heroCard, mobile && styles.heroCardMobile]}>
          <View style={styles.sceneWrap}>
            {item.kind === 'article'
              ? <KnowledgeScene kind={knowledgeSceneKind(item)} width={mobile ? 122 : 170} />
              : <TipScene kind={tipSceneKind(item)} width={mobile ? Math.min(width - 64, 310) : 380} />}
          </View>
          <View style={styles.heroCopy}>
            <View style={styles.metaRow}>
              <View style={styles.categoryPill}><Text style={styles.categoryText}>{categoryLabel(item, lang)}</Text></View>
              {item.readingMinutes ? <Text style={styles.readingText}>{item.readingMinutes} Min.</Text> : null}
            </View>
            <Text style={[styles.title, mobile && styles.titleMobile]}>{title}</Text>
            <Text style={styles.summary}>{summary}</Text>
          </View>
        </View>

        <View style={styles.articleCard}>
          {body.map((paragraph, index) => (
            <View key={`${item.id}-${index}`} style={styles.paragraphRow}>
              <View style={styles.bullet} />
              <Text style={styles.paragraph}>{paragraph}</Text>
            </View>
          ))}
          <View style={styles.offlineNote}>
            <Text style={styles.offlineTitle}>{lang === 'de' ? 'Offline verfügbar' : 'Available offline'}</Text>
            <Text style={styles.offlineText}>{lang === 'de'
              ? 'Dieser Inhalt stammt aus einem installierten JSON-Paket und funktioniert ohne Internet.'
              : 'This content comes from an installed JSON pack and works without internet.'}</Text>
          </View>
        </View>
      </View>
    </AppBackground>
  );
}

function tipSceneKind(tip: TipContent): TipSceneKind {
  return ['jars', 'leftovers', 'fridge', 'waste'].includes(tip.scene)
    ? tip.scene as TipSceneKind
    : 'leftovers';
}

function knowledgeSceneKind(tip: TipContent): KnowledgeSceneKind {
  return ['season', 'shopping', 'ferment', 'compost'].includes(tip.scene)
    ? tip.scene as KnowledgeSceneKind
    : 'season';
}

function categoryLabel(tip: TipContent, lang: 'de' | 'en') {
  if (tip.label?.[lang]) return tip.label[lang];
  const labels = {
    de: { shelf: 'Haltbarkeit', cook: 'Kochen', store: 'Lagern', waste: 'Zero Waste', earth: 'Nachhaltig' },
    en: { shelf: 'Shelf life', cook: 'Cooking', store: 'Storage', waste: 'Zero waste', earth: 'Sustainable' },
  } as const;
  return labels[lang][tip.category];
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 980, alignSelf: 'center' },
  headerBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  squareButton: {
    width: 54, height: 54, borderRadius: 16, borderWidth: 1.7, borderColor: color.ink,
    backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center',
  },
  heroCard: {
    marginTop: 18, borderWidth: 1.7, borderColor: color.ink, borderRadius: 22,
    backgroundColor: color.surface, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 24,
  },
  heroCardMobile: { flexDirection: 'column', alignItems: 'stretch', padding: 14, gap: 12 },
  sceneWrap: { alignItems: 'center', justifyContent: 'center' },
  heroCopy: { flex: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  categoryPill: { borderWidth: 1.3, borderColor: color.divider, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  categoryText: { ...type.body, fontFamily: handFont, fontSize: 14 },
  readingText: { ...type.muted, fontFamily: handFont, fontSize: 14 },
  title: { ...type.title, fontFamily: handFont, fontSize: 38, lineHeight: 44, marginTop: 12 },
  titleMobile: { fontSize: 29, lineHeight: 35 },
  summary: { ...type.bodyBig, fontFamily: handFont, fontSize: 19, lineHeight: 27, marginTop: 10 },
  articleCard: {
    marginTop: 18, borderWidth: 1.4, borderColor: color.divider, borderRadius: 20,
    backgroundColor: color.surface, padding: 20, gap: 16,
  },
  paragraphRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  bullet: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.ink, marginTop: 8 },
  paragraph: { ...type.bodyBig, fontFamily: handFont, fontSize: 18, lineHeight: 27, flex: 1 },
  offlineNote: { marginTop: 4, borderTopWidth: 1, borderColor: color.divider, paddingTop: 16 },
  offlineTitle: { ...type.h2, fontFamily: handFont, fontSize: 18 },
  offlineText: { ...type.body, fontFamily: handFont, fontSize: 15, lineHeight: 22, marginTop: 4 },
  missingCard: { marginTop: 24, borderWidth: 1.4, borderColor: color.divider, borderRadius: 18, backgroundColor: color.surface, padding: 20 },
  missingTitle: { ...type.title, fontFamily: handFont, fontSize: 25 },
  missingText: { ...type.body, fontFamily: handFont, marginTop: 8 },
  pressed: { opacity: 0.82 },
});

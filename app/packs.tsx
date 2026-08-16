import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { color, type } from '@/design/tokens';
import { ArrowBack, Chevron, Plus } from '@/illustrations/icons';
import { DownloadIcon } from '@/illustrations/HomeArt';
import {
  DownloadsHero,
  HelpIcon,
  MegaphonePotato,
  PackScene,
  WifiOfflineIcon,
  type PackSceneKind,
} from '@/illustrations/DownloadsArt';
import { PackRegistryClient, compareSemver, getPackManager, type LoadedPackRegistry, type PackInstallPhase, type PackRegistryEntry } from '@/content/registry';
import { useAppState } from '@/state/AppState';
import {
  LOCAL_AI_MODELS,
  formatModelSize,
  getLocalAIInstallState,
  installLocalAIModel,
  removeLocalAIModel,
  type LocalAIInstallState,
  type LocalAIModel,
  type LocalAIModelId,
  PANTRY_VISION_MODEL,
  getVisionInstallState,
  installVisionModel,
  removeVisionModel,
  type VisionInstallState,
} from '@/ai';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

const green = '#5F8F46';
const greenDark = '#356E29';
const greenPale = '#EDF4E7';

type PackItem = PackRegistryEntry & { scene: PackSceneKind; installedVersion?: string };

type PackActivity = {
  phase: PackInstallPhase;
};

export default function PacksScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 940;
  const medium = width >= 640;
  const mobile = width < 600;
  const { lang, contentPacks, reloadContent } = useAppState();
  const [catalog, setCatalog] = useState<LoadedPackRegistry | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [activity, setActivity] = useState<Record<string, PackActivity>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [offlineBannerVisible, setOfflineBannerVisible] = useState(true);
  const [aiState, setAiState] = useState<LocalAIInstallState | null>(null);
  const [aiBusy, setAiBusy] = useState<LocalAIModelId | null>(null);
  const [aiProgress, setAiProgress] = useState<Record<string, number>>({});
  const [aiError, setAiError] = useState<string | null>(null);
  const [visionState, setVisionState] = useState<VisionInstallState | null>(null);
  const [visionBusy, setVisionBusy] = useState(false);
  const [visionProgress, setVisionProgress] = useState(0);

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setErrorMessage(null);
    try {
      setCatalog(await new PackRegistryClient().load());
    } catch (error) {
      setErrorMessage(messageOf(error));
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
    void getLocalAIInstallState().then(setAiState);
    void getVisionInstallState().then(setVisionState);
  }, [loadCatalog]);

  const downloadAIModel = useCallback(async (id: LocalAIModelId) => {
    setAiBusy(id);
    setAiError(null);
    try {
      const next = await installLocalAIModel(id, (progress) => setAiProgress((current) => ({ ...current, [id]: progress }))); 
      setAiState(next);
    } catch (error) {
      setAiError(messageOf(error));
    } finally {
      setAiBusy(null);
      setAiProgress((current) => { const next = { ...current }; delete next[id]; return next; });
    }
  }, []);

  const removeAIModel = useCallback(async (id: LocalAIModelId) => {
    const execute = async () => {
      setAiBusy(id);
      setAiError(null);
      try {
        setAiState(await removeLocalAIModel(id));
      } catch (error) {
        setAiError(messageOf(error));
      } finally {
        setAiBusy(null);
      }
    };
    if (Platform.OS === 'web') { await execute(); return; }
    Alert.alert(
      lang === 'de' ? 'AI-Modell entfernen?' : 'Remove AI model?',
      lang === 'de' ? 'Der statische Offline-Modus bleibt erhalten. Das Modell kann später erneut geladen werden.' : 'The static offline mode remains available. You can download the model again later.',
      [
        { text: lang === 'de' ? 'Abbrechen' : 'Cancel', style: 'cancel' },
        { text: lang === 'de' ? 'Entfernen' : 'Remove', style: 'destructive', onPress: () => void execute() },
      ],
    );
  }, [lang]);

  const downloadVisionModel = useCallback(async () => {
    setVisionBusy(true); setAiError(null); setVisionProgress(0);
    try { setVisionState(await installVisionModel(setVisionProgress)); }
    catch (error) { setAiError(messageOf(error)); }
    finally { setVisionBusy(false); }
  }, []);

  const removeVision = useCallback(async () => {
    const execute = async () => {
      setVisionBusy(true); setAiError(null);
      try { setVisionState(await removeVisionModel()); }
      catch (error) { setAiError(messageOf(error)); }
      finally { setVisionBusy(false); }
    };
    if (Platform.OS === 'web') { await execute(); return; }
    Alert.alert(
      lang === 'de' ? 'Kamera-KI entfernen?' : 'Remove camera AI?',
      lang === 'de' ? 'Pantry-Fotos können dann nicht mehr lokal erkannt werden, bis du das Modell erneut lädst.' : 'Pantry photos cannot be recognized locally until you download the model again.',
      [
        { text: lang === 'de' ? 'Abbrechen' : 'Cancel', style: 'cancel' },
        { text: lang === 'de' ? 'Entfernen' : 'Remove', style: 'destructive', onPress: () => void execute() },
      ],
    );
  }, [lang]);

  const installedVersions = useMemo(
    () => new Map(contentPacks.filter((manifest) => !manifest.bundled).map((manifest) => [manifest.id, manifest.version])),
    [contentPacks],
  );

  const allPacks = useMemo<PackItem[]>(() => {
    const registryItems = (catalog?.registry.packs ?? []).map((entry) => ({ ...entry, scene: entry.scene ?? 'quick' as PackSceneKind, installedVersion: installedVersions.get(entry.id) }));
    const knownIds = new Set(registryItems.map((entry) => entry.id));
    const installedOnly: PackItem[] = contentPacks
      .filter((manifest) => !manifest.bundled && !knownIds.has(manifest.id))
      .map((manifest) => ({
        id: manifest.id,
        type: manifest.type,
        version: manifest.version,
        title: manifest.title,
        description: {
          de: 'Dieses Paket ist lokal installiert. Der Online-Katalog ist gerade nicht verfügbar.',
          en: 'This pack is installed locally. The online catalog is currently unavailable.',
        },
        recipeCount: manifest.recipeCount,
        ingredientCount: manifest.ingredientCount,
        templateCount: manifest.templateCount ?? 0,
        ingredientKnowledgeCount: manifest.ingredientKnowledgeCount ?? 0,
        tipCount: manifest.tipCount ?? 0,
        searchConceptCount: manifest.searchConceptCount ?? 0,
        searchModelCount: manifest.searchModelCount ?? 0,
        barcodeProductCount: manifest.barcodeProductCount ?? 0,
        approxSizeKb: 0,
        minimumAppVersion: manifest.minimumAppVersion,
        manifestUrl: '',
        contentsUrl: '',
        status: 'available',
        emoji: '📦',
        scene: 'quick',
        installedVersion: manifest.version,
      }));
    return [...registryItems, ...installedOnly];
  }, [catalog, contentPacks, installedVersions]);
  const downloaded = useMemo(() => allPacks.filter((pack) => Boolean(pack.installedVersion)), [allPacks]);
  const recommended = useMemo(() => allPacks.filter((pack) => !pack.installedVersion), [allPacks]);
  const usedKb = downloaded.reduce((total, item) => total + item.approxSizeKb, 0);

  const downloadPack = useCallback(async (pack: PackItem) => {
    setErrorMessage(null);
    try {
      const manager = await getPackManager();
      await manager.install(pack, {
        onPhase: (phase) => setActivity((current) => ({ ...current, [pack.id]: { phase } })),
      });
      await reloadContent();
    } catch (error) {
      setErrorMessage(messageOf(error));
    } finally {
      setActivity((current) => {
        const next = { ...current };
        delete next[pack.id];
        return next;
      });
    }
  }, [reloadContent]);

  const removePack = useCallback(async (pack: PackItem) => {
    setErrorMessage(null);
    try {
      const manager = await getPackManager();
      await manager.remove(pack.id);
      await reloadContent();
    } catch (error) {
      setErrorMessage(messageOf(error));
    }
  }, [reloadContent]);

  return (
    <AppBackground bottomNav={<AppBottomNav active="downloads" />}>
      <View style={styles.page}>
        <View style={styles.headerBar}>
          <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/')}>
            <ArrowBack size={28} />
          </Pressable>
          <Pressable style={({ pressed }) => [styles.helpButton, pressed && styles.pressed]} onPress={() => router.push('/about')}>
            <View style={styles.helpCircle}><HelpIcon size={28} /></View>
            <Text style={styles.helpText}>{lang === 'de' ? 'Hilfe' : 'Help'}</Text>
          </Pressable>
        </View>

        <View style={[styles.heroRow, !wide && styles.heroRowStack, mobile && styles.heroRowPhone]}>
          <View style={[styles.heroCopy, !wide && styles.heroCopyStack]}>
            <View style={styles.titleRow}>
              <Text style={[styles.pageTitle, mobile && styles.pageTitleMobile]}>Downloads</Text>
              <DownloadIcon size={mobile ? 31 : 42} />
            </View>
            <Text style={styles.pageSubtitle}>{lang === 'de' ? 'Küchenpakete für unterwegs' : 'Kitchen packs for offline use'}</Text>
          </View>
          <View style={styles.heroArt}><DownloadsHero width={mobile ? 145 : wide ? 420 : Math.min(340, width - 32)} /></View>
        </View>

        {offlineBannerVisible ? (
          <View style={[styles.offlineBanner, !medium && styles.offlineBannerStack]}>
            <WifiOfflineIcon size={48} />
            <View style={styles.offlineCopy}>
              <Text style={styles.offlineTitle}>{lang === 'de' ? 'Online laden, offline kochen' : 'Download online, cook offline'}</Text>
              <Text style={styles.offlineText}>{lang === 'de' ? 'Installierte JSON-Pakete werden lokal gespeichert und funktionieren danach ohne Internet.' : 'Installed JSON packs are stored locally and work without internet afterward.'}</Text>
            </View>
            <Pressable style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]} onPress={() => setOfflineBannerVisible(false)}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
          </View>
        ) : null}

        {catalog?.warning ? <StatusBanner text={catalog.warning} kind="warning" /> : null}
        {errorMessage ? <StatusBanner text={errorMessage} kind="error" /> : null}
        {aiError ? <StatusBanner text={aiError} kind="error" /> : null}

        <View style={[styles.sectionCard, styles.aiSection]}>
          <View style={styles.sectionHeader}>
            <View style={styles.aiHeadingWrap}>
              <View style={styles.aiPill}><Text style={styles.aiPillText}>AI · LOCAL</Text></View>
              <Text style={styles.sectionTitle}>{lang === 'de' ? 'Lokale Intelligenz' : 'Local intelligence'}</Text>
            </View>
            <Text style={styles.storageText}>{lang === 'de' ? 'Modellspeicher' : 'Model storage'}: <Text style={styles.storageGreen}>{formatModelSize(aiState?.installedSizeBytes ?? 0)}</Text></Text>
          </View>
          <Text style={styles.aiIntro}>{lang === 'de'
            ? 'Diese Modelle laufen später direkt auf deinem Handy. Sie sollen freie Pantry-Eingaben, Synonyme und Tippfehler verstehen. Kein Cloud-API-Key und keine Zutat muss vorher hart codiert sein.'
            : 'These models will run directly on your phone. They are intended to understand free-form pantry input, synonyms and typos. No cloud API key, and ingredients do not need to be hard-coded first.'}</Text>
          <View style={styles.aiList}>
            {LOCAL_AI_MODELS.map((model) => (
              <AIModelRow
                key={model.id}
                model={model}
                installed={aiState?.installedModelId === model.id}
                installedSize={aiState?.installedModelId === model.id ? aiState.installedSizeBytes : 0}
                busy={aiBusy === model.id}
                progress={aiProgress[model.id]}
                disabled={Boolean(aiBusy && aiBusy !== model.id)}
                lang={lang}
                onInstall={() => void downloadAIModel(model.id)}
                onRemove={() => void removeAIModel(model.id)}
              />
            ))}
          </View>
          <View style={styles.visionDivider} />
          <View style={[styles.aiModelRow, visionState?.installed && styles.aiModelRowInstalled]}>
            <View style={styles.aiModelCopy}>
              <View style={styles.aiModelTitleLine}>
                <Text style={styles.aiModelTitle}>{PANTRY_VISION_MODEL.shortTitle}</Text>
                <View style={styles.recommendedPill}><Text style={styles.recommendedPillText}>{lang === 'de' ? 'Kamera' : 'Camera'}</Text></View>
                {visionState?.installed ? <View style={styles.installedPill}><Text style={styles.installedPillText}>✓ {lang === 'de' ? 'Installiert' : 'Installed'}</Text></View> : null}
              </View>
              <Text style={styles.aiModelDescription}>{PANTRY_VISION_MODEL.description[lang]}</Text>
              {visionBusy ? <View style={styles.aiProgressTrack}><View style={[styles.aiProgressFill, { width: `${Math.round(visionProgress * 100)}%` }]} /></View> : null}
              <View style={styles.aiMetaLine}>
                <Text style={styles.aiMeta}>{formatModelSize(visionState?.installedSizeBytes || PANTRY_VISION_MODEL.totalSizeBytes)}</Text>
                <Text style={styles.aiMeta}>· Vision</Text>
                <Text style={styles.aiMeta}>· {lang === 'de' ? `ab ~${PANTRY_VISION_MODEL.minimumMemoryGb} GB RAM` : `~${PANTRY_VISION_MODEL.minimumMemoryGb} GB+ RAM`}</Text>
              </View>
            </View>
            <Pressable disabled={visionBusy} style={({ pressed }) => [visionState?.installed ? styles.aiRemoveButton : styles.aiInstallButton, visionBusy && styles.disabled, pressed && styles.pressed]} onPress={() => visionState?.installed ? void removeVision() : void downloadVisionModel()}>
              {visionBusy ? <ActivityIndicator color={visionState?.installed ? color.ink : color.onCharcoal} /> : <Text style={visionState?.installed ? styles.aiRemoveButtonText : styles.aiInstallButtonText}>{visionState?.installed ? (lang === 'de' ? 'Entfernen' : 'Remove') : (lang === 'de' ? 'Laden' : 'Download')}</Text>}
            </Pressable>
          </View>
          <Text style={styles.aiFootnote}>{lang === 'de'
            ? 'Text-KI und Kamera-KI sind getrennt. So muss ein Handy für normale Pantry-Eingaben nicht zusätzlich das Vision-Modell im Speicher halten. Beide laufen vollständig lokal und benötigen einen Development/Store-Build statt Expo Go.'
            : 'Text AI and camera AI are separate so ordinary pantry input does not also keep the vision model in memory. Both run fully on-device and require a development/store build rather than Expo Go.'}</Text>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{lang === 'de' ? 'Meine Downloads' : 'My downloads'}</Text>
            <Text style={styles.storageText}>{lang === 'de' ? 'Paketdaten' : 'Pack data'}: <Text style={styles.storageGreen}>{formatPackSize(usedKb)}</Text></Text>
          </View>

          <View style={styles.downloadGrid}>
            {downloaded.map((pack) => (
              <DownloadedPackCard
                key={pack.id}
                pack={pack}
                wide={wide}
                medium={medium}
                busy={Boolean(activity[pack.id])}
                phase={activity[pack.id]?.phase}
                onUpdate={() => void downloadPack(pack)}
                onRemove={() => void removePack(pack)}
                lang={lang}
              />
            ))}
            <Pressable
              style={({ pressed }) => [styles.addPackCard, downloadedCardWidth(wide, medium), pressed && styles.pressed]}
              onPress={() => void loadCatalog()}
            >
              <View style={styles.addCircle}>{catalogLoading ? <ActivityIndicator color={greenDark} /> : <Plus size={30} stroke={greenDark} />}</View>
              <Text style={styles.addPackText}>{catalogLoading ? (lang === 'de' ? 'Katalog wird geladen' : 'Loading catalog') : (lang === 'de' ? 'Online-Katalog aktualisieren' : 'Refresh online catalog')}</Text>
            </Pressable>
          </View>
          {!catalogLoading && downloaded.length === 0 ? (
            <Text style={styles.emptyHint}>{lang === 'de' ? 'Noch kein zusätzliches Küchenpaket installiert. Das Grundpaket bleibt immer verfügbar.' : 'No additional kitchen pack installed yet. The base pack is always available.'}</Text>
          ) : null}
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{lang === 'de' ? 'Verfügbare Küchenpakete' : 'Available kitchen packs'}</Text>
            <View style={styles.catalogBadge}>
              <Text style={styles.catalogBadgeText}>{catalog?.source === 'remote' ? (lang === 'de' ? 'Online-Katalog' : 'Online catalog') : (lang === 'de' ? 'Entwicklungskatalog' : 'Development catalog')}</Text>
            </View>
          </View>

          {catalogLoading ? (
            <View style={styles.loadingBox}><ActivityIndicator color={greenDark} /><Text style={styles.loadingText}>{lang === 'de' ? 'Paketkatalog wird geladen …' : 'Loading pack catalog …'}</Text></View>
          ) : (
            <View style={styles.recommendedList}>
              {recommended.length === 0 ? (
                <View style={styles.allDownloadedBox}>
                  <Text style={styles.allDownloadedTitle}>{lang === 'de' ? 'Alles geladen.' : 'Everything installed.'}</Text>
                  <Text style={styles.allDownloadedText}>{lang === 'de' ? 'Alle aktuell verfügbaren Pakete sind lokal installiert.' : 'All currently available packs are installed locally.'}</Text>
                </View>
              ) : recommended.map((pack) => (
                <RecommendedPackRow
                  key={pack.id}
                  pack={pack}
                  wide={wide}
                  mobile={mobile}
                  phase={activity[pack.id]?.phase}
                  onDownload={() => void downloadPack(pack)}
                  lang={lang}
                />
              ))}
            </View>
          )}
        </View>

        <View style={[styles.tipBanner, !medium && styles.tipBannerStack, mobile && styles.tipBannerMobile]}>
          {!mobile ? <MegaphonePotato width={100} /> : null}
          <View style={styles.tipCopy}>
            <Text style={styles.tipTitle}>{lang === 'de' ? 'Offline-Pakete sind echte App-Inhalte' : 'Offline packs are real app content'}</Text>
            <Text style={styles.tipText}>{lang === 'de' ? 'Auch Barcode-Indizes werden wie Küchenpakete geprüft, lokal installiert und funktionieren danach ohne Internet.' : 'Barcode indexes are verified and installed locally like kitchen packs, then work without internet.'}</Text>
          </View>
          <Pressable style={({ pressed }) => [styles.tipButton, !medium && styles.tipButtonCompact, pressed && styles.pressed]} onPress={() => router.push('/tips')}>
            <Text style={styles.tipBulb}>💡</Text>
            <Text style={styles.tipButtonText}>{lang === 'de' ? 'Offline-Tipps' : 'Offline tips'}</Text>
            <Chevron size={20} stroke={greenDark} />
          </Pressable>
        </View>
      </View>
    </AppBackground>
  );
}

function AIModelRow({ model, installed, installedSize, busy, progress, disabled, lang, onInstall, onRemove }: { model: LocalAIModel; installed: boolean; installedSize: number; busy: boolean; progress?: number; disabled: boolean; lang: 'de' | 'en'; onInstall: () => void; onRemove: () => void }) {
  return (
    <View style={[styles.aiModelRow, installed && styles.aiModelRowInstalled]}>
      <View style={styles.aiModelCopy}>
        <View style={styles.aiModelTitleLine}>
          <Text style={styles.aiModelTitle}>{model.shortTitle}</Text>
          {model.recommended ? <View style={styles.recommendedPill}><Text style={styles.recommendedPillText}>{lang === 'de' ? 'Empfohlen' : 'Recommended'}</Text></View> : null}
          {installed ? <View style={styles.installedPill}><Text style={styles.installedPillText}>✓ {lang === 'de' ? 'Installiert' : 'Installed'}</Text></View> : null}
        </View>
        <Text style={styles.aiModelDescription}>{model.description[lang]}</Text>
        {busy && typeof progress === 'number' ? (
          <View style={styles.aiProgressTrack}><View style={[styles.aiProgressFill, { width: `${Math.round(progress * 100)}%` }]} /></View>
        ) : null}
        <View style={styles.aiMetaLine}>
          <Text style={styles.aiMeta}>{installed && installedSize > 0 ? formatModelSize(installedSize) : formatModelSize(model.sizeBytes)}</Text>
          <Text style={styles.aiMeta}>· {model.parameterLabel}</Text>
          <Text style={styles.aiMeta}>· {model.quantization}</Text>
          <Text style={styles.aiMeta}>· {lang === 'de' ? `ab ~${model.minimumMemoryGb} GB RAM` : `~${model.minimumMemoryGb} GB+ RAM`}</Text>
        </View>
      </View>
      <Pressable
        disabled={busy || disabled}
        style={({ pressed }) => [installed ? styles.aiRemoveButton : styles.aiInstallButton, (busy || disabled) && styles.disabled, pressed && styles.pressed]}
        onPress={installed ? onRemove : onInstall}
      >
        {busy ? <ActivityIndicator color={installed ? color.ink : color.onCharcoal} /> : null}
        <Text style={installed ? styles.aiRemoveButtonText : styles.aiInstallButtonText}>{busy ? (typeof progress === 'number' ? `${Math.round(progress * 100)}%` : (lang === 'de' ? 'Bitte warten …' : 'Please wait …')) : installed ? (lang === 'de' ? 'Entfernen' : 'Remove') : (lang === 'de' ? 'Herunterladen' : 'Download')}</Text>
      </Pressable>
    </View>
  );
}

function DownloadedPackCard({ pack, wide, medium, busy, phase, onUpdate, onRemove, lang }: { pack: PackItem; wide: boolean; medium: boolean; busy: boolean; phase?: PackInstallPhase; onUpdate: () => void; onRemove: () => void; lang: 'de' | 'en' }) {
  const sceneWidth = wide ? 236 : medium ? 250 : 220;
  const installedVersion = pack.installedVersion ?? pack.version;
  const updateAvailable = pack.status === 'available' && compareSemver(pack.version, installedVersion) > 0;
  return (
    <View style={[styles.downloadCard, downloadedCardWidth(wide, medium)]}>
      <View style={styles.downloadSceneWrap}>
        <PackScene kind={pack.scene} width={sceneWidth} />
        <View style={styles.downloadCheck}><Text style={styles.downloadCheckText}>✓</Text></View>
        {updateAvailable ? <View style={styles.updateBadge}><Text style={styles.updateBadgeText}>Update</Text></View> : null}
      </View>
      <View style={styles.downloadBody}>
        <Text style={styles.downloadTitle}>{pack.title[lang]} {pack.emoji ?? ''}</Text>
        <Text style={styles.downloadMeta}>{packContentSummary(pack, lang)} · {lang === 'de' ? 'Installiert' : 'Installed'} v{installedVersion}</Text>
        {updateAvailable ? <Text style={styles.updateText}>{lang === 'de' ? 'Neue Version' : 'New version'} v{pack.version} {lang === 'de' ? 'verfügbar' : 'available'}</Text> : null}
        <View style={styles.downloadFooter}>
          <Text style={styles.downloadMeta}>{formatPackSize(pack.approxSizeKb)}</Text>
          <View style={styles.downloadCardActions}>
            {updateAvailable ? (
              <Pressable disabled={busy} style={({ pressed }) => [styles.updateButton, pressed && styles.pressed, busy && styles.disabled]} onPress={onUpdate}>
                {busy ? <ActivityIndicator color={color.onCharcoal} /> : null}
                <Text style={styles.updateButtonText}>{busy ? phaseLabel(phase, lang) : (lang === 'de' ? 'Aktualisieren' : 'Update')}</Text>
              </Pressable>
            ) : null}
            <Pressable disabled={busy} style={({ pressed }) => [styles.removeButton, pressed && styles.pressed, busy && styles.disabled]} onPress={onRemove}>
              <Text style={styles.removeButtonText}>{lang === 'de' ? 'Entfernen' : 'Remove'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

function RecommendedPackRow({ pack, wide, mobile, phase, onDownload, lang }: { pack: PackItem; wide: boolean; mobile: boolean; phase?: PackInstallPhase; onDownload: () => void; lang: 'de' | 'en' }) {
  const planned = pack.status === 'planned';
  const busy = Boolean(phase);
  return (
    <View style={[styles.recommendedRow, !wide && styles.recommendedRowStack]}>
      <View style={[styles.recommendedArt, !wide && styles.recommendedArtStack]}>
        <PackScene kind={pack.scene} width={mobile ? 230 : wide ? 270 : 300} />
      </View>
      <View style={styles.recommendedCopy}>
        <View style={styles.recommendedTitleRow}>
          <Text style={styles.recommendedTitle}>{pack.title[lang]} {pack.emoji ?? ''}</Text>
          <View style={[styles.statusPill, planned && styles.statusPillPlanned]}>
            <Text style={styles.statusPillText}>{planned ? (lang === 'de' ? 'Geplant' : 'Planned') : (lang === 'de' ? 'Verfügbar' : 'Available')}</Text>
          </View>
        </View>
        <Text style={styles.recommendedDescription}>{pack.description[lang]}</Text>
        <View style={styles.recommendedMetaRow}>
          <Text style={styles.metaCalendar}>▣</Text>
          {pack.recipeCount > 0 ? <Text style={styles.recommendedMeta}>{pack.recipeCount} {lang === 'de' ? 'Rezepte' : 'recipes'}</Text> : null}
          {pack.ingredientCount > 0 ? <Text style={styles.recommendedMeta}>{pack.ingredientCount} {lang === 'de' ? 'neue Zutaten' : 'new ingredients'}</Text> : null}
          {(pack.ingredientKnowledgeCount ?? 0) > 0 ? <Text style={styles.recommendedMeta}>{pack.ingredientKnowledgeCount} {lang === 'de' ? 'Zutatenprofile' : 'ingredient profiles'}</Text> : null}
          {(pack.tipCount ?? 0) > 0 ? <Text style={styles.recommendedMeta}>{pack.tipCount} {lang === 'de' ? 'Tipps' : 'tips'}</Text> : null}
          {(pack.searchConceptCount ?? 0) > 0 ? <Text style={styles.recommendedMeta}>{pack.searchConceptCount} {lang === 'de' ? 'Suchkonzepte' : 'search concepts'}</Text> : null}
          {(pack.searchModelCount ?? 0) > 0 ? <Text style={styles.recommendedMeta}>{pack.searchModelCount} {lang === 'de' ? 'lokales ML-Modell' : 'local ML model'}</Text> : null}
          {(pack.barcodeProductCount ?? 0) > 0 ? <Text style={styles.recommendedMeta}>{pack.barcodeProductCount} {lang === 'de' ? 'Barcode-Produkte' : 'barcode products'}</Text> : null}
          <Text style={styles.recommendedMeta}>v{pack.version}</Text>
        </View>
      </View>
      <View style={[styles.downloadActionCol, !wide && styles.downloadActionColStack]}>
        <Text style={styles.sizeText}>{formatPackSize(pack.approxSizeKb)}</Text>
        <Pressable
          disabled={planned || busy}
          style={({ pressed }) => [styles.downloadButton, (planned || busy) && styles.downloadButtonDisabled, pressed && !planned && !busy && styles.downloadButtonPressed]}
          onPress={onDownload}
        >
          {busy ? <ActivityIndicator color={color.onCharcoal} /> : <Text style={styles.downloadArrow}>{planned ? '◷' : '⇩'}</Text>}
          <Text style={styles.downloadButtonText}>{busy ? phaseLabel(phase, lang) : planned ? (lang === 'de' ? 'Demnächst' : 'Coming soon') : (lang === 'de' ? 'Installieren' : 'Install')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function StatusBanner({ text, kind }: { text: string; kind: 'warning' | 'error' }) {
  return (
    <View style={[styles.statusBanner, kind === 'error' && styles.statusBannerError]}>
      <Text style={[styles.statusBannerText, kind === 'error' && styles.statusBannerTextError]}>{text}</Text>
    </View>
  );
}

function downloadedCardWidth(wide: boolean, medium: boolean) {
  return wide ? styles.downloadGridFour : medium ? styles.downloadGridTwo : styles.downloadGridOne;
}

function phaseLabel(phase: PackInstallPhase | undefined, lang: 'de' | 'en') {
  switch (phase) {
    case 'manifest': return 'Manifest';
    case 'contents': return lang === 'de' ? 'Inhalte' : 'Contents';
    case 'checksum': return lang === 'de' ? 'Prüfen' : 'Verify';
    case 'installing': return lang === 'de' ? 'Speichern' : 'Install';
    case 'done': return lang === 'de' ? 'Fertig' : 'Done';
    default: return lang === 'de' ? 'Laden' : 'Loading';
  }
}

function packContentSummary(pack: PackRegistryEntry, lang: 'de' | 'en'): string {
  const parts: string[] = [];
  if (pack.recipeCount > 0) parts.push(`${pack.recipeCount} {lang === 'de' ? 'Rezepte' : 'recipes'}`);
  if (pack.ingredientCount > 0) parts.push(`${pack.ingredientCount} ${lang === 'de' ? 'Zutaten' : 'ingredients'}`);
  if ((pack.ingredientKnowledgeCount ?? 0) > 0) parts.push(`${pack.ingredientKnowledgeCount} ${lang === 'de' ? 'Profile' : 'profiles'}`);
  if ((pack.tipCount ?? 0) > 0) parts.push(`${pack.tipCount} {lang === 'de' ? 'Tipps' : 'tips'}`);
  if ((pack.searchConceptCount ?? 0) > 0) parts.push(`${pack.searchConceptCount} {lang === 'de' ? 'Suchkonzepte' : 'search concepts'}`);
  if ((pack.searchModelCount ?? 0) > 0) parts.push(`${pack.searchModelCount} ${lang === 'de' ? 'ML-Modell' : 'ML model'}`);
  if ((pack.barcodeProductCount ?? 0) > 0) parts.push(`${pack.barcodeProductCount} Barcodes`);
  return parts.join(' · ') || (lang === 'de' ? 'Inhaltspaket' : 'content pack');
}

function formatPackSize(sizeKb: number) {
  if (sizeKb < 1024) return `${sizeKb} KB`;
  return `${(sizeKb / 1024).toFixed(1)} MB`;
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Unbekannter Fehler';
}

const styles = StyleSheet.create({
  aiSection: { backgroundColor: '#FBFCF8' },
  aiHeadingWrap: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  aiPill: { borderRadius: 999, backgroundColor: '#232621', paddingHorizontal: 10, paddingVertical: 5 },
  aiPillText: { color: color.onCharcoal, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  aiIntro: { ...type.body, fontFamily: handFont, fontSize: 16, lineHeight: 23, marginBottom: 14, maxWidth: 850 },
  aiList: { gap: 12 },
  aiModelRow: { borderWidth: 1.2, borderColor: color.divider, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: color.surface, flexWrap: 'wrap' },
  aiModelRowInstalled: { borderColor: '#9FB58F', backgroundColor: '#F3F7EF' },
  aiModelCopy: { flex: 1, minWidth: 230 },
  aiModelTitleLine: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  aiModelTitle: { ...type.title, fontFamily: handFont, fontSize: 20 },
  aiModelDescription: { ...type.body, fontFamily: handFont, fontSize: 15, lineHeight: 21, marginTop: 5 },
  aiProgressTrack: { height: 6, borderRadius: 999, overflow: 'hidden', backgroundColor: '#E5E8E0', marginTop: 10 },
  aiProgressFill: { height: '100%', borderRadius: 999, backgroundColor: greenDark },
  aiMetaLine: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  aiMeta: { ...type.muted, fontFamily: handFont, fontSize: 13 },
  recommendedPill: { borderRadius: 999, backgroundColor: '#EDF4E7', paddingHorizontal: 9, paddingVertical: 4 },
  recommendedPillText: { color: greenDark, fontSize: 12, fontWeight: '800' },
  installedPill: { borderRadius: 999, backgroundColor: greenDark, paddingHorizontal: 9, paddingVertical: 4 },
  installedPillText: { color: color.onCharcoal, fontSize: 12, fontWeight: '800' },
  aiInstallButton: { minHeight: 48, minWidth: 150, borderRadius: 15, backgroundColor: greenDark, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  aiInstallButtonText: { ...type.body, color: color.onCharcoal, fontWeight: '800', fontFamily: handFont },
  aiRemoveButton: { minHeight: 48, minWidth: 120, borderRadius: 15, borderWidth: 1.2, borderColor: color.divider, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  aiRemoveButtonText: { ...type.body, color: color.ink, fontWeight: '700', fontFamily: handFont },
  visionDivider: { borderTopWidth: 1, borderColor: color.divider, marginVertical: 14 },
  aiFootnote: { ...type.muted, fontFamily: handFont, fontSize: 13, lineHeight: 19, marginTop: 13 },
  pageTitleMobile: { fontSize: 30, lineHeight: 35 },
  page: { width: '100%', maxWidth: 1180, alignSelf: 'center' },
  tipBannerMobile: { paddingHorizontal: 12 },
  tipButtonCompact: { width: '100%' },
  headerBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  lightSquare: { width: 50, height: 50, borderRadius: 16, borderWidth: 1.5, borderColor: color.divider, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  helpButton: { alignItems: 'center', gap: 3 },
  helpCircle: { width: 50, height: 50, borderRadius: 16, borderWidth: 1.5, borderColor: color.divider, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  helpText: { ...type.body, fontFamily: handFont, fontSize: 14 },
  heroRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, marginTop: -42 },
  heroRowStack: { flexDirection: 'column', marginTop: 10 },
  heroRowPhone: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 },
  heroCopy: { flex: 1, paddingTop: 36, paddingLeft: 58 },
  heroCopyStack: { paddingTop: 8, paddingLeft: 0 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  pageTitle: { ...type.title, fontSize: 42, lineHeight: 48, fontFamily: handFont },
  pageSubtitle: { ...type.bodyBig, fontSize: 19, lineHeight: 25, fontFamily: handFont, marginTop: 7 },
  heroArt: { alignItems: 'flex-end' },
  offlineBanner: { marginTop: 6, minHeight: 84, borderWidth: 1.3, borderColor: '#D5DEC9', borderRadius: 18, backgroundColor: greenPale, paddingHorizontal: 22, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', gap: 18 },
  offlineBannerStack: { flexDirection: 'column', alignItems: 'stretch' },
  offlineCopy: { flex: 1 },
  offlineTitle: { ...type.title, fontFamily: handFont, fontSize: 20, lineHeight: 25 },
  offlineText: { ...type.body, fontFamily: handFont, fontSize: 17, lineHeight: 24, marginTop: 4 },
  closeButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 28, lineHeight: 32, color: greenDark },
  statusBanner: { marginTop: 12, borderRadius: 14, padding: 14, backgroundColor: color.warnBg, borderWidth: 1, borderColor: color.warnInk },
  statusBannerError: { backgroundColor: color.dangerBg, borderColor: color.dangerInk },
  statusBannerText: { ...type.body, color: color.warnInk, fontFamily: handFont },
  statusBannerTextError: { color: color.dangerInk },
  sectionCard: { marginTop: 16, borderWidth: 1.3, borderColor: color.divider, borderRadius: 20, backgroundColor: color.surface, padding: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  sectionTitle: { ...type.title, fontFamily: handFont, fontSize: 24, lineHeight: 29 },
  storageText: { ...type.body, fontFamily: handFont, fontSize: 16 },
  storageGreen: { color: greenDark, fontWeight: '700' },
  catalogBadge: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: greenPale },
  catalogBadgeText: { ...type.muted, color: greenDark, fontFamily: handFont, fontWeight: '700' },
  downloadGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  downloadGridFour: { width: '23.6%' },
  downloadGridTwo: { width: '48.5%' },
  downloadGridOne: { width: '100%' },
  downloadCard: { borderWidth: 1.2, borderColor: '#D7DFCC', borderRadius: 18, backgroundColor: '#F4F7EE', overflow: 'hidden' },
  downloadSceneWrap: { position: 'relative', alignItems: 'center', overflow: 'hidden' },
  downloadCheck: { position: 'absolute', left: 12, top: 12, width: 34, height: 34, borderRadius: 17, backgroundColor: greenDark, alignItems: 'center', justifyContent: 'center' },
  downloadCheckText: { color: color.onCharcoal, fontSize: 18, fontWeight: '800' },
  updateBadge: { position: 'absolute', right: 10, top: 10, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: greenDark },
  updateBadgeText: { color: color.onCharcoal, fontFamily: handFont, fontSize: 12, fontWeight: '700' },
  downloadBody: { padding: 16 },
  downloadTitle: { ...type.title, fontFamily: handFont, fontSize: 20, lineHeight: 26 },
  downloadMeta: { ...type.body, fontFamily: handFont, fontSize: 15, marginTop: 5 },
  downloadFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 8, flexWrap: 'wrap' },
  downloadCardActions: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  updateText: { ...type.body, color: greenDark, fontFamily: handFont, fontSize: 14, fontWeight: '700', marginTop: 6 },
  updateButton: { minHeight: 40, borderRadius: 12, backgroundColor: greenDark, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  updateButtonText: { ...type.body, color: color.onCharcoal, fontFamily: handFont, fontSize: 14, fontWeight: '700' },
  removeButton: { minHeight: 40, borderRadius: 12, borderWidth: 1, borderColor: color.dangerInk, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  removeButtonText: { ...type.body, color: color.dangerInk, fontFamily: handFont, fontSize: 14 },
  disabled: { opacity: 0.5 },
  addPackCard: { minHeight: 260, borderWidth: 1.3, borderStyle: 'dashed', borderColor: color.divider, borderRadius: 18, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', gap: 18, paddingHorizontal: 20 },
  addCircle: { width: 70, height: 70, borderRadius: 35, borderWidth: 2, borderColor: greenDark, alignItems: 'center', justifyContent: 'center' },
  addPackText: { ...type.bodyBig, fontFamily: handFont, fontSize: 17, lineHeight: 25, textAlign: 'center' },
  emptyHint: { ...type.muted, fontFamily: handFont, marginTop: 14 },
  recommendedList: { gap: 14 },
  recommendedRow: { minHeight: 178, borderWidth: 1.2, borderColor: color.divider, borderRadius: 18, backgroundColor: color.surface, overflow: 'hidden', flexDirection: 'row', alignItems: 'stretch' },
  recommendedRowStack: { flexDirection: 'column' },
  recommendedArt: { width: 250, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0F3E9', overflow: 'hidden' },
  recommendedArtStack: { width: '100%' },
  recommendedCopy: { flex: 1, padding: 20, justifyContent: 'center' },
  recommendedTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  recommendedTitle: { ...type.title, fontFamily: handFont, fontSize: 21, lineHeight: 27 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: greenPale },
  statusPillPlanned: { backgroundColor: color.warnBg },
  statusPillText: { ...type.muted, fontFamily: handFont, fontSize: 13, fontWeight: '700' },
  recommendedDescription: { ...type.body, fontFamily: handFont, fontSize: 16, lineHeight: 23, marginTop: 7, maxWidth: 580 },
  recommendedMetaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  metaCalendar: { fontSize: 18, color: color.ink },
  recommendedMeta: { ...type.body, fontFamily: handFont, fontSize: 15, marginRight: 12 },
  downloadActionCol: { minWidth: 170, padding: 20, alignItems: 'flex-end', justifyContent: 'center', gap: 20 },
  downloadActionColStack: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sizeText: { ...type.body, fontFamily: handFont, fontSize: 16 },
  downloadButton: { minHeight: 50, minWidth: 155, borderRadius: 18, backgroundColor: greenDark, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 14 },
  downloadButtonDisabled: { opacity: 0.55 },
  downloadButtonPressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
  downloadArrow: { color: color.onCharcoal, fontSize: 22, lineHeight: 26, fontWeight: '700' },
  downloadButtonText: { color: color.onCharcoal, fontFamily: handFont, fontWeight: '700', fontSize: 16 },
  loadingBox: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { ...type.body, fontFamily: handFont },
  allDownloadedBox: { padding: 26, borderWidth: 1.3, borderStyle: 'dashed', borderColor: color.divider, borderRadius: 16, alignItems: 'center' },
  allDownloadedTitle: { ...type.title, fontFamily: handFont, fontSize: 22 },
  allDownloadedText: { ...type.body, fontFamily: handFont, fontSize: 17, marginTop: 6, textAlign: 'center' },
  tipBanner: { marginTop: 20, minHeight: 126, borderWidth: 1.3, borderColor: '#D5DEC9', borderRadius: 18, backgroundColor: greenPale, paddingHorizontal: 20, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 18 },
  tipBannerStack: { flexDirection: 'column', alignItems: 'stretch' },
  tipCopy: { flex: 1 },
  tipTitle: { ...type.title, fontFamily: handFont, fontSize: 20, lineHeight: 25 },
  tipText: { ...type.body, fontFamily: handFont, fontSize: 17, lineHeight: 24, marginTop: 4 },
  tipButton: { minHeight: 58, borderWidth: 1.4, borderColor: '#9FB58F', borderRadius: 16, backgroundColor: color.surface, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  tipBulb: { fontSize: 20 },
  tipButtonText: { ...type.bodyBig, fontFamily: handFont, fontSize: 18, color: greenDark },
  pressed: { opacity: 0.84 },
});

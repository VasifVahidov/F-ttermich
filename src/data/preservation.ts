import type { Lang } from '@/domain/types';

export interface PreservationGuide {
  id: string;
  title: Record<Lang, string>;
  text: Record<Lang, string>;
  safety?: Record<Lang, string>;
}

/**
 * Preservation entry points (spec §10). Written for beginners, with
 * conservative safety framing. Deliberately no pressure-canning or
 * ambient-fermentation instructions in v0.1 — those need carefully
 * reviewed, evidence-based procedures first (see docs/ROADMAP.md).
 */
export const PRESERVATION_GUIDES: Record<string, PreservationGuide> = {
  'freeze-chopped': {
    id: 'freeze-chopped',
    title: { de: 'Kräuter einfrieren', en: 'Freeze herbs' },
    text: {
      de: 'Kräuter waschen, trocken tupfen und klein schneiden. In einen Gefrierbeutel oder eine Eiswürfelform mit etwas Wasser geben. Beschriften mit Namen und Datum. Gefroren halten sie ungefähr 6 Monate und wandern direkt aus dem Gefrierfach in den Topf.',
      en: 'Wash the herbs, pat them dry and chop them. Put them in a freezer bag or an ice-cube tray with a little water. Label with name and date. Frozen, they keep about 6 months and go straight from the freezer into the pot.',
    },
  },
  'dry-herbs': {
    id: 'dry-herbs',
    title: { de: 'Kräuter trocknen', en: 'Dry herbs' },
    text: {
      de: 'Kräuter zu einem kleinen Bund binden und kopfüber an einem warmen, luftigen Ort ohne direkte Sonne aufhängen. Nach 1–2 Wochen rascheln sie beim Anfassen. Dann Blätter abstreifen und in einem sauberen, trockenen Glas dunkel lagern.',
      en: 'Tie the herbs into a small bundle and hang them upside down in a warm, airy spot out of direct sun. After 1–2 weeks they rustle when touched. Strip the leaves and store them in a clean, dry jar away from light.',
    },
    safety: {
      de: 'Riecht etwas muffig oder zeigt dunkle Flecken: entsorgen. Schimmel ist bei Getrocknetem nicht verhandelbar.',
      en: 'If anything smells musty or shows dark spots: throw it away. Mold is non-negotiable with dried goods.',
    },
  },
  'pickle-fridge': {
    id: 'pickle-fridge',
    title: { de: 'Gurken einlegen (Kühlschrank-Methode)', en: 'Pickle cucumbers (fridge method)' },
    text: {
      de: 'Gurke in Scheiben schneiden und in ein sauberes Glas geben. Einen Sud aus gleichen Teilen Essig und Wasser mit einem Teelöffel Salz und einem Teelöffel Zucker kurz aufkochen. Heiß über die Gurken gießen, bis alles bedeckt ist. Abkühlen lassen, Deckel drauf, in den Kühlschrank. Nach einem Tag schmecken sie, sie halten dort ungefähr 2–3 Wochen.',
      en: 'Slice the cucumber and put it in a clean jar. Briefly boil a brine of equal parts vinegar and water with a teaspoon of salt and a teaspoon of sugar. Pour it hot over the cucumbers until covered. Let cool, lid on, into the fridge. They taste good after a day and keep there for about 2–3 weeks.',
    },
    safety: {
      de: 'Das ist ein Kühlschrank-Rezept, kein Einkochen. Es macht Gurken nicht monatelang bei Zimmertemperatur haltbar. Immer kalt lagern.',
      en: 'This is a fridge recipe, not canning. It does not make cucumbers shelf-stable for months at room temperature. Always store cold.',
    },
  },
  'cook-sauce': {
    id: 'cook-sauce',
    title: { de: 'Tomaten zu Soße einkochen', en: 'Cook tomatoes into sauce' },
    text: {
      de: 'Weiche Tomaten grob schneiden und mit etwas Öl, Salz und einer Zwiebel 30 Minuten leise köcheln. Abkühlen lassen und in Portionen einfrieren. So werden aus müden Tomaten drei zukünftige Nudel-Abende.',
      en: 'Roughly chop soft tomatoes and simmer them gently for 30 minutes with a little oil, salt and an onion. Let cool and freeze in portions. Tired tomatoes become three future pasta nights.',
    },
  },
  'freeze-after-prep': {
    id: 'freeze-after-prep',
    title: { de: 'Tomaten nach Vorbereitung einfrieren', en: 'Freeze tomatoes after prep' },
    text: {
      de: 'Rohe Tomaten werden nach dem Auftauen matschig — für Soßen und Suppen ist das egal. Waschen, vierteln, auf einem Teller vorfrieren, dann in einen Beutel. Beschriften nicht vergessen.',
      en: 'Raw tomatoes turn mushy after thawing — which does not matter for sauces and soups. Wash, quarter, pre-freeze on a plate, then bag. Do not forget to label.',
    },
  },
  'freeze-banana': {
    id: 'freeze-banana',
    title: { de: 'Bananen einfrieren', en: 'Freeze bananas' },
    text: {
      de: 'Sehr reife Bananen schälen, in Stücke schneiden und in einem Beutel einfrieren. Gefroren sind sie die Basis für Bananenbrot, Porridge oder cremige Shakes.',
      en: 'Peel very ripe bananas, cut into pieces and freeze in a bag. Frozen, they are the base for banana bread, porridge or creamy shakes.',
    },
  },
  'bake-banana': {
    id: 'bake-banana',
    title: { de: 'Braune Bananen verbacken', en: 'Bake with brown bananas' },
    text: {
      de: 'Je brauner die Banane, desto süßer. Für Backwaren sind fleckige Bananen die besten. Zerdrückt ersetzen sie in vielen Rezepten einen Teil des Zuckers.',
      en: 'The browner the banana, the sweeter. Spotty bananas are the best for baking. Mashed, they replace part of the sugar in many recipes.',
    },
  },
  'freeze-bread': {
    id: 'freeze-bread',
    title: { de: 'Brot einfrieren', en: 'Freeze bread' },
    text: {
      de: 'Brot in Scheiben schneiden und einfrieren. Einzelne Scheiben tauen im Toaster in zwei Minuten auf. Ganze Brote brauchen mehrere Stunden bei Raumtemperatur.',
      en: 'Slice the bread and freeze it. Single slices thaw in the toaster in two minutes. Whole loaves need several hours at room temperature.',
    },
  },
  'store-dark': {
    id: 'store-dark',
    title: { de: 'Kartoffeln richtig lagern', en: 'Store potatoes properly' },
    text: {
      de: 'Dunkel, kühl und luftig lagern — nicht im Kühlschrank und nicht neben Äpfeln (die lassen sie keimen). Grüne Stellen entstehen durch Licht und gehören großzügig weggeschnitten.',
      en: 'Store dark, cool and airy — not in the fridge and not next to apples (they make potatoes sprout). Green spots come from light and should be cut away generously.',
    },
  },
  salad: {
    id: 'salad',
    title: { de: 'Roh verwenden', en: 'Use raw' },
    text: {
      de: 'Manchmal ist die schnellste Rettung keine Konservierung: in Scheiben, etwas Essig, Öl, Salz — fertig ist ein Salat.',
      en: 'Sometimes the fastest rescue is no preservation at all: slices, a little vinegar, oil, salt — that is a salad.',
    },
  },
};

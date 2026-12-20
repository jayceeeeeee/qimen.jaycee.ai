import type { Sephirah } from './sefirot';

export const hebrewNames: Record<Sephirah, string> = {
  Kether: 'כֶּתֶר',
  Chokmah: 'חָכְמָה',
  Binah: 'בִּינָה',
  Chesed: 'חֶסֶד',
  Geburah: 'גְּבוּרָה',
  Tipharet: 'תִּפְאֶרֶת',
  Netzach: 'נֵצַח',
  Hod: 'הוֹד',
  Yesod: 'יְסוֹד',
  Malkuth: 'מַלְכוּת',
};

export const interpretationLabels = {
  energy: 'Jaycee energy',
  baGua: 'Ba Gua',
  body: 'Body',
  baZhai: 'Feng Shui',
  grounding: 'BaZi Grounding',
  question: 'Messianic Kabbalah — Fundamental question',
  technology: 'Technology',
};

export type Interpretation = keyof typeof interpretationLabels;
export const interpretationKeys = Object.keys(interpretationLabels) as Interpretation[];

// Jaycee's fixed associations, independent of the chart and its convergence scores.
export const interpretations: Record<Sephirah, Record<Interpretation, { en: string; fr: string }>> = {
  Kether: {
    energy: { en: 'Everything', fr: 'Tout' },
    baGua: { en: '☴ Wind 🌬️', fr: '☴ Vent 🌬️' },
    body: { en: '🫲 Left hand', fr: '🫲 Main gauche' },
    baZhai: { en: 'Identity', fr: 'Identité' },
    grounding: { en: 'Spirituality & Inspiration', fr: 'Spiritualité & Inspiration' },
    question: { en: 'What problem has been identified?', fr: 'Quel est le problème identifié ?' },
    technology: { en: 'Source Code, Main Menu, Conquest, Inspiration', fr: 'Code source, menu principal, conquête, inspiration' },
  },
  Chokmah: {
    energy: { en: 'Man', fr: 'Homme' },
    baGua: { en: '☲ Fire 🔥', fr: '☲ Feu 🔥' },
    body: { en: '🧠 Head', fr: '🧠 Tête' },
    baZhai: { en: 'Spirit', fr: 'Esprit' },
    grounding: { en: 'Health, Nature & Nutrition', fr: 'Santé, Nature & Alimentation' },
    question: { en: 'What positive element is missing?', fr: 'Quel est le positif manquant ?' },
    technology: { en: 'Nature, Characters, Sword, Podcasts', fr: 'Nature, personnages, épée, balados' },
  },
  Binah: {
    energy: { en: 'Woman', fr: 'Femme' },
    baGua: { en: '☳ Thunder ⚡', fr: '☳ Tonnerre ⚡' },
    body: { en: '🫀 Left torso', fr: '🫀 Torse gauche' },
    baZhai: { en: 'Creation', fr: 'Création' },
    grounding: { en: 'Culture & Intellectual development', fr: 'Culture & Développement intellectuel' },
    question: { en: 'What is the negative aspect of the problem?', fr: 'Quel est le négatif du problème ?' },
    technology: { en: 'Planets, Items, Temple, Promotions', fr: 'Planètes, objets, temple, promotions' },
  },
  Chesed: {
    energy: { en: 'Give', fr: 'Donner' },
    baGua: { en: '☷ Earth 🏞️', fr: '☷ Terre 🏞️' },
    body: { en: '🫱 Right hand', fr: '🫱 Main droite' },
    baZhai: { en: 'Adventure', fr: 'Aventure' },
    grounding: { en: 'Personal prosperity', fr: 'Prospérité personnelle' },
    question: { en: 'What is the point of contact and what is the trigger?', fr: 'Quel est le point de contact et le déclencheur ?' },
    technology: { en: 'Drawing, Maps, Kunai, Shorts', fr: 'Dessin, cartes, kunaï, vidéos courtes' },
  },
  Geburah: {
    energy: { en: 'Receive', fr: 'Recevoir' },
    baGua: { en: 'Dao ☯️', fr: 'Dao ☯️' },
    body: { en: '🌀 Navel', fr: '🌀 Nombril' },
    baZhai: { en: 'Center', fr: 'Centre' },
    grounding: { en: 'Prosperity for others', fr: 'Prospérité pour autrui' },
    question: { en: 'What is the consequence?', fr: 'Quelle est la conséquence ?' },
    technology: { en: 'Dancing, Skills, Expand, Courses', fr: 'Danse, compétences, expansion, cours' },
  },
  Tipharet: {
    energy: { en: 'Heart', fr: 'Cœur' },
    baGua: { en: '☶ Mountain ⛰️', fr: '☶ Montagne ⛰️' },
    body: { en: '🦵 Left leg', fr: '🦵 Jambe gauche' },
    baZhai: { en: 'Health', fr: 'Santé' },
    grounding: { en: 'Heart & Human relationships', fr: 'Cœur & Relations humaines' },
    question: { en: 'What is the underlying cause?', fr: 'Quelle est la cause sous-jacente ?' },
    technology: { en: 'Kabbalah, Co-op, Magic, Collaborations', fr: 'Kabbale, coopération, magie, collaborations' },
  },
  Netzach: {
    energy: { en: 'Conquer The World', fr: 'Conquérir le monde' },
    baGua: { en: '☱ Lake 🌅', fr: '☱ Lac 🌅' },
    body: { en: '💪 Right torso', fr: '💪 Torse droit' },
    baZhai: { en: 'Trials', fr: 'Épreuves' },
    grounding: { en: 'Place in society', fr: 'Place dans la société' },
    question: { en: 'What negative element needs to be eliminated?', fr: 'Quel négatif faut-il éliminer ?' },
    technology: { en: 'Video Games, Competition, Country, Posts', fr: 'Jeux vidéo, compétition, pays, publications' },
  },
  Hod: {
    energy: { en: 'Make Love', fr: 'Faire l’amour' },
    baGua: { en: '☵ Water 💧', fr: '☵ Eau 💧' },
    body: { en: '🦴 Pelvis', fr: '🦴 Bassin' },
    baZhai: { en: 'Charm', fr: 'Charme' },
    grounding: { en: 'Influence & Popularity', fr: 'Influence & Popularité' },
    question: { en: 'What positive element needs to be amplified?', fr: 'Quel positif faut-il amplifier ?' },
    technology: { en: 'Editing, Events, Bow, Playlists', fr: 'Montage, événements, arc, listes de lecture' },
  },
  Yesod: {
    energy: { en: 'Attraction', fr: 'Attraction' },
    baGua: { en: '☰ Heaven 🌈', fr: '☰ Ciel 🌈' },
    body: { en: '🦿 Right leg', fr: '🦿 Jambe droite' },
    baZhai: { en: 'Connection', fr: 'Connexion' },
    grounding: { en: 'Transmission & Inner fulfillment', fr: 'Transmission & Accomplissement intérieur' },
    question: { en: 'What solution should be put into practice?', fr: 'Quelle solution appliquer concrètement ?' },
    technology: { en: 'Music, Live, Study, Live Diffusion', fr: 'Musique, direct, étude, diffusion en direct' },
  },
  Malkuth: {
    energy: { en: 'Something', fr: 'Quelque chose' },
    baGua: { en: 'Earth 🌍', fr: 'Terre 🌍' },
    body: { en: 'Physical body / Feet', fr: 'Corps physique / Pieds' },
    baZhai: { en: 'Entire square', fr: 'Carré entier' },
    grounding: { en: 'Creation & Material achievement', fr: 'Création & Réalisation matérielle' },
    question: { en: 'What has actually been accomplished?', fr: "Qu'est-ce qui a été concrètement réalisé ?" },
    technology: { en: 'Voice, Country, The Creator, Videos', fr: 'Voix, pays, le Créateur, vidéos' },
  },
};

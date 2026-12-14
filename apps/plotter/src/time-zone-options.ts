import { resolveCivilTime } from '@jaycee/calendar';

const namedTimeZones = Intl.supportedValuesOf('timeZone');

const frenchNames: Record<string, string> = {
  Africa: 'Afrique', America: 'Amérique', Antarctica: 'Antarctique', Arctic: 'Arctique',
  Asia: 'Asie', Atlantic: 'Atlantique', Australia: 'Australie', Indian: 'Océan Indien',
  Pacific: 'Pacifique', US: 'États-Unis', Eastern: 'Est', Western: 'Ouest',
  London: 'Londres', Brussels: 'Bruxelles', Lisbon: 'Lisbonne', Vienna: 'Vienne',
  Moscow: 'Moscou', Warsaw: 'Varsovie', Athens: 'Athènes', Copenhagen: 'Copenhague',
  Bucharest: 'Bucarest', Kiev: 'Kyiv', Isle_of_Man: 'Île de Man', San_Marino: 'Saint-Marin',
  Andorra: 'Andorre', Malta: 'Malte', Tirane: 'Tirana', Guernsey: 'Guernesey',
  Cairo: 'Le Caire', Algiers: 'Alger', Juba: 'Djouba', Lome: 'Lomé', Mogadishu: 'Mogadiscio',
  El_Aaiun: 'Laâyoune', Ndjamena: 'N’Djamena', Sao_Tome: 'São Tomé', Asmera: 'Asmara',
  Singapore: 'Singapour', Beirut: 'Beyrouth', Jerusalem: 'Jérusalem', Baghdad: 'Bagdad',
  Dubai: 'Dubaï', Damascus: 'Damas', Tehran: 'Téhéran', Seoul: 'Séoul', Taipei: 'Taïpei',
  Manila: 'Manille', Riyadh: 'Riyad', Kabul: 'Kaboul', Bahrain: 'Bahreïn', Baku: 'Bakou',
  Kuwait: 'Koweït', Muscat: 'Mascate', Nicosia: 'Nicosie', Macau: 'Macao', Hebron: 'Hébron',
  Ulaanbaatar: 'Oulan-Bator', Yerevan: 'Erevan', Tashkent: 'Tachkent', Samarkand: 'Samarcande',
  Tbilisi: 'Tbilissi', Katmandu: 'Katmandou', Kathmandu: 'Katmandou', Bishkek: 'Bichkek',
  Dushanbe: 'Douchanbé', Ashgabat: 'Achgabat', Kamchatka: 'Kamtchatka', Yakutsk: 'Iakoutsk',
  Adelaide: 'Adélaïde', Mexico_City: 'Mexico', Havana: 'La Havane', Montreal: 'Montréal',
  St_Johns: 'Saint-Jean de Terre-Neuve', Reunion: 'La Réunion', Mauritius: 'Maurice',
  St_Barthelemy: 'Saint-Barthélemy', St_Lucia: 'Sainte-Lucie', St_Vincent: 'Saint-Vincent',
  St_Kitts: 'Saint-Christophe', St_Thomas: 'Saint-Thomas', Puerto_Rico: 'Porto Rico',
  Barbados: 'Barbade', Cayman: 'Îles Caïmans', Dominica: 'Dominique', Grenada: 'Grenade',
  Jamaica: 'Jamaïque', Santo_Domingo: 'Saint-Domingue', Sao_Paulo: 'São Paulo', Bogota: 'Bogotá',
  Bermuda: 'Bermudes', Faeroe: 'Îles Féroé', Faroe: 'Îles Féroé', St_Helena: 'Sainte-Hélène',
  Comoro: 'Comores', Mahe: 'Mahé', Noumea: 'Nouméa', Marquesas: 'Marquises', Palau: 'Palaos',
  Christmas: 'Île Christmas', Easter: 'Île de Pâques', Fiji: 'Fidji', Canary: 'Canaries',
  Madeira: 'Madère', Azores: 'Açores', Cape_Verde: 'Cap-Vert', South_Georgia: 'Géorgie du Sud',
};

function cityOption(id: string, language: 'en' | 'fr') {
  const [region, ...location] = id.split('/');
  const name = (part: string) => (language === 'fr' && frenchNames[part]) || part.replaceAll('_', ' ');
  const city = name(location.at(-1) ?? id);
  return { id, label: location.length ? `${city} · ${name(region)}` : city };
}

function offsetAtDate(localDateTime: string, timeZone: string) {
  try {
    const { utcOffset } = resolveCivilTime({ localDateTime, timeZone, disambiguation: 'earlier' });
    const [hours, minutes, seconds = 0] = utcOffset.slice(1).split(':').map(Number);
    const sign = utcOffset.startsWith('-') ? -1 : 1;
    return { label: `UTC${utcOffset}`, seconds: sign * (hours * 3600 + minutes * 60 + seconds) };
  } catch {
    return { label: 'Other time zones', seconds: Number.POSITIVE_INFINITY };
  }
}

function offsetGroup(offset: number): number {
  if (!Number.isFinite(offset)) return 2;
  return offset < 0 ? 1 : 0;
}

export function timeZoneGroups(localDateTime: string, localTimeZone: string, language: 'en' | 'fr' = 'en') {
  const ids = new Set([...namedTimeZones, localTimeZone]);
  ids.delete('UTC');
  const named = Array.from(ids, (id) => ({
    option: cityOption(id, language), offset: offsetAtDate(localDateTime, id),
  })).sort((first, second) =>
    offsetGroup(first.offset.seconds) - offsetGroup(second.offset.seconds)
    || first.offset.seconds - second.offset.seconds
    || first.option.label.localeCompare(second.option.label, language),
  );
  const groups = new Map<string, ReturnType<typeof cityOption>[]>([
    ['UTC+00:00', [{ id: 'UTC', label: 'UTC' }]],
  ]);
  for (const { option, offset } of named) {
    const group = groups.get(offset.label);
    if (group) group.push(option);
    else groups.set(offset.label, [option]);
  }
  return Array.from(groups, ([label, options]) => ({
    label: language === 'fr' && label === 'Other time zones' ? 'Autres fuseaux horaires' : label, options,
  }));
}

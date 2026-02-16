/**
 * System constants, enums, and lookup tables for Manacite.
 */

export const MANACITE = {};

/**
 * The set of core stats used in the system.
 */
MANACITE.stats = {
  str: "MANACITE.Stat.Str",
  vit: "MANACITE.Stat.Vit",
  agi: "MANACITE.Stat.Agi",
  dex: "MANACITE.Stat.Dex",
  int: "MANACITE.Stat.Int",
  spr: "MANACITE.Stat.Spr",
  cha: "MANACITE.Stat.Cha",
  luk: "MANACITE.Stat.Luk"
};

/**
 * Stat abbreviation labels.
 */
MANACITE.statAbbreviations = {
  str: "MANACITE.Stat.StrAbbr",
  vit: "MANACITE.Stat.VitAbbr",
  agi: "MANACITE.Stat.AgiAbbr",
  dex: "MANACITE.Stat.DexAbbr",
  int: "MANACITE.Stat.IntAbbr",
  spr: "MANACITE.Stat.SprAbbr",
  cha: "MANACITE.Stat.ChaAbbr",
  luk: "MANACITE.Stat.LukAbbr"
};

/**
 * Adventurer ranks and their stat caps.
 */
MANACITE.adventurerRanks = {
  F: { label: "F", statCap: 20 },
  E: { label: "E", statCap: 30 },
  D: { label: "D", statCap: 45 },
  C: { label: "C", statCap: 60 },
  B: { label: "B", statCap: 80 },
  A: { label: "A", statCap: 100 },
  S: { label: "S", statCap: Infinity }
};

/**
 * Ancestries available to player characters.
 */
MANACITE.ancestries = {
  human: "MANACITE.Ancestry.Human",
  slime: "MANACITE.Ancestry.Slime",
  ogre: "MANACITE.Ancestry.Ogre",
  manticore: "MANACITE.Ancestry.Manticore",
  kindred: "MANACITE.Ancestry.Kindred"
};

/**
 * Kindred beast subtypes.
 */
MANACITE.kindredSubtypes = {
  wolf: "MANACITE.Kindred.Wolf",
  cat: "MANACITE.Kindred.Cat",
  fox: "MANACITE.Kindred.Fox",
  rabbit: "MANACITE.Kindred.Rabbit",
  bird: "MANACITE.Kindred.Bird",
  bear: "MANACITE.Kindred.Bear"
};

/**
 * Monster ranks.
 */
MANACITE.monsterRanks = ["F", "E", "D", "C", "B", "A", "S"];

/**
 * Monster roles.
 */
MANACITE.monsterRoles = {
  brute: "MANACITE.Role.Brute",
  ambusher: "MANACITE.Role.Ambusher",
  caster: "MANACITE.Role.Caster",
  artillery: "MANACITE.Role.Artillery",
  support: "MANACITE.Role.Support",
  minion: "MANACITE.Role.Minion"
};

/**
 * Manacite ability types.
 */
MANACITE.abilityTypes = {
  art: "MANACITE.AbilityType.Art",
  magic: "MANACITE.AbilityType.Magic",
  passive: "MANACITE.AbilityType.Passive",
  reaction: "MANACITE.AbilityType.Reaction"
};

/**
 * Evasion types for skill targeting.
 */
MANACITE.evaTypes = {
  peva: "MANACITE.Eva.Physical",
  meva: "MANACITE.Eva.Magical",
  none: "MANACITE.Eva.None"
};

/**
 * Weapon types.
 */
MANACITE.weaponTypes = {
  "short-sword": "Short Sword",
  "dagger": "Dagger",
  "mace": "Mace",
  "knuckles": "Knuckles",
  "handaxe": "Handaxe",
  "greatsword": "Greatsword",
  "lance": "Lance",
  "quarterstaff": "Quarterstaff",
  "shortbow": "Shortbow",
  "longbow": "Longbow",
  "light-crossbow": "Light Crossbow",
  "sling": "Sling",
  "wooden-staff": "Wooden Staff",
  "tome": "Tome",
  "crystal-orb": "Crystal Orb",
  "talisman": "Talisman"
};

/**
 * Weapon handedness options.
 */
MANACITE.handedness = {
  "one-handed": "MANACITE.Handedness.OneHanded",
  "two-handed": "MANACITE.Handedness.TwoHanded"
};

/**
 * Weapon/armor proficiency categories.
 */
MANACITE.proficiencies = {
  swords: "Swords",
  daggers: "Daggers",
  maces: "Maces",
  fists: "Fists",
  greatswords: "Greatswords",
  lances: "Lances",
  bows: "Bows",
  crossbows: "Crossbows",
  staves: "Staves",
  tomes: "Tomes",
  orbs: "Orbs",
  shields: "Shields",
  "tower-shields": "Tower Shields",
  clothing: "Clothing",
  robes: "Robes",
  "light-armor": "Light Armor",
  "heavy-armor": "Heavy Armor",
  none: "None"
};

/**
 * Armor slot options.
 */
MANACITE.armorSlots = {
  body: "MANACITE.ArmorSlot.Body",
  head: "MANACITE.ArmorSlot.Head",
  shield: "MANACITE.ArmorSlot.Shield"
};

/**
 * Consumable effect types.
 */
MANACITE.consumableEffectTypes = {
  heal_hp: "MANACITE.Consumable.HealHP",
  heal_mp: "MANACITE.Consumable.HealMP",
  cure_status: "MANACITE.Consumable.CureStatus",
  escape: "MANACITE.Consumable.Escape",
  camping: "MANACITE.Consumable.Camping"
};

/**
 * Trait categories.
 */
MANACITE.traitCategories = {
  personality: "MANACITE.Trait.Personality",
  combat: "MANACITE.Trait.Combat",
  utility: "MANACITE.Trait.Utility"
};

/**
 * Resistance/weakness types for monsters.
 */
MANACITE.damageInteractions = {
  normal: "MANACITE.Damage.Normal",
  resist: "MANACITE.Damage.Resist",
  weak: "MANACITE.Damage.Weak",
  immune: "MANACITE.Damage.Immune",
  absorb: "MANACITE.Damage.Absorb"
};

/**
 * Damage/element categories for resistances.
 */
MANACITE.damageTypes = {
  physical: "MANACITE.DamageType.Physical",
  magical: "MANACITE.DamageType.Magical",
  fire: "MANACITE.DamageType.Fire",
  ice: "MANACITE.DamageType.Ice",
  lightning: "MANACITE.DamageType.Lightning",
  light: "MANACITE.DamageType.Light",
  dark: "MANACITE.DamageType.Dark"
};

/**
 * Monster sizes.
 */
MANACITE.monsterSizes = [0.5, 1, 2, 3, 4];

/**
 * Level-up XP thresholds. Level is determined by total XP earned.
 */
MANACITE.levelThresholds = {
  1: 0,
  2: 100,
  3: 300,
  4: 600,
  5: 1000,
  6: 1500,
  7: 2000,
  8: 2600,
  9: 3300,
  10: 4100
};

/**
 * Manacite rank-up XP costs.
 */
MANACITE.manaciteRankCosts = {
  2: 50,
  3: 100,
  4: 150,
  5: 200
};

/**
 * Difficulty modifiers for non-combat checks.
 */
MANACITE.difficultyModifiers = {
  easy: 20,
  standard: 0,
  hard: -20,
  veryHard: -40
};

/**
 * Status effects.
 */
MANACITE.statusEffects = {
  // Minor (fixed duration)
  blind: { label: "Blind", type: "minor", duration: 3 },
  slow: { label: "Slow", type: "minor", duration: 3 },
  silence: { label: "Silence", type: "minor", duration: 3 },
  weakness: { label: "Weakness", type: "minor", duration: 3 },
  regen: { label: "Regen", type: "minor", duration: 3 },
  haste: { label: "Haste", type: "minor", duration: 2 },
  // Major (permanent until cured)
  poison: { label: "Poison", type: "major", duration: Infinity },
  burn: { label: "Burn", type: "major", duration: Infinity },
  freeze: { label: "Freeze", type: "major", duration: Infinity },
  beguile: { label: "Beguile", type: "major", duration: Infinity },
  stun: { label: "Stun", type: "major", duration: 1 }
};

# CLAUDE.md — Manacite Foundry VTT System

## Project Overview

You are building a **Foundry VTT v13** game system for **Manacite**, an original d100 roll-under TTRPG. The complete game rules are in `docs/manacite_complete_rules_v02.docx` and `docs/manacite_expansion_v02a.docx` in this repo. This CLAUDE.md contains ALL mechanical data you need — every formula, every stat, every item, every ability. Always reference this file as your source of truth.

**Identity:** Anime/light novel aesthetic. Think Final Fantasy Tactics meets isekai adventure guild. The UI should feel like a JRPG character menu — clean, colorful, with stat bars and ability cards.

**Target:** Foundry VTT v13 stable (13.341+). Use ONLY v13-native APIs:
- `ApplicationV2` with `HandlebarsApplicationMixin` for all sheets
- `TypeDataModel` with `defineSchema()` for all data models
- NO `template.json` (deprecated)
- NO Application v1 classes
- NO jQuery (use native DOM or Foundry's built-in helpers)

---

## File Structure

```
systems/manacite/
├── system.json
├── manacite.mjs                     # Main entry, registers sheets/models/hooks
├── module/
│   ├── data-models/
│   │   ├── _module.mjs              # Re-exports all models
│   │   ├── actor-character.mjs      # Player character data model
│   │   ├── actor-monster.mjs        # Monster/NPC data model
│   │   ├── item-manacite.mjs        # Manacite ability data model
│   │   ├── item-weapon.mjs          # Weapon data model
│   │   ├── item-armor.mjs           # Armor (body + head + shield) data model
│   │   ├── item-accessory.mjs       # Accessory data model
│   │   ├── item-consumable.mjs      # Consumable item data model
│   │   └── item-trait.mjs           # Trait data model
│   ├── sheets/
│   │   ├── ManaciteActorSheet.mjs   # Character sheet (AppV2)
│   │   ├── ManaciteMonsterSheet.mjs # Monster sheet (AppV2)
│   │   └── ManaciteItemSheet.mjs    # Universal item sheet (AppV2)
│   ├── dice/
│   │   └── ManaciteRoll.mjs         # d100 roll-under engine + chat cards
│   ├── combat/
│   │   └── ManaciteCombat.mjs       # AGI-based initiative override
│   └── helpers/
│       ├── derived-stats.mjs        # All derived stat calculation functions
│       ├── config.mjs               # System constants, enums, lists
│       └── handlebars.mjs           # Handlebars helpers registration
├── templates/
│   ├── actor/
│   │   ├── character-sheet.hbs      # Main character sheet template
│   │   ├── partials/
│   │   │   ├── stats-panel.hbs
│   │   │   ├── derived-panel.hbs
│   │   │   ├── equipment-panel.hbs
│   │   │   ├── manacite-panel.hbs
│   │   │   ├── traits-panel.hbs
│   │   │   └── bio-panel.hbs
│   │   └── monster-sheet.hbs
│   ├── item/
│   │   ├── manacite-sheet.hbs
│   │   ├── weapon-sheet.hbs
│   │   ├── armor-sheet.hbs
│   │   ├── accessory-sheet.hbs
│   │   ├── consumable-sheet.hbs
│   │   └── trait-sheet.hbs
│   └── chat/
│       ├── skill-check.hbs          # Non-combat d100 result
│       ├── attack-roll.hbs          # Combat attack result
│       └── damage-roll.hbs          # Damage result card
├── css/
│   └── manacite.css
├── lang/
│   └── en.json
└── packs/
    ├── equipment.db                 # All weapons, armor, accessories, consumables
    ├── manacite.db                  # All job + monster Manacite
    ├── monsters.db                  # All bestiary actors
    └── traits.db                    # All traits
```

---

## system.json

```json
{
  "id": "manacite",
  "title": "Manacite",
  "description": "A d100 roll-under TTRPG with Manacite-driven progression.",
  "version": "0.2.0",
  "compatibility": {
    "minimum": "13",
    "verified": "13.341"
  },
  "authors": [
    {
      "name": "Manacite Dev Team"
    }
  ],
  "esmodules": ["manacite.mjs"],
  "styles": ["css/manacite.css"],
  "languages": [
    {
      "lang": "en",
      "name": "English",
      "path": "lang/en.json"
    }
  ],
  "documentTypes": {
    "Actor": {
      "character": {
        "htmlFields": ["system.biography"]
      },
      "monster": {
        "htmlFields": ["system.notes"]
      }
    },
    "Item": {
      "manacite": {},
      "weapon": {},
      "armor": {},
      "accessory": {},
      "consumable": {},
      "trait": {}
    }
  },
  "grid": {
    "type": 1,
    "distance": 1,
    "units": "sq"
  },
  "primaryTokenAttribute": "hp",
  "secondaryTokenAttribute": "mp"
}
```

---

## PHASE 1: Data Models & Derived Stats

This is the foundation. Build all data models and the derived stat calculator. The system should be installable in Foundry and allow creating actors/items with correct auto-calculated stats.

### Core Stats (8 stats)

Every character and monster has these 8 stats:

| Stat | Abbr | Role |
|------|------|------|
| Strength | str | Physical damage, carry capacity |
| Vitality | vit | HP pool, physical resilience |
| Agility | agi | Turn order, evasion, movement |
| Dexterity | dex | Physical hit rate, precision |
| Intelligence | int | Magical damage, knowledge |
| Spirit | spr | MP pool, magical resilience |
| Charm | cha | Social checks, certain skills |
| Luck | luk | Crit chance, loot drops |

### Derived Stat Formulas

ALL of these must auto-calculate whenever a base stat, equipment, or buff changes:

```
HP = vit × 5 + level × 2
MP = spr × 3 + int × 2
P.Hit = dex × 2 + luk + weaponAccuracy
M.Hit = int × 2 + luk + catalystAccuracy
P.EVA = agi × 2 + luk
M.EVA = spr + agi + luk
Crit Chance = luk × 1.5
P.ATK = str + weaponDamage
M.ATK = int + catalystDamage
P.DEF = vit + totalArmorPDef
M.DEF = spr + totalArmorMDef
Initiative = agi
Movement = 3 + floor(agi / 5)
```

Where:
- `weaponAccuracy` = accuracy value of equipped main-hand weapon (0 if none or catalyst)
- `catalystAccuracy` = accuracy value of equipped catalyst (0 if none)
- `weaponDamage` = damage value of equipped main-hand weapon (0 if none or catalyst)
- `catalystDamage` = damage value of equipped catalyst (0 if none)
- `totalArmorPDef` = sum of P.DEF from body armor + headgear + shield
- `totalArmorMDef` = sum of M.DEF from body armor + headgear + shield

### Character Data Model Schema

```javascript
// actor-character.mjs
class ManaciteCharacter extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      // ── Identity ──
      ancestry: new fields.StringField({ initial: "", choices: ANCESTRIES }),
      adventurerRank: new fields.StringField({ initial: "F", choices: ["F","E","D","C","B","A","S"] }),
      level: new fields.NumberField({ required: true, initial: 1, integer: true, min: 1 }),
      xp: new fields.SchemaField({
        total: new fields.NumberField({ initial: 0, integer: true, min: 0 }),
        spent: new fields.NumberField({ initial: 0, integer: true, min: 0 })
      }),

      // ── Core Stats ──
      stats: new fields.SchemaField({
        str: statSchema(),
        vit: statSchema(),
        agi: statSchema(),
        dex: statSchema(),
        int: statSchema(),
        spr: statSchema(),
        cha: statSchema(),
        luk: statSchema()
      }),

      // ── HP/MP (current values, max is derived) ──
      hp: new fields.SchemaField({
        value: new fields.NumberField({ initial: 0, integer: true }),
        // max calculated in prepareData
      }),
      mp: new fields.SchemaField({
        value: new fields.NumberField({ initial: 0, integer: true }),
        // max calculated in prepareData
      }),

      // ── Equipment Slots (store Item IDs) ──
      equipment: new fields.SchemaField({
        mainHand: new fields.StringField({ initial: "" }),
        offHand: new fields.StringField({ initial: "" }),
        head: new fields.StringField({ initial: "" }),
        body: new fields.StringField({ initial: "" }),
        accessory1: new fields.StringField({ initial: "" }),
        accessory2: new fields.StringField({ initial: "" })
      }),

      // ── Manacite Slots ──
      manaciteSlots: new fields.NumberField({ initial: 3, integer: true }),

      // ── Gold ──
      gold: new fields.NumberField({ initial: 200, integer: true, min: 0 }),

      // ── Biography ──
      biography: new fields.HTMLField({ initial: "" })
    };
  }
}

// Helper for each stat field
function statSchema() {
  const fields = foundry.data.fields;
  return new fields.SchemaField({
    base: new fields.NumberField({ initial: 5, integer: true, min: 1 }),
    mod: new fields.NumberField({ initial: 0, integer: true }),     // buffs/debuffs
    growth: new fields.NumberField({ initial: 10, integer: true, min: 10, max: 80 }) // growth rate %
  });
}
```

**IMPORTANT:** Derived stats should be calculated in the Actor's `prepareData()` method (or in `prepareDerivedData()`), not stored in the schema. They live on `this.system` as computed properties.

### Monster Data Model Schema

Monsters share the same 8-stat framework but add:
- `rank`: F/E/D/C/B/A/S (string)
- `role`: Brute/Ambusher/Caster/Artillery/Support/Minion (string)
- `size`: 0.5/1/2/3/4 (number)
- `xpReward`: number
- `resistances`: object with physical/magical/elemental entries (resist/weak/immune/absorb)
- `lootTable`: array of {rollMin, rollMax, tier, drop} objects
- `notes`: HTML field

Monsters do NOT have growth rates, equipment slots, or XP tracking. Their stats are flat values. But they DO have the same derived stat formulas — they use weapon-like stats built into their attacks.

### Item Data Model Schemas

#### Manacite
```
name: string
tags: array of strings (e.g., ["Squire", "Knight", "Physical", "Art"])
abilityType: "art" | "magic" | "passive" | "reaction"
target: string (e.g., "Single", "Burst 2", "Self")
range: string (e.g., "Melee", "Ranged 5", "Self")
governingStat: "str" | "vit" | "agi" | "dex" | "int" | "spr" | "cha" | "luk" | ""
evaType: "peva" | "meva" | "none"
mpCost: number (0 for passives)
skillRate: object { base: number, scaling: number } (e.g., base 40, scaling 5 = 40 + MR×5)
mr: number (1-5, current Manacite Rank)
mastered: boolean
isFixed: boolean (true = does not scale with MR)
effectText: string (description of what it does — displayed on sheet)
jobTags: array of strings (which jobs this counts toward)
```

#### Weapon
```
weaponType: string (e.g., "Short Sword", "Longbow")
handedness: "one-handed" | "two-handed"
accuracy: number
damage: number
range: string (e.g., "Melee", "Ranged 6")
proficiency: string (e.g., "Swords", "Bows", "None")
isCatalyst: boolean (true for staves, tomes, orbs)
price: number
notes: string
```

#### Armor
```
armorSlot: "body" | "head" | "shield"
pdef: number
mdef: number
proficiency: string
movementPenalty: number (0 or -1)
price: number
notes: string
```

#### Accessory
```
effect: string (description)
price: number
// Specific bonuses stored as active effects or modifier fields:
bonuses: object {
  patk: number, matk: number, pdef: number, mdef: number,
  hp: number, mp: number, movement: number, initiative: number,
  hitRate: number, luk: number
}
```

#### Consumable
```
effectType: string (e.g., "heal_hp", "heal_mp", "cure_status", "escape")
value: number (amount healed, etc.)
statusCured: string (e.g., "poison", "blind")
quantity: number
price: number
```

#### Trait
```
category: "personality" | "combat" | "utility"
effect: string (description of mechanical effect)
```

---

## PHASE 2: Character Sheet UI

Build the character sheet using ApplicationV2 + HandlebarsApplicationMixin. The sheet should have tabbed navigation:

**Tab 1 — Stats & Derived:** All 8 core stats with editable base values, modifier display, growth rate display. All derived stats auto-displayed. HP/MP bars with current/max.

**Tab 2 — Equipment:** 6 slots (Main Hand, Off Hand, Head, Body, Accessory 1, Accessory 2). Drag-and-drop from compendium or inventory. Show equipped item stats inline.

**Tab 3 — Manacite:** Grid of Manacite slots (3 + level/5). Each shows name, MR (1-5 pips), tags, MP cost, and effect text. Mastered abilities shown separately. MR up/down buttons that check XP availability.

**Tab 4 — Traits & Ancestry:** Ancestry selection with ability descriptions. Trait list with effect text.

**Tab 5 — Bio & Notes:** Free-text biography, character image, adventurer rank display.

### AppV2 Sheet Pattern for Foundry v13

```javascript
const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

class ManaciteActorSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["manacite", "sheet", "actor", "character"],
    position: { width: 720, height: 680 },
    window: { resizable: true },
    actions: {
      rollStat: ManaciteActorSheet.#rollStat,
      rollAttack: ManaciteActorSheet.#rollAttack,
      useSkill: ManaciteActorSheet.#useSkill,
      rankUpManacite: ManaciteActorSheet.#rankUpManacite,
      levelUp: ManaciteActorSheet.#levelUp
    },
    form: { submitOnChange: true }
  };

  static PARTS = {
    header: { template: "systems/manacite/templates/actor/partials/header.hbs" },
    tabs: { template: "systems/manacite/templates/actor/partials/tabs.hbs" },
    stats: { template: "systems/manacite/templates/actor/partials/stats-panel.hbs" },
    equipment: { template: "systems/manacite/templates/actor/partials/equipment-panel.hbs" },
    manacite: { template: "systems/manacite/templates/actor/partials/manacite-panel.hbs" },
    traits: { template: "systems/manacite/templates/actor/partials/traits-panel.hbs" },
    bio: { template: "systems/manacite/templates/actor/partials/bio-panel.hbs" }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    // Add system data, derived stats, equipped items, etc.
    return context;
  }

  // Action handlers as static methods with # prefix
  static async #rollStat(event, target) {
    // d100 roll-under check
  }
}
```

---

## PHASE 3: Dice Engine

### Non-Combat Resolution
```
Target Number = stat × 2 + difficultyModifier + traitBonuses + manaciteBonuses

Roll d100:
  00-05: Auto-Success (regardless of target)
  <= target: Success
  > target: Failure
  95-100: Auto-Fail (regardless of target)
```

Difficulty modifiers:
| Difficulty | Modifier |
|---|---|
| Easy | +20 |
| Standard | +0 |
| Hard | -20 |
| Very Hard | -40 |

### Combat Resolution (Single Roll)
```
Hit Target = P.Hit - Enemy P.EVA (physical) OR M.Hit - Enemy M.EVA (magical)
Skill Hit Target = Skill Rate + Governing Stat - Enemy EVA

Roll d100:
  <= Crit Chance: Critical Hit
  <= Hit Target (above crit): Normal Hit
  > Hit Target (below 95): Miss
  95-100: Auto-Miss (Fumble)
```

### Damage Formula
```
Damage = ATK + Skill Damage - DEF/2 (minimum 1)
Physical: P.ATK vs P.DEF
Magical: M.ATK vs M.DEF
Critical: final damage × 2
```

### Damage Interactions
- Resist: half damage
- Weakness: double damage
- Immunity: 0 damage
- Absorption: 0 damage, heal for what would have been dealt

### Opposed Checks
Both parties roll against own target. Margin = Target - Roll. Higher margin wins. Ties go to defender.

### Chat Card Display
Roll results should display in chat as styled cards showing:
- Roll value and target number
- Success/Fail/Crit/Fumble with color coding
- Damage dealt (if attack)
- Status effect application (if applicable)

---

## PHASE 4: Combat System

### Initiative
Override Foundry's default combat tracker. Initiative = AGI stat (highest goes first). No roll — it's a flat value.

```javascript
class ManaciteCombat extends Combat {
  _sortCombatants(a, b) {
    // Sort by AGI descending, then by LUK descending as tiebreaker
    const aAgi = a.actor?.system?.stats?.agi?.base ?? 0;
    const bAgi = b.actor?.system?.stats?.agi?.base ?? 0;
    if (aAgi !== bAgi) return bAgi - aAgi;
    const aLuk = a.actor?.system?.stats?.luk?.base ?? 0;
    const bLuk = b.actor?.system?.stats?.luk?.base ?? 0;
    return bLuk - aLuk;
  }
}
```

### Actions Per Turn
Each combatant gets 2 Actions per turn. Track this on the combatant. Actions: Attack, Skill, Defend, Item, Equip, Move. Same action may be taken twice.

### Status Effects
Implement as Active Effects on the actor. Each has:
- `type`: minor or major
- `duration`: turns remaining (minor = fixed, major = until cured, stun = 1 turn)
- `effect`: mechanical modifier

Minor statuses (fixed duration):
| Status | Effect | Duration |
|---|---|---|
| Blind | P.Hit halved | 3 turns |
| Slow | Initiative halved | 3 turns |
| Silence | Cannot use [Magic] skills | 3 turns |
| Weakness | P.DEF and M.DEF halved | 3 turns |
| Regen | Recover X HP at turn start | 3 turns |
| Haste | Double initiative | 2 turns |

Major statuses (permanent until cured):
| Status | Effect | Notes |
|---|---|---|
| Poison | Lose X HP at turn start | Cured by skill/item |
| Burn | Lose X HP/turn, -P.DEF | Cured by skill/item |
| Freeze | Lose 1 action per turn | Cured by skill/item |
| Beguile | Attack random target | Cured by skill/item |
| Stun | Lose next turn | Auto-clears after 1 turn |

---

## PHASE 5: Compendium Data

### Leveling Table
Level is determined by TOTAL XP earned (not spent). XP spending on Manacite/slots does NOT reduce level.

| Level | Total XP | Level | Total XP |
|---|---|---|---|
| 1 | 0 | 6 | 1,500 |
| 2 | 100 | 7 | 2,000 |
| 3 | 300 | 8 | 2,600 |
| 4 | 600 | 9 | 3,300 |
| 5 | 1,000 | 10 | 4,100 |

### Manacite Slot Progression
Max Slots = 3 + floor(level / 5). New slots can also be purchased for 300 XP.

| Level | Max Slots |
|---|---|
| 1-4 | 3 |
| 5-9 | 4 |
| 10-14 | 5 |
| 15-19 | 6 |
| 20-24 | 7 |
| 25-29 | 8 |

### Manacite Rank XP Costs
| Rank Up | XP Cost | Cumulative |
|---|---|---|
| MR 1→2 | 50 | 50 |
| MR 2→3 | 100 | 150 |
| MR 3→4 | 150 | 300 |
| MR 4→5 | 200 | 500 |

### Adventurer Rank Stat Caps
| Rank | Stat Cap | Approx Level |
|---|---|---|
| F | 20 | 1-5 |
| E | 30 | 6-10 |
| D | 45 | 11-20 |
| C | 60 | 21-30 |
| B | 80 | 31-40 |
| A | 100 | 41-50 |
| S | Uncapped | 51+ |

### Growth Rate Rules
- At level up, roll d100 per stat. Roll <= growth rate = +1 to that stat.
- Minimum growth per stat: 10%
- Maximum per stat at creation: 60%
- Increment size: 5%
- Base floor (8 stats × 10%): 80%
- Bonus pool at creation: 100%
- Total at creation: 180%
- Maximum after job mastery bonuses: 200%

### Character Creation Rules
- Base per stat: 5
- Point pool: 40 (distribute across 8 stats)
- Minimum per stat: 5 (the base)
- Maximum per stat at creation: 15
- Choose 2 Traits
- Choose Ancestry
- Fill 3 Manacite slots
- Starting gold: 200G

---

## COMPLETE EQUIPMENT DATA

### One-Handed Melee Weapons
| Name | Accuracy | Damage | Price | Proficiency | Notes |
|---|---|---|---|---|---|
| Short Sword | 30 | 8 | 80 | Swords | Balanced starter |
| Dagger | 40 | 5 | 50 | Daggers | Precise. Throwable (Ranged 3) |
| Mace | 25 | 9 | 75 | Maces | +2 dmg vs Heavy Armor |
| Knuckles | 35 | 6 | 40 | Fists | Unarmed enhancement |
| Handaxe | 25 | 7 | 45 | None | No proficiency. Throwable (Ranged 2) |

### Two-Handed Melee Weapons
| Name | Accuracy | Damage | Price | Proficiency | Notes |
|---|---|---|---|---|---|
| Greatsword | 20 | 14 | 120 | Greatswords | Two-handed |
| Lance | 25 | 12 | 110 | Lances | +3 Accuracy charging (Move + Attack) |
| Quarterstaff | 25 | 6 | 20 | None | Cheap. No proficiency |

### Ranged Weapons
| Name | Accuracy | Damage | Range | Price | Proficiency | Notes |
|---|---|---|---|---|---|---|
| Shortbow | 30 | 7 | Ranged 6 | 70 | Bows | Standard ranged |
| Longbow | 25 | 10 | Ranged 8 | 100 | Bows | Two-handed |
| Light Crossbow | 35 | 8 | Ranged 5 | 90 | Crossbows | Reload: 1 Action |
| Sling | 20 | 4 | Ranged 4 | 10 | None | Cheap |

### Catalysts (Magical Weapons)
| Name | Accuracy | Damage | Price | Proficiency | Notes |
|---|---|---|---|---|---|
| Wooden Staff | 25 | 4 | 60 | Staves | +3 M.ATK. Can melee (P.ATK, Damage 3) |
| Tome | 30 | 6 | 80 | Tomes | +2 M.Hit. Off-hand only |
| Crystal Orb | 20 | 8 | 100 | Orbs | Highest M.ATK catalyst |
| Talisman | 25 | 3 | 30 | None | Off-hand. No proficiency |

### Shields (Off-Hand)
| Name | P.DEF | M.DEF | Price | Proficiency | Notes |
|---|---|---|---|---|---|
| Buckler | 3 | 1 | 40 | None | No proficiency needed |
| Kite Shield | 5 | 2 | 80 | Shields | Standard |
| Tower Shield | 8 | 3 | 130 | Tower Shields | -1 Movement |

### Body Armor
| Name | P.DEF | M.DEF | Price | Proficiency | Notes |
|---|---|---|---|---|---|
| Traveler's Clothes | 0 | 0 | 15 | Clothing | No penalties |
| Mage's Robe | 1 | 4 | 70 | Robes | +2 MP |
| Padded Vest | 3 | 2 | 60 | Light Armor | Affordable |
| Leather Armor | 5 | 3 | 90 | Light Armor | Standard |
| Chain Shirt | 7 | 1 | 130 | Heavy Armor | -1 Movement |
| Plate Armor | 10 | 0 | 200 | Heavy Armor | -1 Movement |

### Headgear
| Name | Effect | Price | Notes |
|---|---|---|---|
| Cloth Hood | +1 M.DEF | 20 | No proficiency |
| Iron Helm | +2 P.DEF | 40 | Requires Heavy Armor proficiency |
| Circlet | +3 MP | 50 | No proficiency |
| Feathered Cap | +1 Initiative | 35 | Stylish |

### Accessories
| Name | Effect | Price |
|---|---|---|
| Iron Ring | +2 P.ATK | 50 |
| Mana Bead | +5 MP | 50 |
| Lucky Coin | +3 LUK for loot rolls only | 40 |
| Vitality Pendant | +5 HP | 50 |
| Swift Anklet | +1 Movement | 60 |
| Warding Charm | +2 M.DEF | 45 |
| Precision Lens | +5 ranged Hit Rate | 55 |
| Tough Gloves | +2 P.DEF | 40 |

### Consumables
| Name | Effect | Price |
|---|---|---|
| Potion | Restore 20 HP | 15 |
| Hi-Potion | Restore 50 HP | 40 |
| Ether | Restore 10 MP | 20 |
| Hi-Ether | Restore 25 MP | 50 |
| Antidote | Cure Poison | 10 |
| Eye Drops | Cure Blind | 10 |
| Smelling Salts | Cure Stun, Beguile | 15 |
| Thaw Herb | Cure Freeze | 10 |
| Smoke Bomb | Party flees (no loot) | 25 |
| Camping Kit | Required for Camp rest. 3 uses | 30 |

---

## COMPLETE ANCESTRY DATA

### Human
- **Jack of All Trades:** Start with 1 extra Trait (3 total at creation).
- **Grit:** Once per encounter, reroll a failed d100 check.

### Slime
- **Squishy:** Resist physical damage (half). Weakness to magic damage (double). Can squeeze through Size 0.5. Immune to Freeze.
- **Pull It Together:** Below 25% HP, spend 1 Action to reform. Recover 15% max HP and remove one Major status. Once per encounter.

### Ogre
- **Get Outta Here:** Melee attacks push Size 1 or smaller targets 1 square.
- **Built Different:** Reduce all physical damage by 2 (after DEF, minimum 1).

### Manticore
- **Nasty Sting:** Basic melee attacks gain Poison Condition 15%.
- **Take to the Skies:** Can fly. Movement doubled while airborne. Grounded by Stun or Lightning.

### Kindred
- **Beastblood:** Choose a beast subtype at creation. Gain its passive.
- **Unleashed:** Below 25% HP, once per encounter, gain +10 Hit/Skill Rates and +3 Movement for 3 turns.

Beast subtypes:
| Type | Passive |
|---|---|
| Wolf | Run With the Pack: +5 combat stats adjacent to ally. +10 night perception |
| Cat | Always Land on Your Feet: Once/day survive killing blow at 1 HP. +10 AGI checks |
| Fox | Sly as They Come: +10 CHA checks. Once/encounter force enemy Hit reroll |
| Rabbit | Zoom: +3 Movement. First turn Move + Attack costs 1 Action |
| Bird | Eagle Eye: Can fly. Movement doubled airborne. Grounded by Stun/Lightning. +10 elevated perception |
| Bear | Thick and Sturdy: +10 HP per level. Immune to Weakness status |

---

## COMPLETE TRAIT DATA

### Personality Traits
| Trait | Effect |
|---|---|
| Tsundere | +10 Hit Rate attacking enemy that damaged ally last turn |
| Edgelord | +5 P.ATK/M.ATK when no allies within 2 squares |
| Genki | +3 Initiative. Immune to first Beguile per encounter |
| Kuudere | +10 to resist status Condition Rates |
| Hothead | +15 Hit Rate on first attack each combat |
| Schemer | +10 to non-combat INT and CHA checks |
| Rival | Choose party member. Within 3 squares, both gain +3 derived combat stats |
| Protector | +5 P.DEF/M.DEF when adjacent to ally with lower HP% |
| Commander | Once/turn, 1 Action: ally within 3 gains +CHA/2 to next Hit/Skill Rate |
| Idol | CHA skills gain +5 Skill Rate. Non-combat CHA checks gain +15 |

### Combat Traits
| Trait | Effect |
|---|---|
| Brawler | Unarmed attacks use STR as Weapon Damage. No proficiency needed |
| Dual Wielder | Two one-handed weapons: second Attack action uses half weapon damage |
| Heavy Hitter | Crit damage ×2.5 instead of ×2 |
| Quick Draw | +5 Initiative. First attack ignores proficiency penalty |
| Iron Will | Major status effects expire after 5 turns if not cured |
| Mana Surge | Once/encounter, reduce a skill MP cost by half (round down) |
| Reflexive | When missed by attack, +10 Hit Rate on next action |

### Utility Traits
| Trait | Effect |
|---|---|
| Lucky Star | +10 LUK for loot tier rolls |
| Haggler | Shop prices -15%. Sell prices +10% |
| Survivalist | Field Rest: 35%. Camp: 60%. Reduced encounter chance camping |
| Polyglot | Communicate with any intelligent creature. +15 CHA unfamiliar cultures. Negotiate E-Rank or lower monsters |
| Night Owl | No darkness penalties. +10 Hit/Skill Rate vs Blinded targets |
| Treasure Nose | GM reveals if area has hidden items. +10 LUK searching |
| Fast Learner | Basic job Manacite rank-up costs -10% |

---

## COMPLETE JOB MANACITE DATA

Every Manacite ability in the system. Format: Name | Tags | Type | Target | Range | Stat | MP | Effect

### SQUIRE [Basic]
Mastery Growth: +5% STR, +5% VIT
Proficiency: Swords, Shields, Heavy Armor

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Brave Strike | [Squire][Physical][Art] | Art | Single | Melee | STR | 4 | P.ATK + (MR×3) damage |
| Hold the Line | [Squire][Knight][Physical][Art] | Art | Self | Self | VIT | 5 | Reduce incoming dmg by (VIT/2 + MR×2). Cannot move |
| Rally | [Squire][Physical][Art] | Art | Burst 2 | Self | CHA | 6 | Allies recover (MR×3) MP, gain +(MR×2) next Hit/Skill Rate |
| Desperate Lunge | [Squire][Warrior][Physical][Art] | Art | Single | Melee | STR | 7 | Move 2 sq, P.ATK + (MR×5) dmg. Self takes 10% max HP recoil |
| Stand Tall | [Squire][Knight][Physical][React] | Reaction | Single | Ranged 2 | VIT | 5 | Take hit for ally, dmg -(MR×3). If 0, gain +(MR×2) P.ATK |

### MAGE [Basic]
Mastery Growth: +5% INT, +5% SPR
Proficiency: Staves, Tomes, Clothing

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Fire | [Mage][Magic][Offensive][Fire] | Magic | Single | Ranged 5 | INT | 4 | M.ATK + (MR×3) fire damage |
| Frost | [Mage][Magic][Offensive][Ice] | Magic | Single | Ranged 5 | INT | 4 | M.ATK + (MR×3) ice dmg. Freeze 15% |
| Spark | [Mage][Magic][Offensive][Lightning] | Magic | Single | Ranged 5 | INT | 4 | M.ATK + (MR×3) lightning dmg. Stun 10% |
| Mana Shell | [Mage][Sage][Magic][Defensive] | Magic | Self | Self | SPR | 4 | +(MR×3) M.DEF, 3 turns |
| Full Chant | [Mage][Sage][Fixed][Passive] | Passive | — | — | INT | — | Enables Full Chant on all [Magic] skills |

### PRIEST [Basic]
Mastery Growth: +5% SPR, +5% CHA
Proficiency: Staves, Maces, Clothing, Light Armor

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Heal | [Priest][Magic][Restorative] | Magic | Single | Ranged 4 | SPR | 4 | Restore (SPR + MR×4) HP |
| Cleanse | [Priest][Magic][Restorative] | Magic | Single | Ranged 4 | SPR | 5 | Remove 1 status. If Major, also restore (MR×3) HP |
| Blessed Light | [Priest][Magic][Offensive][Light] | Magic | Single | Ranged 5 | INT | 5 | M.ATK + (MR×3) light dmg. Undead: double Skill Dmg |
| Sanctuary | [Priest][Oracle][Magic][Defensive] | Magic | Single | Ranged 3 | SPR | 6 | +(MR×3) P.DEF and M.DEF, 2 turns |
| Devotion | [Priest][Oracle][Fixed][Passive] | Passive | — | — | CHA | — | Healing on targets below 25% HP +50% effectiveness |

### THIEF [Basic]
Mastery Growth: +5% AGI, +5% DEX
Proficiency: Daggers, Short Swords, Light Armor

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Cheap Shot | [Thief][Physical][Art] | Art | Single | Melee | DEX | 3 | P.ATK + (MR×3). Double Skill Dmg if target has status |
| Pilfer | [Thief][Art] | Art | Single | Melee | LUK | 3 | Steal consumable. d100 vs LUK×2 + (MR×5). Fails 95-100 |
| Smoke Screen | [Thief][Assassin][Physical][Art] | Art | Burst 2 | Self | AGI | 5 | Allies +(MR×5) P.EVA/M.EVA 2 turns. Enemies Blind 30% |
| Shadowstep | [Thief][Assassin][Physical][Art] | Art | Self | Self | AGI | 4 | Teleport (MR+2) sq. Next attack +15 Hit Rate |
| Poison Edge | [Thief][Physical][Passive] | Passive | — | — | LUK | — | Basic melee attacks gain Poison (MR×5)% |

### ARCHER [Basic]
Mastery Growth: +5% DEX, +5% LUK
Proficiency: Bows, Crossbows, Light Armor

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Steady Shot | [Archer][Physical][Art] | Art | Single | Ranged 6 | DEX | 4 | P.ATK + (MR×3) dmg. +10 Hit Rate |
| Pin Down | [Archer][Physical][Art] | Art | Single | Ranged 6 | DEX | 5 | P.ATK + (MR×2) dmg. Slow 25+(MR×5)% |
| Trap | [Archer][Hunter][Physical][Art] | Art | Single sq | Ranged 4 | DEX | 5 | Enemy entering takes (MR×4) dmg. Slow 30% |
| Piercing Shot | [Archer][Hunter][Physical][Art] | Art | Line 5 | Self | DEX | 7 | P.ATK + (MR×4) all in line. Ignores half P.DEF |
| Keen Eye | [Archer][Physical][Passive] | Passive | — | — | DEX | — | +(MR×2) ranged Hit Rate. Reveal hidden in (MR+3) sq |

### PUGILIST [Basic]
Mastery Growth: +5% STR, +5% AGI
Proficiency: Fists, Knuckles, Light Armor

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Palm Strike | [Pugilist][Physical][Art] | Art | Single | Melee | STR | 4 | P.ATK + (MR×3) dmg. Push target 1 sq |
| Flurry | [Pugilist][Physical][Art] | Art | Single | Melee | AGI | 6 | One roll, 3 hits for (P.ATK/2 + MR×2) each |
| Ki Pulse | [Pugilist][Physical][Art] | Art | Self | Self | SPR | 5 | Restore (SPR + MR×4) HP. Remove one Minor status |
| Counter Strike | [Pugilist][Brawler][Physical][React] | Reaction | Single | Melee | AGI | 4 | When attacked melee, counter P.ATK + (MR×2) |
| Iron Body | [Pugilist][Brawler][Physical][Passive] | Passive | — | — | VIT | — | +(MR×2) P.DEF no Heavy Armor. Unarmed +(MR) dmg |

### KNIGHT [Advanced] — Requires Master Squire
Mastery Growth: +5% STR, +5% VIT, +5% CHA
Proficiency: Greatswords, Lances, Tower Shields, Heavy Armor
Bridge: Hold the Line [Squire][Knight], Stand Tall [Squire][Knight]

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Fortress | [Knight][Physical][Art] | Art | Burst 1 | Self | VIT | 8 | Allies +(MR×3) P.DEF/M.DEF 2 turns. User immobile 2 turns |
| Judgement Slash | [Knight][Physical][Art] | Art | Single | Melee | STR | 7 | P.ATK + (MR×5). Triple Skill Dmg if target hit ally last turn |
| Iron Oath | [Knight][Physical][Passive] | Passive | — | — | VIT | — | Below 50% HP: +(MR×3) P.DEF, +(MR×2) P.ATK |

### SAGE [Advanced] — Requires Master Mage
Mastery Growth: +5% INT, +5% SPR, +5% LUK
Proficiency: Tomes, Orbs, Robes
Bridge: Mana Shell [Mage][Sage], Full Chant [Mage][Sage]

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Analyze | [Sage][Magic] | Magic | Single | Ranged 6 | INT | 3 | Ask GM (MR) questions about target. Target takes +(MR) extra dmg 3 turns |
| Amplify | [Sage][Magic][Art] | Art | Single | Ranged 4 | INT | 6 | Ally next [Magic] deals +(MR×5) dmg, +10 Skill Rate |
| Exploit | [Sage][Magic] | Magic | Single | Ranged 6 | INT | 7 | M.ATK + (MR×4). If Analyzed: double Skill Dmg, element = weakness |

### ORACLE [Advanced] — Requires Master Priest
Mastery Growth: +5% SPR, +5% CHA, +5% LUK
Proficiency: Staves, Orbs, Clothing, Light Armor
Bridge: Sanctuary [Priest][Oracle], Devotion [Priest][Oracle]

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Foresight | [Oracle][Magic][Defensive] | Magic | Single | Ranged 5 | SPR | 6 | Foresight (MR) turns. First attack auto-miss. Others -(MR×5) Hit Rate |
| Divine Pulse | [Oracle][Magic][Restorative] | Magic | Burst 3 | Self | CHA | 10 | Allies recover (SPR/2 + MR×3) HP. Remove 1 Minor status each |
| Prophecy | [Oracle][Magic][Art] | Magic | Single | Ranged 6 | LUK | 5 | Reveal next enemy action on ally. Ally gains +(MR×5) P.EVA/M.EVA vs it |

### ASSASSIN [Advanced] — Requires Master Thief
Mastery Growth: +5% AGI, +5% DEX, +5% LUK
Proficiency: Daggers, Short Swords, Katanas, Light Armor
Bridge: Smoke Screen [Thief][Assassin], Shadowstep [Thief][Assassin]

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Death Mark | [Assassin][Physical][Art] | Art | Single | Melee | DEX | 5 | P.ATK + (MR×2). Marked (MR) turns. Your attacks vs Marked +(MR×3) Crit |
| Execute | [Assassin][Physical][Art] | Art | Single | Melee | DEX | 8 | P.ATK + (MR×6). Below 25% HP: triple Skill Dmg |
| Vanish | [Assassin][Physical][Art] | Art | Self | Self | AGI | 6 | Invisible (MR) turns. From stealth: +(MR×5) Hit Rate, auto-crit |

### HUNTER [Advanced] — Requires Master Archer
Mastery Growth: +5% DEX, +5% LUK, +5% INT
Proficiency: Bows, Crossbows, Daggers, Light Armor
Bridge: Trap [Archer][Hunter], Piercing Shot [Archer][Hunter]

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Quarry | [Hunter][Physical][Art] | Art | Single | Ranged 8 | INT | 4 | Quarry (MR) turns. +(MR×3) dmg, +(MR×2) Hit Rate vs Quarry |
| Snare | [Hunter][Physical][Art] | Art | Single sq | Ranged 5 | DEX | 6 | Enemy immobilized (MR) turns. (MR×3) dmg/turn while snared |
| Instinct | [Hunter][Physical][Passive] | Passive | — | — | LUK | — | +(MR) Init. No surprise. Traps invisible to low INT enemies |

### BRAWLER [Advanced] — Requires Master Pugilist
Mastery Growth: +5% STR, +5% AGI, +5% VIT
Proficiency: Fists, Knuckles, Light Armor, Clothing
Bridge: Counter Strike [Pugilist][Brawler], Iron Body [Pugilist][Brawler]

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Haymaker | [Brawler][Physical][Art] | Art | Single | Melee | STR | 7 | P.ATK + (MR×6). If KO, gain 1 free Action |
| Momentum | [Brawler][Physical][Passive] | Passive | — | — | AGI | — | Consecutive melee hits same target +(MR×2) dmg. Miss resets |
| Overdrive | [Brawler][Physical][Art] | Art | Self | Self | VIT | 10 | (MR) turns: +(MR×3) P.ATK, +(MR×2) AGI, basics hit twice. 3% HP drain/turn |

### WARRIOR [Advanced] — Requires Master Squire
Mastery Growth: +5% STR, +5% AGI, +5% VIT
Proficiency: Greatswords, Axes, Heavy Armor, Light Armor
Bridge: Brave Strike gets [Warrior] tag. Desperate Lunge already [Squire][Warrior].

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Reckless Swing | [Warrior][Physical][Art] | Art | Single | Melee | STR | 6 | P.ATK + (MR×5) damage. Self takes -5 P.DEF until next turn |
| Bloodlust | [Warrior][Physical][Passive] | Passive | — | — | STR | — | On KO enemy: recover (MR×3) HP, gain +(MR×2) P.ATK 2 turns |
| Berserker's Roar | [Warrior][Physical][Art] | Art | Self | Self | VIT | 8 | (MR) turns: +(MR×4) P.ATK, -(MR×2) P.DEF. Basics hit all adjacent |

### ELEMENTALIST [Advanced] — Requires Master Mage
Mastery Growth: +5% INT, +5% DEX, +5% AGI
Proficiency: Staves, Orbs, Tomes, Clothing
Bridge: Fire and Frost get [Elementalist] tag.

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Convergence | [Elementalist][Magic][Offensive] | Magic | Burst 2 | Ranged 6 | INT | 10 | M.ATK + (MR×4). Choose element. Creates Hazard (MR) turns, (MR×2) dmg on entry |
| Elemental Shift | [Elementalist][Magic][Art] | Art | Self | Self | INT | 4 | (MR+1) turns: all [Offensive][Magic] gain chosen element. +5 Skill Rate |
| Chain Reaction | [Elementalist][Magic][Passive] | Passive | — | — | INT | — | On weakness hit: (MR×10)% arc to 1 adjacent enemy for half dmg |

### TEMPLAR [Advanced] — Requires Master Priest
Mastery Growth: +5% STR, +5% SPR, +5% VIT
Proficiency: Swords, Maces, Shields, Heavy Armor
Bridge: Blessed Light and Heal get [Templar] tag.

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Holy Smite | [Templar][Physical][Art][Light] | Art | Single | Melee | STR | 7 | P.ATK + SPR/2 + (MR×4) light dmg. Undead: double Skill Dmg |
| Consecrate | [Templar][Magic][Defensive][Light] | Magic | Burst 2 | Self | SPR | 8 | (MR+1) turns: allies regen (MR×2) HP/turn. Undead take (MR×2) dmg/turn |
| Bulwark of Faith | [Templar][Magic][React] | Reaction | Self | Self | SPR | 5 | When ally within 2 sq takes lethal dmg, reduce by (SPR + MR×3). Once/encounter |

### TRICKSTER [Advanced] — Requires Master Thief
Mastery Growth: +5% CHA, +5% AGI, +5% LUK
Proficiency: Daggers, Short Swords, Light Armor, Clothing
Bridge: Cheap Shot and Pilfer get [Trickster] tag.

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Bamboozle | [Trickster][Art] | Art | Single | Ranged 4 | CHA | 5 | No dmg. Target next action random target. Beguile (25 + MR×5)% vs M.EVA |
| Copycat | [Trickster][Art][React] | Reaction | Self | Self | LUK | 6 | Enemy uses Art/Magic: (MR×10 + 10)% copy at half effect. Once/encounter |
| Lucky Break | [Trickster][Passive] | Passive | — | — | LUK | — | Auto-miss narrowed to 98-100. +(MR×2) all Condition Rates |

### SHARPSHOOTER [Advanced] — Requires Master Archer
Mastery Growth: +5% DEX, +5% AGI, +5% INT
Proficiency: Bows, Crossbows, Light Armor
Bridge: Steady Shot and Pin Down get [Sharpshooter] tag.

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Headshot | [Sharpshooter][Physical][Art] | Art | Single | Ranged 8 | DEX | 8 | P.ATK + (MR×5). If roll ≤ Crit: Stun 50% |
| Overwatch | [Sharpshooter][Physical][React] | Reaction | Single | Ranged 8 | DEX | 5 | Designate 3×3 zone. First enemy entering: P.ATK + (MR×3). Until triggered/next turn |
| Dead Eye | [Sharpshooter][Physical][Passive] | Passive | — | — | DEX | — | Ranged ignores (MR×2) P.DEF. No max range penalty |

### MONK [Advanced] — Requires Master Pugilist
Mastery Growth: +5% SPR, +5% AGI, +5% DEX
Proficiency: Fists, Knuckles, Clothing
Bridge: Ki Pulse and Palm Strike get [Monk] tag.

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Pressure Point | [Monk][Physical][Art] | Art | Single | Melee | DEX | 5 | P.ATK + (MR×3). Ignores P.DEF. Silence 20% or Slow 20% (choose) |
| Inner Peace | [Monk][Magic][Defensive] | Magic | Self | Self | SPR | 6 | (MR+1) turns: regen (MR×2) HP/turn. Immune Beguile. +(MR×2) M.EVA |
| Enlightenment | [Monk][Passive] | Passive | — | — | SPR | — | With Clothing: +(MR×2) P.EVA, +(MR×2) M.EVA. Unarmed uses DEX for dmg |

### DARK KNIGHT [Hybrid] — Requires Master Knight AND Master Mage
Mastery Growth: +5% STR, +5% INT, +5% VIT

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Abyssal Blade | [Dark Knight][Knight][Mage][Physical][Art][Magic] | Art | Single | Melee | STR or INT (higher) | 6 | P.ATK + M.ATK/2 + (MR×4). Dark element. Costs 10% max HP |
| Darkside | [Dark Knight][Knight][Mage][Physical][Art] | Art | Burst 2 | Self | STR | 10 | P.ATK + INT/2 + (MR×5) to all enemies. Costs 15% max HP. Weakness 25% |
| Sanguine Armor | [Dark Knight][Knight][Mage][Passive] | Passive | — | — | VIT | — | HP costs reduced (MR×2)%. DK skill damage heals (MR×5)% dealt |
| Soul Eater | [Dark Knight][React] | Reaction | Self | Self | INT | 5 | On KO enemy: recover (MR×5)% max HP and (MR×3) MP. Once/round |
| Night Sword | [Dark Knight][Knight][Mage][Physical][Art][Magic] | Art | Single | Melee | STR | 8 | P.ATK + (MR×4). Drain: recover HP = damage dealt (before DEF). Costs 5% max HP |

### DANCER [Hybrid] — Requires Master Assassin AND Master Brawler
Mastery Growth: +5% AGI, +5% CHA, +5% DEX

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Blade Dance | [Dancer][Assassin][Brawler][Physical][Art] | Art | Self | Self | AGI | 7 | Move full. Each enemy passed: P.ATK + (MR×2). Each ally passed: +(MR×2) Hit Rate. No reactions |
| War Dance | [Dancer][Art] | Art | Burst 2 | Self | CHA | 8 | (MR+1) turns: allies +(MR×2) P.ATK, +(MR×2) Init. Enemies -(MR×2) Hit Rate |
| Encore | [Dancer][React] | Reaction | Single | Ranged 3 | CHA | 5 | Ally uses Art/Magic: repeat at half effect. Once/encounter |
| Pirouette | [Dancer][Assassin][Brawler][Passive] | Passive | — | — | AGI | — | After Move: +(MR×3) P.EVA until next turn. Difficult Terrain costs 1 |
| Captivating Step | [Dancer][Art] | Art | Single | Melee | CHA | 5 | Auto-Beguile 1 turn. Only if target INT ≤ CHA. Once/encounter/target |

### WAR PRIEST [Hybrid] — Requires Master Warrior AND Master Oracle
Mastery Growth: +5% STR, +5% SPR, +5% CHA

| Name | Tags | Type | Target | Range | Stat | MP | Effect |
|---|---|---|---|---|---|---|---|
| Smite and Mend | [War Priest][Warrior][Oracle][Physical][Art][Light] | Art | Single | Melee | STR | 7 | P.ATK + (MR×4) light. Lowest HP ally within 4 sq recovers (MR×3) HP |
| Battle Hymn | [War Priest][Oracle][Magic][Restorative] | Magic | Burst 3 | Self | CHA | 10 | (MR) turns: allies regen (MR×2) HP/turn. Melee deals +(MR×2) light dmg |
| Divine Wrath | [War Priest][Warrior][Oracle][Physical][Art][Light] | Art | Burst 1 | Self | STR | 12 | P.ATK + SPR/2 + (MR×5) light to enemies. Allies heal (SPR/2 + MR×2) HP. Once/encounter |
| Zealot's Vigor | [War Priest][Passive] | Passive | — | — | SPR | — | Melee damage: recover (MR) HP/hit. Below 50%: self healing +25% |
| Martyr's Shield | [War Priest][Oracle][React] | Reaction | Single | Ranged 3 | VIT | 6 | Prevent ally death, restore to (MR×5) HP. Transfer dmg to self (reduced by P.DEF). Once/encounter |

---

## COMPLETE MONSTER DATA

Format for each: Name, Rank, Role, Level, Size, XP, Stats (STR/VIT/AGI/DEX/INT/SPR/CHA/LUK), Derived (HP/MP/P.Hit/M.Hit/P.EVA/M.EVA/P.ATK/M.ATK/P.DEF/M.DEF/Init/Move), Resistances, Abilities, Loot

### F-Rank (25 XP each)

**Green Slime** — F-Rank Minion — Lv1 — Size 1
Stats: 3/6/3/2/2/4/1/2
Derived: HP 32, MP 16, P.Hit 6, M.Hit 6, P.EVA 8, M.EVA 9, P.ATK 6, M.ATK 2, P.DEF 6, M.DEF 4, Init 3, Move 3
Resist: Physical (half). Weak: Magic (double). Immune: Freeze, Poison.
Abilities: Slam (basic melee), Acid Splash [Art] (Ranged 3, 4+(MR×2) magic dmg ignores M.DEF/2, 4 MP), Split [Passive] (at 50% HP splits into 2 Mini Slimes half stats 10 HP 0 XP, once/encounter)
Loot: 01-05 Rare=Acid Splash Manacite, ≤LUK×2 Uncommon=Slime Gel 15G, >LUK×2 Common=Slime Residue 5G, 95-100=Nothing

**Goblin Scout** — F-Rank Ambusher — Lv2 — Size 1
Stats: 5/5/8/7/3/3/2/5
Derived: HP 29, MP 13, P.Hit 24, M.Hit 11, P.EVA 21, M.EVA 16, P.ATK 10, M.ATK 3, P.DEF 8, M.DEF 6, Init 8, Move 4
Abilities: Dagger Stab (basic melee), Dirty Trick [Art] (Melee, P.ATK+(MR×2), Blind 20%, 3 MP), Scurry [Passive] (after hit, 50% shift 1 sq)
Loot: 01-05 Rare=Dirty Trick Manacite, ≤LUK×2 Uncommon=Goblin Dagger 20G, >LUK×2 Common=Tattered Cloth 3G, 95-100=Nothing

**Skeleton** — F-Rank Brute — Lv2 — Size 1
Stats: 7/6/4/5/2/2/1/3
Derived: HP 34, MP 10, P.Hit 18, M.Hit 7, P.EVA 11, M.EVA 9, P.ATK 15, M.ATK 2, P.DEF 9, M.DEF 5, Init 4, Move 3
Resist: Physical (half). Weak: Light (double), Fire (double). Immune: Poison, Beguile.
Abilities: Bone Slash (basic melee), Rattling Charge [Art] (Move 2 + melee, P.ATK+(MR×3), 4 MP), Undead [Passive] (Immune Poison/Beguile, Weak Light/Fire)
Loot: 01-05 Rare=Rattling Charge Manacite, ≤LUK×2 Uncommon=Bone Sword 15G + Bone Fragment 10G, >LUK×2 Common=Old Bones 3G, 95-100=Nothing

**Dire Rat** — F-Rank Minion — Lv1 — Size 0.5
Stats: 3/3/9/6/1/2/1/4
Derived: HP 17, MP 8, P.Hit 20, M.Hit 6, P.EVA 22, M.EVA 15, P.ATK 6, M.ATK 1, P.DEF 3, M.DEF 2, Init 9, Move 4
Abilities: Bite (basic melee, Poison 10%), Swarm Tactics [Passive] (+3 Hit Rate per adjacent allied Dire Rat, max +9)
Loot: 01-05 Rare=Swarm Tactics Manacite, ≤LUK×2 Uncommon=Rat Fang 8G, >LUK×2 Common=Rat Pelt 2G, 95-100=Nothing

**Will-o-Wisp** — F-Rank Caster — Lv2 — Size 0.5
Stats: 1/3/7/3/8/6/3/5
Derived: HP 19, MP 34, P.Hit 5, M.Hit 21, P.EVA 19, M.EVA 18, P.ATK 1, M.ATK 13, P.DEF 3, M.DEF 6, Init 7, Move 4
Resist: Magic (half). Weak: Physical (double). Immune: Blind. Can fly.
Abilities: Flicker [Art] (Ranged 4, M.ATK+(MR×2) fire, 3 MP), Bewildering Light [Art] (Burst 1 Ranged 3, Beguile 20%, 5 MP), Incorporeal [Passive] (Flying, Resist magic, Weak physical)
Loot: 01-05 Rare=Bewildering Light Manacite, ≤LUK×2 Uncommon=Spirit Essence 20G, >LUK×2 Common=Fading Ember 5G, 95-100=Nothing

**Giant Spider** — F-Rank Ambusher — Lv2 — Size 2
Stats: 6/5/7/8/2/3/1/4
Derived: HP 29, MP 13, P.Hit 24, M.Hit 8, P.EVA 18, M.EVA 14, P.ATK 11, M.ATK 2, P.DEF 7, M.DEF 5, Init 7, Move 4
Weak: Fire (double).
Abilities: Fangs (basic melee, Poison 15%), Web Shot [Art] (Ranged 4, no dmg, Slow 40%, 4 MP), Ambush Predator [Passive] (first attack +15 Hit Rate)
Loot: 01-05 Rare=Web Shot Manacite, ≤LUK×2 Uncommon=Spider Silk 15G + Venom Sac 12G, >LUK×2 Common=Chitin Shard 4G, 95-100=Nothing

**Mushroom Sprite** — F-Rank Support — Lv1 — Size 0.5
Stats: 2/4/5/3/5/7/4/3
Derived: HP 22, MP 31, P.Hit 9, M.Hit 13, P.EVA 13, M.EVA 15, P.ATK 2, M.ATK 8, P.DEF 4, M.DEF 7, Init 5, Move 4
Resist: Ice (half). Weak: Fire (double). Immune: Poison.
Abilities: Spore Puff (basic ranged 3, M.ATK), Healing Spore [Magic] (Ranged 3, restore 8+(MR×3) HP, 4 MP), Sleep Dust [Art] (Burst 1 Ranged 2, Stun 25%, 5 MP)
Loot: 01-05 Rare=Healing Spore Manacite, ≤LUK×2 Uncommon=Glowing Mushroom Cap 12G, >LUK×2 Common=Dried Mushroom 3G, 95-100=Nothing

### E-Rank (50 XP each)

**Hobgoblin Warrior** — E-Rank Brute — Lv4 — Size 1
Stats: 10/9/6/7/4/4/3/4
Derived: HP 53, MP 20, P.Hit 22, M.Hit 12, P.EVA 16, M.EVA 14, P.ATK 18, M.ATK 4, P.DEF 14, M.DEF 9, Init 6, Move 4
Abilities: Heavy Slash (basic melee), War Cry [Art] (Burst 2, allied Hobgoblins +5 P.ATK 2 turns, 5 MP), Overpower [Art] (Melee, P.ATK+(MR×4), push 2 sq, 6 MP), Pack Leader [Passive] (allied Goblins within 3 sq +5 Hit Rate)
Loot: 01-05 Rare=Overpower Manacite, ≤LUK×2 Uncommon=Hobgoblin Blade 30G + Chain Fragment 15G, >LUK×2 Common=Tattered Armor Scrap 8G, 95-100=Nothing

**Dire Wolf** — E-Rank Ambusher — Lv4 — Size 2
Stats: 9/8/10/8/3/4/2/5
Derived: HP 48, MP 18, P.Hit 25, M.Hit 11, P.EVA 25, M.EVA 19, P.ATK 16, M.ATK 3, P.DEF 10, M.DEF 6, Init 10, Move 5
Abilities: Bite (basic melee), Pounce [Art] (Move 3 + melee, P.ATK+(MR×3), Slow 30%, 5 MP), Howl [Art] (Burst 3, allied wolves +3 P.ATK +2 Init 2 turns, 4 MP), Pack Hunter [Passive] (+5 Hit Rate per adjacent ally attacking same target)
Loot: 01-05 Rare=Pounce Manacite, ≤LUK×2 Uncommon=Dire Wolf Pelt 25G + Wolf Fang 15G, >LUK×2 Common=Coarse Fur 8G, 95-100=Nothing

**Stone Golem** — E-Rank Brute — Lv5 — Size 2
Stats: 12/14/2/3/2/6/1/2
Derived: HP 80, MP 22, P.Hit 11, M.Hit 6, P.EVA 6, M.EVA 10, P.ATK 22, M.ATK 2, P.DEF 22, M.DEF 14, Init 2, Move 3
Resist: Physical (half). Weak: Magic (double). Immune: Poison, Beguile, Blind.
Abilities: Stone Fist (basic melee), Quake Stomp [Art] (Burst 1 self, P.ATK+(MR×3), Slow 35%, 6 MP), Stone Skin [Passive] (Resist phys, Weak magic, reduce phys dmg by 3 after DEF)
Loot: 01-05 Rare=Quake Stomp Manacite, ≤LUK×2 Uncommon=Living Stone 30G + Golem Core Fragment 20G, >LUK×2 Common=Stone Rubble 5G, 95-100=Nothing

**Harpy** — E-Rank Artillery — Lv4 — Size 1
Stats: 5/5/9/6/8/7/8/5
Derived: HP 33, MP 37, P.Hit 17, M.Hit 22, P.EVA 23, M.EVA 21, P.ATK 9, M.ATK 13, P.DEF 5, M.DEF 7, Init 9, Move 5
Weak: Lightning (double). Can fly.
Abilities: Claw Swipe (basic melee), Gust [Art] (Line 3, P.ATK+(MR×2), push 2 sq, 5 MP), Siren Song [Magic] (Burst 2 Ranged 4, Beguile 25%, CHA, 6 MP), Dive Bomb [Art] (airborne only, move to target + melee, P.ATK+(MR×4), grounded 1 turn, 5 MP)
Loot: 01-05 Rare=Siren Song Manacite, ≤LUK×2 Uncommon=Harpy Feather 20G + Wind Stone 15G, >LUK×2 Common=Downy Plume 6G, 95-100=Nothing

**Mimic** — E-Rank Ambusher — Lv5 — Size 1
Stats: 11/10/4/5/3/5/1/8
Derived: HP 60, MP 23, P.Hit 18, M.Hit 14, P.EVA 16, M.EVA 17, P.ATK 21, M.ATK 3, P.DEF 15, M.DEF 10, Init 4, Move 3
Immune: Beguile.
Abilities: Chomp (basic melee), Ambush [Passive] (undetectable until opened/Analyzed, first attack auto-crit), Lid Slam [Art] (Melee, P.ATK+(MR×4), Stun 30%, 5 MP), Sticky Tongue [Art] (Ranged 3, pull adjacent, no dmg, 3 MP)
Loot: 01-05 Rare=Lid Slam Manacite, ≤LUK×2 Uncommon=Mimic Tooth 25G + Trapped Gold 40G, >LUK×2 Common=Fool's Gold 10G, 95-100=Nothing

**Orc Shaman** — E-Rank Caster/Support — Lv5 — Size 1
Stats: 6/7/5/4/10/9/6/4
Derived: HP 45, MP 47, P.Hit 12, M.Hit 25, P.EVA 14, M.EVA 18, P.ATK 6, M.ATK 16, P.DEF 10, M.DEF 12, Init 5, Move 4
Abilities: Staff Strike (basic melee low), Flame Burst [Magic] (Burst 1 Ranged 5, M.ATK+(MR×3) fire, 6 MP), Bolster [Magic] (Ranged 3, ally +5 P.ATK +5 P.DEF 3 turns, 5 MP), Hex [Magic] (Ranged 4, Weakness 30%, 4 MP)
Loot: 01-05 Rare=Hex Manacite, ≤LUK×2 Uncommon=Shaman's Staff 25G + Spirit Totem 20G, >LUK×2 Common=Crude Totem 7G, 95-100=Nothing

**Giant Scorpion** — E-Rank Brute — Lv4 — Size 2
Stats: 10/11/5/7/2/3/1/3
Derived: HP 63, MP 13, P.Hit 21, M.Hit 7, P.EVA 13, M.EVA 11, P.ATK 19, M.ATK 2, P.DEF 17, M.DEF 9, Init 5, Move 4
Resist: Physical (half, front only). Weak: Ice (double).
Abilities: Pincer (basic melee), Tail Sting [Art] (Melee, P.ATK+(MR×3), Poison 35%, 4 MP), Carapace [Passive] (Resist phys from front, flanking bypasses)
Loot: 01-05 Rare=Tail Sting Manacite, ≤LUK×2 Uncommon=Scorpion Carapace 30G + Venom Barb 15G, >LUK×2 Common=Cracked Chitin 6G, 95-100=Nothing

**Shadow Sprite** — E-Rank Ambusher/Caster — Lv5 — Size 0.5
Stats: 3/4/11/6/9/8/5/7
Derived: HP 30, MP 42, P.Hit 19, M.Hit 25, P.EVA 29, M.EVA 26, P.ATK 3, M.ATK 14, P.DEF 4, M.DEF 8, Init 11, Move 5
Resist: Dark (half). Weak: Light (double). Immune: Blind.
Abilities: Shadow Touch (basic melee, M.ATK dark), Fade [Art] (Self, invisible 2 turns, stealth attack auto-crit, 5 MP), Dark Bolt [Magic] (Ranged 5, M.ATK+(MR×3) dark, Blind 20%, 4 MP), Flicker Step [Passive] (after taking dmg, 50% teleport 2 sq random)
Loot: 01-05 Rare=Dark Bolt Manacite, ≤LUK×2 Uncommon=Shadow Essence 25G + Dusk Crystal 18G, >LUK×2 Common=Fading Wisp 5G, 95-100=Nothing

---

## JOB ARCHITECTURE REFERENCE

### Job Tiers
| Tier | Mastery Threshold | Requirement |
|---|---|---|
| Basic | Master 2 tagged Manacite | None |
| Advanced | Master 3 tagged Manacite | Master 1 specific Basic job |
| Hybrid | Master 2 specific job tags | Varies |

### Full Progression Web
| Basic | First Advanced | Second Advanced |
|---|---|---|
| Squire | Knight | Warrior |
| Mage | Sage | Elementalist |
| Priest | Oracle | Templar |
| Thief | Assassin | Trickster |
| Archer | Hunter | Sharpshooter |
| Pugilist | Brawler | Monk |

### Hybrids
| Hybrid | Required Jobs |
|---|---|
| Dark Knight | Knight + Mage |
| Dancer | Assassin + Brawler |
| War Priest | Warrior + Oracle |

MR5 = Mastered. Permanently known without equipping. Multi-tag Manacite: choose which job it counts toward at MR5.

### Full Chant System
Requires Full Chant [Fixed][Passive] equipped. Spend both Actions to begin casting any [Magic] skill. MP paid immediately. During chant: take double damage from all sources. Spell resolves at start of next turn. Damage spells: double Skill Damage. Buff/heal: double effect value. Status: double Condition Rate %.

---

## BUILD PRIORITIES

1. **Phase 1:** system.json + all data models + derived stat calculation + register in manacite.mjs → System appears in Foundry, actors can be created, stats auto-calculate
2. **Phase 2:** Character sheet (AppV2) with tabs, stat editing, HP/MP bars, equipment slots (drag-drop), Manacite grid display
3. **Phase 3:** d100 roll engine + chat cards for skill checks, attacks, and damage
4. **Phase 4:** Compendium packs populated with ALL equipment, Manacite, monsters, and traits from this document
5. **Phase 5:** Combat tracker (AGI initiative), action tracking, status effects, growth rate roll automation

Build Phase 1 first. Test in Foundry. Then proceed phase by phase.

---

## CODING GUIDELINES

- Use ES modules (`.mjs` extension) throughout
- All classes use `export default` or named exports
- Register data models in `CONFIG.Actor.dataModels` and `CONFIG.Item.dataModels` in the init hook
- Register sheets with `Actors.registerSheet()` and `Items.registerSheet()` using the `types` option
- Handlebars templates use `.hbs` extension
- Pre-load templates in the init hook with `loadTemplates()`
- For dice: use `foundry.dice.Roll` class, `roll.evaluate()`, and `roll.toMessage()` for chat
- Combat override: register in init hook with `CONFIG.Combat.documentClass = ManaciteCombat`
- Compendium packs: use `.db` LevelDB format for v13, or JSON manifest entries in system.json `packs` array
- CSS: use CSS custom properties for theming. Layer your styles properly for v13 compatibility
- Keep all Foundry API references to v13 patterns — check `foundry.applications.api`, `foundry.abstract.TypeDataModel`, `foundry.data.fields`

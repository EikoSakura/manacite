import { calculateDerivedStats } from "../helpers/derived-stats.mjs";

/**
 * Helper to create a flat stat field for monsters (no growth rate).
 */
function monsterStatSchema() {
  const fields = foundry.data.fields;
  return new fields.SchemaField({
    base: new fields.NumberField({ required: true, initial: 5, integer: true, min: 0 }),
    mod: new fields.NumberField({ required: true, initial: 0, integer: true })
  });
}

export default class ManaciteMonster extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      // ── Identity ──
      rank: new fields.StringField({
        required: true,
        initial: "F",
        choices: ["F", "E", "D", "C", "B", "A", "S"]
      }),
      role: new fields.StringField({ initial: "brute" }),
      size: new fields.NumberField({ required: true, initial: 1, min: 0.5 }),
      level: new fields.NumberField({ required: true, initial: 1, integer: true, min: 1 }),
      xpReward: new fields.NumberField({ required: true, initial: 25, integer: true, min: 0 }),

      // ── Core Stats ──
      stats: new fields.SchemaField({
        str: monsterStatSchema(),
        vit: monsterStatSchema(),
        agi: monsterStatSchema(),
        dex: monsterStatSchema(),
        int: monsterStatSchema(),
        spr: monsterStatSchema(),
        cha: monsterStatSchema(),
        luk: monsterStatSchema()
      }),

      // ── HP / MP (current values; max is derived) ──
      hp: new fields.SchemaField({
        value: new fields.NumberField({ required: true, initial: 0, integer: true })
      }),
      mp: new fields.SchemaField({
        value: new fields.NumberField({ required: true, initial: 0, integer: true })
      }),

      // ── Combat values (weapon-like stats for built-in attacks) ──
      weaponAccuracy: new fields.NumberField({ required: true, initial: 0, integer: true }),
      weaponDamage: new fields.NumberField({ required: true, initial: 0, integer: true }),
      catalystAccuracy: new fields.NumberField({ required: true, initial: 0, integer: true }),
      catalystDamage: new fields.NumberField({ required: true, initial: 0, integer: true }),
      armorPDef: new fields.NumberField({ required: true, initial: 0, integer: true }),
      armorMDef: new fields.NumberField({ required: true, initial: 0, integer: true }),

      // ── Resistances ──
      resistances: new fields.SchemaField({
        physical: new fields.StringField({ initial: "normal", choices: ["normal", "resist", "weak", "immune", "absorb"] }),
        magical: new fields.StringField({ initial: "normal", choices: ["normal", "resist", "weak", "immune", "absorb"] }),
        fire: new fields.StringField({ initial: "normal", choices: ["normal", "resist", "weak", "immune", "absorb"] }),
        ice: new fields.StringField({ initial: "normal", choices: ["normal", "resist", "weak", "immune", "absorb"] }),
        lightning: new fields.StringField({ initial: "normal", choices: ["normal", "resist", "weak", "immune", "absorb"] }),
        light: new fields.StringField({ initial: "normal", choices: ["normal", "resist", "weak", "immune", "absorb"] }),
        dark: new fields.StringField({ initial: "normal", choices: ["normal", "resist", "weak", "immune", "absorb"] })
      }),

      // ── Loot Table ──
      lootTable: new fields.ArrayField(
        new fields.SchemaField({
          rollMin: new fields.NumberField({ required: true, initial: 1, integer: true }),
          rollMax: new fields.NumberField({ required: true, initial: 100, integer: true }),
          tier: new fields.StringField({ initial: "common" }),
          drop: new fields.StringField({ initial: "" })
        })
      ),

      // ── Flags ──
      canFly: new fields.BooleanField({ initial: false }),

      // ── Notes ──
      notes: new fields.HTMLField({ initial: "" })
    };
  }

  /**
   * Prepare derived data for this monster.
   */
  prepareDerivedData() {
    // Resolve effective stat values
    const stats = {};
    for (const [key, stat] of Object.entries(this.stats)) {
      stats[key] = stat.base + stat.mod;
    }

    // Monsters use their built-in weapon-like values
    const equipped = {
      weaponAccuracy: this.weaponAccuracy,
      weaponDamage: this.weaponDamage,
      catalystAccuracy: this.catalystAccuracy,
      catalystDamage: this.catalystDamage,
      totalArmorPDef: this.armorPDef,
      totalArmorMDef: this.armorMDef
    };

    const derived = calculateDerivedStats(stats, this.level, equipped);

    this.derived = derived;

    // Set HP/MP max
    this.hp.max = derived.hp;
    this.mp.max = derived.mp;

    // Clamp current values
    if (this.hp.value > this.hp.max) this.hp.value = this.hp.max;
    if (this.mp.value > this.mp.max) this.mp.value = this.mp.max;
  }
}

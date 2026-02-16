import { calculateDerivedStats } from "../helpers/derived-stats.mjs";

/**
 * Helper to create a stat schema field (base, mod, growth).
 */
function statSchema() {
  const fields = foundry.data.fields;
  return new fields.SchemaField({
    base: new fields.NumberField({ required: true, initial: 5, integer: true, min: 1 }),
    mod: new fields.NumberField({ required: true, initial: 0, integer: true }),
    growth: new fields.NumberField({ required: true, initial: 10, integer: true, min: 10, max: 80 })
  });
}

export default class ManaciteCharacter extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      // ── Identity ──
      ancestry: new fields.StringField({ initial: "" }),
      kindredSubtype: new fields.StringField({ initial: "" }),
      adventurerRank: new fields.StringField({
        required: true,
        initial: "F",
        choices: ["F", "E", "D", "C", "B", "A", "S"]
      }),
      level: new fields.NumberField({ required: true, initial: 1, integer: true, min: 1 }),
      xp: new fields.SchemaField({
        total: new fields.NumberField({ required: true, initial: 0, integer: true, min: 0 }),
        spent: new fields.NumberField({ required: true, initial: 0, integer: true, min: 0 })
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

      // ── HP / MP (current values; max is derived) ──
      hp: new fields.SchemaField({
        value: new fields.NumberField({ required: true, initial: 0, integer: true })
      }),
      mp: new fields.SchemaField({
        value: new fields.NumberField({ required: true, initial: 0, integer: true })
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
      manaciteSlots: new fields.NumberField({ required: true, initial: 3, integer: true }),

      // ── Gold ──
      gold: new fields.NumberField({ required: true, initial: 200, integer: true, min: 0 }),

      // ── Biography ──
      biography: new fields.HTMLField({ initial: "" })
    };
  }

  /**
   * Prepare derived data for this character.
   * Called after the actor's base data is established.
   */
  prepareDerivedData() {
    const actor = this.parent;
    const items = actor?.items;

    // Resolve effective stat values (base + mod)
    const stats = {};
    for (const [key, stat] of Object.entries(this.stats)) {
      stats[key] = stat.base + stat.mod;
    }

    // Resolve equipped items for weapon/armor contributions
    const equipped = this._resolveEquipment(items);

    // Calculate all derived stats
    const derived = calculateDerivedStats(stats, this.level, equipped);

    // Assign derived values to this data model
    this.derived = derived;

    // Set HP/MP max values
    this.hp.max = derived.hp;
    this.mp.max = derived.mp;

    // Clamp current values
    if (this.hp.value > this.hp.max) this.hp.value = this.hp.max;
    if (this.mp.value > this.mp.max) this.mp.value = this.mp.max;

    // Calculate max manacite slots: 3 + floor(level / 5)
    this.maxManaciteSlots = 3 + Math.floor(this.level / 5);

    // Calculate available XP
    this.xp.available = this.xp.total - this.xp.spent;
  }

  /**
   * Resolve equipped item data from actor's items collection.
   * @param {Collection} items - The actor's items collection.
   * @returns {object} Equipment contribution values.
   */
  _resolveEquipment(items) {
    const result = {
      weaponAccuracy: 0,
      weaponDamage: 0,
      catalystAccuracy: 0,
      catalystDamage: 0,
      totalArmorPDef: 0,
      totalArmorMDef: 0
    };

    if (!items) return result;

    // Main hand weapon
    if (this.equipment.mainHand) {
      const weapon = items.get(this.equipment.mainHand);
      if (weapon?.type === "weapon") {
        const wd = weapon.system;
        if (wd.isCatalyst) {
          result.catalystAccuracy = wd.accuracy ?? 0;
          result.catalystDamage = wd.damage ?? 0;
        } else {
          result.weaponAccuracy = wd.accuracy ?? 0;
          result.weaponDamage = wd.damage ?? 0;
        }
      }
    }

    // Off hand (could be shield, catalyst, or weapon)
    if (this.equipment.offHand) {
      const offHand = items.get(this.equipment.offHand);
      if (offHand?.type === "armor" && offHand.system.armorSlot === "shield") {
        result.totalArmorPDef += offHand.system.pdef ?? 0;
        result.totalArmorMDef += offHand.system.mdef ?? 0;
      } else if (offHand?.type === "weapon" && offHand.system.isCatalyst) {
        // Off-hand catalyst (e.g. Tome, Talisman)
        result.catalystAccuracy = offHand.system.accuracy ?? 0;
        result.catalystDamage = offHand.system.damage ?? 0;
      }
    }

    // Body armor
    if (this.equipment.body) {
      const body = items.get(this.equipment.body);
      if (body?.type === "armor") {
        result.totalArmorPDef += body.system.pdef ?? 0;
        result.totalArmorMDef += body.system.mdef ?? 0;
      }
    }

    // Headgear
    if (this.equipment.head) {
      const head = items.get(this.equipment.head);
      if (head?.type === "armor") {
        result.totalArmorPDef += head.system.pdef ?? 0;
        result.totalArmorMDef += head.system.mdef ?? 0;
      }
    }

    return result;
  }
}

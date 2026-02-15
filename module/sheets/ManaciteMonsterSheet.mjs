const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

/**
 * Monster/NPC sheet using ApplicationV2.
 */
export default class ManaciteMonsterSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["manacite", "sheet", "actor", "monster"],
    position: { width: 620, height: 580 },
    window: { resizable: true },
    form: { submitOnChange: true }
  };

  static PARTS = {
    sheet: {
      template: "systems/manacite/templates/actor/monster-sheet.hbs"
    }
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.document;
    const system = actor.system;

    context.system = system;
    context.stats = system.stats;
    context.derived = system.derived;
    context.hp = system.hp;
    context.mp = system.mp;
    context.rank = system.rank;
    context.role = system.role;
    context.size = system.size;
    context.level = system.level;
    context.xpReward = system.xpReward;
    context.resistances = system.resistances;
    context.lootTable = system.lootTable;
    context.canFly = system.canFly;

    // Item lists
    context.abilities = actor.items.filter(i => i.type === "manacite");

    // Enriched notes
    context.enrichedNotes = await TextEditor.enrichHTML(system.notes, {
      async: true,
      relativeTo: actor
    });

    return context;
  }
}

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

/**
 * Character sheet for player characters using ApplicationV2.
 */
export default class ManaciteActorSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["manacite", "sheet", "actor", "character"],
    position: { width: 720, height: 680 },
    window: { resizable: true },
    form: { submitOnChange: true }
  };

  static PARTS = {
    sheet: {
      template: "systems/manacite/templates/actor/character-sheet.hbs"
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
    context.equipment = system.equipment;
    context.level = system.level;
    context.ancestry = system.ancestry;
    context.adventurerRank = system.adventurerRank;
    context.gold = system.gold;
    context.xp = system.xp;
    context.maxManaciteSlots = system.maxManaciteSlots;

    // Item lists by type
    const items = actor.items;
    context.weapons = items.filter(i => i.type === "weapon");
    context.armor = items.filter(i => i.type === "armor");
    context.accessories = items.filter(i => i.type === "accessory");
    context.manacite = items.filter(i => i.type === "manacite");
    context.consumables = items.filter(i => i.type === "consumable");
    context.traits = items.filter(i => i.type === "trait");

    // Enriched biography
    context.enrichedBiography = await TextEditor.enrichHTML(system.biography, {
      async: true,
      relativeTo: actor
    });

    return context;
  }
}

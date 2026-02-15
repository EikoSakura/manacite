const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

/**
 * Universal item sheet using ApplicationV2.
 * Routes to the appropriate template based on item type.
 */
export default class ManaciteItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["manacite", "sheet", "item"],
    position: { width: 480, height: 400 },
    window: { resizable: true },
    form: { submitOnChange: true }
  };

  static PARTS = {
    sheet: {
      template: "systems/manacite/templates/item/item-sheet.hbs"
    }
  };

  /** @override */
  _getHeaderControls() {
    return [];
  }

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const item = this.document;

    context.system = item.system;
    context.itemType = item.type;

    // Provide the type-specific template partial name
    context.typePartial = `systems/manacite/templates/item/${item.type}-sheet.hbs`;

    return context;
  }
}

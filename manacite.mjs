// ── Data Models ──
import {
  ManaciteCharacter,
  ManaciteMonster,
  ManaciteManacite,
  ManaciteWeapon,
  ManaciteArmor,
  ManaciteAccessory,
  ManaciteConsumable,
  ManaciteTrait
} from "./module/data-models/_module.mjs";

// ── Sheets ──
import ManaciteActorSheet from "./module/sheets/ManaciteActorSheet.mjs";
import ManaciteMonsterSheet from "./module/sheets/ManaciteMonsterSheet.mjs";
import ManaciteItemSheet from "./module/sheets/ManaciteItemSheet.mjs";

// ── Helpers ──
import { MANACITE } from "./module/helpers/config.mjs";
import { registerHandlebarsHelpers } from "./module/helpers/handlebars.mjs";

/* ──────────────────────────────────────────────
   Init Hook — Register data models and sheets
   ────────────────────────────────────────────── */
Hooks.once("init", () => {
  console.log("Manacite | Initializing Manacite game system");

  // Expose system config globally
  CONFIG.MANACITE = MANACITE;

  // ── Register Actor Data Models ──
  CONFIG.Actor.dataModels.character = ManaciteCharacter;
  CONFIG.Actor.dataModels.monster = ManaciteMonster;

  // ── Register Item Data Models ──
  CONFIG.Item.dataModels.manacite = ManaciteManacite;
  CONFIG.Item.dataModels.weapon = ManaciteWeapon;
  CONFIG.Item.dataModels.armor = ManaciteArmor;
  CONFIG.Item.dataModels.accessory = ManaciteAccessory;
  CONFIG.Item.dataModels.consumable = ManaciteConsumable;
  CONFIG.Item.dataModels.trait = ManaciteTrait;

  // ── Register Actor Sheets ──
  Actors.registerSheet("manacite", ManaciteActorSheet, {
    types: ["character"],
    makeDefault: true,
    label: "MANACITE.Sheet.Character"
  });

  Actors.registerSheet("manacite", ManaciteMonsterSheet, {
    types: ["monster"],
    makeDefault: true,
    label: "MANACITE.Sheet.Monster"
  });

  // ── Register Item Sheet ──
  Items.registerSheet("manacite", ManaciteItemSheet, {
    types: ["manacite", "weapon", "armor", "accessory", "consumable", "trait"],
    makeDefault: true,
    label: "MANACITE.Sheet.Item"
  });

  // ── Register Handlebars Helpers ──
  registerHandlebarsHelpers();

  // ── Preload Templates ──
  const templatePaths = [
    "systems/manacite/templates/actor/character-sheet.hbs",
    "systems/manacite/templates/actor/monster-sheet.hbs",
    "systems/manacite/templates/item/item-sheet.hbs",
    "systems/manacite/templates/item/manacite-sheet.hbs",
    "systems/manacite/templates/item/weapon-sheet.hbs",
    "systems/manacite/templates/item/armor-sheet.hbs",
    "systems/manacite/templates/item/accessory-sheet.hbs",
    "systems/manacite/templates/item/consumable-sheet.hbs",
    "systems/manacite/templates/item/trait-sheet.hbs"
  ];
  loadTemplates(templatePaths);

  console.log("Manacite | System initialized");
});

/* ──────────────────────────────────────────────
   Ready Hook — Post-initialization setup
   ────────────────────────────────────────────── */
Hooks.once("ready", () => {
  console.log("Manacite | System ready");
});

export default class ManaciteConsumable extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      effectType: new fields.StringField({
        required: true,
        initial: "heal_hp",
        choices: ["heal_hp", "heal_mp", "cure_status", "escape", "camping"]
      }),
      value: new fields.NumberField({ required: true, initial: 0, integer: true }),
      statusCured: new fields.StringField({ initial: "" }),
      quantity: new fields.NumberField({ required: true, initial: 1, integer: true, min: 0 }),
      price: new fields.NumberField({ required: true, initial: 0, integer: true, min: 0 })
    };
  }
}

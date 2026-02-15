export default class ManaciteArmor extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      armorSlot: new fields.StringField({
        required: true,
        initial: "body",
        choices: ["body", "head", "shield"]
      }),
      pdef: new fields.NumberField({ required: true, initial: 0, integer: true }),
      mdef: new fields.NumberField({ required: true, initial: 0, integer: true }),
      proficiency: new fields.StringField({ initial: "None" }),
      movementPenalty: new fields.NumberField({ required: true, initial: 0, integer: true, max: 0 }),
      price: new fields.NumberField({ required: true, initial: 0, integer: true, min: 0 }),
      notes: new fields.StringField({ initial: "" })
    };
  }
}

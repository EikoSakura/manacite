export default class ManaciteWeapon extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      weaponType: new fields.StringField({ required: true, initial: "Short Sword" }),
      handedness: new fields.StringField({
        required: true,
        initial: "one-handed",
        choices: ["one-handed", "two-handed"]
      }),
      accuracy: new fields.NumberField({ required: true, initial: 0, integer: true }),
      damage: new fields.NumberField({ required: true, initial: 0, integer: true }),
      range: new fields.StringField({ initial: "Melee" }),
      proficiency: new fields.StringField({ initial: "None" }),
      isCatalyst: new fields.BooleanField({ initial: false }),
      price: new fields.NumberField({ required: true, initial: 0, integer: true, min: 0 }),
      notes: new fields.StringField({ initial: "" })
    };
  }
}

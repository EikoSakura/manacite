export default class ManaciteTrait extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      category: new fields.StringField({
        required: true,
        initial: "personality",
        choices: ["personality", "combat", "utility"]
      }),
      effect: new fields.StringField({ initial: "" })
    };
  }
}

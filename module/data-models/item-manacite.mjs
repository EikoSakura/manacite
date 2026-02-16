export default class ManaciteManacite extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      tags: new fields.ArrayField(
        new fields.StringField({ initial: "" }),
        { initial: [] }
      ),
      abilityType: new fields.StringField({
        required: true,
        initial: "art",
        choices: ["art", "magic", "passive", "reaction"]
      }),
      target: new fields.StringField({ initial: "Single" }),
      range: new fields.StringField({ initial: "Melee" }),
      governingStat: new fields.StringField({
        initial: "",
        choices: ["str", "vit", "agi", "dex", "int", "spr", "cha", "luk", ""]
      }),
      evaType: new fields.StringField({
        initial: "peva",
        choices: ["peva", "meva", "none"]
      }),
      mpCost: new fields.NumberField({ required: true, initial: 0, integer: true, min: 0 }),
      skillRate: new fields.SchemaField({
        base: new fields.NumberField({ required: true, initial: 40, integer: true }),
        scaling: new fields.NumberField({ required: true, initial: 5, integer: true })
      }),
      mr: new fields.NumberField({ required: true, initial: 1, integer: true, min: 1, max: 5 }),
      mastered: new fields.BooleanField({ initial: false }),
      isFixed: new fields.BooleanField({ initial: false }),
      effectText: new fields.StringField({ initial: "" }),
      jobTags: new fields.ArrayField(
        new fields.StringField({ initial: "" }),
        { initial: [] }
      )
    };
  }

  /**
   * Calculate the effective skill rate based on MR.
   */
  prepareDerivedData() {
    if (this.isFixed) {
      this.effectiveSkillRate = this.skillRate.base;
    } else {
      this.effectiveSkillRate = this.skillRate.base + (this.mr * this.skillRate.scaling);
    }
  }
}

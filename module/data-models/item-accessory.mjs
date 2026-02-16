export default class ManaciteAccessory extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      effect: new fields.StringField({ initial: "" }),
      price: new fields.NumberField({ required: true, initial: 0, integer: true, min: 0 }),
      bonuses: new fields.SchemaField({
        patk: new fields.NumberField({ required: true, initial: 0, integer: true }),
        matk: new fields.NumberField({ required: true, initial: 0, integer: true }),
        pdef: new fields.NumberField({ required: true, initial: 0, integer: true }),
        mdef: new fields.NumberField({ required: true, initial: 0, integer: true }),
        hp: new fields.NumberField({ required: true, initial: 0, integer: true }),
        mp: new fields.NumberField({ required: true, initial: 0, integer: true }),
        movement: new fields.NumberField({ required: true, initial: 0, integer: true }),
        initiative: new fields.NumberField({ required: true, initial: 0, integer: true }),
        hitRate: new fields.NumberField({ required: true, initial: 0, integer: true }),
        luk: new fields.NumberField({ required: true, initial: 0, integer: true })
      })
    };
  }
}

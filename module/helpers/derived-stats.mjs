/**
 * Calculate all derived stats from base stats, level, and equipment.
 *
 * @param {object} stats - Effective stat values { str, vit, agi, dex, int, spr, cha, luk }
 * @param {number} level - Character/monster level
 * @param {object} equipped - Equipment contribution values
 * @param {number} equipped.weaponAccuracy - Accuracy from equipped physical weapon
 * @param {number} equipped.weaponDamage - Damage from equipped physical weapon
 * @param {number} equipped.catalystAccuracy - Accuracy from equipped catalyst
 * @param {number} equipped.catalystDamage - Damage from equipped catalyst
 * @param {number} equipped.totalArmorPDef - Sum of P.DEF from body + head + shield
 * @param {number} equipped.totalArmorMDef - Sum of M.DEF from body + head + shield
 * @returns {object} All derived stat values
 */
export function calculateDerivedStats(stats, level, equipped = {}) {
  const {
    weaponAccuracy = 0,
    weaponDamage = 0,
    catalystAccuracy = 0,
    catalystDamage = 0,
    totalArmorPDef = 0,
    totalArmorMDef = 0
  } = equipped;

  const str = stats.str ?? 0;
  const vit = stats.vit ?? 0;
  const agi = stats.agi ?? 0;
  const dex = stats.dex ?? 0;
  const int = stats.int ?? 0;
  const spr = stats.spr ?? 0;
  const luk = stats.luk ?? 0;

  return {
    // Resource pools
    hp: vit * 5 + level * 2,
    mp: spr * 3 + int * 2,

    // Hit rates
    pHit: dex * 2 + luk + weaponAccuracy,
    mHit: int * 2 + luk + catalystAccuracy,

    // Evasion
    pEva: agi * 2 + luk,
    mEva: spr + agi + luk,

    // Critical chance
    critChance: Math.floor(luk * 1.5),

    // Attack
    pAtk: str + weaponDamage,
    mAtk: int + catalystDamage,

    // Defense
    pDef: vit + totalArmorPDef,
    mDef: spr + totalArmorMDef,

    // Movement & Initiative
    initiative: agi,
    movement: 3 + Math.floor(agi / 5)
  };
}

/**
 * Register custom Handlebars helpers for the Manacite system.
 */
export function registerHandlebarsHelpers() {
  // Equality check
  Handlebars.registerHelper("eq", (a, b) => a === b);

  // Not-equal check
  Handlebars.registerHelper("neq", (a, b) => a !== b);

  // Greater-than
  Handlebars.registerHelper("gt", (a, b) => a > b);

  // Less-than
  Handlebars.registerHelper("lt", (a, b) => a < b);

  // Greater-than-or-equal
  Handlebars.registerHelper("gte", (a, b) => a >= b);

  // Less-than-or-equal
  Handlebars.registerHelper("lte", (a, b) => a <= b);

  // Multiply two numbers
  Handlebars.registerHelper("multiply", (a, b) => a * b);

  // Add two numbers
  Handlebars.registerHelper("add", (a, b) => a + b);

  // Floor division
  Handlebars.registerHelper("floor", (a) => Math.floor(a));

  // Percentage (value / max * 100)
  Handlebars.registerHelper("pct", (value, max) => {
    if (max <= 0) return 0;
    return Math.round((value / max) * 100);
  });

  // Repeat a block N times (for MR pips, etc.)
  Handlebars.registerHelper("times", function (n, block) {
    let result = "";
    for (let i = 0; i < n; i++) {
      result += block.fn(i);
    }
    return result;
  });

  // Localize a stat abbreviation
  Handlebars.registerHelper("statLabel", (stat) => {
    const labels = {
      str: "STR", vit: "VIT", agi: "AGI", dex: "DEX",
      int: "INT", spr: "SPR", cha: "CHA", luk: "LUK"
    };
    return labels[stat] ?? stat.toUpperCase();
  });

  // Signed number display (+5 or -3)
  Handlebars.registerHelper("signed", (value) => {
    if (value >= 0) return `+${value}`;
    return `${value}`;
  });
}

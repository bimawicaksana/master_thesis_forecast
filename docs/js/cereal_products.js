const CerealProducts = (() => {
  const names = Object.freeze({
    1001: "Wheat",
    1002: "Rye",
    1003: "Barley",
    1004: "Oats",
    1005: "Maize",
    1006: "Rice",
    1007: "Grain sorghum",
    1008: "Other cereals"
  });

  function label(code) {
    return Object.hasOwn(names, code) ? `${names[code]} (${code})` : code;
  }

  return Object.freeze({ names, label });
})();

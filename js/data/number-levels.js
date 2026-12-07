(() => {
  const catalog = Object.freeze({
    basic: Object.freeze(Array.from({ length: 20 }, (_, index) => index + 1)),
    levelTwo: Object.freeze([
      20, 30, 40, 50, 60, 70, 80, 90,
      100, 200, 300, 400, 500, 600, 700, 800, 900, 1000
    ]),
    random: Object.freeze(Array.from({ length: 980 }, (_, index) => index + 21)),
    hard: Object.freeze(Array.from({ length: 1000 }, (_, index) => index + 1))
  });

  const practiceStages = Object.freeze([
    Object.freeze({
      id: "level-1",
      label: "Level 1 · Numbers 1–20",
      values: catalog.basic
    }),
    Object.freeze({
      id: "level-2",
      label: "Level 2 · Tens and hundreds",
      values: catalog.levelTwo
    })
  ]);

  window.EnglishTimeNumberLevelData = Object.freeze({
    catalog,
    practiceStages
  });
})();

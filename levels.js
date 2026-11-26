"use strict";

const crate = (x, kick, w = 56, h = 48) => ({ x, w, h, type: "crate", lead: 82, kick });
const pit = (x, kick, w = 94) => ({ x, w, type: "pit", lead: 74, kick });
const platform = (x, kind, kick) => {
  const sizes = { van: [190, 68, 119], stall: [245, 56, 120], stack: [175, 48, 125] };
  const [w, h, lead] = sizes[kind];
  return { x, w, h, lead, platform: kind, kick };
};
const gate = (x, w = 100, floor = 0) => ({
  x, w, floor, clearance: floor ? 146 : 147, type: floor ? "awning" : "scaffold",
});

const gust = (x, width, drift) => ({ x, end: x + width, drift });
const benchObstacle = (x, kick) => ({ x, w: 154, h: 43, lead: 103, platform: "bench", kick });
const ramp = (x, kick) => ({ x, w: 180, h: 45, lead: 101, platform: "ramp", launch: 455, kick });
const puddle = (x, w) => ({ x, w, type: "puddle" });
const barrier = (x, w) => ({ ...gate(x, w), type: "barrier", clearance: 142 });
const LEVELS = [
  {
    title: "Primul client", destination: "Vecinul cu mașina", goal: "Du apă vecinului care își spală mașina.",
    lesson: "Învață echilibrul și treci pe sub prima schelă.",
    length: 10600, speed: 245, threshold: 60, balanceZone: .24, theme: "street",
    obstacles: [crate(1750,.46), pit(2950,-.61), platform(4300,"van",.55), pit(5700,-.69,96),
      platform(7100,"stall",.64), platform(8320,"stack",-.70), pit(9390,.78,106)],
    gates: [gate(4990,94), gate(7215,76,56), gate(9910,110)],
    gusts: [],
  },
  {
    title: "Flori la balcon", destination: "Vecina cu flori", goal: "Ajut-o pe vecină să ude florile de la balcon.",
    lesson: "Urcă pe tarabe și apleacă-te sub copertine.",
    length: 11300, speed: 250, threshold: 63, balanceZone: .222, theme: "garden",
    obstacles: [platform(1250,"stall",.49), crate(2500,-.53), platform(3620,"van",.59),
      platform(4900,"stall",-.67), pit(6400,.71,90), platform(7670,"stall",.68),
      crate(9120,-.72,65,55), pit(10030,.76)],
    gates: [gate(1360,81,56), gate(5010,88,56), gate(7790,79,56), gate(10700,93)],
    gusts: [],
  },
  {
    title: "Pauza de pe șantier", destination: "Muncitorul de la schelă", goal: "Du apă muncitorului care și-a golit bidonul.",
    lesson: "Gropile și diferențele de înălțime cer aterizări calme.",
    length: 12100, speed: 254, threshold: 65, balanceZone: .204, theme: "site",
    obstacles: [pit(1370,-.62), platform(2410,"stack",.61), crate(3470,.67,68,55),
      platform(4380,"van",-.68), pit(5530,.74,103), platform(6840,"stack",-.71),
      platform(8060,"stall",.75), pit(9240,-.78,99), crate(10560,.78,62,53)],
    gates: [gate(3030,116), gate(6130,111), gate(8178,85,56), gate(11250,125)],
    gusts: [],
  },
  {
    title: "Gheață la chioșc", destination: "Vânzătoarea de înghețată", goal: "Du un refill la chioșcul de înghețată.",
    lesson: "Alternează între aplecare, urcare și redresare.",
    length: 12700, speed: 260, threshold: 67, balanceZone: .186, theme: "market",
    obstacles: [platform(1220,"stall",.59), platform(2140,"van",-.62), pit(3210,.67,100),
      platform(4210,"stall",-.72), crate(5400,.70,64,54), platform(6410,"stall",.74),
      pit(7540,-.74), platform(8660,"van",.77), platform(9860,"stall",-.78), pit(11300,.80,98)],
    gates: [gate(1330,80,56), gate(4325,86,56), gate(6525,83,56), gate(9978,86,56), gate(11910,110)],
    gusts: [gust(2740,340,-.45), gust(4900,350,.45), gust(5750,380,.43), gust(7990,400,-.44), gust(10510,390,.45)],
  },
  {
    title: "Ultimul ceai", destination: "Vecinul de pe bancă", goal: "Du apă vecinului care și-a pregătit ceainicul.",
    lesson: "Leagă toate manevrele înainte să se lase seara.",
    length: 13600, speed: 264, threshold: 70, balanceZone: .168, theme: "evening",
    obstacles: [platform(1250,"van",.64), pit(2230,-.66,100), platform(3210,"stall",.71),
      crate(4310,-.69,64,55), platform(5300,"stack",.73), pit(6350,-.75,105),
      platform(7390,"stall",.76), platform(8520,"van",-.78), pit(9690,.78,103),
      platform(10740,"stall",-.80), crate(11950,.80,65,55)],
    gates: [gate(3325,82,56), gate(5840,104), gate(7505,86,56), gate(10856,85,56), gate(12650,118)],
    gusts: [],
  },
];

const chapterRoutes = [
  {
    names: ["Parcul mic", "Маленький парк", "Pocket Park", "El parque pequeño"],
    district: 1, length: 7400,
    obstacles: [benchObstacle(1200,.42), crate(2400,-.46), benchObstacle(3720,.52), pit(5000,-.53), platform(6250,"stall",.53)],
    gates: [gate(5750)],
  },
  {
    names: ["Aleea castanilor", "Каштановая аллея", "Chestnut Walk", "Paseo de los castaños"],
    district: 1, length: 7900,
    obstacles: [benchObstacle(1100,-.43), benchObstacle(1880,.48), platform(3000,"van",.51), pit(4100,-.57), crate(5100,.6), benchObstacle(6660,-.63)],
    gates: [gate(5700,110)],
  },
  {
    names: ["După ploaie", "После дождя", "After the Rain", "Después de la lluvia"],
    district: 0, length: 8350,
    obstacles: [benchObstacle(1320,.48), pit(3320,-.52), platform(5400,"van",.54), benchObstacle(6840,-.56)],
    puddles: [puddle(2050,280), puddle(4210,320), puddle(7470,240)],
    gates: [gate(5850,116)],
  },
  {
    names: ["Aleea udă", "Мокрый переулок", "Wet Alley", "Callejón mojado"],
    district: 0, length: 8800,
    obstacles: [crate(960,.56), benchObstacle(2140,-.54), pit(4620,.59), platform(5860,"van",-.61), benchObstacle(7620,.61)],
    puddles: [puddle(1430,300), puddle(3140,430), puddle(6630,390)],
    gates: [gate(3480,96), gate(7070,112)],
  },
  {
    names: ["Bariera albastră", "Синий шлагбаум", "Blue Barrier", "La barrera azul"],
    district: 2, length: 9100,
    obstacles: [benchObstacle(1130,.57), platform(2670,"stack",-.6), crate(4660,.61), pit(6150,-.65), platform(7710,"van",.66)],
    gates: [barrier(1850,105), barrier(3600,128), gate(5300), barrier(6990,113)],
  },
  {
    names: ["În hală", "В цеху", "Inside the Depot", "Dentro del almacén"],
    district: 2, length: 9600,
    obstacles: [platform(1280,"stack",-.57), benchObstacle(3250,.61), pit(4600,-.65), crate(6550,.68), platform(8130,"van",-.69)],
    gates: [barrier(2110,142), barrier(2600,109), gate(4860,104), barrier(7220,145), gate(9050)],
    puddles: [puddle(3760,360)],
  },
  {
    names: ["Scurtătura", "Короткий путь", "The Shortcut", "El atajo"],
    district: 2, length: 10000,
    obstacles: [ramp(1330,.55), pit(2450,-.63), benchObstacle(4100,.62), ramp(5430,-.66), platform(7030,"stack",.69), pit(8520,-.71)],
    gates: [barrier(3310,115), barrier(6280,125), gate(9280)],
  },
  {
    names: ["Piața de sâmbătă", "Субботний рынок", "Saturday Market", "Mercado del sábado"],
    district: 3, length: 10300,
    obstacles: [platform(1190,"stall",.57), benchObstacle(2360,-.6), ramp(3570,.63), platform(5290,"stall",-.68), pit(6780,.72), ramp(8590,-.72)],
    gates: [gate(1310,85,56), barrier(4480,115), gate(5415,81,56), barrier(7450,129)],
    puddles: [puddle(7900,260)],
  },
  {
    names: ["Piața după închidere", "Рынок после закрытия", "Market After Hours", "El mercado al cerrar"],
    district: 4, length: 10700,
    obstacles: [benchObstacle(1020,.62), ramp(2470,-.68), platform(3900,"van",.65), platform(5660,"stall",-.71), pit(7150,.71), benchObstacle(8910,-.75), ramp(9850,.72)],
    gates: [barrier(1850,114), gate(5780,85,56), barrier(8170,139)],
    puddles: [puddle(3130,290), puddle(6500,340)],
  },
  {
    names: ["Pavajul vechi", "Старая мостовая", "Old Cobblestones", "Los adoquines viejos"],
    district: 0, length: 11100,
    obstacles: [crate(970,-.63), ramp(2210,.67), pit(3490,-.7), benchObstacle(4800,.71), platform(6290,"van",-.73), ramp(8200,.76), pit(9930,-.79)],
    gates: [barrier(4220,126), gate(7260,110), barrier(9000,136)],
    puddles: [puddle(1460,380), puddle(5460,370)],
  },
  {
    names: ["Trei porți", "Три ворот", "Three Gates", "Tres barreras"],
    district: 2, length: 11400,
    obstacles: [ramp(1470,.67), benchObstacle(2910,-.68), platform(4450,"stack",.72), pit(5980,-.73), ramp(7530,.77), platform(9220,"van",-.8), benchObstacle(10320,.78)],
    gates: [barrier(2200,135), barrier(3580,144), barrier(5130,146), gate(8200,115), barrier(10900,120)],
    puddles: [puddle(6430,380)],
  },
  {
    names: ["Cartierul reflectat", "Отражение квартала", "Neighborhood Reflections", "Reflejos del barrio"],
    district: 1, length: 11700,
    obstacles: [benchObstacle(1110,-.65), pit(2640,.69), ramp(4220,-.73), benchObstacle(5890,.77), platform(7740,"stall",-.77), ramp(9730,.81)],
    gates: [barrier(3100,112), barrier(4980,128), gate(7860,86,56), barrier(10700,144)],
    puddles: [puddle(1590,470), puddle(3460,460), puddle(6650,490), puddle(8660,490)],
  },
  {
    names: ["Ultima tarabă", "Последний прилавок", "Last Stall Standing", "El último puesto"],
    district: 3, length: 12000,
    obstacles: [platform(1230,"stall",.67), ramp(2510,-.71), pit(3990,.73), benchObstacle(5550,-.75), platform(6900,"stall",.79), ramp(8540,-.81), platform(10200,"stall",.82)],
    gates: [gate(1350,85,56), barrier(3230,124), barrier(6070,124), gate(7020,89,56), gate(10320,88,56), barrier(11300,134)],
    puddles: [puddle(4470,430), puddle(9180,400)],
  },
  {
    names: ["Sub felinare", "Под фонарями", "Under the Streetlights", "Bajo las farolas"],
    district: 4, length: 12400,
    obstacles: [ramp(1150,-.68), benchObstacle(2550,.72), platform(3950,"van",-.74), ramp(5530,.79), pit(7050,-.81), benchObstacle(8450,.83), ramp(10040,-.85), pit(11390,.85)],
    gates: [barrier(1860,122), barrier(3220,130), gate(4640,118), barrier(9130,151), barrier(11950,117)],
    puddles: [puddle(6120,390), puddle(7510,380), puddle(10610,390)],
  },
  {
    names: ["Ultima picătură", "Последняя капля", "The Last Drop", "La última gota"],
    district: 4, length: 13100,
    obstacles: [benchObstacle(1070,.71), ramp(2240,-.75), pit(3620,.78), platform(4910,"stall",-.79), ramp(6460,.83), platform(7950,"van",-.84), benchObstacle(9300,.86), pit(10960,-.87), ramp(12010,.88)],
    gates: [barrier(1680,128), barrier(2860,129), gate(5030,90,56), barrier(7110,134), barrier(8640,149), barrier(10430,129), barrier(12620,142)],
    puddles: [puddle(4050,420), puddle(5510,380), puddle(9690,390), puddle(11410,390)],
  },
];

const chapterLessons = [
  ["Primele bănci sunt chiar în parc.", "В парке появились скамейки.", "Watch for benches in the park.", "Cuidado con los bancos del parque."],
  ["Pe bălți, corecțiile au mai puțină aderență.", "На лужах труднее выправить наклон.", "Corrections have less grip on puddles.", "Cuesta más corregir el equilibrio en los charcos."],
  ["Apleacă-te din timp sub barierele albastre.", "Пригибайся заранее под синими шлагбаумами.", "Duck early under the blue barriers.", "Agáchate con tiempo bajo las barreras azules."],
  ["Rampele te trimit mai sus. Ai grijă la aterizare.", "С трамплина прыжок выше. Следи за приземлением.", "Ramps send you higher. Watch the landing.", "Las rampas te lanzan más alto. Cuida el aterrizaje."],
  ["Leagă obstacolele fără să pierzi ritmul.", "Проходи препятствия, не сбиваясь с ритма.", "Link the obstacles without losing your rhythm.", "Encadena los obstáculos sin perder el ritmo."],
];

for (const [index, route] of chapterRoutes.entries()) {
  const { district, names, length, obstacles, gates, puddles = [] } = route;
  const base = LEVELS[district];
  const lesson = index < 2 ? 0 : index < 4 ? 1 : index < 6 ? 2 : index < 8 ? 3 : 4;
  LEVELS.push({
    title: names[0], names, lessons: chapterLessons[lesson], dialogue: district,
    destination: base.destination, goal: base.goal, theme: base.theme,
    length, obstacles, gates, puddles, gusts: [],
    speed: 255 + index * 2, threshold: 65 + Math.floor(index * .8),
    balanceZone: .16 - index * .003,
  });
}

if (typeof module !== "undefined") module.exports = LEVELS;





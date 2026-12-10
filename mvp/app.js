const KEY = "lyftu-mvp-v2";
const sports = {
  football: { label: "Football", short: "FOOT", metrics: [["goals", "Buts"], ["assists", "Passes décisives"]] },
  rugby: { label: "Rugby", short: "RUG", metrics: [["tries", "Essais"], ["conversions", "Transformations"]] },
  running: { label: "Course", short: "RUN", metrics: [["distance", "Distance (km)"], ["elevation", "Dénivelé (m)"]] },
  strength: { label: "Musculation", short: "MUSC", metrics: [["sets", "Séries réalisées"], ["exercises", "Exercices"]] },
  tennis: { label: "Tennis", short: "TEN", metrics: [["setsWon", "Sets gagnés"], ["setsLost", "Sets perdus"]] },
  other: { label: "Autre", short: "SPORT", metrics: [] },
  program: { label: "Séance Lyftu", short: "LYFTU", metrics: [] },
};
const SPORT_IC = { football: "s-football", rugby: "i-rugby", running: "s-running", strength: "s-strength", tennis: "s-tennis", other: "i-mat" };
const sportIc = k => SPORT_IC[k] ? `<svg class="ico sp-ic" aria-hidden="true"><use href="#${SPORT_IC[k]}"/></svg>` : "";
/* Icônes de la DA (sprite dans index.html) */
const ic = (n, cls = "") => `<svg class="ic${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}" width="24" height="24"/></svg>`;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let state = load(), filter = "all", toastTimer;

/* ---------- Thème clair / sombre (même préférence que la landing : lyftu-theme) ---------- */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === "dark";
  $$(".theme-toggle").forEach(b => { b.setAttribute("aria-label", dark ? "Passer en mode clair" : "Passer en mode sombre"); b.setAttribute("aria-pressed", String(dark)) });
  const meta = $('meta[name="theme-color"]'); if (meta) meta.content = dark ? "#0f0f0e" : "#f4f3ee";
}
function setTheme(theme) {
  try { localStorage.setItem("lyftu-theme", theme) } catch {}
  if (document.startViewTransition && !reduceMotion) document.startViewTransition(() => applyTheme(theme));
  else applyTheme(theme);
}
applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
$$(".theme-toggle").forEach(b => b.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark")));
addEventListener("storage", e => { if (e.key === "lyftu-theme" && e.newValue) applyTheme(e.newValue) });

function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { profile: null, activities: [] } } catch { return { profile: null, activities: [] } } }
function save() { localStorage.setItem(KEY, JSON.stringify(state)) }
function iso(offset = 0) { const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10) }
function dateLabel(value) { return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(value + "T12:00:00")) }
function safe(value) { const d = document.createElement("div"); d.textContent = value; return d.innerHTML }
function id() { return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2) }
function clock(s) { return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0") }

/* ---------- Schémas animés (SMIL : fonctionne partout, se met en pause) ---------- */
const FIGS = {
  jack: {
    label: "ouvertures bras et jambes", dur: 1.6, hl: ["armL", "armR"],
    trail: "M66 112 Q38 62 66 20 M134 112 Q162 62 134 20",
    poses: [
      { h: [100, 40], torso: [[100, 55], [100, 110]], armL: [[100, 62], [86, 88], [80, 112]], armR: [[100, 62], [114, 88], [120, 112]], legL: [[100, 110], [92, 146], [90, 182]], legR: [[100, 110], [108, 146], [110, 182]] },
      { h: [100, 36], torso: [[100, 51], [100, 106]], armL: [[100, 58], [78, 40], [70, 18]], armR: [[100, 58], [122, 40], [130, 18]], legL: [[100, 106], [80, 143], [70, 182]], legR: [[100, 106], [120, 143], [130, 182]] },
    ],
  },
  lunge: {
    label: "fente arrière", dur: 3.2, hl: ["legF"],
    trail: "M112 174 Q78 150 42 170",
    poses: [
      { h: [122, 36], torso: [[122, 50], [122, 106]], arm: [[122, 58], [130, 82], [126, 104]], legB: [[122, 106], [119, 144], [120, 182]], legF: [[122, 106], [125, 144], [124, 182]] },
      { h: [90, 66], torso: [[90, 80], [88, 135]], arm: [[90, 87], [98, 110], [94, 132]], legB: [[88, 135], [64, 170], [32, 180]], legF: [[88, 135], [124, 142], [124, 182]] },
    ],
  },
  shuffle: {
    label: "appuis latéraux", dur: 1.2, hl: ["legL", "legR"],
    trail: "M64 196 H136",
    poses: [
      { h: [88, 50], torso: [[88, 64], [90, 116]], armL: [[88, 72], [72, 92], [76, 110]], armR: [[88, 72], [104, 92], [100, 110]], legL: [[90, 116], [70, 146], [62, 182]], legR: [[90, 116], [104, 148], [104, 182]] },
      { h: [112, 50], torso: [[112, 64], [110, 116]], armL: [[112, 72], [96, 92], [100, 110]], armR: [[112, 72], [128, 92], [124, 110]], legL: [[110, 116], [96, 148], [96, 182]], legR: [[110, 116], [130, 146], [138, 182]] },
    ],
  },
  football: {
    label: "frappe de balle", dur: 1.4, hl: ["legK"], trail: "M138 178 Q160 150 178 132",
    poses: [
      { h: [95, 40], torso: [[95, 54], [93, 108]], armL: [[95, 62], [80, 84], [72, 100]], armR: [[95, 62], [110, 80], [118, 92]], legS: [[93, 108], [98, 146], [96, 182]], legK: [[93, 108], [78, 140], [62, 160]], c_ball: [134, 177, 9] },
      { h: [92, 42], torso: [[92, 56], [94, 108]], armL: [[92, 62], [76, 74], [64, 78]], armR: [[92, 62], [110, 86], [112, 104]], legS: [[94, 108], [98, 146], [96, 182]], legK: [[94, 108], [124, 128], [150, 134]], c_ball: [172, 136, 9] },
    ],
  },
  running: {
    label: "course", dur: .9, hl: ["legR"], trail: "M30 120 H60 M24 140 H52",
    poses: [
      { h: [106, 38], torso: [[104, 52], [98, 106]], armL: [[104, 60], [120, 78], [132, 70]], armR: [[104, 60], [90, 84], [76, 90]], legL: [[98, 106], [124, 128], [118, 164]], legR: [[98, 106], [86, 144], [62, 150]] },
      { h: [106, 34], torso: [[104, 48], [98, 102]], armL: [[104, 56], [90, 80], [76, 86]], armR: [[104, 56], [120, 74], [132, 66]], legL: [[98, 102], [86, 140], [62, 146]], legR: [[98, 102], [124, 124], [118, 160]] },
    ],
  },
  strength: {
    label: "squat barre", dur: 2.4, hl: ["legL", "legR"], trail: "M160 60 V100",
    poses: [
      { h: [100, 40], torso: [[100, 54], [100, 110]], armL: [[100, 60], [80, 66], [72, 54]], armR: [[100, 60], [120, 66], [128, 54]], legL: [[100, 110], [90, 146], [86, 182]], legR: [[100, 110], [110, 146], [114, 182]], x_bar: [[44, 54], [156, 54]], x_plL: [[50, 40], [50, 68]], x_plR: [[150, 40], [150, 68]] },
      { h: [100, 82], torso: [[100, 96], [100, 140]], armL: [[100, 102], [80, 108], [72, 96]], armR: [[100, 102], [120, 108], [128, 96]], legL: [[100, 140], [70, 150], [86, 182]], legR: [[100, 140], [130, 150], [114, 182]], x_bar: [[44, 96], [156, 96]], x_plL: [[50, 82], [50, 110]], x_plR: [[150, 82], [150, 110]] },
    ],
  },
  tennis: {
    label: "coup droit", dur: 1.5, hl: ["armR"], trail: "M48 40 Q100 10 156 34",
    poses: [
      { h: [96, 40], torso: [[96, 54], [98, 110]], armR: [[96, 62], [76, 74], [60, 66]], armL: [[96, 62], [112, 80], [124, 70]], legL: [[98, 110], [86, 146], [80, 182]], legR: [[98, 110], [112, 146], [120, 182]], x_rk: [[60, 66], [42, 44]], c_rk: [38, 38, 9] },
      { h: [100, 40], torso: [[100, 54], [98, 110]], armR: [[100, 62], [122, 66], [140, 56]], armL: [[100, 62], [86, 82], [78, 96]], legL: [[98, 110], [86, 146], [80, 182]], legR: [[98, 110], [112, 146], [120, 182]], x_rk: [[140, 56], [160, 42]], c_rk: [166, 38, 9] },
    ],
  },
  rugby: {
    label: "course ballon en main", dur: .95, hl: ["legL"], trail: "M30 120 H60 M24 140 H52",
    poses: [
      { h: [108, 40], torso: [[106, 54], [98, 108]], armL: [[106, 62], [118, 82], [108, 92]], armR: [[106, 62], [90, 86], [76, 92]], legL: [[98, 108], [124, 130], [118, 166]], legR: [[98, 108], [86, 146], [62, 152]], c_ball: [116, 84, 8] },
      { h: [108, 36], torso: [[106, 50], [98, 104]], armL: [[106, 58], [118, 78], [108, 88]], armR: [[106, 58], [120, 76], [132, 68]], legL: [[98, 104], [86, 142], [62, 148]], legR: [[98, 104], [124, 126], [118, 162]], c_ball: [116, 80, 8] },
    ],
  },
};
const SPORT_FIG = { football: "football", running: "running", strength: "strength", tennis: "tennis", rugby: "rugby", other: "jack" };
function figure(key, paused) {
  const f = FIGS[key], [A, B] = f.poses, pts = a => a.map(p => p.join(",")).join(" ");
  const anim = (attr, a, b) => `<animate attributeName="${attr}" values="${a};${b};${a}" dur="${f.dur}s" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>`;
  const keys = Object.keys(A).filter(k => k !== "h");
  const limbs = keys.filter(k => !/^[cx]_/.test(k)).sort((a, b) => f.hl.includes(a) - f.hl.includes(b));
  const props = keys.filter(k => k.startsWith("x_")).map(k => `<polyline class="prop ${k}" points="${pts(A[k])}">${anim("points", pts(A[k]), pts(B[k]))}</polyline>`).join("");
  const dots = keys.filter(k => k.startsWith("c_")).map(k => `<circle class="ball" r="${A[k][2]}" cx="${A[k][0]}" cy="${A[k][1]}">${anim("cx", A[k][0], B[k][0])}${anim("cy", A[k][1], B[k][1])}</circle>`).join("");
  return `<svg class="fig" viewBox="0 0 200 204" role="img" aria-label="Schéma animé : ${f.label}"><line class="ground" x1="20" y1="188" x2="180" y2="188"/><path class="trail" d="${f.trail}"/>${limbs.map(k => `<polyline class="limb${f.hl.includes(k) ? " hl" : ""}" points="${pts(A[k])}">${anim("points", pts(A[k]), pts(B[k]))}</polyline>`).join("")}${props}${dots}<circle class="head" r="11" cx="${A.h[0]}" cy="${A.h[1]}">${anim("cx", A.h[0], B.h[0])}${anim("cy", A.h[1], B.h[1])}</circle></svg>`;
}
function freeze(root) { if (reduceMotion) $$("svg.fig", root).forEach(s => s.pauseAnimations()) }

/* ---------- Programme de Jean (fictif) ---------- */
const SESSION = {
  title: "Stabilité et reprise d’appuis",
  exercises: [
    { name: "Échauffement dynamique", fig: "jack", type: "time", sets: 1, work: 360, dose: "6 min", cue: "Ouvertures de bras et de jambes, rythme souple. Respiration ample, sans forcer." },
    { name: "Fentes arrière contrôlées", fig: "lunge", type: "reps", sets: 3, reps: 10, rest: 45, dose: "3 × 10", cue: "Le genou avant reste au-dessus de la cheville. Descendez en trois secondes, remontez en une." },
    { name: "Appuis latéraux", fig: "shuffle", type: "time", sets: 4, work: 30, rest: 30, dose: "4 × 30 s", cue: "Restez bas, pieds actifs, regard devant. Changez de direction sans croiser les pieds." },
  ],
};
// offset : jours par rapport au début du suivi (state.planStart). Seule la séance « live » se lance dans le lecteur.
const PLAN = [
  { id: "s01", n: 1, offset: -6, minutes: 18, title: "Mobilité et activation", exercises: [["Échauffement dynamique", "jack", "5 min"], ["Fentes arrière contrôlées", "lunge", "2 × 8"]] },
  { id: "s02", n: 2, offset: -3, minutes: 22, title: "Renforcement et appuis", exercises: [["Échauffement dynamique", "jack", "6 min"], ["Fentes arrière contrôlées", "lunge", "3 × 8"], ["Appuis latéraux", "shuffle", "3 × 30 s"]] },
  { id: "s03", n: 3, offset: 0, minutes: 20, live: true, title: SESSION.title, exercises: SESSION.exercises.map(x => [x.name, x.fig, x.dose]) },
  { id: "s04", n: 4, offset: 2, minutes: 24, title: "Changements de direction", exercises: [["Échauffement dynamique", "jack", "6 min"], ["Appuis latéraux", "shuffle", "4 × 40 s"], ["Fentes arrière contrôlées", "lunge", "3 × 12"]] },
  { id: "s05", n: 5, offset: 5, minutes: 26, title: "Retour progressif à la course", exercises: [["Échauffement dynamique", "jack", "6 min"], ["Course en aisance", "running", "2 × 6 min"], ["Appuis latéraux", "shuffle", "3 × 30 s"]] },
  { id: "s06", n: 6, offset: 8, minutes: 45, title: "Test terrain avec Jean", exercises: [["Bilan en présentiel", "football", "45 min"]] },
];
// Annuaire de démo : pros fictifs. Le code sert au client qui l'ajoute lui-même ; le lien ?invite=CODE vient du pro.
const ME_PRO = "jean";
const PROS = {
  jean: { headline: "Préparateur physique à Montpellier, je t’aide à reprendre le sport après une blessure, sans brûler les étapes.", first: "Jean", name: "Jean Dupont", role: "Préparateur physique", kind: "prep", img: "pros/jean.jpg", code: "JEAN-7Q2M", quote: "Bonne régularité. Reste à intensité modérée cette semaine.",
    city: "Montpellier", where: "Visio et salle", sports: ["football", "running", "strength"], spec: "Reprise après blessure", price: 59, spots: 2, bio: "J’accompagne les sportifs amateurs qui reprennent après une blessure : on remonte la charge pas à pas, sans brûler les étapes." },
  lea: { headline: "Ostéopathe du sport : entre deux consultations, je te donne les exercices qui prolongent le travail fait au cabinet.", first: "Léa", name: "Léa Moreau", role: "Ostéopathe", kind: "osteo", img: "pros/lea.jpg", code: "LEA-4K7P", quote: "Garde 10 minutes de mobilité du genou après chaque séance.",
    city: "Montpellier", where: "Cabinet et visio", sports: ["football", "running", "tennis"], spec: "Genou, cheville", price: 69, spots: 1, bio: "Ostéopathe D.O., je suis surtout des sportifs. Entre deux consultations, je te laisse des exercices simples que j’ajuste selon tes retours." },
  sami: { headline: "Coach football en club : je te remets au niveau du groupe après une coupure, appuis et volume de match.", first: "Sami", name: "Sami Benali", role: "Coach football", kind: "coach", img: "pros/sami.jpg", code: "SAMI-9D3F", quote: "Content de te suivre. On cale ta reprise avec le groupe ?",
    city: "Montpellier", where: "Terrain et visio", sports: ["football"], spec: "Retour au groupe", price: 39, spots: 5, bio: "Coach en club amateur. Je t’aide à revenir au niveau du groupe : appuis, changements de direction, volume de match." },
  claire: { headline: "Ostéopathe du sport à Lyon : coureurs et joueurs de tennis, on soulage les tensions et on adapte la charge chaque semaine.", first: "Claire", name: "Claire Fabre", role: "Ostéopathe du sport", kind: "osteo", img: "pros/claire.jpg", code: "CLAIRE-2H6T", quote: "On commence par un bilan en visio, puis je construis ton programme.",
    city: "Lyon", where: "Visio", sports: ["running", "tennis"], spec: "Coureurs et joueurs de tennis", price: 65, spots: 3, bio: "Je suis des coureurs et des joueurs de tennis qui veulent courir et jouer sans gêne : mobilité, renfo, charge adaptée semaine après semaine." },
  ines: { headline: "Préparatrice physique pour sports de contact : de la force et de la prévention pour tenir toute la saison.", first: "Inès", name: "Inès Haddad", role: "Préparatrice physique", kind: "prep", img: "pros/ines.jpg", code: "INES-8R3W", quote: "On pose les bases de force, puis on monte en intensité.",
    city: "Paris", where: "Visio", sports: ["rugby", "football", "strength"], spec: "Force, prévention des blessures", price: 55, spots: 4, bio: "Préparation physique pour sports de contact. Objectif : être solide sur toute la saison, pas seulement en septembre." },
  nathalie: { headline: "Ostéopathe à Bordeaux : dos, bassin, hanches, je t’aide à garder un corps mobile quand tu enchaînes les matchs.", first: "Nathalie", name: "Nathalie Roux", role: "Ostéopathe", kind: "osteo", img: "pros/nathalie.jpg", code: "NATH-5K9B", quote: "Chaque bilan compte : écris-moi ce que tu ressens.",
    city: "Bordeaux", where: "Cabinet et visio", sports: ["football", "rugby", "other"], spec: "Dos, bassin et hanches", price: 75, spots: 2, bio: "Je suis surtout des joueurs de foot et de rugby. Après la consultation, un programme de mobilité court, à faire entre les entraînements." },
  sacha: { headline: "Coach running à Nantes : du 10 km au semi, un plan construit sur ton vrai rythme, ajusté chaque semaine.", first: "Sacha", name: "Sacha Lambert", role: "Coach running", kind: "coach", img: "pros/sacha.jpg", code: "SACHA-3P7M", quote: "On vise la régularité avant la vitesse.",
    city: "Nantes", where: "Visio", sports: ["running"], spec: "Du 10 km au semi", price: 35, spots: 6, bio: "Plans de course construits sur ton rythme réel, ajustés chaque semaine d’après tes sorties et ton ressenti." },
  julie: { headline: "Coach musculation à Lille : on reprend les bases en douceur, la technique d’abord, les charges ensuite.", first: "Julie", name: "Julie Perrin", role: "Coach musculation", kind: "coach", img: "pros/julie.jpg", code: "JULIE-6N4D", quote: "Technique d’abord, charges ensuite.",
    city: "Lille", where: "Visio et salle", sports: ["strength", "other"], spec: "Reprise en douceur, posture", price: 45, spots: 3, bio: "Je reprends avec toi les bases de la musculation, avec des retours sur ta technique à partir de tes notes et vidéos." },
};

// Annuaire étendu (profils fictifs, visages générés). sponsored : a payé une mise en avant.
Object.assign(PROS, {
  maxime: { headline: "Coach sportif à Montpellier : une remise en forme qui tient dans un agenda chargé, 3 séances courtes par semaine.", first: "Maxime", name: "Maxime Rey", role: "Coach sportif", kind: "coach", img: "pros/maxime.jpg", code: "MAX-2T8K", quote: "On vise la régularité, pas la perfection.",
    city: "Montpellier", where: "Salle et visio", sports: ["strength", "running"], spec: "Remise en forme", price: 45, spots: 4, sponsored: true, bio: "Ancien commercial reconverti, je sais ce que c’est de caser le sport entre deux réunions. Mes programmes tiennent en 30 minutes." },
  antoine: { headline: "Préparateur physique à Toulouse : je prépare les joueurs de foot et de rugby à encaisser une saison complète.", first: "Antoine", name: "Antoine Lefort", role: "Préparateur physique", kind: "prep", img: "pros/antoine.jpg", code: "ANT-5R1M", quote: "La saison se gagne en août.",
    city: "Toulouse", where: "Terrain et visio", sports: ["football", "rugby"], spec: "Préparation d’avant-saison", price: 55, spots: 3, bio: "Préparateur en club amateur depuis 8 ans. Je construis la condition physique avant la reprise, puis j’entretiens pendant la saison." },
  bastien: { headline: "Coach running et trail à Montpellier : du premier trail court à l’ultra, on construit le volume sans se blesser.", first: "Bastien", name: "Bastien Morel", role: "Coach running", kind: "coach", img: "pros/bastien.jpg", code: "BAST-7W3P", quote: "Le dénivelé se travaille aussi en descente.",
    city: "Montpellier", where: "Visio", sports: ["running"], spec: "Trail et ultra", price: 39, spots: 6, bio: "Traileur passionné, je prépare des coureurs sur des formats de 20 à 100 km, avec un vrai travail de renfo." },
  mireille: { headline: "Ostéopathe à Marseille : épaule, dos, je te garde en mouvement entre deux consultations.", first: "Mireille", name: "Mireille Okafor", role: "Ostéopathe", kind: "osteo", img: "pros/mireille.jpg", code: "MIR-4H6D", quote: "Un peu chaque jour vaut mieux que beaucoup le dimanche.",
    city: "Marseille", where: "Cabinet et visio", sports: ["running", "tennis", "other"], spec: "Épaule, dos", price: 70, spots: 2, bio: "Vingt ans de cabinet. Je prolonge le travail fait ensemble avec des exercices simples, que j’ajuste selon tes retours." },
  karim: { headline: "Préparateur physique à Montpellier : vitesse, appuis, explosivité, pour ceux qui veulent passer un cap.", first: "Karim", name: "Karim Benyahia", role: "Préparateur physique", kind: "prep", img: "pros/karim.jpg", code: "KAR-9B2F", quote: "La vitesse, ça s’entraîne.",
    city: "Montpellier", where: "Terrain et salle", sports: ["football", "strength"], spec: "Vitesse et explosivité", price: 60, spots: 2, sponsored: true, bio: "Diplômé STAPS, je travaille avec des footballeurs de R1 à N3 sur la vitesse et la prévention des ischios." },
  lou: { headline: "Coach running à Rennes : tu n’as jamais couru ? Parfait, on commence par marcher.", first: "Lou", name: "Lou Marchand", role: "Coach running", kind: "coach", img: "pros/lou.jpg", code: "LOU-3K5S", quote: "Personne n’est trop lent pour courir.",
    city: "Rennes", where: "Visio", sports: ["running"], spec: "Course pour débutants", price: 32, spots: 8, bio: "J’accompagne celles et ceux qui débutent, du premier footing de 10 minutes au premier 5 km." },
  philippe: { headline: "Ostéopathe du sport à Nice : après une entorse, je t’aide à retrouver des appuis sûrs avant de reprendre.", first: "Philippe", name: "Philippe Arnaud", role: "Ostéopathe du sport", kind: "osteo", img: "pros/philippe.jpg", code: "PHI-6M8T", quote: "Le retour au terrain se prépare, il ne se décrète pas.",
    city: "Nice", where: "Cabinet et visio", sports: ["rugby", "football"], spec: "Retour au terrain après entorse", price: 72, spots: 1, bio: "Ostéopathe d’un club de rugby pendant dix ans. Je fais le lien entre le cabinet et la reprise avec le groupe." },
  amina: { headline: "Coach à Lyon : renforcement, posture, mobilité, pour se sentir bien dans son corps au quotidien.", first: "Amina", name: "Amina Diallo", role: "Coach musculation", kind: "coach", img: "pros/amina.jpg", code: "AMI-1P4V", quote: "La posture, c’est 23 heures par jour.",
    city: "Lyon", where: "Salle et visio", sports: ["strength", "other"], spec: "Renforcement et posture", price: 42, spots: 5, bio: "Je travaille beaucoup avec des personnes qui ont mal au dos à cause du bureau. Renfo doux, mobilité, habitudes." },
  theo: { headline: "Coach tennis à Montpellier : le physique du joueur, déplacements, gainage, prévention du coude.", first: "Théo", name: "Théo Fournier", role: "Coach tennis", kind: "coach", img: "pros/theo.jpg", code: "THEO-8N2C", quote: "Bien bouger, c’est déjà bien frapper.",
    city: "Montpellier", where: "Court et visio", sports: ["tennis"], spec: "Physique du joueur de tennis", price: 45, spots: 4, bio: "Moniteur diplômé d’État, je m’occupe de la partie physique pour des joueurs classés de 30 à 15." },
  margaux: { headline: "Préparatrice physique à Bordeaux : prévenir les blessures des coureurs avant qu’elles arrivent.", first: "Margaux", name: "Margaux Leroy", role: "Préparatrice physique", kind: "prep", img: "pros/margaux.jpg", code: "MAR-5D7Q", quote: "Le renfo, c’est l’assurance du coureur.",
    city: "Bordeaux", where: "Visio", sports: ["running", "strength"], spec: "Prévention des blessures", price: 52, spots: 3, bio: "Je construis des routines de renfo courtes pour coureurs, adaptées à ton volume de course de la semaine." },
  sofia: { headline: "Ostéopathe à Montpellier : genou et cheville, je t’aide à reprendre en confiance.", first: "Sofia", name: "Sofia Mercier", role: "Ostéopathe", kind: "osteo", img: "pros/sofia.jpg", code: "SOF-2G9H", quote: "La confiance revient avec les répétitions.",
    city: "Montpellier", where: "Cabinet et visio", sports: ["football", "running"], spec: "Genou et cheville", price: 68, spots: 2, sponsored: true, bio: "Ostéopathe du sport, je suis surtout des footballeurs et des coureurs qui reprennent après une blessure, en lien avec leur médecin." },
  laurent: { headline: "Coach musculation à Paris : reprendre la muscu après 40 ans, sans se faire mal.", first: "Laurent", name: "Laurent Vidal", role: "Coach musculation", kind: "coach", img: "pros/laurent.jpg", code: "LAU-4F1J", quote: "On n’a plus 20 ans, et alors ?",
    city: "Paris", where: "Salle et visio", sports: ["strength"], spec: "Reprise après 40 ans", price: 49, spots: 3, bio: "J’ai repris moi-même à 42 ans. Technique propre, progression lente, et beaucoup de mobilité." },
});
// Paramètres du profil pro : modifications enregistrées dans le navigateur, appliquées par-dessus la démo.
const PRO_DEFAULT = { ...PROS[ME_PRO], sports: [...PROS[ME_PRO].sports] };
function applyProEdit() { Object.assign(PROS[ME_PRO], PRO_DEFAULT, state.proEdit || {}) }
applyProEdit();
function proContact(k) {
  const i = Object.keys(PROS).indexOf(k), x = PROS[k], slug = x.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, ".");
  return { phone: `06 39 98 ${String(12 + i * 7).padStart(2, "0")} ${String(30 + i * 5).padStart(2, "0")}`, email: `${slug}@example.com` };
}
function contactHtml(k) {
  const c = proContact(k), x = PROS[k];
  return `<div class="ct"><p class="ct-h">Coordonnées de ${x.first}</p><p class="ct-line"><span>${c.phone}</span><span>${c.email}</span></p>
    <div class="ct-acts"><a class="btn btn--ink btn--sm" href="tel:${c.phone.replace(/\s/g, "")}">Appeler</a><a class="btn btn--ghost-ink btn--sm" href="mailto:${c.email}?subject=${encodeURIComponent("Suivi Lyftu")}">Écrire un e-mail</a></div></div>`;
}
const KINDS = { all: "Tous", osteo: "Ostéo", prep: "Préparation physique", coach: "Coach" };
const CHECKS = { osteo: "Numéro ADELI d’ostéopathe vérifié", prep: "Carte pro d’éducateur sportif vérifiée", coach: "Carte pro d’éducateur sportif vérifiée" };
const INVITE_DAYS = 7, H = 36e5;
const RANKS = [["Reprise", 0], ["Rythme", 300], ["Régulier", 700], ["Solide", 1200], ["Élite", 2000]];

/* ---------- Données de démo ---------- */
function seed(sport) {
  const metrics = { football: { goals: 1, assists: 1 }, rugby: { tries: 1, conversions: 0 }, running: { distance: 6.4, elevation: 80 }, strength: { sets: 14, exercises: 5 }, tennis: { setsWon: 2, setsLost: 1 }, other: {} };
  return [
    { id: id(), date: iso(-1), sport, duration: 52, intensity: 7, metrics: metrics[sport], note: "Bonnes sensations." },
    { id: id(), date: iso(-4), sport, duration: 38, intensity: 5, metrics: {}, note: "Séance de reprise." },
  ];
}
function demoPlan() {
  return {
    s01: { done: true, date: iso(-6), minutes: 19, rpe: 5, note: "Un peu raide au début, ça s’est débloqué." },
    s02: { done: true, date: iso(-3), minutes: 23, rpe: 6, note: "" },
  };
}
function demoState() {
  return {
    profile: { name: "Camille", lastName: "Martin", sports: ["football", "running", "strength"], goal: "Reprendre progressivement", frequency: 4, avatar: "assets/img/camille.png" },
    planStart: iso(), plan: demoPlan(),
    activities: [
      { id: id(), date: iso(-1), sport: "football", duration: 70, intensity: 7, metrics: { goals: 2, assists: 1 }, note: "Bon rythme, aucune gêne sur les changements d'appui." },
      { id: id(), date: iso(-2), sport: "strength", duration: 42, intensity: 6, metrics: { sets: 16, exercises: 5 }, note: "Séance complète." },
      { id: id(), date: iso(-4), sport: "running", duration: 34, intensity: 5, metrics: { distance: 5.8, elevation: 62 }, note: "Allure facile et régulière." },
      { id: id(), date: iso(-9), sport: "football", duration: 55, intensity: 6, metrics: { goals: 1, assists: 0 }, note: "Reprise avec le groupe." },
      { id: id(), date: iso(-11), sport: "strength", duration: 38, intensity: 5, metrics: { sets: 12, exercises: 4 }, note: "Travail de stabilité." },
    ],
  };
}
/* ---------- Comptes de démo ----------
   Un seul « monde » est actif : le sportif connecté et Jean (le pro) partagent le même état,
   pour que la demande de l'un apparaisse chez l'autre. Chaque sportif garde sa progression à part. */
const DEMO_PWD = "lyftu2026";
const ACCOUNTS = {
  "camille@lyftu.fr": { as: "athlete", world: "camille", name: "Camille Martin", sub: "Sportive, déjà suivie par Jean", pic: "assets/img/camille.png" },
  "nathan@lyftu.fr": { as: "athlete", world: "nathan", name: "Nathan Roche", sub: "Nouveau sportif, sans pro" },
  "jean@lyftu.fr": { as: "pro", name: "Jean Dupont", sub: "Pro : préparateur physique", pic: "assets/img/pros/jean.jpg" },
};
function nathanState() {
  return { profile: { name: "Nathan", lastName: "Roche", sports: ["football", "running"], goal: "Reprendre après une entorse", frequency: 3 },
    activities: seed("football"), planStart: iso(), plan: {}, planOverride: [], pros: {}, notifs: [], prosSeeded: true, newcomer: true };
}
const ATH_KEYS = ["profile", "activities", "plan", "planStart", "planOverride", "liveId", "pros", "notifs", "newcomer", "prosSeeded", "timeSeeded", "faceSeeded", "shareSeeded", "shareFree"];
function switchWorld(w) {
  if (!state.world && state.profile) state.world = state.profile.name === "Camille" && state.profile.lastName === "Martin" ? "camille" : "custom";
  if (state.world === w && state.profile) return;
  if (state.profile && state.world) {
    const snap = { progC: state.progs?.camille }; ATH_KEYS.forEach(k => snap[k] = state[k]);
    try { localStorage.setItem(KEY + ":" + state.world, JSON.stringify(snap)) } catch {}
  }
  let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY + ":" + w)) } catch {}
  ATH_KEYS.forEach(k => delete state[k]); if (state.progs) delete state.progs.camille;
  Object.assign(state, saved || (w === "nathan" ? nathanState() : demoState()));
  if (saved?.progC) (state.progs = state.progs || {}).camille = saved.progC;
  delete state.progC; state.world = w;
}
function resetDemo() {
  Object.keys(localStorage).filter(k => k === KEY || k.startsWith(KEY + ":")).forEach(k => localStorage.removeItem(k));
  location.reload();
}
// Le pro qui suit le sportif : celui qu'il a payé, sinon celui qui le suit.
function coachKey() {
  const ks = proKeys(), on = k => state.pros[k].status === "linked";
  return ks.find(k => on(k) && state.pros[k].paid) || ks.find(on) || ME_PRO;
}
const coachFirst = () => PROS[coachKey()].first;
function migrate() {
  if (!state.profile) return;
  if (!state.sub) state.sub = { plan: "superpremium", pay: 12, since: iso(-120) };
  if (!state.prosSeeded) {
    const now = Date.now();
    state.pros = { jean: { status: "linked", since: iso(-14), share: { feel: true, free: false, peers: true } }, lea: { status: "invited", at: now - 2 * H } };
    state.notifs = [
      { id: id(), kind: "invite", pro: "lea", at: now - 2 * H },
      { id: id(), kind: "info", pro: "jean", text: "Jean a ajouté « Changements de direction » à ton programme.", at: now - 26 * H },
      { id: id(), kind: "info", pro: "jean", text: "Jean a lu ton bilan de la séance 02.", at: now - 70 * H, read: true },
    ];
    state.prosSeeded = true;
  }
  if (!state.planStart) state.planStart = iso();
  if (!state.plan) state.plan = demoPlan();
  resetPlan();
  if (state.profile.lastName === undefined) state.profile.lastName = "";
  // Démo : visage fictif pour le profil d'exemple (généré, ne représente personne).
  if (!state.timeSeeded) {
    if (state.profile.name === "Camille" && state.profile.lastName === "Martin") {
      const T = ["18:40", "19:05", "12:30", "18:20", "18:50", "18:35"];
      state.activities.filter(a => !a.time).sort((a, b) => b.date.localeCompare(a.date)).forEach((a, i) => a.time = T[i % T.length]);
      Object.entries(state.plan).forEach(([k, r]) => { if (r.done && !r.time) r.time = k === "s01" ? "18:30" : "19:00" });
    }
    state.timeSeeded = true;
  }
  if (!state.faceSeeded) { if (!state.profile.avatar && state.profile.name === "Camille" && state.profile.lastName === "Martin") state.profile.avatar = "assets/img/camille.png"; state.faceSeeded = true }
  // Démo : deux séances déjà partagées, une fois seulement.
  if (!state.shareSeeded) {
    const last = state.activities.filter(a => a.sport !== "program").sort((a, b) => b.date.localeCompare(a.date))[0];
    if (last) last.shared = true;
    state.shareSeeded = true;
  }
  if (!state.shareFree) {
    Object.values(state.plan).forEach(r => delete r.shared);
    const logs = state.activities.filter(a => a.sport !== "program").sort((a, b) => b.date.localeCompare(a.date));
    logs.find(a => a.sport !== logs[0]?.sport && (a.shared = true));
    state.shareFree = true;
  }
}

/* ---------- Onboarding ---------- */
$("#onboarding-form").addEventListener("submit", event => {
  event.preventDefault();
  const selected = $$("#sport-choices input:checked").map(i => i.value);
  if (!selected.length) { $("#sport-error").textContent = "Choisissez au moins un sport."; return }
  state.profile = { name: $("#name").value.trim(), lastName: $("#lastname").value.trim(), sports: selected, goal: $("#goal").value, frequency: Number($("#frequency").value) };
  state.activities = seed(selected[0]); state.planStart = iso(); state.plan = {}; state.planOverride = []; delete state.liveId; if (state.progs) delete state.progs.camille;
  state.pros = {}; state.notifs = []; state.prosSeeded = true; state.newcomer = true;
  state.world = "custom"; state.account = state.account || "nouveau";
  delete state.fresh; migrate(); save(); showApp();
  if (state.pendingInvite) { const k = state.pendingInvite; delete state.pendingInvite; receiveInvite(k) }
});
function showApp() { $("#onboarding").hidden = true; $("#app").hidden = false; render(); if (state.mode === "pro") go("pro") }

/* ---------- Navigation (délégation) ---------- */
function go(view) {
  $$(".view").forEach(v => v.classList.toggle("active", v.id === view));
  $$("[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === view));
  // Rejoue le tracé du serpent à chaque retour sur l'accueil.
  if (view === "dashboard" && !reduceMotion) $$(".sq-body,.sq-comet").forEach(p => { p.style.animation = "none"; void p.getBoundingClientRect(); p.style.animation = "" });
  scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}
document.addEventListener("click", e => {
  const w = e.target.closest("[data-wrapped]"); if (w) { openStory(w.dataset.wrapped); return }
  const t = e.target.closest("[data-view],[data-go],[data-start]");
  if (!t || t.closest("#player,#story")) return;
  if (t.dataset.start !== undefined) { e.preventDefault(); openPlayer(e) }
  else go(t.dataset.view || t.dataset.go);
});

/* ---------- Modèle : journal + programme ---------- */
function addDays(day, n) { const d = new Date(day + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
function planDate(p) { return state.plan[p.id]?.moved || addDays(state.planStart, p.offset) }
function planStatus(p) { if (state.plan[p.id]?.done) return "done"; const d = planDate(p), t = iso(); return d < t ? "missed" : d === t ? "today" : "upcoming" }
function sessionLabel(p) { return `Séance ${String(p.n).padStart(2, "0")}` }
// Toutes les séances réalisées : activités enregistrées + séances du programme terminées.
function entries() {
  const done = PLAN.filter(p => state.plan[p.id]?.done).map(p => { const r = state.plan[p.id]; return { id: p.id, date: r.date, sport: "program", duration: r.minutes, intensity: r.rpe, metrics: {}, time: r.time, note: r.note || "", title: `${sessionLabel(p)} · ${p.title}`, shared: !!r.shared, plan: p } });
  return [...state.activities.filter(a => a.sport !== "program"), ...done];
}
function label(a) { return a.title || sports[a.sport].label }
function weekActivities() { const start = new Date(); start.setDate(start.getDate() - 6); start.setHours(0, 0, 0, 0); return entries().filter(a => new Date(a.date + "T12:00:00") >= start) }
function weekKey(day) { const x = new Date(day + "T12:00:00"); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.toISOString().slice(0, 10) }
/* Streak : semaines d'affilée avec au moins une séance. Chaque semaine de plus ajoute 10 % à l'XP gagnée, jusqu'à ×2. */
const STREAK_STEP = .1, STREAK_MAX = 2;
function streakMult(n) { return n > 1 ? Math.min(STREAK_MAX, 1 + (n - 1) * STREAK_STEP) : 1 }
const STREAK_TIERS = [
  { min: 0, key: "off", name: "Éteinte" }, { min: 1, key: "spark", name: "Étincelle" }, { min: 3, key: "flame", name: "Flamme" },
  { min: 5, key: "blaze", name: "Brasier" }, { min: 8, key: "green", name: "Feu vert" }, { min: 12, key: "legend", name: "Légende" }];
function streakTier(n) { let i = 0; STREAK_TIERS.forEach((x, k) => { if (n >= x.min) i = k }); return { ...STREAK_TIERS[i], i, next: STREAK_TIERS[i + 1] } }
const multTxt = m => "×" + m.toFixed(1).replace(".", ",").replace(",0", "");
function progress() {
  const list = entries(), prog = list.filter(a => a.sport === "program").length, weeks = {};
  list.forEach(a => { const k = weekKey(a.date), w = weeks[k] || (weeks[k] = { n: 0, xp: 0 }); w.n++; w.xp += a.sport === "program" ? 120 : 40 });
  // XP semaine par semaine, multipliée par la longueur de la streak atteinte cette semaine-là
  let xp = 0, bonus = 0, run = 0, prev = null;
  Object.keys(weeks).sort().forEach(k => {
    const w = weeks[k]; run = prev && addDays(prev, 7) === k ? run + 1 : 1; prev = k;
    const base = w.xp + (w.n >= state.profile.frequency ? 150 : 0), got = Math.round(base * streakMult(run));
    w.run = run; xp += got; bonus += got - base;
  });
  const now = weekKey(iso()), live = !!weeks[now];
  let k = live ? now : addDays(now, -7), streak = 0;
  while (weeks[k]) { streak++; k = addDays(k, -7) }
  const mult = streakMult(live ? streak : streak + 1); // ce que rapporte la prochaine séance
  let ri = 0; RANKS.forEach(([, min], i) => { if (xp >= min) ri = i });
  return { xp, bonus, sessions: list.length, prog, streak, live, mult, weeks, ri, rank: RANKS[ri][0], floor: RANKS[ri][1], next: RANKS[ri + 1] };
}

/* ---------- Rendu ---------- */
function render() {
  const p = state.profile;
  $("#hello-name").textContent = p.name;
  $("#hello-goal").textContent = "Objectif : " + p.goal.toLowerCase();
  $("#current-week").textContent = weekLabel();
  $("#summary-name").textContent = [p.name, p.lastName].filter(Boolean).join(" ");
  $("#summary-goal").textContent = p.goal;
  $("#summary-sports").textContent = p.sports.map(s => sports[s].label).join(", ");
  renderWeek(); renderFilters(); renderTimeline(); renderProfile(); renderBell(); renderMarket(); renderProView(); applyMode(); prepareForm();
  $(".next-note").hidden = state.pros?.jean?.status !== "linked";
}
function weekLabel() { const start = new Date(), end = new Date(); start.setDate(start.getDate() - ((start.getDay() + 6) % 7)); end.setTime(start.getTime() + 6 * 864e5); const day = new Intl.DateTimeFormat("fr-FR", { day: "numeric" }).format(start), finish = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" }).format(end); return `${day} au ${finish}` }
function countUp(el, to, suffix = "") {
  if (reduceMotion) { el.textContent = to.toLocaleString("fr-FR") + suffix; return }
  const t0 = performance.now();
  const step = now => { const k = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e).toLocaleString("fr-FR") + suffix; if (k < 1) requestAnimationFrame(step) };
  requestAnimationFrame(step);
}
function nowHM() { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") }

/* Accueil : on ouvre l’app pour s’entraîner, donc une seule action, lancer la prochaine séance */
function renderWeek() {
  const today = iso(), mon = weekKey(today), days = Array.from({ length: 7 }, (_, k) => addDays(mon, k));
  const items = logItems(), doneWeek = items.filter(i => i.date >= mon && i.date <= days[6] && i.date <= today && (!i.p || state.plan[i.p.id]?.done));
  const target = state.profile.frequency, ratio = Math.min(1, doneWeek.length / target);
  $("#sessions").textContent = doneWeek.length; $("#target").textContent = target;
  requestAnimationFrame(() => $("#ring-value").style.strokeDashoffset = 326.7 * (1 - ratio));
  const left = Math.max(0, target - doneWeek.length), mins = doneWeek.reduce((n, i) => n + i.min, 0);
  $("#wk-title").textContent = left ? `Encore ${left} séance${left > 1 ? "s" : ""} pour ton objectif` : "Objectif de la semaine atteint";
  $("#wk-strip").innerHTML = days.map(d => {
    const its = items.filter(i => i.date === d), x = new Date(d + "T12:00:00");
    return `<button class="wk-d${d === today ? " is-today" : ""}${d < today ? " is-past" : ""}" data-day-go="${d}"><span>${dayFmt.format(x).replace(".", "")}</span><b>${x.getDate()}</b><span class="dots">${its.map(dot).join("")}</span></button>`;
  }).join("") + `<p class="wk-sum-line"><b>${mins} min</b> cette semaine</p>`;

  // Toujours la même carte : la prochaine séance du programme, et un seul bouton.
  const next = PLAN.find(p => !state.plan[p.id]?.done && planDate(p) >= today);
  const play = ic("play");
  let st, html;
  if (next) {
    const d = planDate(next), n = Math.round((new Date(d + "T12:00:00") - new Date(today + "T12:00:00")) / 864e5);
    const when = n === 0 ? "aujourd’hui" : n === 1 ? "demain" : longDay.format(new Date(d + "T12:00:00"));
    st = n === 0 ? "today" : "ahead";
    html = `<p class="label">${sessionLabel(next)} · ${when} · prévue par ${coachFirst()}</p><h2>${next.title}</h2><p class="next-meta">${next.exercises.length} exercice${next.exercises.length > 1 ? "s" : ""} · environ ${next.minutes} min</p>
      <div class="next-preview">${next.exercises.map(([nm, f, ds, , sp]) => `<div>${exMedia(f, nm, sp?.img)}<span>${safe(nm)}</span><b>${ds}</b></div>`).join("")}</div>
      <div class="next-actions"><button class="btn btn--green btn--play" ${next.live ? "data-start" : `data-soon="${next.id}"`}>${play}Lancer la séance</button></div>`;
  } else if (!PLAN.length) {
    const ks = proKeys(), off = ks.find(k => state.pros[k].status === "offer"), rq = ks.find(k => state.pros[k].status === "requested");
    st = "rest";
    if (off) { const o = state.pros[off].offer; html = `<p class="label">Offre reçue</p><h2>${PROS[off].first} t’a préparé ton programme.</h2><p class="next-meta">${o.sessions.length} séances · ${o.price} € la séance · ${offTot(o)} € au total</p><div class="next-actions"><button class="btn btn--green" data-offer="${off}">Voir l’offre</button></div>` }
    else if (rq) html = `<p class="label">Demande envoyée</p><h2>En attente de l’offre de ${PROS[rq].first}.</h2><p class="next-meta">Appelle ou écris à ${PROS[rq].first} pour convenir du suivi et du prix. Son offre arrivera ici.</p>${contactHtml(rq)}`;
    else html = `<p class="label">Pas encore de programme</p><h2>Trouve le pro qui va te suivre, ${safe(state.profile.name)}.</h2><p class="next-meta">Ostéo, préparateur physique ou coach : il construit ton programme et l’ajuste chaque semaine d’après tes bilans.</p><div class="next-actions"><button class="btn btn--green" data-go="market">Trouver un pro</button></div>`;
  } else {
    st = "rest";
    html = `<p class="label">Programme terminé</p><h2>Bien joué, ${safe(state.profile.name)}.</h2><p class="next-meta">${coachFirst()} prépare la suite de ton programme.</p>`;
  }
  // Mot du pro : masqué sans pro ; à l'arrivée, son message d'offre plutôt qu'un bilan de semaine.
  const jl = state.pros?.jean, fresh = jl?.paid && dayDiff(jl.since, iso()) < 7;
  $("#next-note").hidden = jl?.status !== "linked";
  $("#next-quote").textContent = `« ${fresh ? (state.progs?.camille && jl.paid ? "Bienvenue ! On démarre tranquille : dis-moi après chaque séance comment tu t’es senti." : PROS.jean.quote) : PROS.jean.quote} »`;
  $("#next-session").className = "next is-" + st;
  $("#next-body").innerHTML = html;
}
function metricText(a) { return sports[a.sport].metrics.filter(([k]) => a.metrics?.[k] !== undefined && a.metrics[k] !== "").map(([k, l]) => `${a.metrics[k]} ${l.toLowerCase()}`).join(" · ") }
function icon(a) { return a.sport === "program" ? '<svg class="squig"><use href="#squiggle-static"/></svg>' : figure(SPORT_FIG[a.sport] || "jack") }
function row(a, detailed = false) {
  const metric = metricText(a), note = detailed && a.note ? ` · ${safe(a.note)}` : "";
  return `<article class="activity-row${a.sport === "program" ? " is-program" : ""}"><div class="activity-icon" aria-hidden="true">${icon(a)}</div><div><h3>${safe(label(a))}</h3><p><time>${dateLabel(a.date)}</time>${metric ? " · " + metric : ""}${note}</p></div><div class="numbers"><div><span>DURÉE</span><strong>${a.duration} min</strong></div><div><span>RESSENTI</span><strong>${a.intensity}/10</strong></div></div></article>`;
}
function idleFigs(root) { $$(".activity-icon svg.fig,.post svg.fig", root).forEach(s => s.pauseAnimations()) }
document.addEventListener("pointerover", e => {
  const r = e.target.closest?.(".activity-row,.post"); if (!r || reduceMotion) return;
  const svg = $("svg.fig", r); if (svg && svg.animationsPaused()) { svg.unpauseAnimations(); r.addEventListener("pointerleave", () => svg.pauseAnimations(), { once: true }) }
});

/* Activités : à venir (programme) puis historique (journal + séances réalisées) */
const dayFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "short" }), monFmt = new Intl.DateTimeFormat("fr-FR", { month: "short" });
function tlDate(day) { const x = new Date(day + "T12:00:00"); return `<div class="tl-date"><b>${x.getDate()}</b><span>${dayFmt.format(x).replace(".", "")} ${monFmt.format(x).replace(".", "")}</span></div>` }
function planCard(p) {
  const st = planStatus(p), r = state.plan[p.id], n = p.exercises.length;
  const right = st === "done"
    ? `<div class="numbers"><div><span>DURÉE</span><strong>${r.minutes} min</strong></div><div><span>RESSENTI</span><strong>${r.rpe}/10</strong></div></div>`
    : st === "today" && p.live
      ? `<button class="btn btn--green btn--play btn--sm" data-start>${ic("play")}Lancer</button>`
      : `<span class="pill pill--${st}">${{ missed: "Non réalisée", today: "Aujourd’hui", upcoming: "Prévue" }[st]}</span>`;
  const note = r?.note ? `<p class="tl-note">« ${safe(r.note)} »</p>` : "";
  return `<details class="tl-card is-plan is-${st}"${st === "today" ? " open" : ""}><summary><div class="activity-icon" aria-hidden="true"><svg class="squig"><use href="#squiggle-static"/></svg></div><div class="tl-body"><p class="tl-kicker">${sessionLabel(p)} · prévue par Jean Dupont</p><h3>${p.title}</h3><p>${n} exercice${n > 1 ? "s" : ""} · environ ${p.minutes} min</p>${note}</div>${right}</summary><ul class="exercises">${p.exercises.map(([name, fig, dose, , sp]) => `<li class="exercise">${exMedia(fig, name, sp?.img)}<div><h3>${safe(name)}</h3></div><span class="dose">${dose}</span></li>`).join("")}</ul></details>`;
}
/* Calendrier mensuel : un petit rond par séance, couleur selon la légende */
let selDay = null;
const longDay = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
function logItems() {
  return [
    ...state.activities.filter(a => a.sport !== "program").map(a => ({ date: a.date, a, min: a.duration })),
    ...PLAN.map(p => { const r = state.plan[p.id]; return { date: r?.done ? r.date : planDate(p), p, min: r?.done ? r.minutes : p.minutes } }),
  ];
}
function matches(i) { return filter === "all" || (filter === "plan" ? !!i.p : i.a?.sport === filter) }
function dot(i) {
  const st = i.p ? planStatus(i.p) : "free", name = i.p ? i.p.title : sports[i.a.sport].label;
  return `<i class="dot is-${st}${matches(i) ? "" : " is-dim"}" title="${safe(name)} · ${i.min} min"></i>`;
}
let selMonth = null;
const monthFmt = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });
// Photos d'exemple : free-exercise-db (domaine public), bilan terrain = photo du coach.
const EX_IMG = { jack: "ex/echauffement.jpg", lunge: "ex/fentes.jpg", shuffle: "ex/appuis.jpg", running: "ex/course.jpg", football: "coach.jpg" };
function exMedia(fig, name, img) { const ph = img || (EX_IMG[fig] ? "assets/img/" + EX_IMG[fig] : ""); return ph ? `<div class="ex-fig has-photo"><img src="${ph}" alt="${safe(name)}" loading="lazy"></div>` : `<div class="ex-fig">${figure(fig)}</div>` }
function renderTimeline() {
  const items = logItems(), today = iso();
  if (!selDay) selDay = today;
  if (!selMonth) selMonth = today.slice(0, 7);
  const first = selMonth + "-01", start = weekKey(first);
  const next = new Date(first + "T12:00:00"); next.setMonth(next.getMonth() + 1);
  const end = addDays(next.toISOString().slice(0, 10), -1), stop = addDays(weekKey(end), 6);
  const cells = [];
  for (let d = start; d <= stop; d = addDays(d, 1)) {
    const its = items.filter(i => i.date === d), out = d.slice(0, 7) !== selMonth;
    cells.push(`<button class="cal-day${out ? " is-out" : ""}${d === today ? " is-today" : ""}${d === selDay ? " is-sel" : ""}" data-day="${d}" aria-label="${longDay.format(new Date(d + "T12:00:00"))}${its.length ? ", " + its.length + " séance" + (its.length > 1 ? "s" : "") : ""}"><span>${Number(d.slice(8))}</span><span class="dots">${its.map(dot).join("")}</span></button>`);
  }
  const inMonth = items.filter(i => i.date.slice(0, 7) === selMonth && i.date <= today && (!i.p || state.plan[i.p.id]?.done));
  const title = monthFmt.format(new Date(first + "T12:00:00"));
  $("#timeline").innerHTML = `
    <div class="log-wrap">
      <div class="cal">
        <div class="cal-top">
          <h2 class="cal-title">${title}</h2>
          <p class="cal-sum">${inMonth.length} séance${inMonth.length > 1 ? "s" : ""} · ${inMonth.reduce((n, i) => n + i.min, 0)} min</p>
          <div class="cal-nav"><button data-month="-1" aria-label="Mois précédent">${ic("chev", "ic--prev")}</button><button data-month="0">Aujourd’hui</button><button data-month="1" aria-label="Mois suivant">${ic("chev")}</button></div>
        </div>
        <div class="cal-grid">${["lun", "mar", "mer", "jeu", "ven", "sam", "dim"].map(d => `<span class="cal-wd">${d}</span>`).join("")}${cells.join("")}</div>
        <div class="log-legend"><span><i class="dot is-free"></i>Activité libre</span><span><i class="dot is-done"></i>Séance faite</span><span><i class="dot is-upcoming"></i>Prévue par ${coachFirst()}</span><span><i class="dot is-missed"></i>Manquée</span></div>
      </div>
      <aside class="day" id="day"></aside>
    </div>`;
  renderDay();
}
function renderDay() {
  const its = logItems().filter(i => i.date === selDay).sort((x, y) => (x.p ? 0 : 1) - (y.p ? 0 : 1));
  const d = new Date(selDay + "T12:00:00"), rel = selDay === iso() ? "Aujourd’hui" : selDay === iso(-1) ? "Hier" : selDay === iso(1) ? "Demain" : "";
  const cards = its.map(i => i.p ? planCard(i.p) : `<div class="tl-card is-log">${row(i.a, true)}</div>`).join("");
  $("#day").innerHTML = `<p class="label">${rel || "&nbsp;"}</p><h2 class="day-title">${longDay.format(d)}</h2>
    ${cards || `<p class="day-empty">${selDay > iso() ? "Rien de prévu ce jour-là." : "Pas d’activité ce jour-là."}</p>`}`;
  idleFigs($("#day")); freeze($("#day"));
}
document.addEventListener("click", e => {
  const m = e.target.closest("#timeline [data-month]");
  if (m) {
    const k = Number(m.dataset.month);
    if (!k) { selMonth = iso().slice(0, 7); selDay = iso() }
    else { const d = new Date(selMonth + "-01T12:00:00"); d.setMonth(d.getMonth() + k); selMonth = d.toISOString().slice(0, 7) }
    renderTimeline(); return;
  }
  const c = e.target.closest("#timeline .cal-day"); if (!c) return;
  selDay = c.dataset.day;
  if (selDay.slice(0, 7) !== selMonth) { selMonth = selDay.slice(0, 7); renderTimeline() }
  else { $$("#timeline .cal-day").forEach(x => x.classList.toggle("is-sel", x === c)); renderDay() }
  if (matchMedia("(max-width:999px)").matches) $("#day").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
});
function renderFilters() {
  const options = [["all", "Tout"], ["plan", `Programme de ${coachFirst()}`], ...state.profile.sports.map(s => [s, sports[s].label])];
  $("#filters").innerHTML = options.map(([k, l]) => `<button class="filter ${filter === k ? "active" : ""}" data-filter="${k}">${sportIc(k)}${l}</button>`).join("");
  $$("[data-filter]").forEach(b => b.addEventListener("click", () => { filter = b.dataset.filter; renderFilters(); renderTimeline() }));
}

/* Profil : façon Instagram, avec XP et rang */
function initials() { const p = state.profile; return ((p.name?.[0] || "?") + (p.lastName?.[0] || "")).toUpperCase() }
function paintPic(el) {
  const a = state.profile.avatar;
  el.style.backgroundImage = a ? `url(${a})` : "";
  el.textContent = a ? "" : initials();
}
/* Écusson de rang : bouclier, forme du logo, ornements qui s'ajoutent à chaque niveau */
const CREST = [
  { f: "#e9e8e1", b: "#171717", m: "#171717", r: "#171717", t: "#fffefb" },
  { f: "#171717", b: "#1cec84", m: "#1cec84", r: "#1cec84", t: "#171717" },
  { f: "#1cec84", b: "#171717", m: "#171717", r: "#171717", t: "#1cec84" },
  { f: "#171717", b: "#defe5a", m: "#defe5a", r: "#defe5a", t: "#171717", l: "#1cec84" },
  { f: "#171717", b: "#1cec84", m: "#defe5a", r: "#defe5a", t: "#171717", l: "#defe5a" },
];
function star(cx, cy, r) { return Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; return `${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}` }).join(" ") }
function crest(i) {
  const c = CREST[i], shield = "M120 14 L206 44 V122 C206 180 168 218 120 238 C72 218 34 180 34 122 V44 Z";
  let leaves = "";
  if (c.l) for (let k = 0; k < 6; k++) {
    const a = (128 + k * 17) * Math.PI / 180, x = 120 + 108 * Math.cos(a), y = 132 + 108 * Math.sin(a), rot = 128 + k * 17 + 90;
    leaves += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="13" ry="5.5" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"/><ellipse cx="${(240 - x).toFixed(1)}" cy="${y.toFixed(1)}" rx="13" ry="5.5" transform="rotate(${-rot} ${(240 - x).toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  const chev = (i >= 2 ? `<path d="M76 62 L120 48 L164 62"/>` : "") + (i >= 3 ? `<path d="M88 78 L120 68 L152 78"/>` : "");
  const stars = i >= 4 ? `<g fill="${c.m}"><polygon points="${star(92, -2, 9)}"/><polygon points="${star(120, -10, 12)}"/><polygon points="${star(148, -2, 9)}"/></g>` : "";
  return `<svg class="crest crest--${i}" viewBox="0 -28 240 296" role="img" aria-label="Écusson ${RANKS[i][0]}">
    <g fill="${c.l || "none"}">${leaves}</g>${stars}
    <path d="${shield}" fill="${c.f}"/>
    <path d="${shield}" fill="none" stroke="${c.b}" stroke-width="7" transform="translate(120 126) scale(.86) translate(-120 -126)"/>
    <g fill="none" stroke="${c.b}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${chev}</g>
    <svg x="66" y="${i >= 3 ? 96 : 84}" width="108" height="78" color="${c.m}"><use href="#squiggle-static"/></svg>
    <path d="M14 198 H226 L212 219 L226 240 H14 L28 219 Z" fill="${c.r}"/>
    <text x="120" y="227" text-anchor="middle" fill="${c.t}" font-family="Outfit, sans-serif" font-weight="700" font-size="19" letter-spacing="3">${RANKS[i][0].toUpperCase()}</text>
  </svg>`;
}
function postCard(a) {
  const metric = a.plan ? a.plan.exercises.map(x => x[0]).join(" · ") : metricText(a);
  return `<article class="post${a.plan ? " is-program" : ""}">
    <div class="post-fig">${icon(a)}</div>
    <div class="post-body">
      <p class="post-kicker">${dateLabel(a.date)}${a.plan ? ` · programme de ${coachFirst()}` : ""}</p>
      <h3>${safe(a.plan ? a.plan.title : label(a))}</h3>
      <div class="post-nums"><span><b>${a.duration}</b> min</span><span><b>${a.intensity}</b>/10 ressenti</span></div>
      ${metric ? `<p class="post-metric">${metric}</p>` : ""}
      ${a.note ? `<p class="post-note">« ${safe(a.note)} »</p>` : ""}
    </div>
  </article>`;
}
function handle() { return "@" + [state.profile.name, state.profile.lastName].filter(Boolean).join(".").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9.]/g, "") }
function renderProfile() {
  const p = state.profile, pr = progress();
  paintPic($("#ig-pic")); paintPic($("#me-pic"));
  $("#ig-name").textContent = [p.name, p.lastName].filter(Boolean).join(" ");
  $("#ig-handle").textContent = handle();
  countUp($("#ig-sessions"), pr.sessions); countUp($("#ig-xp"), pr.xp); $("#ig-streak").innerHTML = `${ic("flame", "ig-flame sk-c-" + streakTier(pr.streak).key)}${pr.streak}`;
  $("#ig-bio").textContent = `${p.goal} · ${p.sports.map(s => sports[s].label).join(", ")}`;
  const done = PLAN.filter(x => state.plan[x.id]?.done).length, nxt = PLAN.find(x => ["today", "upcoming"].includes(planStatus(x)));
  const when = nxt && (planStatus(nxt) === "today" ? "aujourd’hui" : dateLabel(planDate(nxt)));
  // Un sportif peut être suivi par plusieurs pros : une carte par pro, invitations comprises, puis « Ajouter un pro ».
  const body = {
    jean: `<div class="pro-prog"><div class="pro-bar"><i style="--w:${Math.round(done / PLAN.length * 100)}%"></i></div><span><b>${done}/${PLAN.length}</b> séances du programme</span></div>
      ${nxt ? `<p class="pro-next">Prochaine : <b>${nxt.title}</b>, ${when}</p>` : `<p class="pro-next">Programme terminé.</p>`}`,
    lea: `<p class="pro-next">Prochain rendez-vous : <b>bilan du genou au cabinet</b>, ${dateLabel(addDays(iso(), 6))}</p>`,
  };
  const slides = proKeys().map(k => {
    const x = PROS[k], r = state.pros[k], idb = proId(k, r.status === "linked");
    if (r.status === "linked") return `<article class="pro-slide">${idb}<blockquote class="pro-quote">« ${x.quote} »</blockquote>${body[k] || `<p class="pro-next">${x.first} prépare ton premier programme.</p>`}
      <div class="pro-actions">${k === "jean" ? `<button class="btn btn--ink btn--sm" data-go="activities">Voir le programme</button>` : ""}<button class="btn btn--ghost-ink btn--sm" data-msg>Écrire à ${x.first}</button></div>
      ${state.reviews?.[k] ? `<p class="pro-rv">Ton avis : ${stars(state.reviews[k][0].stars)} <button class="linkish" data-review="${k}">Modifier</button> · <button class="linkish" data-review-del="${k}">Retirer</button></p>`
        : dayDiff(r.since || iso(), iso()) >= 14 ? `<p class="pro-rv">Suivi depuis ${Math.round(dayDiff(r.since, iso()) / 7)} semaines. <button class="linkish" data-review="${k}">Laisser un avis sur ${x.first}</button></p>` : ""}</article>`;
    if (r.status === "invited") { const left = inviteLeft(r);
      return `<article class="pro-slide is-wait">${idb}<p class="pro-next"><b>${x.first} t’invite à partager ton suivi.</b> Rien n’est partagé tant que tu n’as pas accepté.</p><p class="pro-meta">${left > 0 ? `Invitation valable encore ${left} jour${left > 1 ? "s" : ""}` : "Invitation expirée : demande un nouveau lien."}</p>
      ${left > 0 ? `<div class="pro-actions"><button class="btn btn--ink btn--sm" data-invite="${k}">Voir l’invitation</button></div>` : ""}</article>` }
    if (r.status === "requested") return `<article class="pro-slide is-wait">${idb}<p class="pro-next"><b>Demande envoyée ${ago(r.at)}.</b> Contacte ${x.first} pour convenir du suivi et du prix. Son offre apparaîtra ici.</p>${contactHtml(k)}</article>`;
    if (r.status === "offer") return `<article class="pro-slide is-offer">${idb}<p class="pro-next"><b>${x.first} t’a envoyé une offre.</b> ${r.offer.sessions.length} séances à ${r.offer.price} €, soit ${offTot(r.offer)} €.</p><div class="pro-actions"><button class="btn btn--green btn--sm" data-offer="${k}">Voir l’offre</button></div>${contactHtml(k)}</article>`;
    return `<article class="pro-slide is-wait">${idb}<p class="pro-next"><b>Demande envoyée.</b> ${x.first} doit l’accepter avant de voir tes séances.</p><p class="pro-meta">Envoyée ${ago(r.at)}</p></article>`;
  });
  const n = proKeys().length;
  if (!n) slides.push(`<article class="pro-slide pro-empty"><p class="pro-next"><b>Pas encore de pro.</b> Entre le code que ton coach ou ton ostéo t’a donné, ou trouves-en un.</p></article>`);
  $("#pro-card").innerHTML = `
    <div class="pro-head"><p class="label">${n === 1 ? "Mon professionnel" : n ? `Mes professionnels · ${n}` : "Mes professionnels"}</p><div class="pro-nav"${slides.length > 1 ? "" : " hidden"}><button data-pro="-1" aria-label="Précédent">${ic("chev", "ic--prev")}</button><button data-pro="1" aria-label="Suivant">${ic("chev")}</button></div></div>
    <div class="pro-track">${slides.join("")}</div>
    ${slides.length > 1 ? `<div class="pro-dots">${slides.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>` : ""}
    <div class="pro-add"${n ? "" : " data-open"}>
      <div class="pro-add-btns"><button class="btn btn--ink btn--sm" data-pro-add aria-expanded="${!n}" aria-controls="pro-code-form"><span aria-hidden="true">+</span> Ajouter un pro</button><button class="btn btn--ghost-ink btn--sm" data-go="market">Trouver un pro</button></div>
      <form class="pro-code" id="pro-code-form"><input id="pro-code" placeholder="Code, ex. SAMI-9D3F" autocomplete="off" autocapitalize="characters" aria-label="Code du pro"><button class="btn btn--green btn--sm">Valider</button></form><p class="error" id="pro-code-error"></p>
    </div>`;
  $("#summary-pros").innerHTML = proKeys().filter(k => state.pros[k].status === "linked").map(k => `${PROS[k].name} · ${PROS[k].role.toLowerCase()}`).join("<br>") || "Aucun pour l’instant";
  const track = $("#pro-card .pro-track");
  track.addEventListener("scroll", () => { const i = Math.round(track.scrollLeft / track.clientWidth); $$("#pro-card .pro-dots i").forEach((d, k) => d.classList.toggle("on", k === i)) }, { passive: true });
  $$(".hl-all-n").forEach(b => b.textContent = pr.sessions);
  const top = RANKS[RANKS.length - 1][1], at = v => Math.min(100, v / top * 100).toFixed(1) + "%";
  const gap = pr.next ? pr.next[1] - pr.xp : 0, need = Math.ceil(gap / (120 * pr.mult));
  renderStreak(pr);
  $("#xp").innerHTML = `
    <div class="rk">
      <div class="rk-crest">${crest(pr.ri)}</div>
      <div class="rk-next">
        <p class="label rk-label">Niveau ${pr.ri + 1} sur ${RANKS.length}
          <span class="info" tabindex="0" role="button" aria-label="Comment gagner de l’XP">i<span class="info-pop" role="tooltip"><b>Gagner de l’XP</b><span>Activité enregistrée <em>+40</em></span><span>Séance du programme <em>+120</em></span><span>Semaine où l’objectif est atteint <em>+150</em></span><span>Streak : chaque semaine d’affilée <em>+10 %</em></span><small>Les séances prévues par ton pro rapportent le plus : c’est la régularité qui compte, pas le volume.</small></span></span></p>
        <h2>${pr.rank}</h2>
        <p class="rk-xp"><b>${pr.xp.toLocaleString("fr-FR")}</b> XP</p>
        <p class="rk-gap">${pr.next ? `Il te manque <b>${gap} XP</b> pour l’écusson ${pr.next[0]}. ${need <= 1 ? `Une séance du programme de ${coachFirst()} suffit.` : `Environ ${need} séances du programme de Jean.`}` : "Tu as tous les écussons."}</p>
      </div>
    </div>
    <div class="course" aria-label="Parcours des rangs">
      <i class="course-done" style="--w:${at(pr.xp)}"></i>
      ${RANKS.map(([n, min], i) => `<span class="course-stop${pr.xp >= min ? " is-on" : ""}${i % 2 ? " is-up" : ""}${i === RANKS.length - 1 ? " is-end" : ""}" style="--x:${at(min)}"><b>${n}</b><small>${min} XP</small></span>`).join("")}
      <span class="course-me" style="--x:${at(pr.xp)}"><em>Toi</em></span>
    </div>`;

}
function renderStreak(pr) {
  const n = pr.streak, t = streakTier(n), el = $("#streak"); if (!el) return;
  const size = 104 + Math.min(n, 12) * 7, left = t.next ? t.next.min - n : 0;
  // les 8 dernières semaines, de la plus ancienne à celle-ci
  const now = weekKey(iso()), hist = Array.from({ length: 8 }, (_, i) => addDays(now, (i - 7) * 7)).map(k => ({ k, on: !!pr.weeks[k], run: pr.weeks[k]?.run || 0 }));
  const msg = !n ? "Fais une séance cette semaine pour allumer ta flamme."
    : !pr.live ? `<b>Sauve ta streak :</b> une séance avant dimanche et tu passes à ${n + 1} semaines (${multTxt(streakMult(n + 1))} XP).`
    : t.next ? `Encore ${left} semaine${left > 1 ? "s" : ""} pour la flamme <b>${t.next.name}</b>.` : "Tu as atteint la flamme la plus rare. Garde le rythme !";
  el.className = `streak sk-${t.key}`;
  el.style.setProperty("--sk", size + "px");
  el.innerHTML = `
    <div class="sk-badge" aria-hidden="true"><span class="sk-halo"></span><span class="sk-disc"></span>${ic("flame", "sk-ico")}<b class="sk-n">${n}</b></div>
    <div class="sk-body">
      <p class="label">Streak${n ? ` · <span class="sk-tier">${t.name}</span>` : ""}</p>
      <h2>${n} semaine${n > 1 ? "s" : ""} d’affilée</h2>
      <p class="sk-mult"><span class="sk-pill">${multTxt(pr.mult)} XP</span>${pr.bonus ? `<span><b>+${pr.bonus.toLocaleString("fr-FR")} XP</b> gagnés grâce à ta streak</span>` : `<span>Chaque semaine d’affilée ajoute 10 % d’XP, jusqu’à ×2.</span>`}</p>
      <p class="sk-next">${msg}</p>
      <ol class="sk-weeks" aria-label="Tes 8 dernières semaines">${hist.map((w, i) => `<li class="${w.on ? "is-on sk-c-" + streakTier(w.run).key : ""}${i === 7 ? " is-now" : ""}" title="${w.on ? `Semaine ${w.run} de la streak` : "Pas de séance"}">${ic("flame")}<small>${i === 7 ? "Cette sem." : `S-${7 - i}`}</small></li>`).join("")}</ol>
    </div>`;
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-msg]")) notify("La messagerie avec tes pros arrive dans une prochaine version.");
  const nb = e.target.closest("[data-pro]"); if (nb) { const t = $("#pro-card .pro-track"); t.scrollBy({ left: t.clientWidth * Number(nb.dataset.pro), behavior: reduceMotion ? "auto" : "smooth" }) }
});
$("#avatar-input").addEventListener("change", e => {
  const file = e.target.files[0]; if (!file) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const c = document.createElement("canvas"), s = 320, k = Math.max(s / img.width, s / img.height);
    c.width = c.height = s; c.getContext("2d").drawImage(img, (s - img.width * k) / 2, (s - img.height * k) / 2, img.width * k, img.height * k);
    state.profile.avatar = c.toDataURL("image/jpeg", .85); URL.revokeObjectURL(url); save(); renderProfile(); notify("Photo de profil mise à jour.");
  };
  img.src = url;
});

/* Wrapped : récap en story plein écran */
function wrapDay() {
  // Aujourd'hui s'il y a eu une séance, sinon le dernier jour actif.
  const done = entries().map(a => a.date).filter(d => d <= iso()).sort();
  return done.includes(iso()) ? iso() : done[done.length - 1] || iso();
}
function wrapData(scope) {
  const day = scope === "day" ? wrapDay() : null;
  const list = scope === "day" ? entries().filter(a => a.date === day) : scope === "week" ? weekActivities() : entries();
  const minutes = list.reduce((n, a) => n + a.duration, 0), bySport = {};
  list.forEach(a => bySport[a.sport] = (bySport[a.sport] || 0) + a.duration);
  const top = Object.entries(bySport).sort((a, b) => b[1] - a[1])[0];
  const longest = [...list].sort((a, b) => b.duration - a.duration)[0];
  return { scope, day, list, count: list.length, minutes, top, longest, freq: state.profile.frequency, pr: progress() };
}
function sportName(k) { return k === "program" ? "Renforcement" : sports[k].label }
function wrappedSlides(scope) {
  const d = wrapData(scope), { list, count, minutes, top, longest, freq } = d;
  const avg = count ? (list.reduce((n, a) => n + a.intensity, 0) / count).toFixed(1).replace(".", ",") : "–";
  const s = n => n > 1 ? "s" : "";
  const title = { day: d.day === iso() ? "Ta journée" : "Ta dernière séance", week: "Ta semaine", all: "Depuis le début" }[scope];
  const kick = scope === "day" ? longDay.format(new Date(d.day + "T12:00:00")) : scope === "week" ? "Semaine du " + weekLabel() : "Ton parcours";
  return [
    { theme: "ink", html: `<p class="st-kick">${kick}</p><h2>${title}<br>sur Lyftu.</h2><svg class="st-squig"><use href="#squiggle"/></svg>` },
    { theme: "green", html: `<p class="st-kick">Tu as bougé</p><strong class="st-big" data-count="${minutes}">${minutes}</strong><p class="st-unit">minutes</p><p class="st-foot">en ${count} séance${s(count)}${scope === "week" ? ", sur 7 jours" : ""}.</p>` },
    top && { theme: "paper", html: `<p class="st-kick">${scope === "day" ? "Au programme" : "Ton sport n°1"}</p><div class="st-fig">${top[0] === "program" ? '<svg class="squig"><use href="#squiggle-static"/></svg>' : figure(SPORT_FIG[top[0]] || "jack")}</div><h2>${top[0] === "program" ? "Ton programme" : sports[top[0]].label}</h2><p class="st-foot">${top[1]} minutes${scope === "day" ? "" : " au total"}.</p>` },
    scope === "week" && { theme: "lime", html: `<p class="st-kick">Objectif de la semaine</p><strong class="st-big" data-count="${Math.min(100, Math.round(count / freq * 100))}" data-suffix=" %">0</strong><p class="st-foot">${count} séance${s(count)} sur ${freq} visée${s(freq)}.</p>` },
    scope !== "day" && longest && { theme: "ink", html: `<p class="st-kick">Ta plus longue séance</p><strong class="st-big" data-count="${longest.duration}" data-suffix=" min">0</strong><p class="st-foot">${safe(label(longest))} · ${dateLabel(longest.date)}</p>` },
    count && { theme: "green", html: `<p class="st-kick">Effort ressenti moyen</p><strong class="st-big">${avg}<small>/10</small></strong><p class="st-foot">Ça reste entre toi et ${coachFirst()} : ce chiffre n’apparaît pas sur l’image partagée.</p>` },
    { theme: "ink", share: scope, html: `<div class="st-share"><div class="st-share-text"><p class="st-kick">À partager</p><h2>Défie<br>tes potes.</h2><p class="st-foot">Une image au format story, avec tes minutes, tes séances et ton rang. Ni ressenti, ni notes, ni infos sur ton suivi.</p><div class="st-actions"><button class="btn btn--green" data-story="share">${ic("share")}Partager en story</button><button class="btn btn--ghost" data-story="close">Fermer</button></div></div><div class="st-card"><img alt="Aperçu de la story à partager"></div></div>` },
  ].filter(Boolean);
}

/* Image story 1080 × 1920 dessinée sur un canvas */
function svgImage(id, color) {
  const sym = document.getElementById(id), vb = sym.getAttribute("viewBox");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" color="${color}" fill="${color}">${sym.innerHTML}</svg>`;
  return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg) });
}
async function storyCard(scope) {
  const d = wrapData(scope), W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  await Promise.all(["700 100px Outfit", "500 40px Outfit", "300 40px Outfit"].map(f => document.fonts.load(f)));
  const [logo, squig] = await Promise.all([svgImage("logo", "#fffefb"), svgImage("squiggle-static", "#1cec84")]);
  g.fillStyle = "#171717"; g.fillRect(0, 0, W, H);
  g.drawImage(squig, 470, 1660, 760, 760 * 680 / 950);
  g.drawImage(logo, 90, 110, 300, 300 * 318 / 922);
  const font = (w, px) => g.font = `${w} ${px}px Outfit, sans-serif`;
  g.textBaseline = "alphabetic";
  const when = scope === "day" ? longDay.format(new Date(d.day + "T12:00:00")) : scope === "week" ? "Semaine du " + weekLabel() : "Depuis le début";
  font(500, 34); g.fillStyle = "rgba(255,254,251,.6)"; g.textAlign = "right"; g.fillText(when, W - 90, 165); g.textAlign = "left";
  font(600, 44); g.fillStyle = "#defe5a"; g.letterSpacing = "8px";
  g.fillText({ day: d.day === iso() ? "MA JOURNÉE" : "MA SÉANCE", week: "MA SEMAINE", all: "MON PARCOURS" }[scope], 90, 470);
  g.letterSpacing = "-14px"; font(700, 380); g.fillStyle = "#fffefb"; g.fillText(String(d.minutes), 74, 820);
  g.letterSpacing = "-1px"; font(600, 84); g.fillText("minutes", 90, 930);
  const rows = [
    ["Séances", String(d.count)],
    d.top && [scope === "day" ? "Sport" : "Sport n°1", sportName(d.top[0])],
    scope === "week" ? ["Objectif", Math.min(100, Math.round(d.count / d.freq * 100)) + " %"] : ["Rang", d.pr.rank],
  ].filter(Boolean);
  rows.forEach(([k, v], i) => {
    const y = 1060 + i * 118;
    g.fillStyle = "rgba(255,254,251,.16)"; g.fillRect(90, y, W - 180, 2);
    g.letterSpacing = "0px"; font(300, 40); g.fillStyle = "rgba(255,254,251,.65)"; g.fillText(k, 90, y + 74);
    font(600, 52); g.fillStyle = "#fffefb"; g.textAlign = "right"; g.fillText(v, W - 90, y + 76); g.textAlign = "left";
  });
  g.letterSpacing = "-4px"; font(700, 150); g.fillStyle = "#1cec84"; g.fillText("À ton tour.", 84, 1560);
  g.letterSpacing = "0px"; font(500, 34); g.fillStyle = "rgba(255,254,251,.55)"; g.fillText("lyftu.edouardmouret.fr", 90, 1830);
  return c;
}
async function shareStory(scope) {
  const c = await storyCard(scope), blob = await new Promise(r => c.toBlob(r, "image/png"));
  const file = new File([blob], `lyftu-${{ day: "journee", week: "semaine", all: "parcours" }[scope]}.png`, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: "Ma séance Lyftu" }) } catch (e) { } return }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  notify("Image téléchargée : ajoute-la en story depuis ton téléphone.");
}
const story = $("#story");
let ST = null;
function openStory(scope) { ST = { slides: wrappedSlides(scope), i: 0, t: null }; story.hidden = false; document.body.classList.add("is-playing"); showSlide(0) }
function showSlide(i) {
  if (!ST) return;
  if (i >= ST.slides.length) return closeStory();
  ST.i = Math.max(0, i); const sl = ST.slides[ST.i];
  story.className = "story theme-" + sl.theme;
  story.innerHTML = `<div class="st-bars">${ST.slides.map((_, k) => `<i class="${k < ST.i ? "done" : k === ST.i ? "now" : ""}"></i>`).join("")}</div><button class="pl-btn st-close" data-story="close" aria-label="Fermer">${ic("x")}</button><button class="st-nav st-prev" data-story="prev" aria-label="Précédent"></button><button class="st-nav st-next" data-story="next" aria-label="Suivant"></button><div class="st-slide">${sl.html}</div>`;
  $$("[data-count]", story).forEach(el => countUp(el, Number(el.dataset.count), el.dataset.suffix || ""));
  freeze(story);
  if (sl.share) storyCard(sl.share).then(c => { const im = $(".st-card img", story); if (im) im.src = c.toDataURL("image/png") });
  clearTimeout(ST.t); if (!reduceMotion && !sl.share) ST.t = setTimeout(() => showSlide(ST.i + 1), 5200);
}
function closeStory() { if (!ST) return; clearTimeout(ST.t); ST = null; story.hidden = true; story.innerHTML = ""; document.body.classList.remove("is-playing") }
story.addEventListener("click", e => { const b = e.target.closest("[data-story]"); if (!b || !ST) return; const a = b.dataset.story; if (a === "share") { shareStory(ST.slides[ST.i].share); return } if (a === "close") closeStory(); else showSlide(ST.i + (a === "next" ? 1 : -1)) });
document.addEventListener("keydown", e => {
  if (!ST) return;
  if (e.key === "Escape") closeStory(); else if (e.key === "ArrowRight") showSlide(ST.i + 1); else if (e.key === "ArrowLeft") showSlide(ST.i - 1);
});

/* ---------- Pros : invitations, consentement, notifications ---------- */
// Côté sportif. Le pro invite par lien (?invite=CODE) : le sportif accepte et choisit ce qu'il partage.
// Le sportif saisit le code d'un pro : la demande part, le pro l'accepte (simulé ici après quelques secondes).
function proByCode(c) { c = (c || "").trim().toUpperCase(); return Object.keys(PROS).find(k => PROS[k].code === c) || Object.keys(PROS).find(k => c.startsWith(PROS[k].code.split("-")[0] + "-") && c.length >= PROS[k].code.split("-")[0].length + 5) }
function proKeys() { return Object.keys(state.pros || {}).filter(k => PROS[k]) }
const PRO_PORTRAIT = ["jean"];
function proSrc(k, big) { const x = PROS[k]; return x.photo || (big && PRO_PORTRAIT.includes(k) ? `assets/img/pros/${k}-portrait.jpg` : x.img ? `assets/img/${x.img}` : "") }
function proPic(k, cls = "pro-pic") { const x = PROS[k]; return `<span class="${cls}">${proSrc(k) ? `<img class="face" src="${proSrc(k)}" alt="">` : x.name.split(" ").map(w => w[0]).join("")}</span>` }
const CHECK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 10.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function proId(k, manage) { const x = PROS[k]; return `<div class="pro-id">${proPic(k)}<div><b>${x.name}</b><span>${x.role}</span></div>${manage ? `<button class="pro-share" data-manage="${k}" aria-label="Gérer le partage avec ${x.first}"><svg class="ico" aria-hidden="true"><use href="#i-share"/></svg>Partage</button>` : ""}</div>` }
function inviteLeft(r) { return Math.ceil((r.at + INVITE_DAYS * 24 * H - Date.now()) / (24 * H)) }
function ago(t) { const m = Math.round((Date.now() - t) / 6e4); if (m < 1) return "à l’instant"; if (m < 60) return `il y a ${m} min`; const h = Math.round(m / 60); if (h < 24) return `il y a ${h} h`; const d = Math.round(h / 24); return d === 1 ? "hier" : `il y a ${d} jours` }
function notifPush(n) { state.notifs = state.notifs || []; state.notifs.unshift({ id: id(), at: Date.now(), ...n }) }
function dropInvite(k) { state.notifs = (state.notifs || []).filter(n => !(n.kind === "invite" && n.pro === k)) }

const isOpenNotif = n => (n.kind === "invite" && state.pros[n.pro]?.status === "invited") || (n.kind === "offer" && state.pros[n.pro]?.status === "offer");
function renderBell() {
  const ns = state.notifs || [], open = ns.filter(isOpenNotif), unread = ns.filter(n => n.kind === "info" && !n.read).length + open.length;
  $("#bell-n").textContent = unread || ""; $("#bell-n").hidden = !unread;
  $("#bell").setAttribute("aria-label", unread ? `Notifications, ${unread} non lue${unread > 1 ? "s" : ""}` : "Notifications");
  $("#notif-list").innerHTML = ns.filter(n => n.kind === "info" || isOpenNotif(n)).map(n => {
    const x = PROS[n.pro], fresh = n.kind !== "info" || !n.read;
    const text = n.kind === "invite" ? `<b>${x.name}</b>, ${x.role.toLowerCase()}, veut suivre tes séances.` : n.kind === "offer" ? `<b>${x.name}</b> t’a envoyé son offre de suivi.` : safe(n.text);
    const act = n.kind === "invite" ? `<button class="btn btn--ink btn--sm" data-invite="${n.pro}">Voir l’invitation</button>` : n.kind === "offer" ? `<button class="btn btn--green btn--sm" data-offer="${n.pro}">Voir l’offre</button>` : "";
    return `<li class="nf${fresh ? " is-new" : ""}">${proPic(n.pro, "nf-pic")}<div><p>${text}</p><span>${ago(n.at)}</span>${act ? `<div class="nf-actions">${act}</div>` : ""}</div></li>`;
  }).join("") || `<li class="nf-empty">Rien de nouveau.</li>`;
}
function toggleBell(force) {
  const panel = $("#notif-panel"), show = force ?? panel.hidden;
  panel.hidden = !show; $("#bell").setAttribute("aria-expanded", show);
  if (show) { renderBell(); (state.notifs || []).forEach(n => n.read = true); save(); const c = $("#bell-n"); const inv = (state.notifs || []).filter(isOpenNotif).length; c.textContent = inv || ""; c.hidden = !inv }
}

function consentRow(key, title, sub, on, locked) {
  return `<label class="sw"><span><b>${title}</b><small>${sub}</small></span><input type="checkbox" name="${key}"${on ? " checked" : ""}${locked ? " disabled" : ""}></label>`;
}
function openConsent(k, mode) {
  const x = PROS[k], r = state.pros[k] || {}, sh = r.share || { feel: true, free: false, peers: false };
  const others = proKeys().filter(o => o !== k && state.pros[o].status === "linked").map(o => PROS[o].first);
  const head = { invite: "Invitation", request: "Demande de suivi", manage: "Partage" }[mode];
  const lead = ({
    invite: () => `<p class="cs-lead"><b>${x.first} veut suivre tes séances sur Lyftu.</b> Choisis ce que ${x.first} pourra voir. Rien n’est partagé avant ton accord.</p><p class="pro-meta">Invitation reçue ${ago(r.at)} · valable encore ${inviteLeft(r)} jours</p>`,
    request: () => `<p class="cs-lead"><b>Présente-toi à ${x.first}.</b> Tu recevras ses coordonnées pour en parler ensemble, puis ${x.first} t’enverra une offre dans l’app.</p>`,
    manage: () => `<p class="cs-lead"><b>${x.first} te suit depuis le ${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" }).format(new Date(r.since + "T12:00:00"))}.</b> Tu peux changer ce que tu partages quand tu veux.</p>`,
  })[mode]();
  const verb = mode === "manage" ? "voit" : "verra";
  const acts = {
    invite: `<button type="button" class="btn btn--ghost-ink" data-c="refuse">Refuser</button><button class="btn btn--ink" data-c="accept">Accepter et partager</button>`,
    request: `<button type="button" class="btn btn--ghost-ink" data-c="close">Annuler</button><button class="btn btn--ink" data-c="send">Envoyer la demande</button>`,
    manage: `<button type="button" class="cs-stop" data-c="stop">Arrêter le partage</button><button class="btn btn--ink" data-c="save">Enregistrer</button>`,
  }[mode];
  $("#consent-form").innerHTML = `
    <header class="dialog-head"><div><p class="label">${head}</p><h2 tabindex="-1">${x.name}</h2></div><button type="button" class="icon-btn" data-c="close" aria-label="Fermer">${ic("x")}</button></header>
    <div class="cs-pro">${proPic(k)}<div><b>${x.role}</b><span class="cs-check">${CHECK}${CHECKS[x.kind]}</span></div></div>
    ${lead}
    ${mode === "request" ? reqFields(x) : ""}
    <p class="label cs-h">Ce que ${x.first} ${verb}</p>
    <div class="cs-rows">
      ${consentRow("plan", "Tes séances", "Exercices faits, durée, date. Nécessaire au suivi.", true, true)}
      ${consentRow("feel", "Ton ressenti et tes notes", "La difficulté ressentie et ce que tu écris après chaque séance.", sh.feel)}
      ${consentRow("free", "Tes activités libres", "Foot, course, muscu… notés dans l’app.", sh.free)}
      ${others.length ? consentRow("peers", `Échanger avec ${others.join(" et ")}`, `Tes pros peuvent se coordonner sur ton programme.`, sh.peers) : ""}
    </div>
    <p class="cs-note">Tu peux modifier ces choix ou arrêter le partage à tout moment depuis ton profil.</p>
    <footer class="dialog-actions">${acts}</footer>`;
  $("#consent-form").dataset.pro = k;
  $("#consent").showModal(); $("#consent-form h2").focus();
}
function reqFields(x) {
  const p = state.profile;
  return `<div class="rq">
    <label class="pe-f"><span>Sport</span><select name="rq-sport">${p.sports.map(k => `<option value="${k}">${sports[k].label}</option>`).join("")}</select></label>
    <label class="pe-f"><span>Séances par semaine</span><select name="rq-freq">${[1, 2, 3, 4, 5].map(n => `<option${n === Math.min(5, p.frequency || 3) ? " selected" : ""}>${n}</option>`).join("")}</select></label>
    <label class="pe-f rq-wide"><span>Ton objectif</span><input name="rq-goal" value="${safe(p.goal || "")}" maxlength="80" placeholder="Ex. courir un 10 km en mars"></label>
    <fieldset class="rq-when rq-wide"><legend>Disponibilités</legend>${["Matin", "Midi", "Soir", "Week-end"].map(w => `<label><input type="checkbox" name="rq-when" value="${w}"><span>${w}</span></label>`).join("")}</fieldset>
    <label class="pe-f rq-wide"><span>Message (optionnel)</span><textarea name="rq-msg" maxlength="400" placeholder="Ton niveau, ce que tu attends du suivi…"></textarea>
      <small>Pas de détails médicaux ici : tu en parleras directement avec ${x.first}.</small></label></div>`;
}
function readShare() { const f = $("#consent-form"); return { feel: !!f.feel?.checked, free: !!f.free?.checked, peers: !!f.peers?.checked } }
$("#consent-form").addEventListener("click", e => {
  const b = e.target.closest("[data-c]"); if (!b) return; e.preventDefault();
  const k = $("#consent-form").dataset.pro, x = PROS[k], c = b.dataset.c;
  if (c === "close") { $("#consent").close(); return }
  if (c === "accept") { state.pros[k] = { status: "linked", since: iso(), share: readShare() }; dropInvite(k); notifPush({ kind: "info", pro: k, text: `Tu partages maintenant ton suivi avec ${x.first}.`, read: true }); notify(`${x.name} te suit maintenant.`) }
  if (c === "refuse") { delete state.pros[k]; dropInvite(k); notify(`Invitation refusée. ${x.first} ne voit rien.`) }
  if (c === "send") {
    const f = $("#consent-form"), goal = f["rq-goal"].value.trim();
    if (!goal) { f["rq-goal"].focus(); f["rq-goal"].setAttribute("aria-invalid", "true"); return }
    state.pros[k] = { status: "requested", at: Date.now(), share: readShare(), req: { sport: f["rq-sport"].value, freq: +f["rq-freq"].value, goal, when: $$("[name=rq-when]:checked", f).map(i => i.value), msg: f["rq-msg"].value.trim() } };
    notify(`Demande envoyée. Les coordonnées de ${x.first} sont dans ton profil.`);
  }
  if (c === "save") { state.pros[k].share = readShare(); notify("Partage mis à jour.") }
  if (c === "stop") {
    if (!confirm(`Arrêter le partage avec ${x.name} ? ${x.first} ne verra plus tes nouvelles séances.`)) return;
    delete state.pros[k]; notifPush({ kind: "info", pro: k, text: `Tu as arrêté le partage avec ${x.first}.`, read: true }); notify(`Partage arrêté avec ${x.first}.`);
  }
  save(); $("#consent").close(); render();
  if (c === "accept" || c === "send") showPro(k);
});
// Démo : le pro accepte la demande au bout de quelques secondes.
function settle() {
  let changed = false;
  proKeys().forEach(k => {
    const r = state.pros[k]; if (k === ME_PRO || r.status !== "requested" || Date.now() - r.at < 8000) return;
    const sp = r.req?.sport || state.profile.sports[0], freq = r.req?.freq || 3, t = TPL[tplFor(sp)].s, n = Math.max(t.length, freq * 2), step = Math.round(7 / freq);
    const sessions = Array.from({ length: n }, (_, i) => { const [title, , ex] = t[i % t.length]; return { id: id(), title, min: sessMinutes(ex), ex: ex.map(exCopy), date: addDays(iso(), i * step) } });
    Object.assign(r, { status: "offer", offer: { price: PROS[k].price, sessions, note: `Voilà ce que je te propose pour « ${r.req?.goal || state.profile.goal} ». On ajuste après chaque bilan.`, at: Date.now(), goal: r.req?.goal } });
    notifPush({ kind: "offer", pro: k }); notify(`${PROS[k].first} t’a envoyé une offre.`); changed = true;
  });
  proKeys().forEach(k => { const r = state.pros[k]; if (r.status === "pending" && Date.now() - r.at >= 4500) { state.pros[k] = { status: "linked", since: iso(), share: r.share }; notifPush({ kind: "info", pro: k, text: `${PROS[k].first} a accepté ta demande et voit maintenant tes séances.` }); notify(`${PROS[k].name} a accepté ta demande.`); changed = true } });
  if (changed) { save(); render() }
}
function showPro(k) { go("profile"); requestAnimationFrame(() => { const t = $("#pro-card .pro-track"), i = proKeys().indexOf(k); if (t && i > 0) t.scrollLeft = t.clientWidth * i }) }
function receiveInvite(k) {
  const r = state.pros[k];
  if (r?.status === "linked") { notify(`${PROS[k].name} te suit déjà.`); return }
  state.pros[k] = { status: "invited", at: Date.now() }; dropInvite(k); notifPush({ kind: "invite", pro: k }); save(); render();
  openConsent(k, "invite");
}
document.addEventListener("click", e => {
  if (e.target.closest("#bell")) { toggleBell(); return }
  const inv = e.target.closest("[data-invite]"); if (inv) { toggleBell(false); openConsent(inv.dataset.invite, "invite"); return }
  const mg = e.target.closest("[data-manage]"); if (mg) { openConsent(mg.dataset.manage, "manage"); return }
  if (!e.target.closest("#notif-panel")) toggleBell(false);
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#notif-panel").hidden) { toggleBell(false); $("#bell").focus() } });
document.addEventListener("submit", e => {
  if (e.target.id !== "pro-code-form") return; e.preventDefault();
  const k = proByCode($("#pro-code").value), err = $("#pro-code-error"), r = k && state.pros[k];
  if (!k) { err.textContent = "Code inconnu. Vérifie-le avec ton pro."; return }
  if (r?.status === "linked") { err.textContent = `${PROS[k].name} te suit déjà.`; return }
  if (r?.status === "pending") { err.textContent = `Demande déjà envoyée à ${PROS[k].first}.`; return }
  err.textContent = "";
  if (r?.status === "invited") openConsent(k, "invite"); else openConsent(k, "request");
});

/* ---------- Marketplace : on choisit un pro qui suit, pas un programme ---------- */
let mkKind = "all", mkSport = "all", mkPage = 0;
const MK_PAGE = 8, MK_SPON = 2;
// Classement : correspondance avec tes sports, puis note (avec un minimum d'avis), puis réactivité.
function mkScore(k) { const x = PROS[k], st = proStats(k), mine = state.profile?.sports || []; return x.sports.filter(s => mine.includes(s)).length * 2 + (st.n ? st.rating * Math.min(1, st.n / 3) : 3.5) + (st.resp <= 60 ? .6 : st.resp <= 1440 ? .3 : 0) }
function proStatusTag(k) { const r = state.pros?.[k]; return r?.status === "linked" ? `<span class="mk-tag is-on">Te suit déjà</span>` : r?.status === "offer" ? `<span class="mk-tag is-on">Offre reçue</span>` : ["pending", "requested"].includes(r?.status) ? `<span class="mk-tag">Demande envoyée</span>` : r?.status === "invited" ? `<span class="mk-tag">T’a invité</span>` : "" }
function renderMarket() {
  $("#mk-kinds").innerHTML = Object.entries(KINDS).map(([k, l]) => `<label><input type="radio" name="mk-kind" value="${k}"${k === mkKind ? " checked" : ""}><span>${l}</span></label>`).join("");
  const opts = [["all", "Tous les sports"], ...state.profile.sports.map(s => [s, sports[s].label])];
  $("#mk-sport").innerHTML = opts.map(([v, l]) => `<option value="${v}"${v === mkSport ? " selected" : ""}>${l}</option>`).join("");
  const all = Object.keys(PROS).filter(k => (mkKind === "all" || PROS[k].kind === mkKind) && (mkSport === "all" || PROS[k].sports.includes(mkSport)));
  // Mises en avant payées : au plus 2, en tête de la première page, en rotation chaque jour, toujours signalées.
  const day = Math.floor(Date.now() / 864e5), sp = all.filter(k => PROS[k].sponsored), boosted = sp.map((_, i) => sp[(i + day) % sp.length]).slice(0, MK_SPON);
  const organic = all.filter(k => !boosted.includes(k)).sort((p, q) => mkScore(q) - mkScore(p));
  const pages = Math.max(1, Math.ceil((organic.length + boosted.length) / MK_PAGE)); mkPage = Math.min(mkPage, pages - 1);
  const list = mkPage === 0 ? [...boosted, ...organic.slice(0, MK_PAGE - boosted.length)] : organic.slice(mkPage * MK_PAGE - boosted.length, (mkPage + 1) * MK_PAGE - boosted.length);
  $("#mk-count").textContent = `${all.length} pro${all.length > 1 ? "s" : ""}`;
  $("#mk-grid").innerHTML = list.map(k => { const x = PROS[k];
    return `<article class="mk-card"><button class="mk-open" data-pro-open="${k}" aria-label="Voir le profil de ${x.name}"></button>
      <div class="mk-photo">${proSrc(k) ? `<img src="${proSrc(k)}" alt="">` : `<span class="mk-ini">${x.name.split(" ").map(w => w[0]).join("")}</span>`}${proStatusTag(k)}${lvBadge(k, "lvb--sm")}</div>
      <div class="mk-body"><p class="mk-role">${x.role}</p><h3>${x.name}</h3><p class="mk-spec">${x.spec}</p>
      ${(() => { const st = proStats(k), b = badgesOf(k).filter(b => b.k !== "call").slice(0, 2); return `<p class="mk-rate">${st.n ? `<b>★ ${rate(st.rating)}</b> (${st.n} avis)` : "Nouveau"}</p>${b.length ? `<ul class="mk-badges">${b.map(b => `<li class="is-${b.k}">${badgeIcon(b.k)}${b.label}</li>`).join("")}</ul>` : ""}` })()}
      <p class="mk-where">${x.city} · ${x.where}</p>
      <ul class="mk-sports">${x.sports.map(s => `<li>${sportIc(s)}${sports[s].label}</li>`).join("")}</ul>
      <div class="mk-foot"><p class="mk-price"><b>${x.price} €</b> / séance</p><span class="mk-spots">${x.spots} place${x.spots > 1 ? "s" : ""}</span></div></div></article>` }).join("")
    || `<p class="muted">Aucun pro pour ce filtre pour l’instant.</p>`;
  $$("#mk-grid .mk-card").forEach((el, i) => el.classList.toggle("is-spon", boosted.includes(list[i])));
  $("#mk-pager").innerHTML = pages > 1 ? `<button data-mk-page="${mkPage - 1}" ${mkPage ? "" : "disabled"} aria-label="Page précédente">${ic("chev", "ic--prev")}</button>${Array.from({ length: pages }, (_, i) => `<button data-mk-page="${i}" class="${i === mkPage ? "is-on" : ""}"${i === mkPage ? ' aria-current="page"' : ""} aria-label="Page ${i + 1}">${i + 1}</button>`).join("")}<button data-mk-page="${mkPage + 1}" ${mkPage < pages - 1 ? "" : "disabled"} aria-label="Page suivante">${ic("chev")}</button>` : "";
}
document.addEventListener("click", e => {
  const p = e.target.closest("[data-mk-page]"); if (p && !p.disabled) { mkPage = +p.dataset.mkPage; renderMarket(); $("#market .mk-bar").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); return }
  const r = e.target.closest("[data-mk-rank]"); if (r) { const box = $("#mk-rank"); box.hidden = !box.hidden; r.setAttribute("aria-expanded", !box.hidden) }
});
$("#mk-kinds").addEventListener("change", e => { mkKind = e.target.value; mkPage = 0; renderMarket() });
$("#mk-sport").addEventListener("change", e => { mkSport = e.target.value; mkPage = 0; renderMarket() });
/* ---------- Réputation des pros : statistiques, badges, avis ---------- */
// Démo : chiffres et avis d'exemple pour des pros fictifs. Dans le produit, tout est calculé sur les 30 derniers jours.
const PRO_STATS = {
  jean: { resp: 95, done: 6, renew: 72, freeCall: false }, lea: { resp: 40, done: 14, renew: 81, freeCall: true },
  sami: { resp: 300, done: 3, renew: 60, freeCall: true }, claire: { resp: 50, done: 22, renew: 78, freeCall: false },
  ines: { resp: 180, done: 9, renew: 74, freeCall: true }, nathalie: { resp: 30, done: 31, renew: 85, freeCall: false },
  sacha: { resp: 600, done: 4, renew: 55, freeCall: true }, julie: { resp: 70, done: 11, renew: 69, freeCall: false },
  maxime: { resp: 45, done: 8, renew: 74, freeCall: true }, antoine: { resp: 240, done: 12, renew: 66, freeCall: false },
  bastien: { resp: 90, done: 15, renew: 80, freeCall: true }, mireille: { resp: 600, done: 27, renew: 77, freeCall: false },
  karim: { resp: 35, done: 7, renew: 71, freeCall: false }, lou: { resp: 120, done: 2, renew: 50, freeCall: true },
  philippe: { resp: 1500, done: 24, renew: 82, freeCall: false }, amina: { resp: 55, done: 9, renew: 76, freeCall: true },
  theo: { resp: 180, done: 5, renew: 63, freeCall: false }, margaux: { resp: 50, done: 13, renew: 79, freeCall: true },
  sofia: { resp: 80, done: 10, renew: 72, freeCall: false }, laurent: { resp: 300, done: 6, renew: 68, freeCall: false },
};
const DEMO_REVIEWS = {
  jean: [
    { id: "j1", who: "Emma R.", stars: 5, weeks: 6, d: -9, text: "Je reprenais la course après un été sans rien faire. Jean a adapté chaque semaine à ce que je lui disais, sans jamais forcer. J’ai fini le test 5 km sans douleur.", reply: "Merci Emma, bravo pour la régularité. On attaque la suite quand tu veux." },
    { id: "j2", who: "Marc D.", stars: 5, weeks: 12, d: -40, text: "Entorse de cheville en novembre, retour sur le terrain en février. Les bilans après chaque séance changent tout : il voit tout de suite quand ça coince." },
    { id: "j3", who: "Sofia B.", stars: 4, weeks: 8, d: -75, text: "Programme très clair et bien expliqué. Seul bémol, les réponses le week-end sont un peu longues." },
    { id: "j4", who: "Karim A.", stars: 5, weeks: 10, d: -120, text: "Jean a pris le temps de comprendre mon boulot et mes horaires. Les séances tiennent en 25 minutes, c’est ce qu’il me fallait." },
  ],
  lea: [
    { id: "l1", who: "Julien P.", stars: 5, weeks: 9, d: -14, text: "Léa m’a suivi après mon entorse du genou. Les exercices à la maison étaient simples, et elle les modifiait entre deux séances au cabinet." },
    { id: "l2", who: "Anaïs M.", stars: 5, weeks: 6, d: -50, text: "Très à l’écoute, répond vite. Je me suis sentie suivie même à distance." },
  ],
  sami: [{ id: "s1", who: "Yoann T.", stars: 4, weeks: 5, d: -30, text: "Bon suivi pour revenir au niveau de l’équipe. Un peu long à répondre parfois, mais les séances sont top." }],
  claire: [
    { id: "c1", who: "Lucie G.", stars: 5, weeks: 10, d: -6, text: "Tendinite d’Achille qui traînait depuis un an. Claire a baissé la charge au bon moment, je recours 3 fois par semaine." },
    { id: "c2", who: "Hugo V.", stars: 5, weeks: 8, d: -33, text: "Très pédagogue, chaque exercice est expliqué. Les visios sont efficaces." },
    { id: "c3", who: "Mélanie F.", stars: 5, weeks: 12, d: -90, text: "Je joue au tennis 3 fois par semaine sans douleur au coude. Merci !" },
  ],
  ines: [
    { id: "i1", who: "Baptiste L.", stars: 5, weeks: 16, d: -20, text: "Prépa d’avant-saison sérieuse, je n’ai pas eu une blessure de toute la phase aller." },
    { id: "i2", who: "Nicolas R.", stars: 4, weeks: 8, d: -60, text: "Programme exigeant mais bien dosé. J’aurais aimé un peu plus de vidéos." },
  ],
  nathalie: [
    { id: "n1", who: "Thibault C.", stars: 5, weeks: 24, d: -10, text: "Ligamentoplastie en mars, retour au rugby en novembre. Nathalie connaît chaque étape par cœur." },
    { id: "n2", who: "Inès K.", stars: 5, weeks: 20, d: -45, text: "Rassurante et précise. Les tests de reprise m’ont donné confiance avant de rejouer." },
    { id: "n3", who: "Paul M.", stars: 5, weeks: 18, d: -100, text: "Le meilleur suivi que j’ai eu, et pourtant j’en ai eu plusieurs." },
  ],
  sacha: [{ id: "a1", who: "Chloé D.", stars: 4, weeks: 10, d: -25, text: "Plan bien construit pour mon premier semi. Réponses parfois lentes." }],
  maxime: [{ id: "x1", who: "Julien B.", stars: 5, weeks: 10, d: -11, text: "Trois séances de 30 minutes, c’est exactement ce que je pouvais tenir. Maxime adapte quand j’ai une semaine chargée." }, { id: "x2", who: "Clara V.", stars: 4, weeks: 6, d: -48, text: "Motivant et clair. J’aurais aimé un peu plus de variété." }],
  antoine: [{ id: "x3", who: "Mathis R.", stars: 5, weeks: 12, d: -30, text: "Prépa d’été sérieuse, je suis arrivé à la reprise en forme pour la première fois." }],
  bastien: [{ id: "x4", who: "Élise P.", stars: 5, weeks: 16, d: -15, text: "Mon premier 50 km bouclé sans bobo. Le travail en descente change tout." }, { id: "x5", who: "Romain T.", stars: 5, weeks: 12, d: -70, text: "Très bon suivi, toujours à l’écoute des sensations." }, { id: "x6", who: "Nadia K.", stars: 4, weeks: 8, d: -95, text: "Plan efficace, réponses parfois un peu tardives." }],
  mireille: [{ id: "x7", who: "Patrick D.", stars: 5, weeks: 10, d: -20, text: "Mon épaule va beaucoup mieux, les exercices à la maison sont simples à suivre." }],
  karim: [{ id: "x8", who: "Yacine M.", stars: 5, weeks: 8, d: -9, text: "J’ai gagné en vitesse sur les 10 premiers mètres, ça se voit en match." }, { id: "x9", who: "Lucas F.", stars: 5, weeks: 10, d: -55, text: "Sérieux, précis, et toujours dispo pour expliquer." }],
  philippe: [{ id: "x10", who: "Benoît G.", stars: 5, weeks: 14, d: -40, text: "Entorse grave de la cheville, retour au rugby sans rechute. Philippe connaît le terrain." }, { id: "x11", who: "Arnaud S.", stars: 4, weeks: 10, d: -100, text: "Excellent suivi, mais long à répondre." }],
  amina: [{ id: "x12", who: "Sophie L.", stars: 5, weeks: 8, d: -13, text: "Plus de douleurs au dos en fin de journée. Les routines de 15 minutes sont parfaites." }],
  margaux: [{ id: "x13", who: "Thomas C.", stars: 5, weeks: 12, d: -24, text: "Plus aucune périostite depuis que je fais ses routines de renfo." }, { id: "x14", who: "Laure M.", stars: 5, weeks: 8, d: -61, text: "Très pédagogue, chaque exercice est justifié." }],
  sofia: [{ id: "x15", who: "Kevin A.", stars: 5, weeks: 9, d: -17, text: "Reprise du foot après mon genou, j’ai retrouvé confiance dans les appuis." }, { id: "x16", who: "Inès D.", stars: 4, weeks: 6, d: -44, text: "Bon suivi, exercices bien expliqués." }],
  laurent: [{ id: "x17", who: "Frédéric N.", stars: 5, weeks: 10, d: -35, text: "Reprise à 47 ans sans douleur. Patient et rigoureux." }],
  julie: [
    { id: "u1", who: "Romain S.", stars: 5, weeks: 8, d: -18, text: "Reprise de la muscu après 5 ans d’arrêt. Julie corrige la technique à partir de mes vidéos, c’est précieux." },
    { id: "u2", who: "Sarah T.", stars: 4, weeks: 6, d: -70, text: "Bon programme, progression douce. Parfait pour reprendre." },
  ],
};
function reviewsOf(k) {
  const mine = (state.reviews?.[k] || []).map(r => ({ ...r, mine: true }));
  return [...mine, ...(DEMO_REVIEWS[k] || []).map(r => ({ ...r, at: Date.now() + r.d * 864e5 }))].map(r => ({ ...r, reply: state.replies?.[r.id] ?? r.reply }));
}
function proStats(k) {
  const rv = reviewsOf(k), s = { ...PRO_STATS[k], ...(k === ME_PRO && state.freeCall != null ? { freeCall: state.freeCall } : {}) };
  s.n = rv.length; s.rating = rv.length ? Math.round(rv.reduce((n, r) => n + r.stars, 0) / rv.length * 10) / 10 : 0;
  return s;
}
const rate = r => r.toFixed(1).replace(".", ",");
function respTxt(m) { return m <= 60 ? "moins d’1 h" : m < 1440 ? `${Math.round(m / 60)} h environ` : "sous 48 h" }
const BI = {
  fast: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', super: '<path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  loyal: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', exp: '<use href="#i-award"/>',
  call: '<path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>',
};
const BADGES = [
  { k: "fast", label: "Répond en moins d’1 h", desc: "Temps de réponse médian sur 30 jours.", goals: s => [["Réponse", "1 h maximum", s.resp <= 60, respTxt(s.resp), "des réponses en moins d’1 h"]] },
  { k: "loyal", label: "Clients fidèles", desc: "Clients qui continuent après le premier mois.", goals: s => [["Continuent", "70 % minimum", s.renew >= 70, s.renew + " %", `${70 - s.renew} points de clients qui continuent`]] },
  { k: "call", label: "Premier appel offert", desc: "L’appel de lancement de 30 min est gratuit.", goals: s => [["Option", s.freeCall ? "visible sur ta fiche" : "à activer", !!s.freeCall, s.freeCall ? "activée" : "désactivée", "activer l’option"]] },
];
// Progression pro : des points pour ce qui aide vraiment le client, rien pour le volume.
const PRO_LEVELS = [
  { name: "1", min: 0, perks: ["Badge sous ta photo", "Fiche visible dans les résultats"] },
  { name: "2", min: 400, perks: ["Badge lumineux", "Plus haut dans les résultats"] },
  { name: "3", min: 900, perks: ["Badge vert animé", "Mis en avant dans ta ville"] },
  { name: "4", min: 1600, perks: ["Badge légende", "En tête des résultats", "Accès aux nouveautés en avant-première"] },
];
const XP_RULES = [["Bilan lu et commenté sous 48 h", 10], ["Programme ajusté après un bilan", 15], ["Programme créé pour un nouveau client", 20], ["Réponse à un avis", 5], ["Avis de 4 ou 5 étoiles", 30], ["Badge obtenu", 50], ["Suivi mené jusqu’à l’objectif", 100]];
const XP_BASE = 700; // points cumulés avant ce mois-ci (démo)
const DEMO_XP = [
  { d: -1, pts: 10, text: "Bilan de Hugo commenté" }, { d: -2, pts: 15, text: "Programme de Sarah ajusté après son bilan" },
  { d: -3, pts: 100, text: "Suivi d’Emma mené jusqu’à l’objectif" }, { d: -5, pts: 10, text: "Bilan de Yanis commenté" },
  { d: -8, pts: 30, text: "Avis 5 étoiles d’Emma" }, { d: -12, pts: 10, text: "Bilan de Thomas commenté" },
];
function xpLog() {
  const k = ME_PRO, mine = (state.reviews?.[k] || []).filter(r => r.stars >= 4).map(r => ({ at: r.at, pts: 30, text: `Avis ${r.stars} étoiles de ${r.who.split(" ")[0]}` }));
  return [...(state.proLog || []), ...mine, ...DEMO_XP.map(x => ({ ...x, at: Date.now() + x.d * 864e5 }))].sort((a, b) => b.at - a.at);
}
function proLevel() {
  const won = badgesOf(ME_PRO).length, xp = XP_BASE + won * 50 + xpLog().reduce((n, x) => n + x.pts, 0);
  let i = 0; PRO_LEVELS.forEach((l, j) => { if (xp >= l.min) i = j });
  return { xp, i, lv: PRO_LEVELS[i], next: PRO_LEVELS[i + 1], won };
}
function xpGain(pts, text) { state.proLog = [{ at: Date.now(), pts, text }, ...(state.proLog || [])].slice(0, 50) }
const nf = n => n.toLocaleString("fr-FR");
// Niveau d'un pro (0 à 3) : le sien d'après ses points, les autres d'après leurs suivis et leur note (démo).
function lvOf(k) {
  if (k === ME_PRO) return proLevel().i;
  const s = proStats(k); return s.done >= 20 && s.rating >= 4.8 ? 3 : s.done >= 12 ? 2 : s.done >= 5 ? 1 : 0;
}
const LV_TIER = ["lv-1", "sk-spark", "sk-green", "sk-legend"];
const lvBadge = (k, cls = "") => { const i = lvOf(k); return `<span class="lvb ${LV_TIER[i]} ${cls}" role="img" aria-label="Niveau ${i + 1}"><span class="sk-badge"><span class="sk-halo"></span><span class="sk-disc"></span>${ic("award", "sk-ico")}</span><b class="lvb-n">Niv. ${i + 1}</b></span>` };
function badgesOf(k) { const s = proStats(k); return BADGES.filter(b => b.goals(s).every(g => g[2])) }
const badgeIcon = (k, cls = "bdg-i") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${BI[k]}</svg>`;
const stars = n => `<span class="stars" aria-label="${n} sur 5">${"★★★★★".slice(0, Math.round(n))}<i>${"★★★★★".slice(Math.round(n))}</i></span>`;
function agoD(t) { const d = Math.round((Date.now() - t) / 864e5); return d < 1 ? "aujourd’hui" : d < 7 ? `il y a ${d} jour${d > 1 ? "s" : ""}` : d < 60 ? `il y a ${Math.round(d / 7)} semaine${Math.round(d / 7) > 1 ? "s" : ""}` : `il y a ${Math.round(d / 30)} mois` }
function reviewHtml(r, k, pro) {
  const x = PROS[k];
  return `<li class="rv${r.mine ? " is-mine" : ""}"><div class="rv-top"><b>${safe(r.who)}</b>${stars(r.stars)}</div>
    <p class="rv-meta">Suivi vérifié · ${r.weeks} semaine${r.weeks > 1 ? "s" : ""} avec ${x.first} · ${agoD(r.at)}${r.mine ? " · ton avis" : ""}</p>
    <p class="rv-text">${safe(r.text)}</p>
    ${r.reply ? `<div class="rv-reply"><b>Réponse de ${x.first}</b><p>${safe(r.reply)}</p>${pro ? `<button class="pv-act" data-rv-reply="${r.id}">Modifier</button>` : ""}</div>`
      : pro ? `<button class="pv-act" data-rv-reply="${r.id}">Répondre</button>` : ""}</li>`;
}
// Fiche pro (espace pro) : progression des badges et avis reçus.
let fiTab = "stats";
/* ---------- Porte-monnaie du pro (façon Vinted) ---------- */
// Chaque paiement client arrive en attente, puis devient disponible 7 jours après (délai de réclamation). Le pro vire son solde quand il veut.
const HOLD_DAYS = 7, IBAN = "FR76 •••• •••• •••• 4821";
const feeRate = () => [15, 13, 11, 9][proLevel().i];
const DEMO_TX = [
  { kind: "pay", who: "Thomas G.", n: 10, gross: 590, fee: 11, d: -2 },
  { kind: "pay", who: "Inès L.", n: 6, gross: 354, fee: 11, d: -5 },
  { kind: "pay", who: "Sarah B.", n: 12, gross: 708, fee: 11, d: -12 },
  { kind: "out", amount: 900, d: -16 },
  { kind: "pay", who: "Yanis C.", n: 8, gross: 472, fee: 13, d: -24 },
  { kind: "pay", who: "Emma R.", n: 6, gross: 354, fee: 13, d: -40 },
  { kind: "out", amount: 600, d: -45 },
  { kind: "pay", who: "Marc D.", n: 8, gross: 472, fee: 13, d: -58 },
];
const eur = v => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(v);
function walletTx() {
  const day = 864e5, now = Date.now();
  return [...(state.walletTx || []), ...DEMO_TX.map(t => ({ ...t, at: now + t.d * day }))].map(t => t.kind === "pay"
    ? { ...t, net: t.gross, pending: now - t.at < HOLD_DAYS * day, freeAt: t.at + HOLD_DAYS * day } : t).sort((a, b) => b.at - a.at);
}
function walletCredit(who, n, gross) { (state.walletTx = state.walletTx || []).unshift({ kind: "pay", who, n, gross, fee: feeRate(), at: Date.now() }) }
function walletSums() {
  const tx = walletTx(), r = c => Math.round(c * 100) / 100;
  return { tx, avail: r(tx.reduce((a, t) => a + (t.kind === "pay" ? (t.pending ? 0 : t.net) : -t.amount), 0)), pend: r(tx.filter(t => t.pending).reduce((a, t) => a + t.net, 0)) };
}
/* ---------- Abonnements pro ---------- */
const PLANS = [
  { k: "classic", name: "Classic", price: 300, pitch: "Faire partie de Lyftu", ref: "Référencement standard",
    feats: ["Ta fiche sur la marketplace", "Demandes de suivi et offres", "Paiements et porte-monnaie"] },
  { k: "premium", name: "Premium", price: 420, pitch: "Être mieux référencé", ref: "Référencement amélioré",
    feats: ["Tout Classic", "Meilleur référencement dans les recherches"] },
  { k: "superpremium", name: "SuperPremium", price: 480, pitch: "Le top du référencement", ref: "Première page",
    feats: ["Tout Premium", "Top du référencement : première page", "Suivi et bilans de tes clients"] }];
const PAYS = [[1, "En 1 fois"], [3, "En 3 fois sans frais"], [12, "En 12 fois sans frais"]];
const planOf = k => PLANS.find(p => p.k === k) || PLANS[2];
const ht = n => `${(Math.round(n * 100) / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} € HT`;
const hasSuivi = () => (state.sub?.plan || "superpremium") === "superpremium";
const PLAN_NOTE = `<aside class="plan-note">
  <p><b>Sans engagement.</b> Tu peux résilier à tout moment : les mois restants te sont remboursés. Le mois en cours reste facturé, et ton accès continue jusqu’à la fin du mois.</p>
  <p><b>Paiement en plusieurs fois sans frais.</b> Règle ton abonnement en 3 ou 12 fois, au même prix.</p></aside>`;
function planCards(sel, { pick = false, cur = null } = {}) {
  return `<div class="plans${pick ? " plans--pick" : ""}" ${pick ? 'role="radiogroup" aria-label="Abonnement"' : ""}>${PLANS.map((p, i) => {
    const on = p.k === sel, isCur = p.k === cur, up = cur && PLANS.findIndex(x => x.k === cur) < i;
    const head = `<div class="plan-top"><b>${p.name}</b>${p.k === "superpremium" ? `<span class="plan-badge">Le plus complet</span>` : ""}${isCur ? `<span class="plan-cur">Ton offre</span>` : ""}</div>
      <p class="plan-pitch">${p.pitch}</p>
      <p class="plan-price"><strong>${p.price} €</strong> HT / an</p><p class="plan-alt">soit ${p.price / 12} € HT par mois · ${p.price * 1.2} € TTC / an</p>
      <ul>${p.feats.map(f => `<li>${f}</li>`).join("")}</ul>`;
    return pick ? `<label class="plan plan--${p.k}${on ? " is-on" : ""}"><input type="radio" name="plan" value="${p.k}"${on ? " checked" : ""}>${head}</label>`
      : `<article class="plan plan--${p.k}${isCur ? " is-on" : ""}">${head}<div class="plan-act">${isCur ? `<span class="plan-here">Offre actuelle</span>`
        : `<button class="btn ${up ? "btn--green" : "btn--ghost-ink"} btn--sm" data-sub-plan="${p.k}">Passer à ${p.name}</button>`}</div></article>`;
  }).join("")}</div>`;
}
function payChips(pay, plan) {
  const p = planOf(plan), n = pay, each = p.price / n;
  return `<fieldset class="plan-pay"><legend>Paiement</legend><div class="chips">${PAYS.map(([v, l]) => `<label><input type="radio" name="pay" value="${v}"${v === n ? " checked" : ""}><span>${l}</span></label>`).join("")}</div>
    <p class="plan-due">${n === 1 ? `<b>${ht(p.price)}</b> aujourd’hui, pour un an.` : `<b>${ht(each)}</b> aujourd’hui, puis ${n - 1} × ${ht(each)} ${n === 3 ? "tous les 4 mois" : "chaque mois"}. Sans frais.`}</p></fieldset>`;
}
// Ce qui est remboursé si l'on résilie aujourd'hui : on paie jusqu'à la fin du mois en cours.
function subRefund(s = state.sub) {
  const p = planOf(s.plan), monthly = p.price / 12, a = new Date(s.since + "T12:00:00"), b = new Date();
  const used = Math.min(12, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1);
  const per = 12 / s.pay, paid = Math.min(s.pay, Math.ceil(used / per)) * p.price / s.pay;
  return { used, left: 12 - used, refund: Math.max(0, paid - used * monthly), endOfMonth: new Date(b.getFullYear(), b.getMonth() + 1, 0) };
}
const dLong = d => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(d);
function renderSub() {
  const s = state.sub, p = planOf(s.plan), r = subRefund(), renew = new Date(addDays(s.since, 365) + "T12:00:00");
  const next = s.pay === 1 ? null : (() => { const per = 12 / s.pay, k = Math.ceil(r.used / per), d = new Date(s.since + "T12:00:00"); d.setMonth(d.getMonth() + k * per); return k < s.pay ? d : null })();
  $("#pd-sub").innerHTML = `
    <header class="pd-head"><div><p class="pd-date">Abonnement</p><h1>Ton offre</h1></div></header>
    <section class="sub-now plan--${p.k}">
      <div class="sub-id"><span class="sub-medal">${ic("medal")}</span><div><p class="label">Abonnement</p><h2>${p.name}</h2><p class="pd-muted">${p.ref} · ${p.price} € HT / an</p></div></div>
      <dl class="sub-facts">
        <div><dt>Paiement</dt><dd>${PAYS.find(x => x[0] === s.pay)[1]}</dd></div>
        <div><dt>${s.cancelAt ? "Accès jusqu’au" : "Renouvellement"}</dt><dd>${dLong(s.cancelAt ? new Date(s.cancelAt + "T12:00:00") : renew)}</dd></div>
        <div><dt>Prochain paiement</dt><dd>${s.cancelAt ? "Aucun" : next ? `${ht(p.price / s.pay)} le ${dLong(next)}` : `${ht(p.price)} le ${dLong(renew)}`}</dd></div>
        <div><dt>Suivi et bilans clients</dt><dd>${hasSuivi() ? "Inclus" : "Avec SuperPremium"}</dd></div>
      </dl>
      ${s.cancelAt ? `<div class="sub-cancel is-set"><p><b>Résiliation programmée.</b> Ton accès continue jusqu’au ${dLong(new Date(s.cancelAt + "T12:00:00"))}. ${s.refund ? `Remboursement prévu : <b>${ht(s.refund)}</b>.` : "Les paiements à venir sont annulés."}</p><button class="btn btn--ink btn--sm" data-sub-keep>Garder mon abonnement</button></div>`
        : `<div class="sub-cancel"><button class="linkish" data-sub-cancel>Résilier mon abonnement</button></div>`}
    </section>
    <section class="fi-sec"><h2>Changer d’offre</h2>${planCards(null, { cur: s.plan })}</section>
    <section class="fi-sec sub-pay"><h2>Mode de paiement</h2>${payChips(s.pay, s.plan)}</section>
    ${PLAN_NOTE}`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-sub-plan]");
  if (b) {
    const p = planOf(b.dataset.subPlan);
    if (b.dataset.ok !== "1") { $$("[data-sub-plan]").forEach(x => { if (x !== b && x.dataset.ok) { delete x.dataset.ok; x.textContent = `Passer à ${planOf(x.dataset.subPlan).name}` } }); b.dataset.ok = "1"; b.textContent = `Confirmer : ${p.price} € HT / an`; return }
    state.sub.plan = p.k; delete state.sub.cancelAt; delete state.sub.refund; save(); renderSub(); renderProView();
    notify(`Abonnement ${p.name} activé. Le changement est ajusté au prorata sur tes prochains paiements.`); return;
  }
  const c = e.target.closest("[data-sub-cancel]");
  if (c) {
    const r = subRefund();
    if (c.dataset.ok !== "1") { c.dataset.ok = "1"; c.innerHTML = `Confirmer la résiliation : accès jusqu’au ${dLong(r.endOfMonth)}${r.refund ? `, ${ht(r.refund)} remboursés` : ""}`; return }
    const em = r.endOfMonth; state.sub.cancelAt = `${em.getFullYear()}-${String(em.getMonth() + 1).padStart(2, "0")}-${String(em.getDate()).padStart(2, "0")}`; state.sub.refund = r.refund; save(); renderSub();
    notify(r.refund ? `Résiliation enregistrée. ${ht(r.refund)} te seront remboursés.` : "Résiliation enregistrée. Les paiements à venir sont annulés."); return;
  }
  if (e.target.closest("[data-sub-keep]")) { delete state.sub.cancelAt; delete state.sub.refund; save(); renderSub(); notify("Ton abonnement continue."); return }
  if (e.target.closest("[data-sub-go]")) { pdTab("sub"); scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }) }
});
document.addEventListener("change", e => {
  if (e.target.matches("#pd-sub [name=pay]")) { state.sub.pay = +e.target.value; save(); renderSub(); notify("Mode de paiement mis à jour.") }
  if (e.target.closest("#plans-form") && e.target.matches("[name=plan],[name=pay]")) renderPlansPick();
});
function renderPlansPick() {
  const f = $("#plans-form"), plan = f.querySelector("[name=plan]:checked")?.value || "premium", pay = +(f.querySelector("[name=pay]:checked")?.value || 1);
  $("#plans-pick").innerHTML = planCards(plan, { pick: true }) + payChips(pay, plan) + PLAN_NOTE;
  $("#plans-go").innerHTML = `Commencer avec ${planOf(plan).name} ${ic("arrow", "ic--go")}`;
}
const lockCard = () => `<div class="lock-card"><span class="lock-ic">${ic("medal")}</span><div><b>Suivi et bilans réservés à SuperPremium</b><p>Vois les séances, les ressentis et les bilans de tes clients entre deux rendez-vous.</p></div><button class="btn btn--green btn--sm" data-sub-go>Voir les offres</button></div>`;

function renderWallet() {
  const { tx, avail, pend } = walletSums(), next = tx.filter(t => t.pending).sort((a, b) => a.freeAt - b.freeAt)[0];
  const dd = t => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(t));
  $("#pd-wallet").innerHTML = `
    <header class="wl-top"><p class="pd-date">Porte-monnaie</p>
      <p class="wl-bal">${eur(avail)}</p><p class="wl-sub">disponible</p>
      ${pend ? `<p class="wl-pend"><b>${eur(pend)}</b> en attente${next ? ` · ${eur(next.net)} disponibles le ${dd(next.freeAt)}` : ""}</p>` : ""}
      <div class="wl-act"><button class="btn btn--ink" data-wl-out ${avail > 0 ? "" : "disabled"}>Transférer vers mon compte</button><span>vers ${IBAN}</span></div>
      <details class="fi-more wl-how"><summary>Comment ça marche</summary>
        <ul><li>Quand un client paie son programme, le montant arrive ici.</li>
        <li>Il reste en attente ${HOLD_DAYS} jours, le temps qu’un éventuel problème soit signalé, puis il devient disponible.</li>
        <li>Tu transfères ton solde disponible quand tu veux, sans frais. Le virement arrive en 1 à 3 jours ouvrés.</li></ul></details>
    </header>
    <section class="fi-sec"><h2>Mouvements</h2>
      <ul class="wl-list">${tx.map(t => t.kind === "pay" ? `<li>
        <span class="wl-ic is-in" aria-hidden="true">${ic("arrow", "ic--down")}</span>
        <div><b>${t.who}</b><small>${t.n} séances</small></div>
        <div class="wl-r"><b class="is-in">+${eur(t.net)}</b><small>${t.pending ? `<span class="wl-tag">En attente</span>` : dd(t.at)}</small></div></li>`
      : `<li><span class="wl-ic" aria-hidden="true">${ic("arrow", "ic--up")}</span><div><b>Virement vers ton compte</b><small>${IBAN}</small></div><div class="wl-r"><b>−${eur(t.amount)}</b><small>${dd(t.at)}</small></div></li>`).join("")}</ul></section>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-wl-out]"); if (!b) return;
  const { avail } = walletSums(); if (avail <= 0) return;
  if (b.dataset.wlOut !== "ok") { b.dataset.wlOut = "ok"; b.textContent = `Confirmer le virement de ${eur(avail)}`; b.classList.replace("btn--ink", "btn--green"); return }
  (state.walletTx = state.walletTx || []).unshift({ kind: "out", amount: avail, at: Date.now() }); save(); renderWallet();
  notify(`Virement de ${eur(avail)} demandé. Il arrive sous 1 à 3 jours ouvrés.`);
});
function renderFiche() {
  const k = ME_PRO, s = proStats(k), rv = reviewsOf(k);
  // Prochain objectif : le badge le plus proche (hors option).
  const next = BADGES.filter(b => b.k !== "call").map(b => ({ b, miss: b.goals(s).filter(g => !g[2]) })).filter(x => x.miss.length).sort((a, c) => a.miss.length - c.miss.length)[0];
  const lead = next ? `Il te manque ${next.miss.map(g => g[4]).join(" et ")} pour obtenir <em>${next.b.label}</em>.` : "Tu as tous les badges. Ils sont recalculés chaque semaine : garde le rythme.";
  const L = proLevel(), pct = L.next ? Math.round((L.xp - L.lv.min) / (L.next.min - L.lv.min) * 100) : 100, log = xpLog();
  const month = log.filter(x => Date.now() - x.at < 30 * 864e5).reduce((n, x) => n + x.pts, 0);
  const x = PROS[k], nClients = proClients().filter(c => !["request", "offer"].includes(c.status)).length;
  $("#pd-fiche").innerHTML = `
    <header class="ig">
      <div class="ig-pp"><img src="${proSrc(k, true)}" alt="">${lvBadge(k)}</div>
      <div class="ig-main">
        <div class="ig-row"><h1>${x.name}</h1><button class="btn btn--ghost-ink ig-btn" data-ps-open>Modifier le profil</button><button class="btn btn--ghost-ink ig-btn" data-pro-open="${k}">Voir ma fiche publique</button></div>
        <ul class="ig-counts"><li><b>${nf(L.xp)}</b> points</li><li><b>${s.n}</b> avis</li><li><b>${nClients}</b> client${nClients > 1 ? "s" : ""} suivi${nClients > 1 ? "s" : ""}</li></ul>
        <div class="ig-bio"><p><b>${x.role}</b> · Niveau ${L.lv.name}</p><p>${x.headline}</p><p class="ig-where">${x.city} · ${x.where} · ${x.price} € / séance</p></div>
      </div>
      <ul class="ig-hl" aria-label="Badges">${BADGES.filter(b => b.k !== "call").map(b => { const won = b.goals(s).every(g => g[2]);
        return `<li class="${won ? "is-won" : ""}"><button data-fi-tab="prog" aria-label="${b.label}${won ? " : obtenu" : " : pas encore obtenu"}"><span>${badgeIcon(b.k)}</span><small>${b.label}</small></button></li>` }).join("")}</ul>
    </header>
    <nav class="fi-tabs" role="tablist" aria-label="Sections de ma fiche">
      <button role="tab" data-fi-tab="stats" aria-selected="${fiTab === "stats"}">Statistiques</button>
      <button role="tab" data-fi-tab="avis" aria-selected="${fiTab === "avis"}">Avis <span>${rv.length}</span></button>
      <button role="tab" data-fi-tab="prog" aria-selected="${fiTab === "prog"}">Progression</button>
    </nav>
    <section class="fi-panel" data-fi-panel="stats" role="tabpanel"${fiTab === "stats" ? "" : " hidden"}>
      <dl class="fi-kpi">
        <div><dt>Note moyenne</dt><dd>${s.n ? rate(s.rating) : "–"}<small>/ 5</small></dd><p>sur ${s.n} avis</p></div>
        <div><dt>Temps de réponse</dt><dd>${respTxt(s.resp).replace(" environ", "<small> environ</small>")}</dd><p>médiane sur 30 jours</p></div>
        <div><dt>Suivis menés au bout</dt><dd>${s.done}</dd><p>programmes terminés</p></div>
        <div><dt>Fidélité</dt><dd>${s.renew}<small> %</small></dd><p>continuent après le premier mois</p></div>
      </dl>
    </section>
    <section class="fi-panel" data-fi-panel="avis" role="tabpanel"${fiTab === "avis" ? "" : " hidden"}>
      <ul class="rv-list">${rv.map(r => reviewHtml(r, k, true)).join("")}</ul></section>
    <section class="fi-panel" data-fi-panel="prog" role="tabpanel"${fiTab === "prog" ? "" : " hidden"}>
      <p class="fi-lv">Niveau <em>${L.lv.name}</em></p>
      <div class="fi-xp"><div class="fi-bar"><i style="width:${pct}%"></i></div>
        <p><b>${nf(L.xp)} points</b>${L.next ? ` · encore ${nf(L.next.min - L.xp)} pour passer ${L.next.name}` : " · niveau maximum"} · +${month} ce mois-ci
        <button class="fi-i" data-fi-info aria-expanded="false" aria-controls="fi-pop" aria-label="Comment gagner des points">i</button></p>
        <div class="fi-pop" id="fi-pop" hidden>
      <div><h2>Ce qui rapporte des points</h2><ul class="fi-rules">${XP_RULES.map(([t, p]) => `<li><span>${t}</span><b>+${p}</b></li>`).join("")}</ul></div>
      <div><h2>Derniers points</h2><ul class="fi-log">${log.slice(0, 7).map(x => `<li><span>${safe(x.text)}<small>${agoD(x.at)}</small></span><b>+${x.pts}</b></li>`).join("")}</ul></div>
</div></div>
      <p class="fi-next">${lead}</p>
      <details class="fi-more"><summary>Les 4 niveaux et leurs avantages</summary>
      <ol class="fi-ladder">${PRO_LEVELS.map((l, j) => `<li class="${j === L.i ? "is-now" : j < L.i ? "is-past" : ""}"><span class="fi-ln">${j + 1}</span><b>Niveau ${l.name}</b><span class="fi-lmin">${nf(l.min)} pts</span><span class="fi-perks">${l.perks.join(" · ")}</span>${j === L.i ? `<em>Toi</em>` : ""}</li>`).join("")}</ol>
      </details>
      <details class="fi-more"><summary>Critères des badges</summary>
      <ol class="fi-rows">${BADGES.map(b => { const g = b.goals(s), ok = g.filter(x => x[2]).length, won = ok === g.length;
        return `<li class="fi-row${won ? " is-won" : ""}">
          <div class="fi-name">${badgeIcon(b.k)}<div><b>${b.label}</b><small>${b.desc}</small></div></div>
          <p class="fi-crit">${g.map(([l, need, m, v]) => `<span class="${m ? "is-ok" : ""}">${l} <b>${v}</b> <i>/ ${need}</i></span>`).join("")}</p>
          <div class="fi-state">${b.k === "call" ? `<label class="sw fi-sw"><span class="sr">Offrir le premier appel</span><input type="checkbox" data-free-call${s.freeCall ? " checked" : ""}></label>`
            : won ? `<span class="fi-won">Obtenu</span>` : `<span class="fi-steps" aria-label="${ok} sur ${g.length}">${g.map(x => `<i class="${x[2] ? "on" : ""}"></i>`).join("")}</span>`}</div></li>` }).join("")}</ol>
      </details>
    </section>`;
}
function openOffer(k, step = "offer") {
  const x = PROS[k], r = state.pros[k], o = r?.offer; if (!o) return;
  const n = o.sessions.length, d0 = o.sessions[0].date, d1 = o.sessions[n - 1].date, weeks = Math.max(1, Math.ceil((dayDiff(d0, d1) + 1) / 7)), avg = Math.round(o.sessions.reduce((a, s) => a + s.min, 0) / n);
  const head = `<header class="dialog-head"><div><p class="label">${step === "pay" ? "Paiement" : "Offre de suivi"}</p><h2 tabindex="-1">${step === "pay" ? "Confirme ton paiement" : `Ton programme avec ${x.first}`}</h2></div><button type="button" class="icon-btn" data-of-close aria-label="Fermer">${ic("x")}</button></header>`;
  $("#offer-body").innerHTML = step === "pay" ? head + `
    <div class="of-sum"><div><span>Programme avec ${x.name}</span><b>${n} × ${o.price},00 €</b></div><div><span>Engagement</span><b>Aucun : tu paies ce programme, rien de plus</b></div><div class="of-tot"><span>À payer aujourd’hui</span><b>${offTot(o)},00 €</b></div></div>
    ${PAY.stripe ? `<p class="of-stripe"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span>Paiement sécurisé par <b>Stripe</b> : tu saisis ta carte sur leur page, Lyftu ne la voit jamais.</span></p>
    <p class="of-testcard">Mode test : carte <b>4242 4242 4242 4242</b>, une date future, n’importe quel code.</p>` : ""}
    <p class="of-err" id="of-err" role="alert"></p>
    <footer class="dialog-actions"><button type="button" class="btn btn--ghost-ink" data-of-back>Retour</button><button type="button" class="btn btn--green" data-of-confirm="${k}">${PAY.stripe ? "Payer avec Stripe" : "Confirmer le paiement"}</button></footer>`
  : head + `
    <div class="cs-pro">${proPic(k)}<div><b>${x.name}</b><span>${x.role}</span></div></div>
    <p class="of-price"><b>${o.price} €</b> la séance <span>· ${n} séances, ${offTot(o)} € au total</span></p>
    <dl class="of-dl"><div><dt>Programme</dt><dd>${n} séances sur ${weeks} semaine${weeks > 1 ? "s" : ""}</dd></div><div><dt>Par séance</dt><dd>≈ ${avg} min</dd></div>
      <div><dt>Début</dt><dd>${new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date(d0 + "T12:00:00"))}</dd></div><div><dt>Suivi</dt><dd>Bilans lus, programme ajusté chaque semaine</dd></div></dl>
    ${o.note ? `<blockquote class="rq-msg">« ${safe(o.note)} »<cite>${x.first}</cite></blockquote>` : ""}
    <ol class="of-list">${o.sessions.slice(0, 4).map((s, i) => `<li><span>${String(i + 1).padStart(2, "0")}</span><b>${safe(s.title)}</b><small>${dateLabel(s.date)} · ≈ ${s.min} min</small></li>`).join("")}${n > 4 ? `<li class="of-more">et ${n - 4} autre${n > 5 ? "s" : ""} séance${n > 5 ? "s" : ""}</li>` : ""}</ol>
    <footer class="dialog-actions"><button type="button" class="btn btn--ghost-ink" data-of-no="${k}">Refuser</button><button type="button" class="btn btn--green" data-of-pay="${k}">Payer ${offTot(o)} € et commencer</button></footer>`;
  if (!$("#offer-dlg").open) $("#offer-dlg").showModal();
  $("#offer-dlg h2").focus();
}
const offTot = o => o.price * o.sessions.length;
/* ---------- Paiement Stripe (mode test) via pay-server, proxifié sur /mvp/api/ ---------- */
const PAY = { stripe: false };
fetch("api/health", { cache: "no-store" }).then(r => r.ok ? r.json() : {}).then(j => { PAY.stripe = !!j.configured }).catch(() => {});
async function startCheckout(k, btn) {
  const o = state.pros[k].offer, x = PROS[k], label = btn.textContent;
  btn.disabled = true; btn.textContent = "Redirection vers Stripe…"; $("#of-err").textContent = "";
  try {
    const r = await fetch("api/checkout", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pro: k, proName: x.name, sessions: o.sessions.length, price: o.price, fee: k === ME_PRO ? feeRate() : 15 }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.url) throw new Error(j.error);
    save(); location.href = j.url;
  } catch (err) { btn.disabled = false; btn.textContent = label; $("#of-err").textContent = `Le paiement n’a pas pu démarrer${err.message ? ` (${err.message})` : ""}. Réessaie dans un instant.` }
}
// Retour de Stripe : ?pay=ok&pro=…&sid=cs_test_… ou ?pay=cancel&pro=…
async function stripeReturn() {
  const q = new URLSearchParams(location.search), st = q.get("pay"), k = q.get("pro"), sid = q.get("sid") || "";
  if (!st) return;
  history.replaceState(null, "", location.pathname + location.hash);
  if (st === "cancel") { if (state.pros?.[k]?.status === "offer") openOffer(k, "pay"); notify("Paiement annulé : rien n’a été débité."); return }
  const j = await fetch("api/session?id=" + encodeURIComponent(sid), { cache: "no-store" }).then(r => r.json()).catch(() => ({}));
  if (j.paid && j.pro === k && state.pros?.[k]?.status === "offer") { payOffer(k); state.pros[k].paid.stripe = sid; save() }
  else if (!j.paid) notify("Stripe n’a pas confirmé le paiement. Rien n’a été débloqué.");
}
function payOffer(k) {
  const r = state.pros[k], o = r.offer, x = PROS[k];
  const sess = o.sessions.map((s, i) => ({ ...s, id: "s" + String(i + 1).padStart(2, "0"), done: false }));
  state.plan = {}; state.planStart = iso(); state.liveId = "s01"; state.planOverride = sess;
  state.progs = state.progs || {}; state.progs.camille = { sessions: sess, updated: Date.now(), goal: o.goal };
  if (o.goal) state.profile.goal = o.goal;
  state.pros[k] = { status: "linked", since: iso(), share: r.share, req: r.req, paid: { price: o.price, total: offTot(o), at: Date.now() } };
  if (k === ME_PRO) walletCredit(`${safe(state.profile.name)} ${safe((state.profile.lastName || "").charAt(0))}.`.replace(/ \.$/, ""), o.sessions.length, offTot(o));
  resetPlan();
  notifPush({ kind: "info", pro: k, text: `Paiement confirmé. Ton programme avec ${x.first} est débloqué.`, read: true });
  save(); $("#offer-dlg").close(); render(); go("dashboard");
  notify(`C’est parti ! Ta première séance avec ${x.first} est prête.`);
}
document.addEventListener("click", e => {
  const of = e.target.closest("[data-offer]"); if (of) { toggleBell(false); openOffer(of.dataset.offer); return }
  if (e.target.closest("[data-of-close]")) { $("#offer-dlg").close(); return }
  const pay = e.target.closest("[data-of-pay]"); if (pay) { openOffer(pay.dataset.ofPay, "pay"); return }
  if (e.target.closest("[data-of-back]")) { openOffer(Object.keys(state.pros).find(k => state.pros[k].status === "offer")); return }
  const ok = e.target.closest("[data-of-confirm]"); if (ok) { PAY.stripe ? startCheckout(ok.dataset.ofConfirm, ok) : payOffer(ok.dataset.ofConfirm); return }
  const no = e.target.closest("[data-of-no]"); if (no) {
    const k = no.dataset.ofNo; if (!confirm(`Refuser l’offre de ${PROS[k].first} ? Tu pourras en rediscuter avec ${PROS[k].first}.`)) return;
    state.pros[k].status = "requested"; delete state.pros[k].offer; save(); $("#offer-dlg").close(); render(); notify(`Offre refusée. ${PROS[k].first} peut t’en proposer une autre.`);
  }
});
const PLACES = ["Visio", "Salle", "Cabinet", "Terrain", "Court"];
let psPhoto;
function openSettings() {
  const x = PROS[ME_PRO], here = x.where.split(/, | et /).map(w => w.toLowerCase());
  psPhoto = x.photo;
  $("#ps-body").innerHTML = `<form id="ps-form"><header class="dialog-head"><div><p class="label">Paramètres</p><h2 tabindex="-1">Modifier mon profil</h2></div><button type="button" class="icon-btn" data-ps-close aria-label="Fermer">${ic("x")}</button></header>
    <div class="ps-photo"><img id="ps-img" src="${proSrc(ME_PRO, true)}" alt=""><div><label class="btn btn--ghost-ink ps-up">Changer la photo<input type="file" id="ps-file" accept="image/*" hidden></label>
      ${x.photo ? `<button type="button" class="linkish" data-ps-nophoto>Remettre la photo d’origine</button>` : ""}</div></div>
    <label class="field"><span>Accroche</span><textarea id="ps-headline" rows="2" maxlength="160" required>${safe(x.headline)}</textarea></label>
    <label class="field"><span>À propos</span><textarea id="ps-bio" rows="3" maxlength="400" required>${safe(x.bio)}</textarea></label>
    <div class="field-row"><label class="field"><span>Spécialité</span><input id="ps-spec" maxlength="40" value="${safe(x.spec)}" required></label>
      <label class="field"><span>Ville</span><input id="ps-city" maxlength="40" value="${safe(x.city)}" required></label></div>
    <fieldset class="ps-chips"><legend>Où tu suis tes clients</legend>${PLACES.map(p => `<label><input type="checkbox" name="ps-where" value="${p}"${here.includes(p.toLowerCase()) ? " checked" : ""}><span>${p}</span></label>`).join("")}</fieldset>
    <fieldset class="ps-chips"><legend>Sports</legend>${Object.entries(sports).filter(([k]) => !["other", "program"].includes(k)).map(([k, sp]) => `<label><input type="checkbox" name="ps-sport" value="${k}"${x.sports.includes(k) ? " checked" : ""}><span>${sportIc(k)}${sp.label}</span></label>`).join("")}</fieldset>
    <div class="field-row"><label class="field"><span>Tarif (€ / séance)</span><input id="ps-price" type="number" min="10" max="500" value="${x.price}" required></label>
      <label class="field"><span>Places ce mois-ci</span><input id="ps-spots" type="number" min="0" max="30" value="${x.spots}" required></label></div>
    <label class="sw ps-switch"><span><b>Offrir le premier appel</b></span><input type="checkbox" id="ps-call"${proStats(ME_PRO).freeCall ? " checked" : ""}></label>
    <p class="ps-err" id="ps-err" role="alert"></p>
    <footer class="dialog-actions">${state.proEdit ? `<button type="button" class="linkish ps-reset" data-ps-reset>Tout réinitialiser</button>` : ""}<button type="button" class="btn btn--ghost-ink" data-ps-close>Annuler</button><button class="btn btn--green">Enregistrer</button></footer></form>`;
  $("#ps-dlg").showModal(); $("#ps-dlg h2").focus();
}
document.addEventListener("click", e => {
  const pa = e.target.closest("[data-pro-add]"); if (!pa) return;
  const box = pa.closest(".pro-add"), open = !box.hasAttribute("data-open");
  box.toggleAttribute("data-open", open); pa.setAttribute("aria-expanded", open); if (open) $("#pro-code").focus();
});
document.addEventListener("click", e => {
  const bb = e.target.closest("[data-bdg]");
  $$(".pf-bdgs li.is-open").forEach(li => { if (!bb || li !== bb.parentNode) { li.classList.remove("is-open"); li.firstChild.setAttribute("aria-expanded", "false") } });
  if (bb) { const on = bb.parentNode.classList.toggle("is-open"); bb.setAttribute("aria-expanded", on) }
});
document.addEventListener("click", e => {
  if (e.target.closest("[data-ps-open]")) { openSettings(); return }
  if (e.target.closest("[data-ps-close]")) { $("#ps-dlg").close(); return }
  if (e.target.closest("[data-ps-nophoto]")) { psPhoto = undefined; $("#ps-img").src = PRO_PORTRAIT.includes(ME_PRO) ? `assets/img/pros/${ME_PRO}-portrait.jpg` : `assets/img/${PRO_DEFAULT.img}`; e.target.remove(); return }
  if (e.target.closest("[data-ps-reset]")) { delete state.proEdit; delete state.freeCall; save(); applyProEdit(); $("#ps-dlg").close(); renderProView(); renderFiche(); applyMode(); renderMarket(); notify("Profil réinitialisé."); return }
});
document.addEventListener("change", e => {
  if (e.target.id !== "ps-file" || !e.target.files[0]) return;
  shrink(e.target.files[0]).then(url => { psPhoto = url; $("#ps-img").src = url }).catch(() => { $("#ps-err").textContent = "Cette image ne peut pas être lue. Essaie un JPEG ou un PNG." });
});
document.addEventListener("submit", e => {
  if (e.target.id !== "ps-form") return; e.preventDefault();
  const val = id => $("#" + id).value.trim(), checked = n => $$(`#ps-form [name=${n}]:checked`).map(i => i.value);
  const where = checked("ps-where"), sp = checked("ps-sport");
  if (!where.length || !sp.length) { $("#ps-err").textContent = !where.length ? "Choisis au moins un lieu de suivi." : "Choisis au moins un sport."; return }
  const w = where.map((p, i) => i ? p.toLowerCase() : p), whereTxt = w.length > 1 ? w.slice(0, -1).join(", ") + " et " + w.at(-1) : w[0];
  state.proEdit = { headline: val("ps-headline"), bio: val("ps-bio"), spec: val("ps-spec"), city: val("ps-city"), where: whereTxt, sports: sp, price: +val("ps-price"), spots: +val("ps-spots") };
  if (psPhoto) state.proEdit.photo = psPhoto;
  state.freeCall = $("#ps-call").checked;
  try { save() } catch { delete state.proEdit.photo; save(); notify("Photo trop lourde pour être gardée dans le navigateur : le reste est enregistré.") }
  applyProEdit(); $("#ps-dlg").close(); renderProView(); renderFiche(); applyMode(); renderMarket(); notify("Profil mis à jour. Ta fiche publique aussi.");
});
function openReview(k) {
  const x = PROS[k];
  $("#rv-body").innerHTML = `<form id="rv-form" data-k="${k}"><header class="dialog-head"><div><p class="label">Ton avis sur ${x.name}</p><h2 tabindex="-1">Comment se passe ton suivi ?</h2></div><button type="button" class="icon-btn" data-rv-close aria-label="Fermer">${ic("x")}</button></header>
    <fieldset class="rv-stars"><legend class="sr">Note</legend>${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="rv-n" id="rv-${n}" value="${n}" required><label for="rv-${n}" title="${n} sur 5">★</label>`).join("")}</fieldset>
    <textarea id="rv-text" required minlength="20" maxlength="500" placeholder="Ce qui t’a aidé, ce qui pourrait être mieux… (20 caractères minimum)"></textarea>
    <p class="pv-fine">Affiché avec ton prénom et l’initiale de ton nom. ${x.first} peut y répondre publiquement. Tu peux le retirer quand tu veux.</p>
    <button class="btn btn--green btn--wide">Publier mon avis</button></form>`;
  $("#rv-dlg").showModal(); $("#rv-dlg h2").focus();
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-rv-close]")) { $("#rv-dlg").close(); return }
  const w = e.target.closest("[data-review]"); if (w) { openReview(w.dataset.review); return }
  const rm = e.target.closest("[data-review-del]"); if (rm) { delete state.reviews[rm.dataset.reviewDel]; save(); render(); notify("Ton avis est retiré."); return }
  const rp = e.target.closest("[data-rv-reply]"); if (rp) {
    const li = rp.closest(".rv"), id = rp.dataset.rvReply, cur = reviewsOf(ME_PRO).find(r => r.id === id)?.reply || "";
    li.querySelector(".rv-reply")?.remove(); rp.remove();
    li.insertAdjacentHTML("beforeend", `<form class="rv-rform" data-id="${id}"><textarea maxlength="400" required placeholder="Ta réponse, visible sur ta fiche">${safe(cur)}</textarea><button class="btn btn--ink btn--sm">Publier la réponse</button></form>`);
    li.querySelector("textarea").focus(); return;
  }
  const tab = e.target.closest("[data-pd-tab]"); if (tab) { pdTab(tab.dataset.pdTab); return }
  const ft = e.target.closest("[data-fi-tab]");
  if (ft) { fiTab = ft.dataset.fiTab; $$("#pd-fiche [role=tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.fiTab === fiTab)); $$("#pd-fiche [data-fi-panel]").forEach(p => p.hidden = p.dataset.fiPanel !== fiTab); if (!ft.matches("[role=tab]")) $("#pd-fiche .fi-tabs").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }) }
  const fi = e.target.closest("[data-fi-info]"), pop = $("#fi-pop");
  if (fi) { const open = pop.hidden; pop.hidden = !open; fi.setAttribute("aria-expanded", open); return }
  if (pop && !pop.hidden && !e.target.closest("#fi-pop")) { pop.hidden = true; $("[data-fi-info]")?.setAttribute("aria-expanded", "false") }
});
function pdTab(t) {
  $("#pd-dash").hidden = t !== "dash"; $("#pd-fiche").hidden = t !== "fiche"; $("#pd-wallet").hidden = t !== "wallet"; $("#pd-sub").hidden = t !== "sub";
  $$(".pd-nav nav button").forEach(b => b.classList.toggle("is-on", (b.dataset.pdTab || (b.hasAttribute("data-pd-home") ? "dash" : "")) === t));
  if (t === "fiche") { closeDrawer(); renderFiche() }
  if (t === "wallet") { closeDrawer(); renderWallet() }
  if (t === "sub") { closeDrawer(); renderSub() }
}
document.addEventListener("change", e => { if (e.target.matches("[data-free-call]")) { state.freeCall = e.target.checked; save(); renderFiche(); notify(e.target.checked ? "Premier appel offert : affiché sur ta fiche." : "Option retirée de ta fiche.") } });
document.addEventListener("submit", e => {
  if (e.target.id === "rv-form") {
    e.preventDefault(); const k = e.target.dataset.k, n = +($("input[name=rv-n]:checked")?.value || 0), text = $("#rv-text").value.trim(); if (!n || text.length < 20) return;
    const p = state.profile, since = state.pros[k]?.since || iso(), was = badgesOf(k).length;
    state.reviews = state.reviews || {};
    state.reviews[k] = [{ id: "me-" + k, who: `${p.name}${p.lastName ? " " + p.lastName[0] + "." : ""}`, stars: n, text, weeks: Math.max(2, Math.round(dayDiff(since, iso()) / 7)), at: Date.now() }];
    save(); $("#rv-dlg").close(); render();
    notify(`Merci, ton avis est publié sur la fiche de ${PROS[k].first}.`);
  } else if (e.target.matches(".rv-rform")) {
    e.preventDefault(); const t = e.target.querySelector("textarea").value.trim(); if (!t) return;
    state.replies = state.replies || {}; const first = !state.replies[e.target.dataset.id] && !reviewsOf(ME_PRO).find(r => r.id === e.target.dataset.id)?.reply;
    state.replies[e.target.dataset.id] = t; if (first) xpGain(5, "Réponse à un avis"); save(); renderFiche(); notify(first ? "Réponse publiée. +5 points" : "Réponse modifiée.");
  }
});
$("#rv-dlg").addEventListener("click", e => { if (e.target === $("#rv-dlg")) $("#rv-dlg").close() });

function openProDialog(k) {
  const x = PROS[k], r = state.pros?.[k];
  const cta = state.mode === "pro" && k === ME_PRO ? `<p class="pd-wait">Aperçu de ta fiche publique.</p>`
    : r?.status === "linked" ? `<button class="btn btn--ghost-ink" data-manage="${k}">${x.first} te suit déjà · Partage</button>`
    : r?.status === "pending" ? `<p class="pd-wait">Demande envoyée. ${x.first} doit l’accepter.</p>`
    : r?.status === "requested" ? `<p class="pd-wait">Demande envoyée. En attente de l’offre de ${x.first}.</p>${contactHtml(k)}`
    : r?.status === "offer" ? `<button class="btn btn--green" data-offer="${k}">Voir l’offre de ${x.first}</button>`
    : r?.status === "invited" ? `<button class="btn btn--ink" data-invite="${k}">Voir l’invitation de ${x.first}</button>`
    : `<button class="btn btn--green" data-ask="${k}">Demander un suivi</button>`;
  const pic = proSrc(k, true);
  const where = x.where.split(/, | et /).map(w => w.charAt(0).toUpperCase() + w.slice(1)), st = proStats(k), bd = badgesOf(k), rv = reviewsOf(k);
  $("#pro-dialog-body").innerHTML = `
    <button type="button" class="icon-btn pf-x" data-pd-close aria-label="Fermer">${ic("x")}</button>
    <aside class="pf-card">
      <figure class="pf-pic">${pic ? `<img src="${pic}" alt="">` : `<span>${x.name.split(" ").map(w => w[0]).join("")}</span>`}${lvBadge(k)}</figure>
      <div class="pf-cbody">
        <h2 tabindex="-1">${x.first}</h2><p class="pf-role">${x.role}</p>
        <p class="pf-new">${st.n ? `${stars(st.rating)} <b>${rate(st.rating)}</b> · <a href="#pf-avis" data-pf-avis>${st.n} avis</a>` : "Nouveau sur Lyftu · pas encore d’avis"}</p>
        <dl class="pf-rows"><div><dt>Tarif</dt><dd><b>${x.price} €</b>/séance</dd></div><div><dt>Réponse</dt><dd>${respTxt(st.resp)}</dd></div><div><dt>Suivis menés au bout</dt><dd>${st.done}</dd></div><div><dt>Places</dt><dd>${x.spots} ce mois-ci</dd></div></dl>
        ${cta}
        <p class="pf-ver">${CHECK}${CHECKS[x.kind]}</p>
      </div>
    </aside>
    <div class="pf-main">
      <p class="pf-kicker">${x.city} · ${where.join(" · ")}</p>
      <h3 class="pf-headline">${x.headline}</h3>
      ${bd.length ? `<ul class="pf-bdgs" aria-label="Badges">${bd.map(b => `<li class="is-${b.k}"><button type="button" data-bdg aria-expanded="false" aria-label="${b.label}">${badgeIcon(b.k)}</button><span class="pf-tip" role="tooltip">${b.label}</span></li>`).join("")}</ul>` : ""}
      <ul class="pf-tags">${x.sports.map(k2 => `<li>${sportIc(k2)}${sports[k2].label}</li>`).join("")}<li>${x.spec}</li></ul>
      <section><h4>À propos de ${x.first}</h4><p>${x.bio}</p></section>
      <section><h4>Le suivi</h4>
        <p>Réponse sous 48 h, appel de 30 min${st.freeCall ? " offert" : ""}, puis ton programme dans l’app, ajusté après tes bilans. Tu ne paies qu’une fois d’accord.</p></section>
      <section id="pf-avis"><h4>${rv.length ? `Avis · ${rate(st.rating)}/5 sur ${rv.length}` : "Avis"}</h4>
        ${rv.length ? `<ul class="rv-list">${rv.map(r => reviewHtml(r, k)).join("")}</ul>` : `<p>Pas encore d’avis.</p>`}</section>
    </div>`;
  $("#pro-dialog").showModal(); $("#pro-dialog h2").focus();
  $("[data-pf-avis]", $("#pro-dialog"))?.addEventListener("click", ev => { ev.preventDefault(); $("#pf-avis").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }) });
}
document.addEventListener("click", e => {
  const o = e.target.closest("[data-pro-open]"); if (o) { openProDialog(o.dataset.proOpen); return }
  if (e.target.closest("[data-pd-close]")) { $("#pro-dialog").close(); return }
  const a = e.target.closest("[data-ask]"); if (a) { $("#pro-dialog").close(); openConsent(a.dataset.ask, "request"); return }
  if (e.target.closest("#pro-dialog [data-manage],#pro-dialog [data-invite],#pro-dialog [data-offer]")) $("#pro-dialog").close();
});
$("#pro-dialog").addEventListener("click", e => { if (e.target === $("#pro-dialog")) $("#pro-dialog").close() });

/* ---------- Espace pro (démo : Jean Dupont) ---------- */
// Clients fictifs : événements datés par rapport à aujourd'hui (d = décalage en jours).
const FAKE_CLIENTS = [
  { key: "hugo", name: "Hugo Lefèvre", face: "assets/img/hugo.png", goal: "Reprendre le football", sport: "football", done: 4, total: 8,
    ev: [{ d: -5, s: "done" }, { d: -3, s: "free" }, { d: -2, s: "done" }, { d: 1, s: "plan" }],
    hist: [{ d: -2, title: "Proprioception et sauts", min: 28, rpe: 6, note: "Plus aucune gêne en descente." }, { d: -5, title: "Renforcement cheville", min: 24, rpe: 5, note: "" }], share: { feel: true, free: true } },
  { key: "sarah", name: "Sarah Benoît", face: "assets/img/sarah.png", goal: "Préparer un trail de 30 km", sport: "running", done: 9, total: 12,
    ev: [{ d: -6, s: "done" }, { d: -4, s: "done" }, { d: -1, s: "missed" }, { d: 2, s: "plan" }],
    hist: [{ d: -4, title: "Sortie longue en côte", min: 95, rpe: 8, note: "Grosse fatigue sur la fin, mollets durs." }, { d: -6, title: "Fractionné court", min: 45, rpe: 7, note: "" }], share: { feel: true, free: false } },
  { key: "thomas", name: "Thomas Garnier", face: "assets/img/thomas.png", goal: "Retrouver le rythme du club", sport: "rugby", done: 2, total: 10,
    ev: [{ d: -2, s: "done" }, { d: 0, s: "done" }, { d: 3, s: "plan" }],
    hist: [{ d: 0, title: "Gainage et appuis", min: 35, rpe: 5, note: "Bonne séance, rien à signaler." }, { d: -2, title: "Mobilité hanches", min: 25, rpe: 4, note: "" }], share: { feel: true, free: true } },
  { key: "emma", name: "Emma Roussel", face: "assets/img/emma.png", goal: "Reprendre la course après l’été", sport: "running", done: 6, total: 6,
    ev: [{ d: -6, s: "done" }, { d: -3, s: "done" }],
    hist: [{ d: -3, title: "Test 5 km", min: 31, rpe: 7, note: "Programme fini, on fait la suite ?" }], share: { feel: true, free: false } },
  { key: "yanis", name: "Yanis Cherif", face: "assets/img/yanis.png", goal: "Préparer la saison de tennis", sport: "tennis", done: 3, total: 8,
    ev: [{ d: -5, s: "done" }, { d: -2, s: "missed" }, { d: 1, s: "plan" }],
    hist: [{ d: -5, title: "Vitesse et déplacements", min: 40, rpe: 6, note: "" }], share: { feel: false, free: false } },
];
FAKE_CLIENTS.push({ key: "nora", name: "Nora Petit", face: "", goal: "Courir mon premier 10 km", sport: "running", done: 0, total: 0, ev: [], hist: [], share: { feel: true, free: true },
  req: { h: -5, sport: "running", freq: 3, goal: "Courir mon premier 10 km", when: ["Soir", "Week-end"], msg: "Je cours 2 fois par semaine depuis septembre, environ 5 km. J’aimerais un plan pour le 10 km de Montpellier en mars." } });
FAKE_CLIENTS.push({ key: "lucas", name: "Lucas Girard", face: "", goal: "Reprendre la musculation", sport: "strength", done: 0, total: 0, ev: [], hist: [], share: { feel: true, free: true } });
const DAYS1 = ["L", "M", "M", "J", "V", "S", "D"];
let pdStatus = "all", pdSport = "all", pdQuery = "", pdPage = 0, pdOpen = null;
const PD_PAGE = 15;
function proClients() {
  const today = iso(), mon = weekKey(today), wk = Array.from({ length: 7 }, (_, k) => addDays(mon, k));
  const list = [], link = state.pros?.[ME_PRO], me = state.profile;
  if (link?.status === "linked") {
    const sh = link.share || {}, week = wk.map(d => {
      const p = PLAN.find(x => planDate(x) === d), r = p && state.plan[p.id];
      if (p) return r?.done ? "done" : d < today ? "missed" : "plan";
      return sh.free && state.activities.some(a => a.date === d) ? "free" : "";
    });
    const done = PLAN.filter(p => state.plan[p.id]?.done).sort((a, b) => state.plan[b.id].date.localeCompare(state.plan[a.id].date));
    const hist = done.slice(0, 3).map(p => { const r = state.plan[p.id]; return { date: r.date, title: p.title, min: r.minutes, rpe: sh.feel ? r.rpe : null, note: sh.feel ? r.note : "", sets: r.sets, setsPlanned: r.setsPlanned } });
    list.push({ key: "camille", name: [me.name, me.lastName].filter(Boolean).join(" "), face: me.avatar, goal: me.goal, sport: me.sports[0], done: done.length, total: PLAN.length, week, hist, share: sh });
  } else if (["requested", "offer"].includes(link?.status)) {
    list.push({ key: "camille", name: [me.name, me.lastName].filter(Boolean).join(" "), face: me.avatar, goal: link.req?.goal || me.goal, sport: link.req?.sport || me.sports[0], done: 0, total: 0, week: wk.map(() => ""), hist: [], share: link.share || {}, req: { ...link.req, at: link.at }, offer: link.offer });
  }
  FAKE_CLIENTS.forEach(c => {
    if (state.fakeDeclined?.[c.key]) return;
    if (c.req) { list.push({ ...c, week: wk.map(() => ""), req: { ...c.req, at: Date.now() + c.req.h * H }, offer: state.fakeOffers?.[c.key] }); return }
    const pg = state.progs?.[c.key], x = { ...c, week: wk.map(d => c.ev.find(e => addDays(today, e.d) === d)?.s || ""), hist: c.hist.map(h => ({ ...h, rpe: c.share.feel ? h.rpe : null, note: c.share.feel ? h.note : "", date: addDays(today, h.d) })) };
    // Programme enregistré par le pro : il remplace le compteur et les séances prévues de la semaine.
    if (pg) { x.total = pg.sessions.length; x.done = pg.sessions.filter(s => s.done).length; x.goal = pg.goal || x.goal; x.week = x.week.map((w, k) => w || (wk[k] > today && pg.sessions.some(s => !s.done && s.date === wk[k]) ? "plan" : "")) }
    list.push(x);
  });
  list.forEach(c => {
    c.first = c.name.split(" ")[0]; c.fresh = c.hist[0]?.date === today; c.missed = c.week.includes("missed"); c.rpe = c.hist[0]?.rpe ?? null;
    c.wDone = c.week.filter(x => x === "done").length; c.wDue = c.week.filter(x => x === "done" || x === "missed").length;
    c.status = c.req ? (c.offer ? "offer" : "request") : !c.total ? "noprog" : c.fresh ? "new" : c.missed ? "miss" : c.rpe >= 8 ? "hot" : c.done >= c.total ? "end" : "ok";
  });
  const rank = { request: 0, noprog: 1, new: 2, miss: 3, hot: 4, end: 5, offer: 6, ok: 7 };
  return list.sort((a, b) => rank[a.status] - rank[b.status]);
}
const STATUS = { request: ["Nouvelle demande", "is-on"], offer: ["Offre envoyée", "is-todo"], noprog: ["Programme à créer", "is-todo"], new: ["Nouveau bilan", "is-on"], miss: ["Séance manquée", "is-warn"], hot: ["Effort élevé", "is-hot"], end: ["Programme fini", "is-end"], ok: ["À jour", ""] };
const isTodo = c => !["ok", "offer"].includes(c.status);
function avatar(c, cls = "pd-av") { return `<span class="${cls}">${c.face ? `<img class="face" src="${c.face}" alt="">` : safe(c.name.split(" ").map(w => w[0]).join("").slice(0, 2))}</span>` }
function rpeCell(r) { return r == null ? `<span class="pd-muted">Non partagé</span>` : `<span class="pd-rpe is-${r >= 8 ? "hot" : r >= 7 ? "warm" : "ok"}"><b>${r}</b>/10</span>` }
function weekCell(w) { const ti = (new Date().getDay() + 6) % 7; return `<span class="pd-week">${w.map((x, k) => `<i class="${x ? "is-" + x : ""}${k === ti ? " is-today" : ""}" title="${DAYS1[k]}"></i>`).join("")}</span>` }
function renderProView() {
  const x = PROS[ME_PRO], clients = proClients(), invites = (state.proInvites || []).filter(i => inviteLeft(i) > 0);
  $("#pd-me").innerHTML = `<img src="${proSrc(ME_PRO)}" alt=""><div><b>${x.name}</b><span>${x.role}</span></div>`;
  $(".pd").classList.toggle("no-suivi", !hasSuivi()); $("#pv-lock").innerHTML = hasSuivi() ? "" : lockCard();
  const today = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  $("#pv-date").textContent = today.charAt(0).toUpperCase() + today.slice(1);
  const todo = clients.filter(isTodo), due = clients.reduce((n, c) => n + c.wDue, 0), dn = clients.reduce((n, c) => n + c.wDone, 0), rp = clients.filter(c => c.rpe != null);
  $("#pv-kpis").innerHTML = [
    ["Clients suivis", clients.filter(c => !c.req).length, (() => { const r = clients.filter(c => c.req && !c.offer).length; return `${r} demande${r > 1 ? "s" : ""} · ${invites.length} invitation${invites.length > 1 ? "s" : ""}` })()],
    ["Séances faites cette semaine", due ? Math.round(dn / due * 100) + " %" : "–", `${dn} sur ${due} prévues à ce jour`],
    ["À traiter", todo.length, `${clients.filter(c => c.fresh).length} bilan${clients.filter(c => c.fresh).length > 1 ? "s" : ""} reçu${clients.filter(c => c.fresh).length > 1 ? "s" : ""} aujourd’hui`],
    ["Ressenti moyen", rp.length ? (rp.reduce((n, c) => n + c.rpe, 0) / rp.length).toFixed(1).replace(".", ",") + "/10" : "–", "dernière séance de chaque client"],
  ].map(([l, v, sub]) => `<div class="pd-kpi"><span>${l}</span><b>${v}</b><small>${sub}</small></div>`).join("");

  // Filtres (à côté de la recherche) : statut et sport.
  const stOpts = [["all", "Tous"], ["todo", "À traiter"], ...Object.entries(STATUS).map(([k, [l]]) => [k, l]), ["invite", "Invitation envoyée"]];
  $("#pv-status").innerHTML = stOpts.map(([v, l]) => `<option value="${v}"${v === pdStatus ? " selected" : ""}>${l}</option>`).join("");
  const sp = [...new Set(clients.map(c => c.sport).filter(Boolean))];
  $("#pv-sport").innerHTML = [["all", "Tous"], ...sp.map(k => [k, sports[k].label])].map(([v, l]) => `<option value="${v}"${v === pdSport ? " selected" : ""}>${l}</option>`).join("");
  const q = pdQuery.toLowerCase(), match = n => !q || n.toLowerCase().includes(q);
  const items = [
    ...clients.filter(c => (pdStatus === "all" || (pdStatus === "todo" ? isTodo(c) : c.status === pdStatus)) && (pdSport === "all" || c.sport === pdSport) && match(c.name)).map(c => ({ c })),
    ...((pdStatus === "all" || pdStatus === "invite") && pdSport === "all" ? invites.filter(i => match(i.name)).map(i => ({ i })) : []),
  ];
  const pages = Math.max(1, Math.ceil(items.length / PD_PAGE)); pdPage = Math.min(pdPage, pages - 1);
  const slice = items.slice(pdPage * PD_PAGE, pdPage * PD_PAGE + PD_PAGE);
  const rows = slice.map(({ c, i }) => c ? (() => { const [lbl, cls] = STATUS[c.status], h = c.hist[0];
    return `<tr data-client="${c.key}" tabindex="0">
      <td><div class="pd-cl">${avatar(c)}<div><b>${safe(c.name)}</b><span>${safe(c.goal)}</span></div></div></td>
      <td><span class="mk-tag ${cls}">${lbl}</span></td>
      <td>${c.req ? `<span class="pd-muted">${c.offer ? `${c.offer.sessions.length} séances · ${offTot(c.offer)} €` : "À construire"}</span>` : c.total ? `<div class="pd-prog"><span class="pro-bar"><i style="--w:${Math.round(c.done / c.total * 100)}%"></i></span><span>${c.done}/${c.total}</span></div>` : `<span class="pd-muted">Aucun</span>`}</td>
      <td>${weekCell(c.week)}</td>
      <td>${c.req ? `<b class="pd-last">${c.offer ? "Offre envoyée" : "Demande reçue"}</b><span class="pd-muted">${ago(c.offer ? c.offer.at : c.req.at)}</span>` : h ? `<b class="pd-last">${h.title}</b><span class="pd-muted">${h.date === iso() ? "aujourd’hui" : dateLabel(h.date)} · ${h.min} min</span>` : `<span class="pd-muted">–</span>`}</td>
      <td>${c.req ? `<span class="pd-muted">–</span>` : rpeCell(c.rpe)}</td>
      <td><span class="pd-chev" aria-hidden="true"><svg class="ico" aria-hidden="true"><use href="#i-chevron"/></svg></span></td></tr>` })()
    : `<tr class="is-invite">
      <td><div class="pd-cl">${avatar({ name: i.name })}<div><b>${safe(i.name)}</b><span>Code ${i.code}</span></div></div></td>
      <td><span class="mk-tag">Invitation envoyée</span></td><td colspan="3"><span class="pd-muted">Expire dans ${inviteLeft(i)} jour${inviteLeft(i) > 1 ? "s" : ""} · rien n’est partagé avant son accord</span></td>
      <td colspan="2"><button class="pv-act" data-toast="Lien renvoyé à ${safe(i.name)}.">Renvoyer</button></td></tr>`);
  // Toujours 15 lignes : le tableau garde la même hauteur, quel que soit le filtre.
  if (!items.length) rows.push(`<tr class="pd-blank"><td colspan="7" class="pd-empty">Aucun client ne correspond à ces filtres.</td></tr>`);
  while (rows.length < PD_PAGE) rows.push(`<tr class="pd-blank" aria-hidden="true"><td colspan="7"></td></tr>`);
  $("#pv-rows").innerHTML = rows.join("");
  $("#pv-count").textContent = items.length;
  const from = items.length ? pdPage * PD_PAGE + 1 : 0, to = pdPage * PD_PAGE + slice.length;
  $("#pv-foot").innerHTML = `<span>${from}–${to} sur ${items.length}</span>
    <div class="pd-pager"><button data-pd-page="${pdPage - 1}" ${pdPage ? "" : "disabled"} aria-label="Page précédente">${ic("chev", "ic--prev")}</button>${Array.from({ length: pages }, (_, k) => `<button data-pd-page="${k}" class="${k === pdPage ? "is-on" : ""}" aria-label="Page ${k + 1}"${k === pdPage ? ' aria-current="page"' : ""}>${k + 1}</button>`).join("")}<button data-pd-page="${pdPage + 1}" ${pdPage < pages - 1 ? "" : "disabled"} aria-label="Page suivante">${ic("chev")}</button></div>`;
  if (state.pros?.[ME_PRO]?.status !== "linked") $("#pv-foot").insertAdjacentHTML("afterbegin", `<span class="pd-muted">${safe(state.profile.name)} a arrêté le partage.</span>`);

  const last = state.proInvites?.[0];
  $("#pv-invite").innerHTML = `<header class="dialog-head"><div><p class="label">Inviter un client</p><h2>Ajoute un client que tu suis déjà.</h2></div><button type="button" class="icon-btn" data-pv-invite-close aria-label="Fermer">${ic("x")}</button></header>
    <form id="pv-form" class="pv-form"><input id="pv-client" placeholder="Prénom du client" required maxlength="40" autocomplete="off"><button class="btn btn--ink">Créer le lien</button></form>
    ${last ? `<div class="pv-link"><p>Lien pour <b>${safe(last.name)}</b> · code <b>${last.code}</b></p><code id="pv-url">${location.origin}${location.pathname}?invite=${last.code}</code>
      <div class="pro-actions"><button class="btn btn--green btn--sm" id="pv-copy">Copier le lien</button>${navigator.share ? `<button class="btn btn--ghost-ink btn--sm" id="pv-share"><svg class="ico" aria-hidden="true"><use href="#i-share"/></svg>Envoyer…</button>` : ""}</div></div>` : ""}
    <p class="pv-fine">Valable ${INVITE_DAYS} jours, une seule fois.</p>`;
  if (pdOpen) openDrawer(pdOpen, clients);
}
/* ---------- Éditeur de programme (pro) : ajuster ou créer ---------- */
const EXLIB = [
  ["Échauffement dynamique", "jack", "6 min"], ["Fentes arrière contrôlées", "lunge", "3 × 10"], ["Appuis latéraux", "shuffle", "4 × 30 s"],
  ["Course en aisance", "running", "20 min"], ["Fractions rapides", "running", "8 × 1 min"], ["Squat poids du corps", "strength", "3 × 12"],
  ["Gainage", "strength", "3 × 40 s"], ["Pompes", "strength", "3 × 8"], ["Conduite de balle", "football", "4 × 2 min"],
  ["Déplacements fond de court", "tennis", "5 × 40 s"], ["Appuis en contact", "rugby", "4 × 30 s"],
  ["Squat goblet", "strength", "3 × 10 · 12 kg"], ["Soulevé de terre roumain", "strength", "3 × 8 · 20 kg"], ["Développé couché", "strength", "4 × 8 · 40 kg"],
];
const W = ["Échauffement dynamique", "jack", "6 min"];
const TPL = {
  reprise: { label: "Reprise progressive", desc: "Mobilité, appuis, puis retour à la course.", s: [
    ["Mobilité et activation", 18, [W, EXLIB[1]]], ["Renforcement et appuis", 22, [W, EXLIB[1], EXLIB[2]]],
    ["Stabilité et reprise d’appuis", 20, [W, EXLIB[1], EXLIB[2]]], ["Changements de direction", 24, [W, ["Appuis latéraux", "shuffle", "4 × 40 s"], ["Fentes arrière contrôlées", "lunge", "3 × 12"]]],
    ["Gainage et appuis", 30, [W, EXLIB[6], EXLIB[2]]], ["Retour progressif à la course", 26, [W, ["Course en aisance", "running", "2 × 6 min"], EXLIB[2]]]] },
  course: { label: "Course à pied", desc: "Aisance, fractionné, renfo coureur.", s: [
    ["Footing en aisance", 35, [W, ["Course en aisance", "running", "30 min"]]], ["Fractionné court", 40, [W, EXLIB[4], ["Course en aisance", "running", "10 min"]]],
    ["Renfo coureur", 30, [W, EXLIB[5], EXLIB[1], EXLIB[6]]], ["Sortie longue", 60, [["Course en aisance", "running", "55 min"]]],
    ["Côtes", 40, [W, ["Fractions en côte", "running", "6 × 45 s"], ["Course en aisance", "running", "10 min"]]]] },
  force: { label: "Renforcement général", desc: "Bases techniques, haut et bas du corps.", s: [
    ["Bases et technique", 40, [W, EXLIB[5], EXLIB[1]]], ["Haut du corps", 40, [W, EXLIB[7], ["Rowing élastique", "strength", "3 × 12"], EXLIB[6]]],
    ["Bas du corps", 45, [W, ["Squat poids du corps", "strength", "4 × 12"], ["Fentes arrière contrôlées", "lunge", "3 × 12"], EXLIB[2]]]] },
  vide: { label: "Partir de zéro", desc: "Une séance vide, tu construis tout.", s: [["Séance 1", 30, [W]]] },
};
const tplFor = sport => sport === "running" ? "course" : sport === "strength" ? "force" : "reprise";
const dayDiff = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
const exCopy = e => [e[0], e[1], e[2], e[3] || "", ...(e[4] ? [{ ...e[4] }] : [])];
const PLAN0 = JSON.parse(JSON.stringify(PLAN)), SESSION0 = JSON.parse(JSON.stringify(SESSION));
let PE = null;

// Programme actuel d'un client : celui enregistré, sinon le programme de Camille (réel), sinon un programme de démo cohérent.
function progOf(c) {
  if (state.progs?.[c.key]) return state.progs[c.key];
  if (c.key === "camille") return { sessions: PLAN.map(p => ({ id: p.id, title: p.title, date: planDate(p), min: p.minutes, ex: p.exercises.map(exCopy), done: !!state.plan[p.id]?.done, rpe: state.plan[p.id]?.rpe })) };
  if (!c.total) return null;
  const t = TPL[tplFor(c.sport)].s, today = iso(), next = c.ev.filter(e => e.s === "plan").map(e => addDays(today, e.d))[0] || addDays(today, 1);
  const oldest = c.hist.length ? Math.min(...c.hist.map(h => h.d)) : 0;
  return { sessions: Array.from({ length: c.total }, (_, k) => {
    const done = k < c.done, h = done ? c.hist[c.done - 1 - k] : null, [title, min, ex] = t[k % t.length];
    return { id: id(), title: h?.title || title, min: h?.min || min, ex: ex.map(exCopy), done, rpe: h?.rpe,
      date: done ? addDays(today, h ? h.d : oldest - 3 * (c.done - c.hist.length - k)) : addDays(next, 3 * (k - c.done)) };
  }) };
}
function openEditor(key, mode) {
  const c = proClients().find(x => x.key === key); if (!c) return;
  const cur = progOf(c), create = mode === "new" || mode === "offer" || !cur;
  PE = { key, c, create, step: create ? "setup" : "edit", sel: 0, tpl: tplFor(c.sport), freq: 3, start: addDays(iso(), 1), goal: c.goal || "",
    keep: create && cur ? cur.sessions.filter(s => s.done) : [], before: cur ? JSON.parse(JSON.stringify(cur.sessions)) : [],
    draft: create ? [] : JSON.parse(JSON.stringify(cur.sessions)), note: "" };
  if (!create) PE.sel = Math.max(0, PE.draft.findIndex(s => !s.done));
  if (mode === "offer") {
    Object.assign(PE, { offer: true, keep: [], before: [], price: c.offer?.price ?? PROS[ME_PRO].price, freq: c.req?.freq || 3, tpl: tplFor(c.req?.sport || c.sport), goal: c.req?.goal || c.goal });
    if (c.offer) Object.assign(PE, { step: "edit", draft: JSON.parse(JSON.stringify(c.offer.sessions)), note: c.offer.note || "" });
  }
  renderEditor(); $("#pe-dlg").showModal(); $("#pe-dlg h2")?.focus();
}
function buildFromTemplate() {
  const t = TPL[PE.tpl].s, n = PE.tpl === "vide" ? 1 : Math.max(t.length, PE.freq * 2), step = Math.round(7 / PE.freq);
  PE.draft = Array.from({ length: n }, (_, k) => { const [title, min, ex] = t[k % t.length]; return { id: id(), title, min: sessMinutes(ex), ex: ex.map(exCopy), date: addDays(PE.start, k * step) } });
  PE.step = "edit"; PE.sel = 0;
}
function sessTag(s) {
  const today = iso();
  if (s.done) return `<em class="is-done">Faite</em>`;
  if (s.date < today) return `<em class="is-late">Date passée</em>`;
  return s.date === today ? `<em class="is-today">Aujourd’hui</em>` : `<em>${dateLabel(s.date)}</em>`;
}
function renderEditor() {
  const { c } = PE, first = c.first, pic = avatar(c, "pe-av");
  const head = `<header class="pe-head">${pic}<div><p class="label">${PE.offer ? "Offre de suivi" : PE.create ? (PE.keep.length ? "Nouveau cycle" : "Nouveau programme") : "Ajuster le programme"}</p><h2 tabindex="-1">${safe(c.name)}</h2></div>
    <button type="button" class="icon-btn pe-x" data-pe-close aria-label="Fermer">${ic("x")}</button></header>`;
  if (PE.step === "setup") {
    $("#pe").innerHTML = head + `<div class="pe-setup">
      <p class="pe-lead">${PE.offer ? `Prépare le programme que tu proposes à ${safe(first)}, au prix convenu ensemble. ${safe(first)} le verra dans son app et paiera pour commencer.` : PE.keep.length ? `${safe(first)} a terminé ses ${PE.keep.length} séances. Prépare la suite.` : `${safe(first)} n’a pas encore de programme. Choisis une base, tu ajusteras chaque séance ensuite.`}</p>
      <label class="pe-f pe-wide"><span>Objectif</span><input id="pe-goal" value="${safe(PE.goal)}" maxlength="80"></label>
      <fieldset class="pe-tpls"><legend>Point de départ</legend>${Object.entries(TPL).map(([k, t]) => `<label class="pe-tpl"><input type="radio" name="pe-tpl" value="${k}"${k === PE.tpl ? " checked" : ""}><b>${t.label}</b><span>${t.desc}</span><small>${k === "vide" ? "1 séance" : `${t.s.length} séances types`}</small></label>`).join("")}</fieldset>
      <div class="pe-row"><label class="pe-f"><span>Première séance</span><input type="date" id="pe-start" value="${PE.start}" min="${iso()}"></label>
      <label class="pe-f"><span>Séances par semaine</span><select id="pe-freq">${[1, 2, 3, 4, 5].map(n => `<option${n === PE.freq ? " selected" : ""}>${n}</option>`).join("")}</select></label>
      ${PE.offer ? `<label class="pe-f"><span>Prix convenu</span><span class="pe-unit"><input type="number" id="pe-price" value="${PE.price}" min="0" max="999"><i>€ / séance</i></span></label>` : ""}</div>
    </div><footer class="pe-foot"><span class="pd-muted">Rien n’est envoyé à ${safe(first)} tant que tu n’as pas validé.</span><button class="btn btn--ink" data-pe-build>Construire les séances ${ic("arrow", "ic--go")}</button></footer>`;
    return;
  }
  const s = PE.draft[PE.sel], ro = s?.done;
  const list = PE.draft.map((x, k) => `<li><button class="pe-it${k === PE.sel ? " is-on" : ""}${x.done ? " is-done" : ""}" data-pe-sel="${k}"><span class="pe-n">${String(k + 1).padStart(2, "0")}</span><span class="pe-t"><b>${safe(x.title || "Sans titre")}</b><small>${x.ex.length} exercice${x.ex.length > 1 ? "s" : ""} · ${x.done ? x.min : "≈ " + sessMinutes(x.ex)} min</small></span>${sessTag(x)}</button></li>`).join("");
  const media = (e, i, edit) => { const p = specOf(e), ph = exPhoto(e[1], p.img);
    return `<div class="pe-media">${ph ? `<img src="${ph}" alt=""><span class="pe-mini">${figure(e[1], true)}</span>` : `<span class="pe-fig">${figure(e[1], true)}</span>`}
      ${edit ? `<label class="pe-up">${p.img ? "Changer" : "+ Photo"}<input type="file" accept="image/*" data-pe-img="${i}" hidden></label>${p.img ? `<button class="pe-noimg" data-pe-noimg="${i}" aria-label="Retirer la photo">${ic("x")}</button>` : ""}` : ""}</div>` };
  const num = (i, k, v, unit, attrs = "") => `<label class="pe-num"><input type="number" inputmode="decimal" data-pe-sp="${i}" data-k="${k}" value="${v ?? ""}" ${attrs}><i>${unit}</i></label>`;
  const exRows = s ? s.ex.map((e, i) => { const p = specOf(e); return ro
    ? `<li class="pe-ex is-ro">${media(e, i)}<div><b>${safe(e[0])}</b><span>${safe(e[2])}${p.rest && p.sets > 1 ? ` · repos ${dur(p.rest)}` : ""}</span></div></li>`
    : `<li class="pe-ex">${media(e, i, true)}
      <div class="pe-exf"><input aria-label="Exercice" data-pe-ex="${i}" data-f="0" value="${safe(e[0])}" maxlength="50">
        <div class="pe-dose"><div class="pe-seg" role="group" aria-label="Type"><button data-pe-type="${i},reps" class="${p.type === "reps" ? "is-on" : ""}">Répétitions</button><button data-pe-type="${i},time" class="${p.type === "time" ? "is-on" : ""}">Temps</button></div>
          ${num(i, "sets", p.sets, p.sets > 1 ? "séries" : "série", 'min="1" max="20"')}<span class="pe-x">×</span>
          ${p.type === "reps" ? num(i, "reps", p.reps, "reps", 'min="1" max="100"') + num(i, "kg", p.kg || "", "kg", 'min="0" max="400" step="0.5" placeholder="PDC" title="Vide : poids du corps"')
            : `<label class="pe-num pe-durf"><input data-pe-work="${i}" value="${dur(p.work)}" aria-label="Durée d’une série" placeholder="30 s"><i>par série</i></label>`}
          ${p.sets > 1 ? num(i, "rest", p.rest || 0, "s repos", 'min="0" max="600" step="15"') : ""}
          <span class="pe-est" data-pe-est="${i}">≈ ${dur(Math.round(exSeconds(p) / 15) * 15)}</span></div>
        <input aria-label="Consigne" class="pe-cue" data-pe-ex="${i}" data-f="3" value="${safe(e[3] || "")}" maxlength="140" placeholder="Consigne pour ${safe(first)} (optionnel)"></div>
      <div class="pe-tools"><button data-pe-mv="${i},-1" aria-label="Monter"${i ? "" : " disabled"}>${ic("chev", "ic--up")}</button><button data-pe-mv="${i},1" aria-label="Descendre"${i < s.ex.length - 1 ? "" : " disabled"}>${ic("chev", "ic--down")}</button><button data-pe-rm="${i}" aria-label="Retirer">${ic("x")}</button></div></li>` }).join("") : "";
  const ch = changes();
  $("#pe").innerHTML = head + `<div class="pe-body">
    <aside class="pe-list"><p class="label">${PE.draft.length} séance${PE.draft.length > 1 ? "s" : ""}${PE.keep.length ? ` · après les ${PE.keep.length} faites` : ""}</p><ol>${list}</ol>
      <button class="pe-add" data-pe-addsess>+ Ajouter une séance</button></aside>
    <section class="pe-ed">${!s ? `<p class="pd-muted">Ajoute une première séance.</p>` : ro
      ? `<div class="pe-ro"><p class="label">Séance faite · ${dateLabel(s.date)}${s.rpe != null ? ` · ressenti ${s.rpe}/10` : ""}</p><h3>${safe(s.title)}</h3>
          <p class="pd-muted">Une séance faite reste telle quelle : c’est l’historique de ${safe(first)}.</p><ol class="pe-exs">${exRows}</ol>
          <button class="btn btn--ghost-ink btn--sm" data-pe-dup>Reprendre cette séance en nouvelle séance</button></div>`
      : `<div class="pe-row pe-meta"><label class="pe-f pe-grow"><span>Titre</span><input id="pe-title" value="${safe(s.title)}" maxlength="50"></label>
          <label class="pe-f"><span>Date</span><input type="date" id="pe-date" value="${s.date}" min="${iso()}"></label>
          <div class="pe-f pe-min"><span>Durée estimée</span><b class="pe-tot" id="pe-tot">≈ ${sessMinutes(s.ex)} min</b></div></div>
        <ol class="pe-exs">${exRows || `<li class="pd-muted pe-none">Aucun exercice.</li>`}</ol>
        <div class="pe-lib"><p class="label">Ajouter un exercice</p><div>${EXLIB.map((e, i) => `<button data-pe-lib="${i}">${e[0]}</button>`).join("")}<button data-pe-lib="-1" class="is-own">+ Exercice perso</button></div></div>
        <button class="pe-del" data-pe-delsess>Supprimer cette séance</button>`}
    </section></div>
    <footer class="pe-foot"><label class="pe-note"><span class="sr">Message</span><input id="pe-note" value="${safe(PE.note)}" maxlength="140" placeholder="Un mot pour ${safe(first)} avec cette mise à jour (optionnel)"></label>
      <span class="pe-ch">${ch.length ? ch.join(" · ") : "Aucun changement"}</span>
      ${PE.offer ? `<label class="pe-pricef"><span class="pe-unit"><input type="number" id="pe-price" value="${PE.price}" min="0" max="999" aria-label="Prix par séance"><i>€ / séance</i></span></label>` : ""}
      <button class="btn btn--green" data-pe-save${ch.length || PE.create ? "" : " disabled"}>${PE.offer ? "Envoyer l’offre" : "Envoyer"} à ${safe(first)}</button></footer>`;
}
function changes() {
  if (PE.create) return [`${PE.draft.length} séance${PE.draft.length > 1 ? "s" : ""}`];
  const b = new Map(PE.before.map(s => [s.id, JSON.stringify(s)])), ids = new Set(PE.draft.map(s => s.id)), out = [];
  const add = PE.draft.filter(s => !b.has(s.id)).length, mod = PE.draft.filter(s => b.has(s.id) && b.get(s.id) !== JSON.stringify(s)).length, del = PE.before.filter(s => !ids.has(s.id)).length;
  const n = (k, w) => `${k} séance${k > 1 ? "s" : ""} ${w}${k > 1 ? "s" : ""}`;
  if (mod) out.push(n(mod, "modifiée")); if (add) out.push(n(add, "ajoutée")); if (del) out.push(n(del, "retirée"));
  return out;
}
// Le lecteur de séance a besoin de séries / durées : on les lit dans le dosage (« 3 × 10 », « 4 × 30 s », « 6 min »).
// Dosage structuré : séries × (répétitions + charge | durée), repos entre séries. Les anciens dosages texte sont relus.
function parseSpec(dose) {
  const d = (dose || "").replace(/\s+/g, " ").trim(); let m;
  if ((m = d.match(/^(\d+) ?[×x] ?(\d+) ?s$/i))) return { type: "time", sets: +m[1], work: +m[2], rest: 30 };
  if ((m = d.match(/^(\d+) ?[×x] ?(\d+) ?min$/i))) return { type: "time", sets: +m[1], work: +m[2] * 60, rest: 60 };
  if ((m = d.match(/^(\d+) ?[×x] ?(\d+)(?: ?· ?([\d.,]+) ?kg)?$/i))) return { type: "reps", sets: +m[1], reps: +m[2], kg: m[3] ? parseFloat(m[3].replace(",", ".")) : 0, rest: 45 };
  if ((m = d.match(/^(\d+) ?min$/i))) return { type: "time", sets: 1, work: +m[1] * 60, rest: 0 };
  if ((m = d.match(/^(\d+) ?s$/i))) return { type: "time", sets: 1, work: +m[1], rest: 0 };
  return { type: "reps", sets: 1, reps: 10, kg: 0, rest: 45 };
}
const specOf = e => ({ ...parseSpec(e[2]), ...(e[4] || {}) });
function setSpec(e, patch) { e[4] = { ...specOf(e), ...patch }; e[2] = doseText(e[4]) }
function dur(sec) { return sec >= 60 ? (sec % 60 ? `${Math.floor(sec / 60)} min ${sec % 60}` : `${sec / 60} min`) : `${sec} s` }
function parseDur(v) {
  const t = String(v).trim().toLowerCase().replace(",", "."); let m;
  if ((m = t.match(/^(\d+):(\d{1,2})$/))) return +m[1] * 60 + +m[2];
  if ((m = t.match(/^(\d+(?:\.\d+)?) ?(min|mn|m)(?: ?(\d+))?/))) return Math.round(+m[1] * 60) + (+m[3] || 0);
  if ((m = t.match(/^(\d+) ?s?$/))) return +m[1];
  return 0;
}
const kgTxt = kg => String(kg).replace(".", ",") + " kg";
function doseText(p) { return p.type === "reps" ? `${p.sets} × ${p.reps}${p.kg ? ` · ${kgTxt(p.kg)}` : ""}` : p.sets > 1 ? `${p.sets} × ${dur(p.work)}` : dur(p.work) }
// Estimation : 4 s par répétition, repos entre les séries, 30 s pour passer d'un exercice à l'autre.
const REP_S = 4, SWITCH_S = 30;
function exSeconds(p) { return p.sets * (p.type === "reps" ? p.reps * REP_S : p.work) + Math.max(0, p.sets - 1) * (p.rest || 0) + SWITCH_S }
function sessMinutes(ex) { return Math.max(1, Math.round(ex.reduce((n, e) => n + exSeconds(specOf(e)), 0) / 60)) }
const exPhoto = (fig, img) => img || (EX_IMG[fig] ? "assets/img/" + EX_IMG[fig] : "");
function toPlayer(e) {
  const p = specOf(e);
  return { ...p, name: e[0], fig: e[1], dose: e[2], img: p.img, cue: e[3] || EXCUE[e[0]] || "Mouvement contrôlé, respiration régulière." };
}
const EXCUE = Object.fromEntries(SESSION0.exercises.map(x => [x.name, x.cue]));
// Programme de Camille : la version du pro remplace le plan affiché côté sportif.
function resetPlan() {
  PLAN.splice(0, PLAN.length, ...JSON.parse(JSON.stringify(PLAN0)));
  Object.assign(SESSION, JSON.parse(JSON.stringify(SESSION0)));
  if (state.planOverride) applyPlan(state.planOverride);
}
function applyPlan(list) {
  PLAN.splice(0, PLAN.length, ...list.map((s, k) => ({ id: s.id, n: k + 1, offset: dayDiff(state.planStart, s.date), minutes: s.min, title: s.title, exercises: s.ex.map(exCopy), ...(s.id === (state.liveId || "s03") ? { live: true } : {}) })));
  const live = list.find(s => s.id === (state.liveId || "s03"));
  if (live && !live.done) { SESSION.title = live.title; SESSION.exercises = live.ex.map(toPlayer) }
}
// Photo d'exercice : réduite à 640 px (JPEG) pour tenir dans le stockage local de la démo.
function sendOffer() {
  const { c } = PE, sess = [...PE.draft].sort((a, b) => a.date.localeCompare(b.date)).map(x => ({ ...x, min: sessMinutes(x.ex) }));
  if (!sess.length) { notify("Ajoute au moins une séance."); return }
  const offer = { price: PE.price, sessions: sess, note: PE.note.trim(), at: Date.now(), goal: PE.goal };
  if (c.key === "camille") {
    Object.assign(state.pros[ME_PRO], { status: "offer", offer });
    state.notifs = (state.notifs || []).filter(n => !(n.kind === "offer" && n.pro === ME_PRO)); notifPush({ kind: "offer", pro: ME_PRO });
  } else { state.fakeOffers = state.fakeOffers || {}; state.fakeOffers[c.key] = offer }
  xpGain(20, `Programme créé pour ${c.first}`);
  try { save() } catch { notify("Stockage plein : retire une photo ou deux."); return }
  $("#pe-dlg").close(); PE = null; renderProView(); renderBell();
  notify(`Offre envoyée à ${c.first} : ${sess.length} séances à ${offer.price} €, soit ${offTot(offer)} €. +20 points`);
}
function shrink(file) {
  return createImageBitmap(file).then(bm => {
    const k = Math.min(1, 640 / Math.max(bm.width, bm.height)), c = document.createElement("canvas");
    c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", .8);
  });
}
function estRefresh(s) {
  const tot = $("#pe-tot"); if (tot) tot.textContent = `≈ ${s.min} min`;
  $$("#pe [data-pe-est]").forEach(el => { const e = s.ex[+el.dataset.peEst]; if (e) el.textContent = "≈ " + dur(Math.round(exSeconds(specOf(e)) / 15) * 15) });
}
function saveEditor() {
  if (PE.offer) return sendOffer();
  const { c } = PE, sessions = [...PE.keep, ...PE.draft].sort((a, b) => a.date.localeCompare(b.date)), ch = changes();
  sessions.forEach(x => { if (!x.done) x.min = sessMinutes(x.ex) });
  state.progs = state.progs || {};
  state.progs[c.key] = { sessions, updated: Date.now(), goal: PE.goal };
  if (c.key === "camille") {
    sessions.forEach(s => { if (state.plan[s.id]) delete state.plan[s.id].moved });
    state.planOverride = sessions.map(s => ({ ...s, done: undefined }));
    applyPlan(sessions);
    const note = PE.note.trim();
    notifPush({ kind: "info", pro: ME_PRO, text: PE.create ? `Jean t’a préparé un nouveau programme de ${sessions.length - PE.keep.length} séances.${note ? ` « ${note} »` : ""}` : `Jean a ajusté ton programme (${ch.join(", ")}).${note ? ` « ${note} »` : ""}` });
    renderBell(); render();
  }
  try { save() } catch { notify("Stockage plein : retire une photo ou deux."); return }
  var PE_GAIN = PE.create ? { pts: 20, text: `Programme créé pour ${c.first}` } : { pts: 15, text: `Programme de ${c.first} ajusté` };
  $("#pe-dlg").close(); PE = null; renderProView();
  const before = proLevel().i; xpGain(PE_GAIN.pts, PE_GAIN.text); save();
  const after = proLevel(); notify(after.i > before ? `Programme envoyé. Tu passes niveau ${after.lv.name} !` : `Programme envoyé à ${c.first}. +${PE_GAIN.pts} points`);
}
document.addEventListener("click", e => {
  if (!PE || !e.target.closest("#pe")) return;
  const s = PE.draft[PE.sel], t = e.target;
  if (t.closest("[data-pe-close]")) { $("#pe-dlg").close(); return }
  if (t.closest("[data-pe-build]")) { PE.goal = $("#pe-goal").value.trim(); buildFromTemplate(); renderEditor(); return }
  const sel = t.closest("[data-pe-sel]"); if (sel) { PE.sel = +sel.dataset.peSel; renderEditor(); return }
  if (t.closest("[data-pe-addsess]")) {
    const last = PE.draft[PE.draft.length - 1], d = last ? addDays(last.date > iso() ? last.date : iso(), 2) : addDays(iso(), 1);
    PE.draft.push({ id: id(), title: "Nouvelle séance", min: 30, ex: [exCopy(W)], date: d }); PE.sel = PE.draft.length - 1; renderEditor(); $("#pe-title")?.select(); return;
  }
  if (t.closest("[data-pe-dup]")) { const last = PE.draft[PE.draft.length - 1]; PE.draft.push({ ...JSON.parse(JSON.stringify(s)), id: id(), done: false, rpe: undefined, date: addDays(last.date > iso() ? last.date : iso(), 2) }); PE.sel = PE.draft.length - 1; renderEditor(); return }
  if (t.closest("[data-pe-delsess]")) { PE.draft.splice(PE.sel, 1); PE.sel = Math.max(0, Math.min(PE.sel, PE.draft.length - 1)); renderEditor(); return }
  const lib = t.closest("[data-pe-lib]"); if (lib && s) { const i = +lib.dataset.peLib; s.ex.push(i < 0 ? ["Nouvel exercice", "strength", "3 × 10", ""] : exCopy(EXLIB[i])); renderEditor(); const ins = $$("#pe [data-f='0']"); if (i < 0) ins[ins.length - 1]?.select(); return }
  const mv = t.closest("[data-pe-mv]"); if (mv && s) { const [i, d] = mv.dataset.peMv.split(",").map(Number); [s.ex[i], s.ex[i + d]] = [s.ex[i + d], s.ex[i]]; renderEditor(); return }
  const ty = t.closest("[data-pe-type]"); if (ty && s) { const [i, v] = ty.dataset.peType.split(","), e = s.ex[+i], p = specOf(e); if (p.type !== v) { setSpec(e, v === "time" ? { type: "time", work: 30, rest: p.rest } : { type: "reps", reps: 10, kg: 0 }); s.min = sessMinutes(s.ex); renderEditor() } return }
  const ni = t.closest("[data-pe-noimg]"); if (ni && s) { const e = s.ex[+ni.dataset.peNoimg]; setSpec(e, { img: undefined }); delete e[4].img; renderEditor(); return }
  const rm = t.closest("[data-pe-rm]"); if (rm && s) { s.ex.splice(+rm.dataset.peRm, 1); renderEditor(); return }
  if (t.closest("[data-pe-save]")) saveEditor();
});
document.addEventListener("input", e => {
  if (!PE || !e.target.closest("#pe")) return;
  const s = PE.draft[PE.sel], t = e.target;
  if (t.id === "pe-note") { PE.note = t.value; return }
  if (t.id === "pe-goal") { PE.goal = t.value; return }
  if (t.id === "pe-price") { PE.price = Math.max(0, Math.round(+t.value) || 0); return }
  if (PE.step === "edit" && s) {
    if (t.id === "pe-title") s.title = t.value;
    else if (t.dataset.peEx) s.ex[+t.dataset.peEx][+t.dataset.f] = t.value;
    else if (t.dataset.peSp) { const k = t.dataset.k, v = parseFloat(t.value); setSpec(s.ex[+t.dataset.peSp], { [k]: k === "kg" ? (v > 0 ? v : 0) : k === "rest" ? Math.max(0, v || 0) : Math.max(1, Math.round(v) || 1) }) }
    else return;
    s.min = sessMinutes(s.ex); estRefresh(s);
    // Mise à jour légère : la liste et le compteur de changements, sans redessiner les champs.
    const it = $(`#pe [data-pe-sel="${PE.sel}"] .pe-t`); if (it) it.innerHTML = `<b>${safe(s.title || "Sans titre")}</b><small>${s.ex.length} exercice${s.ex.length > 1 ? "s" : ""} · ≈ ${s.min} min</small>`;
    const ch = changes(); $("#pe .pe-ch").textContent = ch.length ? ch.join(" · ") : "Aucun changement"; $("#pe [data-pe-save]").disabled = !ch.length && !PE.create;
  }
});
document.addEventListener("change", e => {
  if (!PE || !e.target.closest("#pe")) return;
  const t = e.target, s = PE.draft[PE.sel];
  if (t.name === "pe-tpl") PE.tpl = t.value;
  else if (t.id === "pe-start") PE.start = t.value || addDays(iso(), 1);
  else if (t.id === "pe-freq") PE.freq = +t.value;
  else if (t.dataset.peWork && s) { const sec = parseDur(t.value); setSpec(s.ex[+t.dataset.peWork], { work: Math.max(5, sec || 30) }); s.min = sessMinutes(s.ex); renderEditor() }
  else if (t.dataset.peImg && s && t.files[0]) { const e = s.ex[+t.dataset.peImg]; shrink(t.files[0]).then(img => { setSpec(e, { img }); renderEditor() }).catch(() => notify("Image illisible.")) }
  else if (t.id === "pe-date" && s && t.value) { s.date = t.value; PE.draft.sort((a, b) => a.date.localeCompare(b.date)); PE.sel = PE.draft.indexOf(s); renderEditor() }
});
$("#pe-dlg").addEventListener("close", () => { PE = null });
$("#pe-dlg").addEventListener("click", e => { if (e.target === $("#pe-dlg")) $("#pe-dlg").close() });

const PORTRAITS = ["camille", "hugo", "sarah", "thomas", "emma", "yanis"];
function openDrawer(key, clients = proClients()) {
  const c = clients.find(x => x.key === key); if (!c) { closeDrawer(); return }
  pdOpen = key; const [lbl, cls] = STATUS[c.status];
  const pic = c.face === `assets/img/${c.key}.png` && PORTRAITS.includes(c.key) ? `assets/img/portrait/${c.key}.png` : c.face;
  if (c.req) { requestDrawer(c, pic, lbl, cls); return }
  const mon = weekKey(iso()), ti = (new Date().getDay() + 6) % 7;
  const prev = c.hist[1]?.rpe, h0 = c.hist[0];
  const rpeBars = c.rpe == null ? `<b class="pdx-off">${c.hist.length ? "Non partagé" : "–"}</b>` : `<b class="pdx-rpe is-${c.rpe >= 8 ? "hot" : c.rpe >= 7 ? "warm" : "ok"}">${c.rpe}<small>/10</small></b><span class="pdx-sub">effort perçu${prev != null ? ` · ${prev} avant` : ""}</span>`;
  $("#pd-drawer").innerHTML = `
    <div class="pdx-hero">
      <figure class="pdx-pic">${pic ? `<img src="${pic}" alt="">` : `<span class="pdx-ini">${safe(c.name.split(" ").map(w => w[0]).join("").slice(0, 2))}</span>`}</figure>
      <button class="pdx-close" data-pd-close aria-label="Fermer">${ic("x")}</button>
      <div class="pdx-id"><span class="mk-tag ${cls}">${lbl}</span><h2>${safe(c.name)}</h2><p>${safe(c.goal)}</p></div>
    </div>
    <div class="pdx-body">
      <dl class="pdx-stats">
        <div><dt>Programme</dt><dd>${c.total ? `<b>${c.done}<small>/${c.total}</small></b><span class="pro-bar"><i style="--w:${Math.round(c.done / c.total * 100)}%"></i></span>` : `<b class="pdx-off">Aucun</b>`}</dd></div>
        <div><dt>Cette semaine</dt><dd><b>${c.wDone}<small>/${c.wDue || 0}</small></b><span class="pdx-sub">séances faites</span></dd></div>
        <div><dt>Dernier ressenti</dt><dd>${rpeBars}</dd></div>
        <div><dt>Sport</dt><dd><b class="pdx-txt">${c.sport ? sports[c.sport].label : "–"}</b></dd></div>
      </dl>
      <section class="pdx-sec"><h3>Sa semaine</h3>
        <div class="pdx-week">${c.week.map((w, k) => `<span class="${w ? "is-" + w : ""}${k === ti ? " is-today" : ""}"><small>${DAYS1[k]}</small><b>${new Date(addDays(mon, k) + "T12:00:00").getDate()}</b><i></i></span>`).join("")}</div>
        <p class="pd-legend"><span><i class="is-done"></i>Faite</span><span><i class="is-plan"></i>Prévue</span><span><i class="is-missed"></i>Manquée</span><span><i class="is-free"></i>Activité libre</span></p>
      </section>
      <section class="pdx-sec"><h3>Dernières séances</h3>
        <ol class="pdx-tl">${c.hist.map(h => `<li><time>${h.date === iso() ? "Aujourd’hui" : dateLabel(h.date)}</time><b>${h.title}</b><span>${h.min} min${h.sets != null ? ` · ${h.sets}/${h.setsPlanned} séries validées` : ""}${h.rpe != null ? ` · ressenti ${h.rpe}/10` : ""}</span>${h.note ? `<blockquote>${safe(h.note)}</blockquote>` : ""}</li>`).join("") || `<li class="pd-muted">Pas encore de séance.</li>`}</ol>
      </section>
      <p class="pdx-share"><span>Partagé avec toi</span>${["Séances", c.share.feel && "Ressenti et notes", c.share.free && "Activités libres"].filter(Boolean).map(x => `<em>${x}</em>`).join("")}${c.share.feel ? "" : `<em class="is-off">Ressenti non partagé</em>`}</p>
    </div>
    <footer class="pdx-foot">${!c.total ? `<button class="btn btn--green" data-pe-open="${c.key}" data-pe-mode="new">Créer son programme</button>` : c.done >= c.total ? `<button class="btn btn--green" data-pe-open="${c.key}" data-pe-mode="new">Préparer la suite</button><button class="btn btn--ghost-ink" data-pe-open="${c.key}">Voir le programme</button>` : `<button class="btn btn--ink" data-pe-open="${c.key}">Ajuster le programme</button>`}${c.missed ? `<button class="btn btn--ghost-ink" data-toast="Relance envoyée à ${safe(c.first)}.">Relancer ${safe(c.first)}</button>` : ""}</footer>`;
  $("#pd-drawer").classList.toggle("no-suivi", !hasSuivi());
  if (!hasSuivi()) $("#pd-drawer .pdx-body").insertAdjacentHTML("afterbegin", lockCard());
  $("#pd-drawer").hidden = false; $("#pd-scrim").hidden = false;
  $$("#pv-rows tr").forEach(r => r.classList.toggle("is-sel", r.dataset.client === key));
}
function requestDrawer(c, pic, lbl, cls) {
  $("#pd-drawer").classList.remove("no-suivi");
  const r = c.req, o = c.offer, f = c.first;
  $("#pd-drawer").innerHTML = `
    <div class="pdx-hero"><figure class="pdx-pic">${pic ? `<img src="${pic}" alt="">` : `<span class="pdx-ini">${safe(c.name.split(" ").map(w => w[0]).join("").slice(0, 2))}</span>`}</figure>
      <button class="pdx-close" data-pd-close aria-label="Fermer">${ic("x")}</button>
      <div class="pdx-id"><span class="mk-tag ${cls}">${lbl}</span><h2>${safe(c.name)}</h2><p>${safe(r.goal || c.goal)}</p></div></div>
    <div class="pdx-body">
      <section class="pdx-sec"><h3>Sa demande <small class="pd-muted">reçue ${ago(r.at)} via la marketplace</small></h3>
        <dl class="rq-dl"><div><dt>Sport</dt><dd>${sports[r.sport]?.label || "–"}</dd></div><div><dt>Rythme souhaité</dt><dd>${r.freq} séance${r.freq > 1 ? "s" : ""} par semaine</dd></div>
          <div><dt>Disponibilités</dt><dd>${r.when?.length ? r.when.join(", ") : "Non précisées"}</dd></div><div><dt>Partagera</dt><dd>${["Séances", c.share.feel && "ressenti", c.share.free && "activités libres"].filter(Boolean).join(", ")}</dd></div></dl>
        ${r.msg ? `<blockquote class="rq-msg">${safe(r.msg)}</blockquote>` : ""}</section>
      <section class="pdx-sec"><h3>La suite</h3><ol class="rq-steps">
        <li class="is-done"><b>${f} a tes coordonnées</b><span>${f} va t’appeler ou t’écrire.</span></li>
        <li class="${o ? "is-done" : "is-now"}"><b>Convenez du suivi et du prix</b><span>Par téléphone ou en visio.</span></li>
        <li class="${o ? "is-done" : ""}"><b>Prépare son programme et envoie l’offre</b><span>${o ? `Envoyée ${ago(o.at)} : ${o.sessions.length} séances à ${o.price} €, soit ${offTot(o)} €.` : `${f} la verra dans son app.`}</span></li>
        <li class="${o ? "is-now" : ""}"><b>${f} paie et commence</b><span>Le suivi démarre au paiement.</span></li></ol></section>
    </div>
    <footer class="pdx-foot">${o ? `<button class="btn btn--ghost-ink" data-pe-open="${c.key}" data-pe-mode="offer">Modifier l’offre</button>`
      : `<button class="btn btn--green" data-pe-open="${c.key}" data-pe-mode="offer">Préparer l’offre</button><button class="btn btn--ghost-ink" data-rq-no="${c.key}">Refuser</button>`}</footer>`;
  $("#pd-drawer").hidden = false; $("#pd-scrim").hidden = false;
  $$("#pv-rows tr").forEach(t => t.classList.toggle("is-sel", t.dataset.client === c.key));
}
function closeDrawer() { pdOpen = null; $("#pd-drawer").hidden = true; $("#pd-scrim").hidden = true; $$("#pv-rows tr.is-sel").forEach(r => r.classList.remove("is-sel")) }
document.addEventListener("click", e => {
  const t = e.target.closest("[data-toast]"); if (t) { e.preventDefault(); notify(t.dataset.toast); return }
  const pg = e.target.closest("[data-pd-page]"); if (pg && !pg.disabled) { pdPage = Number(pg.dataset.pdPage); renderProView(); return }
  if (e.target.closest("[data-pd-home]")) { pdTab("dash"); pdStatus = "all"; pdSport = "all"; pdQuery = ""; pdPage = 0; $("#pv-search").value = ""; renderProView(); scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); return }
  const row = e.target.closest("tr[data-client]"); if (row) { openDrawer(row.dataset.client); return }
  const po = e.target.closest("[data-pe-open]"); if (po) { openEditor(po.dataset.peOpen, po.dataset.peMode); return }
  const no = e.target.closest("[data-rq-no]"); if (no) {
    const k = no.dataset.rqNo, c = proClients().find(x => x.key === k); if (!confirm(`Refuser la demande de ${c.first} ?`)) return;
    if (k === "camille") { delete state.pros[ME_PRO]; notifPush({ kind: "info", pro: ME_PRO, text: `${PROS[ME_PRO].first} ne peut pas te suivre pour le moment. Tu peux contacter un autre pro.` }) }
    else { state.fakeDeclined = state.fakeDeclined || {}; state.fakeDeclined[k] = true }
    save(); closeDrawer(); renderProView(); notify(`Demande de ${c.first} refusée.`); return;
  }
  if (e.target.closest("[data-pd-close],#pd-scrim")) { closeDrawer(); return }
  if (e.target.closest("[data-pv-invite]")) { $("#pv-invite-dlg").showModal(); $("#pv-client")?.focus(); return }
  if (e.target.closest("[data-pv-invite-close]")) $("#pv-invite-dlg").close();
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches?.("tr[data-client]")) openDrawer(e.target.dataset.client);
  if (e.key === "Escape" && !$("#pd-drawer").hidden) closeDrawer();
});
$("#pv-search").addEventListener("input", e => { pdQuery = e.target.value; pdPage = 0; renderProView() });
$("#pv-status").addEventListener("change", e => { pdStatus = e.target.value; pdPage = 0; renderProView() });
$("#pv-sport").addEventListener("change", e => { pdSport = e.target.value; pdPage = 0; renderProView() });
document.addEventListener("submit", e => {
  if (e.target.id !== "pv-form") return; e.preventDefault();
  const name = $("#pv-client").value.trim(); if (!name) return;
  const code = PROS[ME_PRO].code.split("-")[0] + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  state.proInvites = [{ name, code, at: Date.now() }, ...(state.proInvites || [])]; save(); renderProView(); notify(`Lien créé pour ${name}.`);
});
document.addEventListener("click", e => {
  if (e.target.closest("#pv-copy")) { const u = $("#pv-url").textContent; (navigator.clipboard?.writeText(u) || Promise.reject()).then(() => notify("Lien copié."), () => notify(u)) }
  if (e.target.closest("#pv-share")) navigator.share({ title: "Lyftu", text: `${PROS[ME_PRO].first} t’invite à suivre ton programme sur Lyftu`, url: $("#pv-url").textContent }).catch(() => {});
});

/* ---------- Compte : menu, changement de compte, déconnexion ---------- */
function applyMode() {
  const pro = state.mode === "pro";
  document.body.classList.toggle("is-pro", pro);
  const pic = $("#me-pic");
  if (pro) { pic.style.backgroundImage = `url(${proSrc(ME_PRO)})`; pic.textContent = "" } else paintPic(pic);
  const me = state.profile, who = pro ? PROS[ME_PRO].name : [me.name, me.lastName].filter(Boolean).join(" ");
  $("#me-menu").innerHTML = `
    <div class="menu-who"><b>${safe(who)}</b><span>${pro ? "Compte pro" : "Compte sportif"}</span></div>
    ${pro ? "" : `<button class="menu-it" data-view="profile">Mon profil</button>`}
    <p class="menu-h">Changer de compte</p>
    <button class="menu-it${pro ? "" : " is-on"}" data-mode="athlete" role="menuitemradio" aria-checked="${!pro}"><span>Compte sportif<small>${safe([me.name, me.lastName].filter(Boolean).join(" "))}</small></span></button>
    <button class="menu-it${pro ? " is-on" : ""}" data-mode="pro" role="menuitemradio" aria-checked="${pro}"><span>Compte pro<small>${PROS[ME_PRO].name}</small></span></button>
    <button class="menu-it" data-reset-demo>Réinitialiser la démo</button>
    <button class="menu-it menu-out" data-logout>Se déconnecter</button>`;
}
function toggleMenu(force) { const m = $("#me-menu"), show = force ?? m.hidden; m.hidden = !show; $("#me-btn").setAttribute("aria-expanded", show) }
function setMode(mode) { state.mode = mode; save(); render(); go(mode === "pro" ? "pro" : "dashboard"); notify(mode === "pro" ? `Espace pro de ${PROS[ME_PRO].name}.` : "Retour à ton compte sportif.") }
function showAuth() { $("#app").hidden = true; $("#onboarding").hidden = true; $("#auth").hidden = false; renderAccounts(state.world === "nathan" ? "nathan@lyftu.fr" : state.mode === "pro" ? "jean@lyftu.fr" : "camille@lyftu.fr"); scrollTo(0, 0) }
document.addEventListener("click", e => {
  if (e.target.closest("#me-btn")) { toggleMenu(); return }
  const md = e.target.closest("[data-mode]"); if (md) { toggleMenu(false); if (md.dataset.mode !== (state.mode || "athlete")) setMode(md.dataset.mode); return }
  if (e.target.closest("[data-logout]")) { toggleMenu(false); delete state.account; save(); showAuth(); return }
  if (e.target.closest("[data-reset-demo]")) { if (confirm("Remettre toute la démo à zéro ?")) resetDemo(); return }
  if (e.target.closest("#me-menu [data-view]")) { toggleMenu(false); return }
  if (!e.target.closest("#me-menu")) toggleMenu(false);
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#me-menu").hidden) { toggleMenu(false); $("#me-btn").focus() } });
$$("[data-auth]").forEach(b => b.addEventListener("click", () => {
  const up = b.dataset.auth === "up";
  $$("[data-auth]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b) });
  $("#login-form").hidden = up; $("#signup-form").hidden = !up;
}));
function renderAccounts(sel = "camille@lyftu.fr") {
  const f = $("#login-form");
  $("#acc-list").innerHTML = Object.entries(ACCOUNTS).map(([m, a]) => `<label class="acc"><input type="radio" name="acc" value="${m}"${m === sel ? " checked" : ""}>
    <span class="acc-pic">${a.pic ? `<img src="${a.pic}" alt="">` : a.name.split(" ").map(w => w[0]).join("")}</span><span class="acc-txt"><b>${a.name}</b><small>${a.sub}</small></span></label>`).join("");
  f.email.value = sel; f.pwd.value = DEMO_PWD;
}
$("#login-form").addEventListener("change", e => { if (e.target.name === "acc") { const f = $("#login-form"); f.email.value = e.target.value; f.pwd.value = DEMO_PWD; $("#login-err").textContent = "" } });
$("#login-form").addEventListener("submit", e => {
  e.preventDefault(); const f = e.target, mail = f.email.value.trim().toLowerCase(), a = ACCOUNTS[mail];
  if (!a) { $("#login-err").textContent = "Compte inconnu. Choisis un compte de démo ou crée un compte."; return }
  if (f.pwd.value !== DEMO_PWD) { $("#login-err").textContent = "Mot de passe incorrect."; return }
  $("#login-err").textContent = "";
  if (a.as === "athlete") switchWorld(a.world); else if (!state.profile) switchWorld("camille");
  delete state.loggedOut; delete state.fresh; state.account = mail; state.mode = a.as;
  migrate(); save(); $("#auth").hidden = true; showApp(); go(a.as === "pro" ? "pro" : "dashboard");
  notify(a.as === "pro" ? `Connecté en tant que ${a.name}.` : `Bonjour ${a.name.split(" ")[0]} !`);
});
$("#signup-form").addEventListener("submit", e => {
  e.preventDefault(); const as = e.target.querySelector("[name=as]:checked").value;
  if (as === "pro") { $("#auth").hidden = true; $("#pro-plans").hidden = false; renderPlansPick(); scrollTo(0, 0); return }
  switchWorld("custom"); ATH_KEYS.forEach(k => delete state[k]); Object.assign(state, { profile: null, activities: [], fresh: true, mode: "athlete" }); delete state.loggedOut; save(); $("#auth").hidden = true; $("#onboarding").hidden = false;
});

$("#plans-form").addEventListener("submit", e => {
  e.preventDefault(); const f = e.target, plan = f.querySelector("[name=plan]:checked").value, pay = +f.querySelector("[name=pay]:checked").value;
  if (!state.profile) switchWorld("camille");
  Object.assign(state, { mode: "pro", account: "jean@lyftu.fr", sub: { plan, pay, since: iso() } }); delete state.loggedOut; migrate(); save();
  $("#pro-plans").hidden = true; showApp(); go("pro");
  notify(`Bienvenue ! Abonnement ${planOf(plan).name} activé${pay > 1 ? `, payé en ${pay} fois sans frais` : ""}.`);
});

/* ---------- Ajout manuel ---------- */
function prepareForm() { $("#activity-sport").innerHTML = state.profile.sports.map(s => `<option value="${s}">${sports[s].label}</option>`).join(""); $("#activity-date").value = iso(); renderMetrics() }
function renderMetrics() { const sport = sports[$("#activity-sport").value]; $("#sport-metrics").innerHTML = sport.metrics.map(([k, l]) => `<label class="field"><span>${l}</span><input type="number" min="0" step="${k === "distance" ? ".1" : "1"}" value="0" data-metric="${k}"></label>`).join("") }
$$(".add").forEach(b => b.addEventListener("click", () => { prepareForm(); $("#activity-dialog").showModal() }));
document.addEventListener("click", e => {
  if (e.target.closest("[data-add]")) { prepareForm(); $("#activity-dialog").showModal(); return }
  if (e.target.closest("[data-soon]")) { notify("Cette séance se lancera le jour prévu."); return }
  const d = e.target.closest("[data-day-go]"); if (!d) return;
  selDay = d.dataset.dayGo; selMonth = selDay.slice(0, 7); renderTimeline(); go("activities");
});
$$(".close").forEach(b => b.addEventListener("click", () => $("#activity-dialog").close()));
$("#activity-sport").addEventListener("change", renderMetrics);
$("#intensity").addEventListener("input", e => $("#intensity-value").value = e.target.value);
$("#activity-form").addEventListener("submit", event => {
  event.preventDefault(); const metrics = {};
  $$("[data-metric]").forEach(i => metrics[i.dataset.metric] = Number(i.value));
  state.activities.push({ id: id(), sport: $("#activity-sport").value, date: $("#activity-date").value, duration: Number($("#activity-duration").value), intensity: Number($("#intensity").value), metrics, note: $("#note").value.trim() });
  save(); $("#activity-dialog").close(); event.target.reset(); render(); notify("Activité enregistrée.");
});
function notify(text) { const toast = $("#toast"); toast.textContent = text; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2600) }
$$("[data-reset]").forEach(b => b.addEventListener("click", () => { if (confirm("Réinitialiser et repartir de l’onboarding ?")) { localStorage.setItem(KEY, JSON.stringify({ profile: null, activities: [], fresh: true })); location.reload() } }));

/* ============ Lecteur de séance ============ */
const player = $("#player");
let P = null, ticker = null;
const RING = 2 * Math.PI * 48;

function openPlayer(e) {
  const x = e?.clientX ? e.clientX / innerWidth * 100 : 50, y = e?.clientY ? e.clientY / innerHeight * 100 : 90;
  player.style.setProperty("--ox", x + "%"); player.style.setProperty("--oy", y + "%");
  P = { i: 0, set: 1, phase: "ready", left: 0, reps: 0, totalReps: 0, sets: 0, vol: 0, log: [], cur: {}, elapsed: 0, paused: false, rpe: 0, sent: false };
  player.hidden = false; document.body.classList.add("is-playing");
  renderPlayer();
  clearInterval(ticker); ticker = setInterval(tick, 1000);
}
function closePlayer(force) {
  if (!force && P && P.phase !== "end" && P.elapsed > 5 && !confirm("Quitter la séance ? Votre progression ne sera pas enregistrée.")) return;
  clearInterval(ticker); P = null; player.hidden = true; player.innerHTML = ""; document.body.classList.remove("is-playing");
}
const ex = () => SESSION.exercises[P.i];

function tick() {
  if (!P || P.paused || P.phase === "end") return;
  if (P.phase !== "ready") P.elapsed++;
  const timed = P.phase === "rest" || (P.phase === "work" && ex().type === "time");
  if (timed) { P.left--; if (P.left <= 0) return P.phase === "rest" ? afterRest() : endSet() }
  updateLive();
}
function startWork() { const x = ex(); P.phase = "work"; P.reps = 0; P.left = x.work || 0; P.cur = { reps: x.reps || 0, kg: x.kg || 0 }; renderPlayer() }
// Chaque série est validée avec ce qui a vraiment été fait (répétitions, charge, ou temps tenu).
function endSet() {
  const x = ex(); P.sets++;
  if (x.type === "reps") { P.totalReps += P.cur.reps; P.vol += P.cur.reps * (P.cur.kg || 0) }
  P.log.push({ ex: x.name, set: P.set, ...(x.type === "reps" ? { reps: P.cur.reps, kg: P.cur.kg } : { sec: x.work - Math.max(0, P.left) }) });
  if (P.set < x.sets) { if (x.rest) { P.phase = "rest"; P.left = x.rest; renderPlayer() } else afterRest() }
  else nextExercise();
}
function afterRest() { P.set++; startWork() }
function nextExercise() { P.i++; P.set = 1; if (P.i >= SESSION.exercises.length) { P.phase = "end"; P.i = SESSION.exercises.length - 1 } else P.phase = "ready"; renderPlayer() }
function adjust(k, d) {
  if (P.phase !== "work" || ex().type !== "reps") return;
  P.cur[k] = Math.max(0, Math.round((P.cur[k] + d) * 10) / 10); renderPlayer();
}

function progressBars() {
  return `<div class="pl-progress">${SESSION.exercises.map((x, k) => {
    const pct = P.phase === "end" || k < P.i ? 100 : k > P.i ? 0 : Math.round(((P.set - 1) + (P.phase === "rest" ? 1 : 0)) / x.sets * 100);
    return `<i style="--p:${pct}%"></i>`;
  }).join("")}</div>`;
}
function renderPlayer() {
  if (!P) return;
  player.classList.toggle("is-rest", P.phase === "rest");
  if (P.phase === "end") return renderEnd();
  const x = ex(), next = SESSION.exercises[P.i + 1];
  const counting = P.phase !== "ready";
  const timed = P.phase === "rest" || (P.phase === "work" && x.type === "time");
  const total = P.phase === "rest" ? x.rest : x.work;
  let label = `Exercice ${P.i + 1} sur ${SESSION.exercises.length}`, title = x.name, cue = x.cue;
  if (P.phase === "rest") { label = "Récupération"; title = "Respirez."; cue = `Prochaine série : ${P.set + 1} sur ${x.sets}. Secouez les jambes, restez debout.` }
  const sets = Array.from({ length: x.sets }, (_, k) => `<i class="${k < P.set - 1 || (P.phase === "rest" && k === P.set - 1) ? "done" : k === P.set - 1 ? "now" : ""}"></i>`).join("");
  const dose = (x.type === "reps" ? `${x.reps} répétitions${x.kg ? ` à ${kgTxt(x.kg)}` : ""}` : dur(x.work)) + (x.rest && x.sets > 1 ? ` · repos ${dur(x.rest)}` : "");
  const ph = exPhoto(x.fig, x.img);
  const overlay = !counting ? "" : timed
    ? `<svg class="pl-ring" viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="48"/><circle class="v" cx="50" cy="50" r="48" stroke-dasharray="${RING}" stroke-dashoffset="${RING * (1 - P.left / total)}"/></svg><div class="pl-count"><strong id="pl-num">${clock(P.left)}</strong><small>${P.phase === "rest" ? "repos" : "en cours"}</small></div>`
    : `<div class="pl-count"><strong id="pl-num">${P.cur.reps}</strong><small>répétitions${P.cur.kg ? ` · ${kgTxt(P.cur.kg)}` : ""}</small></div>`;
  let actions;
  if (P.phase === "ready") actions = `<button class="btn btn--ghost" data-a="skip">Passer l’exercice</button><button class="btn btn--green" data-a="go">C’est parti ${ic("arrow", "ic--go")}</button>`;
  else if (P.phase === "rest") actions = `<button class="btn btn--ghost" data-a="more">+ 15 s</button><button class="btn btn--green" data-a="rest-skip">Passer le repos</button>`;
  else if (x.type === "reps") actions = `<div class="pl-adj"><span>Fait</span><button data-a="r-" aria-label="Une répétition de moins">−</button><b>${P.cur.reps} reps</b><button data-a="r+" aria-label="Une répétition de plus">+</button>${x.kg ? `<button data-a="k-" aria-label="2,5 kg de moins">−</button><b>${kgTxt(P.cur.kg)}</b><button data-a="k+" aria-label="2,5 kg de plus">+</button>` : ""}</div><button class="btn btn--green" data-a="end-set">Valider la série ${P.set}/${x.sets} ✓</button>`;
  else actions = `<button class="btn btn--green" data-a="end-set">Valider la série ${P.set}/${x.sets} ✓</button>`;
  const hint = P.phase === "work" ? "Espace : valider la série" : P.phase === "ready" && next ? `Ensuite : ${next.name}` : "";

  player.innerHTML = `
    <div class="pl-top">
      <button class="pl-btn" data-a="close" aria-label="Quitter la séance">${ic("x")}</button>
      ${progressBars()}
      <div style="display:flex;align-items:center;gap:10px"><span class="pl-clock" id="pl-clock">${clock(P.elapsed)}</span><button class="pl-btn" data-a="pause" aria-label="${P.paused ? "Reprendre" : "Pause"}">${P.paused ? ic("play") : "❚❚"}</button></div>
    </div>
    <div class="pl-stage">
      <div class="pl-copy">
        <p class="label">${label}</p>
        <h2>${title}</h2>
        <p class="pl-cue">${cue}</p>
        <div class="pl-sets">${sets}</div>
        <p class="pl-setlabel">Série ${P.set} sur ${x.sets} · ${dose}</p>
      </div>
      <div class="pl-visual${counting ? " has-count" : ""}">${figure(x.fig)}${overlay}${ph && P.phase !== "rest" ? `<img class="pl-photo" src="${ph}" alt="${safe(x.name)}">` : ""}</div>
    </div>
    <div class="pl-bottom"><span class="hint">${hint}</span><div class="pl-actions">${actions}</div></div>`;
  const svg = $("svg.fig", player);
  if (P.paused || P.phase === "rest" || reduceMotion) svg.pauseAnimations();
}
function updateLive(pop) {
  if (!P) return;
  const c = $("#pl-clock"); if (c) c.textContent = clock(P.elapsed);
  const n = $("#pl-num"); if (!n) return;
  const x = ex(), timed = P.phase === "rest" || x.type === "time";
  if (timed) {
    n.textContent = clock(P.left);
    const v = $(".pl-ring .v", player); if (v) v.style.strokeDashoffset = RING * (1 - P.left / (P.phase === "rest" ? x.rest : x.work));
  } else { n.textContent = P.cur.reps; if (pop) { n.classList.remove("pop"); void n.offsetWidth; n.classList.add("pop") } }
}
function renderEnd() {
  const minutes = Math.max(1, Math.round(P.elapsed / 60));
  player.innerHTML = `
    <div class="pl-top"><button class="pl-btn" data-a="close" aria-label="Fermer">${ic("x")}</button>${progressBars()}<span class="pl-clock">${clock(P.elapsed)}</span></div>
    <div class="pl-end">
      <div>
        <p class="label" style="color:var(--green)">${SESSION.title}</p>
        <h2>Séance<br><em>bouclée.</em></h2>
        <div class="pl-totals"><div><span>Durée</span><strong>${minutes} min</strong></div><div><span>Séries validées</span><strong>${P.sets}<small>/${SESSION.exercises.reduce((n, x) => n + x.sets, 0)}</small></strong></div><div><span>${P.vol ? "Charge totale" : "Répétitions"}</span><strong>${P.vol ? Math.round(P.vol) + " kg" : P.totalReps}</strong></div></div>
      </div>
      <form class="pl-feel" id="pl-feel">
        ${P.sent ? `<div class="pl-sent"><span class="avatar"><img class="face" src="${proSrc(coachKey())}" alt=""></span><p style="margin:0">Bilan transmis à <b>${PROS[coachKey()].name}</b>. Il pourra ajuster votre prochaine séance.</p></div><button type="button" class="btn btn--green btn--wide" data-a="home" style="margin-top:22px">Retour à l’accueil</button>` : `
        <fieldset><legend>Comment c’était ?</legend><p class="sub">Effort ressenti, de 1 à 10.</p>
        <div class="rpe" role="radiogroup">${Array.from({ length: 10 }, (_, k) => `<button type="button" data-rpe="${k + 1}" style="--h:${k + 1}" aria-pressed="${P.rpe === k + 1}">${k + 1}</button>`).join("")}</div>
        <div class="rpe-scale"><span>Très facile</span><span>Modéré</span><span>Maximal</span></div></fieldset>
        <textarea id="pl-note" placeholder="Un mot pour ${coachFirst()} ? Gêne, douleur, sensations…" aria-label="Commentaire pour votre professionnel"></textarea>
        <button class="btn btn--green btn--wide" ${P.rpe ? "" : "disabled style=\"opacity:.45;pointer-events:none\""}>Envoyer mon bilan à ${coachFirst()} ${ic("arrow", "ic--go")}</button>`}
      </form>
    </div>
    <div></div>`;
}
function sendReport(e) {
  e.preventDefault(); if (!P.rpe) return;
  const note = $("#pl-note").value.trim();
  state.plan[state.liveId || "s03"] = { done: true, date: iso(), time: nowHM(), minutes: Math.max(1, Math.round(P.elapsed / 60)), rpe: P.rpe, note, sets: P.sets, setsPlanned: SESSION.exercises.reduce((n, x) => n + x.sets, 0), log: P.log };
  save(); render();
  P.sent = true; renderEnd();
}

player.addEventListener("click", e => {
  const r = e.target.closest("[data-rpe]");
  if (r) { P.rpe = Number(r.dataset.rpe); const note = $("#pl-note")?.value; renderEnd(); if (note) $("#pl-note").value = note; return }
  const b = e.target.closest("[data-a]"); if (!b || !P) return;
  ({
    close: () => closePlayer(),
    home: () => { closePlayer(true); go("dashboard"); notify("Séance ajoutée à vos activités. +120 XP") },
    pause: () => { P.paused = !P.paused; renderPlayer() },
    go: startWork,
    skip: nextExercise,
    "end-set": endSet,
    "r-": () => adjust("reps", -1), "r+": () => adjust("reps", 1), "k-": () => adjust("kg", -2.5), "k+": () => adjust("kg", 2.5),
    more: () => { P.left += 15; updateLive() },
    "rest-skip": afterRest,
  })[b.dataset.a]?.();
});
player.addEventListener("submit", e => { if (e.target.id === "pl-feel") sendReport(e) });
document.addEventListener("keydown", e => {
  if (!P || player.hidden || e.target.matches("textarea,input")) return;
  if (e.key === "Escape") closePlayer();
  else if (e.code === "Space") { e.preventDefault(); if (P.phase === "ready") startWork(); else if (P.phase === "work") endSet() }
});

// Lien d'invitation envoyé par un pro : ?invite=CODE
const inviteCode = new URLSearchParams(location.search).get("invite");
const invited = inviteCode && proByCode(inviteCode);
if (inviteCode) history.replaceState(null, "", location.pathname + location.hash);
if (state.fresh && !state.account && !invited) { delete state.fresh; save() }
if (!state.account && !state.fresh && invited) { switchWorld("custom"); ATH_KEYS.forEach(k => delete state[k]); Object.assign(state, { profile: null, activities: [], fresh: true, mode: "athlete" }) }
if (!state.account && !state.fresh) showAuth();
else if (state.fresh) {
  $("#onboarding").hidden = false;
  if (invited) { state.pendingInvite = invited; save(); const x = PROS[invited]; $("#onb-invite").innerHTML = `${proPic(invited)}<p><b>${x.name}</b>, ${x.role.toLowerCase()}, t’invite sur Lyftu. Crée ton espace, puis choisis ce que ${x.first} pourra voir.</p>`; $("#onb-invite").hidden = false }
} else {
  if (!state.profile) state = demoState(); migrate(); save(); showApp();
  if (invited) receiveInvite(invited);
  stripeReturn();
}
setInterval(() => { if (state.account && state.profile) settle() }, 2500);
if (state.account && state.profile) {
  settle();
}
document.addEventListener("keydown", e => { const pop = $("#fi-pop"); if (e.key === "Escape" && pop && !pop.hidden) { pop.hidden = true; const b = $("[data-fi-info]"); b?.setAttribute("aria-expanded", "false"); b?.focus() } });

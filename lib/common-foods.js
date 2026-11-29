// common-foods.js — built-in nutrition ESTIMATES for everyday foods, so a food
// you've never logged still shows sensible numbers when you type it in Fuel.
//
// Values are typical per-100 g figures (rounded from USDA-style reference
// values / common recipes). They're estimates: brands and recipes vary, so a
// label scan or USDA pick is more exact when you have one.
//
// Dual-use like lib/format.js: classic <script> in the browser (shared global
// scope) + module.exports for Node tests. Pure data + search, no DOM.

// [name, aliases, kcal, protein g, carbs g, fat g, fiber g, sodium mg] per 100 g
const COMMON_FOODS_RAW = [
  // Baked goods & breads
  ["Banana bread", ["bananenbrot"], 326, 4.3, 54.6, 10.5, 1.1, 302],
  ["Bread, whole wheat", ["wholemeal", "vollkorn toast"], 252, 12.4, 42.7, 3.5, 6.0, 450],
  ["Bread, white", ["toast", "weißbrot"], 266, 7.6, 50.6, 3.3, 2.4, 490],
  ["Sourdough bread", ["sauerteig"], 270, 9.0, 52.0, 2.5, 2.4, 550],
  ["Rye / whole-grain bread", ["vollkornbrot", "roggenbrot", "pumpernickel"], 220, 7.0, 41.0, 1.6, 7.5, 450],
  ["Bread roll (Brötchen)", ["brötchen", "semmel", "roll"], 270, 9.0, 54.0, 1.8, 2.5, 520],
  ["Soft pretzel (Brezel)", ["brezel", "laugenbrezel", "pretzel", "laugenbrötchen"], 330, 8.5, 68.0, 3.0, 2.0, 1100],
  ["Bagel, plain", [], 257, 10.0, 50.5, 1.6, 2.1, 450],
  ["Croissant", ["butter croissant"], 406, 8.2, 45.8, 21.0, 2.6, 467],
  ["Muffin, blueberry", ["muffin"], 377, 4.4, 54.0, 16.0, 1.4, 340],
  ["Cinnamon roll", ["zimtschnecke"], 403, 6.0, 55.0, 17.6, 1.7, 400],
  ["Donut, glazed", ["doughnut", "berliner"], 421, 4.6, 51.0, 22.9, 1.6, 316],
  ["Pancakes", ["pancake", "pfannkuchen"], 227, 6.4, 28.3, 9.7, 1.0, 439],
  ["Waffles", ["waffle", "waffel"], 291, 7.9, 32.9, 14.1, 1.4, 511],
  ["Chocolate chip cookie", ["cookie", "keks"], 488, 5.0, 64.0, 24.0, 2.0, 330],
  ["Brownie", [], 405, 4.8, 64.0, 16.0, 2.0, 288],
  ["Cheesecake", ["käsekuchen"], 321, 5.5, 25.5, 22.5, 0.4, 438],
  ["Apple strudel", ["apfelstrudel", "strudel"], 274, 3.3, 41.0, 11.2, 2.2, 269],
  ["Lebkuchen (gingerbread)", ["lebkuchen", "gingerbread"], 380, 6.0, 70.0, 8.0, 3.0, 120],
  ["Christmas stollen", ["stollen"], 390, 6.0, 55.0, 16.0, 2.0, 150],

  // Breakfast & grains
  ["Oats, rolled (dry)", ["oats", "haferflocken", "porridge oats"], 379, 13.2, 67.7, 6.5, 10.1, 6],
  ["Oatmeal, cooked with water", ["porridge", "oatmeal"], 71, 2.5, 12.0, 1.5, 1.7, 49],
  ["Granola", ["knuspermüsli"], 471, 10.0, 64.0, 20.0, 5.3, 23],
  ["Muesli, unsweetened", ["müsli", "muesli"], 360, 10.0, 60.0, 7.0, 8.0, 20],
  ["Corn flakes", ["cornflakes", "cereal"], 357, 7.5, 84.0, 0.4, 3.3, 729],
  ["Granola bar", ["müsliriegel", "cereal bar"], 440, 7.0, 66.0, 17.0, 4.0, 250],
  ["Rice, white, cooked", ["rice", "reis"], 130, 2.7, 28.2, 0.3, 0.4, 1],
  ["Rice, brown, cooked", ["brown rice", "vollkornreis"], 123, 2.7, 25.6, 1.0, 1.6, 4],
  ["Pasta, cooked", ["spaghetti", "noodles", "nudeln", "penne"], 158, 5.8, 30.9, 0.9, 1.8, 1],
  ["Spätzle, cooked", ["spaetzle", "spätzle"], 150, 5.0, 27.0, 2.5, 1.0, 30],
  ["Quinoa, cooked", ["quinoa"], 120, 4.4, 21.3, 1.9, 2.8, 7],
  ["Couscous, cooked", ["couscous"], 112, 3.8, 23.2, 0.2, 1.4, 5],
  ["Tortilla, flour", ["wrap", "tortilla"], 312, 8.3, 51.6, 8.0, 3.5, 600],
  ["Rice cakes", ["reiswaffel", "rice cake"], 387, 8.0, 81.5, 2.8, 4.2, 29],
  ["Potato, boiled", ["potatoes", "kartoffel", "salzkartoffeln"], 87, 1.9, 20.1, 0.1, 1.8, 4],
  ["Sweet potato, baked", ["süßkartoffel", "sweet potatoes"], 90, 2.0, 20.7, 0.2, 3.3, 36],
  ["Mashed potatoes", ["kartoffelpüree", "mash"], 106, 1.9, 15.9, 4.2, 1.5, 300],
  ["French fries", ["fries", "pommes", "chips (uk)"], 312, 3.4, 41.0, 15.0, 3.8, 210],

  // Protein
  ["Egg, whole", ["eggs", "ei", "eier", "boiled egg", "scrambled eggs"], 143, 12.6, 0.7, 9.5, 0, 142],
  ["Egg whites", ["eiweiß", "egg white"], 52, 10.9, 0.7, 0.2, 0, 166],
  ["Chicken breast, cooked", ["chicken", "hähnchen", "hühnchen"], 165, 31.0, 0, 3.6, 0, 74],
  ["Turkey breast, sliced (deli)", ["turkey", "pute", "putenbrust"], 104, 17.0, 4.0, 2.0, 0, 1000],
  ["Salmon, cooked", ["salmon", "lachs"], 206, 22.0, 0, 12.4, 0, 61],
  ["Tuna, canned in water", ["tuna", "thunfisch"], 116, 25.5, 0, 0.8, 0, 247],
  ["Cod / white fish, cooked", ["cod", "kabeljau", "white fish"], 105, 23.0, 0, 0.9, 0, 78],
  ["Shrimp, cooked", ["prawns", "garnelen", "shrimp"], 99, 24.0, 0.2, 0.3, 0, 111],
  ["Ground beef 85% lean, cooked", ["beef", "hackfleisch", "mince"], 250, 26.0, 0, 15.0, 0, 72],
  ["Ham, sliced", ["ham", "schinken"], 145, 21.0, 1.5, 6.0, 0, 1200],
  ["Bacon, cooked", ["bacon", "speck"], 541, 37.0, 1.4, 42.0, 0, 1717],
  ["Bratwurst", ["sausage", "wurst", "rostbratwurst"], 297, 12.0, 3.0, 26.0, 0, 850],
  ["Schnitzel (breaded, fried)", ["schnitzel", "wiener schnitzel"], 270, 22.0, 12.0, 15.0, 0.6, 300],
  ["Tofu, firm", ["tofu"], 144, 17.3, 2.8, 8.7, 2.3, 14],
  ["Protein bar", ["proteinriegel"], 360, 30.0, 35.0, 12.0, 8.0, 250],

  // Dairy
  ["Greek yogurt, plain nonfat", ["greek yogurt", "griechischer joghurt", "yoghurt"], 59, 10.2, 3.6, 0.4, 0, 36],
  ["Greek yogurt, 2%", ["greek yoghurt 2"], 73, 10.0, 4.0, 2.0, 0, 35],
  ["Skyr", ["skyr"], 63, 11.0, 4.0, 0.2, 0, 50],
  ["Quark, low-fat (Magerquark)", ["quark", "magerquark"], 67, 12.0, 4.0, 0.2, 0, 40],
  ["Cottage cheese", ["hüttenkäse", "körniger frischkäse"], 98, 11.1, 3.4, 4.3, 0, 364],
  ["Milk, 2%", ["milk", "milch"], 50, 3.3, 4.8, 2.0, 0, 44],
  ["Oat milk", ["hafermilch", "oat drink"], 46, 1.0, 6.7, 1.5, 0.8, 40],
  ["Cheddar cheese", ["cheddar", "cheese", "käse"], 403, 25.0, 1.3, 33.0, 0, 621],
  ["Mozzarella", ["mozzarella"], 280, 28.0, 3.1, 17.0, 0, 627],
  ["Feta", ["feta", "schafskäse"], 264, 14.0, 4.1, 21.0, 0, 917],
  ["Parmesan", ["parmesan", "parmigiano"], 431, 38.0, 4.1, 29.0, 0, 1529],
  ["Ice cream, vanilla", ["ice cream", "eis", "gelato"], 207, 3.5, 23.6, 11.0, 0.7, 80],
  ["Butter", ["butter"], 717, 0.9, 0.1, 81.0, 0, 11],

  // Fruit & veg
  ["Banana", ["bananas", "banane"], 89, 1.1, 22.8, 0.3, 2.6, 1],
  ["Apple", ["apples", "apfel"], 52, 0.3, 13.8, 0.2, 2.4, 1],
  ["Blueberries", ["blueberry", "heidelbeeren", "blaubeeren"], 57, 0.7, 14.5, 0.3, 2.4, 1],
  ["Strawberries", ["strawberry", "erdbeeren"], 32, 0.7, 7.7, 0.3, 2.0, 1],
  ["Orange", ["oranges", "orange", "clementine", "mandarine"], 47, 0.9, 11.8, 0.1, 2.4, 0],
  ["Grapes", ["trauben", "weintrauben"], 69, 0.7, 18.1, 0.2, 0.9, 2],
  ["Avocado", ["avocado"], 160, 2.0, 8.5, 14.7, 6.7, 7],
  ["Dates, dried", ["dates", "datteln", "medjool"], 282, 2.5, 75.0, 0.4, 8.0, 2],
  ["Raisins", ["rosinen"], 299, 3.1, 79.0, 0.5, 3.7, 11],
  ["Broccoli", ["brokkoli"], 34, 2.8, 6.6, 0.4, 2.6, 33],
  ["Spinach", ["spinat"], 23, 2.9, 3.6, 0.4, 2.2, 79],
  ["Carrots", ["carrot", "karotten", "möhren"], 41, 0.9, 9.6, 0.2, 2.8, 69],
  ["Bell pepper", ["paprika", "pepper"], 31, 1.0, 6.0, 0.3, 2.1, 4],
  ["Cucumber", ["gurke"], 15, 0.7, 3.6, 0.1, 0.5, 2],
  ["Tomato", ["tomatoes", "tomate"], 18, 0.9, 3.9, 0.2, 1.2, 5],
  ["Mixed salad greens", ["salad", "salat", "lettuce"], 17, 1.5, 3.0, 0.2, 2.0, 30],

  // Legumes, nuts, spreads
  ["Chickpeas, cooked", ["chickpeas", "kichererbsen", "garbanzo"], 164, 8.9, 27.4, 2.6, 7.6, 7],
  ["Black beans, cooked", ["beans", "schwarze bohnen"], 132, 8.9, 23.7, 0.5, 8.7, 1],
  ["Lentils, cooked", ["lentils", "linsen"], 116, 9.0, 20.1, 0.4, 7.9, 2],
  ["Hummus", ["houmous"], 166, 7.9, 14.3, 9.6, 6.0, 379],
  ["Falafel", ["falafel"], 333, 13.3, 31.8, 17.8, 4.9, 294],
  ["Almonds", ["mandeln"], 579, 21.0, 21.6, 49.9, 12.5, 1],
  ["Walnuts", ["walnüsse"], 654, 15.2, 13.7, 65.2, 6.7, 2],
  ["Trail mix", ["studentenfutter"], 462, 13.8, 44.9, 29.4, 5.0, 229],
  ["Peanut butter", ["pb", "erdnussbutter"], 588, 25.0, 20.0, 50.0, 6.0, 400],
  ["Olive oil", ["olivenöl", "oil"], 884, 0, 0, 100.0, 0, 2],
  ["Mayonnaise", ["mayo"], 680, 1.0, 0.6, 75.0, 0, 635],
  ["Pesto", ["pesto"], 430, 5.0, 6.0, 43.0, 1.5, 700],
  ["Tomato pasta sauce", ["marinara", "tomatensoße", "pasta sauce"], 50, 1.4, 8.0, 1.5, 1.9, 400],
  ["Honey", ["honig"], 304, 0.3, 82.4, 0, 0.2, 4],
  ["Jam", ["marmelade", "konfitüre", "jelly"], 250, 0.4, 62.0, 0.1, 1.0, 30],
  ["Maple syrup", ["ahornsirup"], 260, 0, 67.0, 0.1, 0, 12],

  // Meals & takeaway
  ["Pizza, margherita", ["pizza"], 266, 11.4, 33.0, 10.0, 2.3, 600],
  ["Döner kebab", ["döner", "doner", "kebab"], 215, 11.0, 20.0, 10.0, 1.5, 550],
  ["Maultaschen", ["maultasche"], 200, 9.0, 22.0, 8.0, 1.5, 600],
  ["Käsespätzle", ["kasespatzle", "cheese spaetzle"], 250, 10.0, 22.0, 13.0, 1.0, 400],
  ["Burger with bun", ["burger", "hamburger", "cheeseburger"], 254, 13.0, 22.0, 12.0, 1.5, 450],
  ["Sushi roll (salmon)", ["sushi", "maki"], 145, 5.5, 26.0, 2.0, 1.0, 400],
  ["Burrito", ["burrito"], 206, 8.0, 26.0, 7.5, 2.5, 500],

  // Snacks, sweets, drinks
  ["Dark chocolate 70%", ["dark chocolate", "zartbitter", "schokolade"], 598, 7.8, 46.0, 43.0, 10.9, 20],
  ["Milk chocolate", ["milchschokolade", "chocolate"], 535, 7.7, 59.0, 30.0, 3.4, 79],
  ["Gummy bears", ["haribo", "gummibärchen", "gummies"], 343, 6.9, 77.0, 0.5, 0, 20],
  ["Potato chips / crisps", ["chips", "crisps"], 536, 7.0, 53.0, 35.0, 4.4, 525],
  ["Popcorn, air-popped", ["popcorn"], 387, 13.0, 78.0, 4.5, 14.5, 8],
  ["Energy gel", ["gel", "sports gel"], 250, 0, 62.0, 0, 0, 150],
  ["Sports drink", ["gatorade", "isotonic", "iso drink"], 26, 0, 6.4, 0, 0, 40],
  ["Latte (2% milk)", ["latte", "cappuccino", "flat white", "milchkaffee"], 54, 3.4, 5.3, 2.1, 0, 45],
  ["Orange juice", ["oj", "orangensaft"], 45, 0.7, 10.4, 0.2, 0.2, 1],
  ["Beer", ["bier", "lager", "pils"], 43, 0.5, 3.6, 0, 0, 4],
  ["Wine, red", ["wine", "wein", "rotwein"], 85, 0.1, 2.6, 0, 0, 4],
  ["Mulled wine (Glühwein)", ["glühwein", "gluehwein", "mulled wine"], 100, 0, 10.0, 0, 0, 5],
];

const COMMON_FOODS = COMMON_FOODS_RAW.map(([name, aliases, cal, p, c, f, fiber, na]) => ({
  name, aliases, cal, p, c, f, fiber, na,
}));

function cfNorm(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // é→e, ä→a, ü→u …
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9% ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Find estimate entries whose name or aliases contain every word typed.
// Ranks: name starts with the query > alias starts with it > contains.
function searchCommonFoods(query, limit = 5) {
  const q = cfNorm(query);
  if (q.length < 2) return [];
  const words = q.split(" ");
  const scored = [];
  for (const food of COMMON_FOODS) {
    const name = cfNorm(food.name);
    const hay = [name, ...food.aliases.map(cfNorm)];
    const all = hay.join(" | ");
    if (!words.every((w) => all.includes(w))) continue;
    let score = 3;
    if (name.startsWith(q)) score = 0;
    else if (hay.some((h) => h.startsWith(q))) score = 1;
    else if (name.includes(q)) score = 2;
    scored.push({ food, score });
  }
  scored.sort((a, b) => a.score - b.score || a.food.name.length - b.food.name.length);
  return scored.slice(0, limit).map((s) => s.food);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { COMMON_FOODS, searchCommonFoods, cfNorm };
}

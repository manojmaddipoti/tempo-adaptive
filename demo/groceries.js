// One portion per recipe, in approximate raw shopping amounts.
const basketGroups = {
  'Meat & fish': {
    'Chicken breast': 'g',
    Salmon: 'g',
    Cod: 'g',
    'Lean boneless lamb leg': 'g',
  },
  'Dairy & eggs': {
    Eggs: '',
    'Plain nonfat Greek yogurt': 'g',
    '2% milk': 'ml',
  },
  Fruit: {
    Bananas: '',
    Berries: 'cup',
    'Frozen mango': 'cup',
    Oranges: '',
    Avocados: '',
    Lemons: '',
    Limes: '',
  },
  Vegetables: {
    Broccoli: 'cup',
    'Bell peppers': 'cup',
    Onions: 'cup',
    Tomatoes: 'cup',
    Spinach: 'cup',
    'Green beans': 'cup',
    Zucchini: 'cup',
    Lettuce: 'cup',
    Potatoes: 'g',
    'Frozen stir-fry vegetables': 'cup',
    'Shelled edamame': 'cup',
    Garlic: 'clove',
    'Fresh ginger': 'tsp',
  },
  'Grains & legumes': {
    'Rolled oats': 'g',
    'Brown rice': 'g',
    'Basmati rice': 'g',
    'Whole-wheat pasta': 'g',
    'Whole-grain bread': 'slice',
    'Small corn tortillas': '',
    Lentils: 'g',
    'Black beans, drained': 'cup',
  },
  'Pantry & seasonings': {
    'Ascent whey': 'serving',
    Walnuts: 'g',
    'Almond butter': 'tbsp',
    'Peanut butter': 'tbsp',
    Salsa: 'cup',
    Marinara: 'cup',
    'Olive oil': 'tsp',
    'Sesame oil': 'tsp',
    'Low-sodium soy sauce': 'tsp',
    Cumin: '',
    Turmeric: '',
    Cinnamon: '',
    Cardamom: '',
    Pepper: '',
    Dill: '',
  },
}
const taco = {
  'Basmati rice': 50,
  'Black beans, drained': 0.5,
  Avocados: 0.5,
  Salsa: 0.5,
  Lettuce: 0.5,
  Limes: 0.5,
  Cumin: 0,
}
const shake = { 'Ascent whey': 1, '2% milk': 240 }
const ingredients = [
  {
    'Rolled oats': 60,
    'Plain nonfat Greek yogurt': 250,
    Berries: 1,
    Walnuts: 28,
  },
  {
    Eggs: 3,
    Onions: 0.25,
    Tomatoes: 0.5,
    Spinach: 0.25,
    Cumin: 0,
    Turmeric: 0,
    'Olive oil': 1,
    'Whole-grain bread': 2,
    'Plain nonfat Greek yogurt': 150,
    Oranges: 1,
  },
  {
    'Rolled oats': 60,
    Eggs: 2,
    Bananas: 1,
    Cinnamon: 0,
    'Olive oil': 1,
    'Plain nonfat Greek yogurt': 200,
  },
  {
    'Chicken breast': 190,
    'Brown rice': 75,
    Broccoli: 1,
    'Bell peppers': 1,
    'Olive oil': 3,
    Lemons: 0.5,
    Pepper: 0,
  },
  { ...taco, 'Chicken breast': 160, 'Olive oil': 2 },
  {
    'Chicken breast': 135,
    Lentils: 60,
    'Basmati rice': 60,
    Spinach: 1,
    Tomatoes: 0.5,
    'Olive oil': 2,
    Cumin: 0,
    Turmeric: 0,
  },
  { ...shake, Bananas: 1, 'Peanut butter': 1 },
  { ...shake, 'Frozen mango': 1, 'Rolled oats': 25, Cardamom: 0 },
  { ...shake, Berries: 1, 'Almond butter': 1, Bananas: 0.5 },
  {
    Salmon: 200,
    Potatoes: 350,
    'Green beans': 2,
    'Olive oil': 1,
    Garlic: 1,
    Dill: 0,
  },
  {
    'Chicken breast': 135,
    'Shelled edamame': 0.5,
    'Basmati rice': 75,
    'Frozen stir-fry vegetables': 2,
    'Sesame oil': 2,
    'Fresh ginger': 1,
    'Low-sodium soy sauce': 2,
  },
  {
    'Chicken breast': 160,
    'Small corn tortillas': 3,
    'Black beans, drained': 0.5,
    Avocados: 0.5,
    Onions: 1,
    'Bell peppers': 1,
    'Olive oil': 1,
  },
  {
    Cod: 200,
    'Whole-wheat pasta': 100,
    Marinara: 0.75,
    Zucchini: 2,
    'Olive oil': 3,
  },
  { ...taco, 'Lean boneless lamb leg': 170, 'Olive oil': 1 },
]
const recipeData = [
  [
    5,
    0,
    'Mixing bowl or jar',
    [
      'Combine the oats, yogurt and 60 ml water in a jar. Stir well so no dry oats remain at the bottom.',
      'Cover and refrigerate overnight, or for at least 4 hours. Stir in a little more water if the mixture is too thick.',
      'Rinse fresh berries and cut larger ones into pieces. If using frozen berries, follow the preparation directions on the bag.',
      'Top with berries and chopped walnuts just before serving.',
    ],
    [
      ['Rolled oats, dry', '60 g'],
      ['Plain nonfat Greek yogurt', '250 g'],
      ['Berries', '1 cup'],
      ['Walnuts', '28 g'],
      ['Cold water', '60–90 ml'],
    ],
  ],
  [
    5,
    8,
    'Skillet, bowl and toaster',
    [
      'Beat the eggs in a bowl. Chop the spinach and start the toast.',
      'Heat oil in a nonstick skillet over medium heat. Cook the onion for 3 minutes, until soft. Add cumin and turmeric and stir for 15 seconds.',
      'Stir in tomato and cook until most of the juice has evaporated, about 2 minutes. Wilt the spinach in the pan.',
      'Reduce heat to medium-low. Add the eggs and fold gently with a spatula until firm throughout, about 2–3 minutes.',
      'Serve the scramble with toast, yogurt and the peeled orange.',
    ],
    [
      ['Eggs', '3'],
      ['Chopped onion', '¼ cup'],
      ['Diced tomato', '½ cup'],
      ['Spinach', '¼ cup'],
      ['Olive oil', '1 tsp'],
      ['Ground cumin', '¼ tsp'],
      ['Turmeric', '1 pinch'],
      ['Whole-grain bread', '2 slices'],
      ['Plain nonfat Greek yogurt', '150 g'],
      ['Orange', '1'],
    ],
  ],
  [
    5,
    10,
    'Vitamix 5200 and nonstick skillet',
    [
      'Peel the banana and break it into chunks. Load the eggs, banana, oats and cinnamon into the blender in that order.',
      'Secure the lid. Start on Variable 1 and gradually increase the speed. Blend 20–30 seconds until smooth. Let the batter thicken for 2 minutes.',
      'Warm a nonstick skillet over medium-low heat. Brush with a little of the measured oil. Pour small rounds of about ¼ cup each.',
      'Cook until the edges set, 2–3 minutes. Turn, then cook for 1–2 minutes, until the centers are fully cooked with no wet batter. Repeat with remaining oil and batter.',
      'Serve the full batch with yogurt on top. Wash the blender and utensils that touched the raw egg.',
    ],
    [
      ['Rolled oats, dry', '60 g'],
      ['Eggs', '2'],
      ['Banana', '1'],
      ['Cinnamon', '¼ tsp'],
      ['Olive oil', '1 tsp'],
      ['Plain nonfat Greek yogurt', '200 g'],
    ],
  ],
  [
    6,
    9,
    'Skillet and bowl',
    [
      'Slice the cooked chicken, cut broccoli into small florets and cut peppers into strips. Warm the rice.',
      'Heat 2 teaspoons of oil over medium-high heat. Add broccoli and 2 tablespoons of water. Cover for 2 minutes.',
      'Uncover, add peppers and sauté for 3 minutes. Stir in chicken and heat through to 165°F (74°C) if reheating.',
      'Whisk the remaining teaspoon of oil with lemon juice and pepper. Spoon chicken and vegetables over rice and drizzle with the dressing.',
    ],
    [
      ['Cooked chicken breast', '140 g'],
      ['Cooked brown rice', '220 g'],
      ['Broccoli florets', '1 cup'],
      ['Bell peppers', '1 cup'],
      ['Olive oil', '1 tbsp'],
      ['Lemon', '½'],
      ['Black pepper', '1 pinch'],
    ],
  ],
  [
    6,
    6,
    'Skillet and serving bowl',
    [
      'Drain and rinse beans. Slice avocado and shred lettuce. Dice cooked chicken and warm the rice.',
      'Heat oil over medium heat. Add cumin and chicken. Stir for 1 minute, then add beans and a splash of water.',
      'Cook, stirring occasionally, until hot throughout. Reheated leftovers should reach 165°F (74°C).',
      'Spoon the chicken and beans over the rice. Top with lettuce, salsa and avocado. Squeeze lime over the bowl.',
    ],
    [
      ['Cooked chicken breast', '120 g'],
      ['Cooked basmati rice', '150 g'],
      ['Black beans, drained', '½ cup'],
      ['Avocado', '½'],
      ['Salsa', '½ cup'],
      ['Shredded lettuce', '½ cup'],
      ['Lime', '½'],
      ['Ground cumin', '½ tsp'],
      ['Olive oil', '2 tsp'],
    ],
  ],
  [
    5,
    10,
    'Small saucepan and bowl',
    [
      'Shred the cooked chicken. Drain the lentils and warm the rice.',
      'Heat oil over medium heat. Stir in cumin and turmeric for 15 seconds. Add tomato and cook about 3 minutes, until soft.',
      'Add lentils and water. Mash a few lentils against the side of the pan to thicken. Simmer gently for 3–4 minutes.',
      'Add the chicken and spinach. Stir until the greens wilt and the mixture reaches 165°F (74°C) if reheating.',
      'Serve the dal and chicken over the warm basmati rice.',
    ],
    [
      ['Cooked chicken breast', '100 g'],
      ['Cooked lentils', '¾ cup'],
      ['Cooked basmati rice', '180 g'],
      ['Spinach', '1 cup'],
      ['Chopped tomato', '½ cup'],
      ['Olive oil', '2 tsp'],
      ['Ground cumin', '½ tsp'],
      ['Turmeric', '¼ tsp'],
      ['Water', '¼ cup'],
    ],
  ],
  [
    3,
    0,
    'Vitamix 5200',
    [
      'Peel and break up the banana. Pour milk into the blender, followed by banana, peanut butter and whey. Add the ice last.',
      'Secure the lid. Start at Variable 1 and increase gradually until the ingredients circulate freely. Blend for about 30 seconds until smooth.',
      'Turn the blender off. Check the texture and add a splash of cold water if needed. Pour the full serving into a glass.',
    ],
    [
      ['2% milk', '240 ml'],
      ['Ascent vanilla whey', '1 serving'],
      ['Banana', '1'],
      ['Peanut butter', '1 tbsp'],
      ['Ice', '3–4 cubes'],
    ],
  ],
  [
    3,
    0,
    'Vitamix 5200',
    [
      'Pour milk into the blender. Add whey, oats and cardamom, followed by frozen mango.',
      'Secure the lid. Start at Variable 1 and increase gradually. Blend for 30–45 seconds, until the oats and fruit are smooth.',
      'Turn off the blender. If too thick, add a little cold water and blend again briefly. Serve immediately.',
    ],
    [
      ['2% milk', '240 ml'],
      ['Ascent vanilla whey', '1 serving'],
      ['Frozen mango', '1 cup'],
      ['Rolled oats, dry', '25 g'],
      ['Ground cardamom', '1 pinch'],
    ],
  ],
  [
    3,
    0,
    'Vitamix 5200',
    [
      'Peel the banana and freeze the unused half for another shake. Rinse fresh berries or use frozen berries suitable for blending.',
      'Pour milk into the blender. Add banana, almond butter, whey and finally the berries.',
      'Secure the lid. Start at Variable 1 and increase gradually. Blend 30–45 seconds until smooth. Turn off the machine before pouring.',
    ],
    [
      ['2% milk', '240 ml'],
      ['Ascent vanilla whey', '1 serving'],
      ['Berries', '1 cup'],
      ['Almond butter', '1 tbsp'],
      ['Banana', '½'],
    ],
  ],
  [
    8,
    35,
    'Oven, sheet pan, saucepan and food thermometer',
    [
      'Heat oven to 425°F (220°C). Scrub about 350 g raw potatoes and cut into ¾-inch cubes. Trim the beans and mince garlic.',
      'Toss the potatoes with the oil and garlic. Spread on a lined sheet pan and roast for 20 minutes, turning once.',
      'Place about 200 g raw salmon on a separate lined pan. Sprinkle with dill and roast alongside the potatoes for about 10–15 minutes, until the thickest part reaches 145°F (63°C).',
      'Steam the beans for 5–7 minutes until tender. Check that the potatoes are soft inside and golden at the edges.',
      'Weigh out 150 g cooked salmon and 300 g roasted potatoes. Serve with the beans.',
    ],
    [
      ['Salmon, cooked portion', '150 g'],
      ['Roasted potatoes', '300 g'],
      ['Green beans', '2 cups'],
      ['Olive oil', '1 tsp'],
      ['Garlic', '1 clove'],
      ['Dill', '1 tsp chopped'],
    ],
  ],
  [
    6,
    10,
    'Large skillet and bowl',
    [
      'Cook edamame according to the package and drain. Warm the rice and slice the cooked chicken thinly.',
      'Heat the oil over medium-high heat. Add stir-fry vegetables and cook according to the bag, stirring often until hot and tender.',
      'Add ginger and stir for 30 seconds. Add chicken, edamame and soy sauce.',
      'Toss until the sauce coats the vegetables and the chicken is hot throughout, reaching 165°F (74°C) if reheating. Serve over rice.',
    ],
    [
      ['Cooked chicken breast', '100 g'],
      ['Shelled edamame', '½ cup'],
      ['Cooked basmati rice', '220 g'],
      ['Frozen stir-fry vegetables', '2 cups'],
      ['Sesame oil', '2 tsp'],
      ['Grated ginger', '1 tsp'],
      ['Low-sodium soy sauce', '2 tsp'],
    ],
  ],
  [
    6,
    10,
    'Skillet and plate',
    [
      'Slice chicken, onion, peppers and avocado. Drain and rinse the beans.',
      'Heat oil over medium-high heat. Sauté onion and peppers for 5–6 minutes until tender with browned edges.',
      'Add chicken, beans and a splash of water. Cook until heated through to 165°F (74°C) if reheating. Transfer to a plate.',
      'Warm the tortillas in the skillet for about 20 seconds per side. Divide the filling among the three tortillas and top with avocado.',
    ],
    [
      ['Cooked chicken breast', '120 g'],
      ['Small corn tortillas', '3'],
      ['Black beans, drained', '½ cup'],
      ['Avocado', '½'],
      ['Sliced onion', '1 cup'],
      ['Sliced bell peppers', '1 cup'],
      ['Olive oil', '1 tsp'],
    ],
  ],
  [
    6,
    18,
    'Oven, pot, skillet and food thermometer',
    [
      'Heat oven to 400°F (205°C). Bring a pot of water to a boil. Brush about 200 g raw cod with 1 teaspoon of the oil.',
      'Bake on a lined pan until the thickest part reaches 145°F (63°C), about 10–15 minutes depending on thickness.',
      'Meanwhile, cook about 100 g dry pasta according to the package. Drain, reserving a little cooking water.',
      'Heat the remaining 2 teaspoons oil in a skillet. Cook zucchini over medium heat for 4–5 minutes. Stir in marinara and simmer for 2 minutes.',
      'Toss 230 g cooked pasta with the sauce and a spoonful of pasta water. Flake 150 g cooked cod over the top.',
    ],
    [
      ['Baked cod', '150 g'],
      ['Cooked whole-wheat pasta', '230 g'],
      ['Marinara', '¾ cup'],
      ['Sliced zucchini', '2 cups'],
      ['Olive oil', '1 tbsp'],
    ],
  ],
  [
    6,
    6,
    'Skillet and bowl',
    [
      'Use trimmed, roasted leg of lamb. If preparing a whole cut from raw, cook separately to at least 145°F (63°C) and rest 3 minutes before slicing.',
      'Warm the rice. Drain and rinse beans, slice the avocado and shred the lettuce.',
      'Heat the oil over medium heat. Stir in cumin, beans and a spoonful of water. Add sliced lamb and heat through to 165°F (74°C) if reheating leftovers.',
      'Spoon lamb and beans over rice. Add lettuce, salsa and avocado and finish with fresh lime juice.',
    ],
    [
      ['Cooked lean leg of lamb', '125 g'],
      ['Cooked basmati rice', '150 g'],
      ['Black beans, drained', '½ cup'],
      ['Avocado', '½'],
      ['Salsa', '½ cup'],
      ['Shredded lettuce', '½ cup'],
      ['Ground cumin', '½ tsp'],
      ['Lime', '½'],
      ['Olive oil', '1 tsp'],
    ],
  ],
]
// Each portion carries the amount to serve and the quantity for shopping.
const addedFoods = {
  'Meat & fish': { 'Canned salmon, drained': 'g' },
  'Dairy & eggs': {
    'Low-fat cottage cheese': 'g',
    Feta: 'g',
    'Part-skim mozzarella': 'g',
  },
  Fruit: {
    Apples: '',
    Pears: '',
    'Frozen cherries': 'cup',
    'Frozen peaches': 'cup',
    Pineapple: 'cup',
    'Medjool dates': '',
  },
  Vegetables: { Cucumber: 'cup', Carrots: 'cup' },
  'Grains & legumes': {
    'Whole-wheat pita': '',
    'Whole-wheat tortillas': '',
    'Chickpeas, drained': 'cup',
    Couscous: 'g',
  },
  'Pantry & seasonings': {
    Hummus: 'g',
    'Cocoa powder': 'tbsp',
    Paprika: '',
    'Dried oregano': '',
    'Decaf instant coffee': 'tsp',
    Pesto: 'tbsp',
  },
}
for (const [group, items] of Object.entries(addedFoods))
  Object.assign(basketGroups[group], items)
const extraTypes = {}
function addDish(title, type, kcal, protein, prep, cook, tools, items, steps) {
  const idx = meals.length
  extraTypes[idx] = type
  meals.push([title, '', kcal, protein])
  const cart = {}
  const list = items.map(([key, amount, served, label]) => {
    if (key !== 'Water' && key !== 'Ice') cart[key] = (cart[key] || 0) + amount
    return [
      label || key,
      served ||
        quantity(
          amount,
          Object.values(basketGroups).find((g) => key in g)[key],
        ),
    ]
  })
  ingredients.push(cart)
  recipeData.push([prep, cook, tools, steps, list])
}
const yogurt = (g) => ['Plain nonfat Greek yogurt', g],
  toastBread = ['Whole-grain bread', 2],
  apple = ['Apples', 1, '1', 'Apple'],
  banana = ['Bananas', 1, '1', 'Banana'],
  oats = (g) => ['Rolled oats', g],
  cin = ['Cinnamon', 0, '¼ tsp'],
  lime = ['Limes', 0.5, '½', 'Lime'],
  pita = ['Whole-wheat pita', 1, '1 · 65 g'],
  chicken = (g) => [
    'Chicken breast',
    Math.ceil((g * 4) / 3),
    g + ' g',
    'Cooked chicken breast',
  ],
  lemon = ['Lemons', 0.5, '½', 'Lemon'],
  oil = (t) => ['Olive oil', t],
  cado = ['Avocados', 0.5, '½', 'Avocado'],
  cuke = ['Cucumber', 0.5, '½ cup', 'Diced cucumber'],
  tom = ['Tomatoes', 0.5, '½ cup', 'Diced tomato'],
  oreg = ['Dried oregano', 0, '½ tsp'],
  wrap = ['Whole-wheat tortillas', 1, '1 large · 70 g', 'Whole-wheat tortilla']
addDish(
  'Apple crunch yogurt bowl',
  'Breakfast',
  625,
  39,
  4,
  0,
  'Bowl and knife',
  [yogurt(300), apple, oats(50), ['Walnuts', 24], cin],
  [
    'Rinse and core the apple. Dice half and cut the rest into thin slices.',
    'Stir the diced apple, cinnamon and oats into the yogurt. Add a splash of water to loosen if needed.',
    'Crush the walnuts between your fingers and scatter them over the bowl with the apple slices.',
  ],
)
addDish(
  'Avocado cottage toast',
  'Breakfast',
  620,
  39,
  5,
  3,
  'Toaster, fork and bowl',
  [
    toastBread,
    ['Low-fat cottage cheese', 250],
    cado,
    tom,
    oil(1),
    ['Oranges', 1, '1', 'Orange'],
    ['Pepper', 0, '1 pinch'],
  ],
  [
    'Toast both slices until crisp. While they toast, peel the orange and dice the tomato.',
    'Mash the avocado with olive oil and pepper and spread it on the toast. Add a spoonful of cottage cheese and the diced tomato to each slice.',
    'Serve the remaining cottage cheese in a bowl with the orange alongside.',
  ],
)
addDish(
  'Spinach feta egg pita',
  'Breakfast',
  630,
  42,
  4,
  6,
  'Skillet and bowl',
  [pita, ['Eggs', 3], ['Spinach', 1], ['Feta', 20], oil(1), yogurt(120), tom],
  [
    'Whisk the eggs. Heat the oil over medium heat and cook the diced tomato and spinach until the leaves wilt and the pan looks dry.',
    'Turn the heat to low. Add eggs and gently fold until firm throughout. Crumble the feta over the top.',
    'Cut the pita in half and fill both pockets with the scramble. Spoon a little yogurt inside and eat the rest alongside.',
  ],
)
addDish(
  'Peanut butter banana toast',
  'Breakfast',
  635,
  40,
  3,
  3,
  'Toaster and bowl',
  [toastBread, banana, ['Peanut butter', 2], yogurt(250), cin],
  [
    'Toast the bread. Slice the peeled banana into coins.',
    'Spread each slice with a tablespoon of peanut butter. Top with banana and dust with cinnamon.',
    'Serve with yogurt for dipping and any remaining banana.',
  ],
)
addDish(
  'Greek chicken pita plate',
  'Chicken',
  710,
  54,
  8,
  0,
  'Knife and plate',
  [
    chicken(115),
    pita,
    ['Hummus', 65],
    cuke,
    tom,
    ['Feta', 25],
    oil(2),
    lemon,
    oreg,
  ],
  [
    'Use chilled, ready-to-eat chicken. Slice it across the grain and cut the pita into wedges.',
    'Toss cucumber and tomato with oregano, oil and a squeeze of lemon. Crumble the feta on top.',
    'Spread hummus on the plate. Add chicken, chopped salad and pita for scooping.',
  ],
)
addDish(
  'Salmon avocado wrap',
  'Fish',
  715,
  49,
  8,
  0,
  'Bowl and fork',
  [
    ['Canned salmon, drained', 150],
    wrap,
    cado,
    yogurt(60),
    lime,
    ['Lettuce', 1],
    ['Carrots', 0.5, '½ cup', 'Shredded carrots'],
    apple,
  ],
  [
    'Drain the salmon and flake it in a bowl. Mix with yogurt and lime juice.',
    'Mash the avocado on the tortilla. Layer lettuce, carrot and salmon down the center. Serve any extra filling on the side.',
    'Fold in both ends, roll tightly and cut in half. Slice the apple to serve alongside.',
  ],
)
addDish(
  'Chicken pesto couscous',
  'Chicken',
  735,
  52,
  4,
  6,
  'Heatproof bowl, kettle and fork',
  [
    chicken(110),
    ['Couscous', 75, '75 g dry', 'Instant couscous'],
    ['Pesto', 2],
    tom,
    ['Spinach', 1],
    ['Feta', 25],
    lemon,
  ],
  [
    'Cover instant couscous with the quantity of boiling water on the package. Cover the bowl for about 5 minutes, then fluff.',
    'Fold in the spinach, pesto and lemon juice. Add diced tomato and crumbled feta.',
    'Top with sliced, ready-to-eat chicken. Serve immediately.',
  ],
)
addDish(
  'Chicken pita pizzas',
  'Chicken',
  720,
  53,
  4,
  9,
  'Toaster oven and tray',
  [
    pita,
    chicken(85),
    ['Part-skim mozzarella', 50],
    ['Marinara', 0.5, '½ cup'],
    ['Bell peppers', 0.5, '½ cup'],
    ['Spinach', 1],
    oreg,
    oil(2),
    ['Oranges', 1, '1', 'Orange'],
  ],
  [
    'Preheat to 400°F (205°C). Carefully split the pita horizontally into two rounds. Brush with oil and lay on a tray.',
    'Spread with marinara. Add shredded cooked chicken, thin pepper strips, chopped spinach, oregano and cheese.',
    'Bake about 7–9 minutes until the cheese melts and reheated chicken reaches 165°F (74°C). Serve with the peeled orange.',
  ],
)
addDish(
  'Lemon salmon couscous',
  'Fish',
  715,
  51,
  5,
  5,
  'Bowl, fork and kettle',
  [
    ['Canned salmon, drained', 150],
    ['Couscous', 65, '65 g dry', 'Instant couscous'],
    ['Chickpeas, drained', 0.5, '½ cup'],
    cuke,
    tom,
    lemon,
    oil(2),
    ['Dill', 0, '1 tsp chopped'],
  ],
  [
    'Pour boiling water over the dry instant couscous according to the package. Cover for about 5 minutes.',
    'Drain the salmon and chickpeas. Whisk lemon juice with oil and dill.',
    'Fluff the couscous, fold in chickpeas and diced vegetables, then top with flaked salmon and drizzle with dressing.',
  ],
)
addDish(
  'Chicken masala flatbread',
  'Chicken',
  715,
  52,
  5,
  6,
  'Skillet and bowl',
  [
    wrap,
    chicken(95),
    ['Chickpeas, drained', 0.5, '½ cup'],
    yogurt(80),
    ['Onions', 0.25, '¼ cup'],
    tom,
    ['Spinach', 1],
    oil(2),
    ['Cumin', 0, '½ tsp'],
    ['Paprika', 0, '½ tsp'],
    lime,
  ],
  [
    'Mix lime juice into yogurt. Heat the oil over medium heat and soften chopped onion for 2 minutes.',
    'Add spices, drained chickpeas and diced tomato. Mash lightly. Add chicken strips and spinach. Heat through to 165°F (74°C) if reheating.',
    'Warm the tortilla in the dry pan. Spoon the mixture over it, drizzle with lime yogurt and fold in half. Serve extra filling on the side.',
  ],
)
function addShake(title, kcal, protein, items, first) {
  addDish(
    title,
    'Vitamix',
    kcal,
    protein,
    4,
    0,
    'Vitamix 5200',
    [
      ['2% milk', 240],
      ['Ascent whey', 1, '1 serving', 'Ascent vanilla whey'],
      ...items,
      ['Ice', 0, '3 cubes, optional'],
    ],
    [
      first,
      'Pour milk into the Vitamix. Add the whey and other ingredients, with frozen fruit and ice last.',
      'Secure the lid, start at Variable 1 and gradually turn up to high. Blend 30–45 seconds until smooth.',
      'Switch off before opening. Thin with cold water if needed, blend briefly and serve the full batch.',
    ],
  )
}
addShake(
  'Cherry cocoa shake',
  445,
  38,
  [
    ['Frozen cherries', 1, '1 cup', 'Pitted frozen cherries'],
    ['Cocoa powder', 1],
    ['Almond butter', 1],
  ],
  'Check the cherries for pits. Use unsweetened cocoa and cherries ready for blending.',
)
addShake(
  'Apple pie shake',
  450,
  38,
  [apple, oats(30), cin],
  'Wash and core the apple. Chop it into small pieces and measure the dry oats.',
)
addShake(
  'Peach vanilla shake',
  445,
  39,
  [['Frozen peaches', 1], oats(25), yogurt(75)],
  'Use unsweetened peach slices suitable for smoothies. Break apart any large clumps.',
)
addShake(
  'Iced mocha shake',
  445,
  39,
  [
    ['Decaf instant coffee', 1],
    ['Cocoa powder', 1],
    ['Peanut butter', 1],
    ['Bananas', 0.5, '½', 'Banana'],
    oats(10),
  ],
  'Dissolve the coffee in a spoonful of cool water. Peel the banana and break it up.',
)
addShake(
  'Pineapple ginger shake',
  435,
  38,
  [
    ['Pineapple', 1, '1 cup', 'Pineapple chunks'],
    ['Fresh ginger', 0.5, '½ tsp'],
    oats(30),
  ],
  'Peel and grate the ginger. Use chilled pineapple or drained chunks packed in juice.',
)
addShake(
  'Pear cardamom shake',
  440,
  37,
  [
    ['Pears', 1, '1', 'Pear'],
    ['Almond butter', 1],
    ['Cardamom', 0, '1 pinch'],
  ],
  'Wash, core and chop a ripe pear. Measure a small pinch of ground cardamom.',
)
addShake(
  'Date cinnamon shake',
  450,
  38,
  [['Medjool dates', 2], oats(20), cin],
  'Remove both pits. If the dates are firm, chop and soak them in warm water for 5 minutes, then drain.',
)

// The two menus use stable recipe IDs, so previous choices retain their meaning.
const rotations = [
  [
    [14, 18, 24, 9],
    [1, 20, 25, 10],
    [16, 4, 26, 19],
    [17, 3, 27, 22],
    [0, 23, 28, 12],
    [2, 21, 6, 5],
    [15, 11, 29, 18],
  ],
  [
    [16, 22, 30, 3],
    [15, 5, 8, 21],
    [0, 19, 27, 10],
    [14, 4, 24, 20],
    [2, 18, 29, 9],
    [17, 11, 26, 23],
    [1, 12, 25, 4],
  ],
]
function plannedMenu(d) {
  const key = dateKey(d)
  if (key < db.program2 || db[key]?.originalMeals) return menus[dow(d)]
  const n = Math.round(
    (monday(d) - monday(new Date(db.program2 + 'T12:00:00'))) / 604800000,
  )
  return rotations[Math.abs(n) % 2][dow(d)]
}
const methodFor = (idx) => recipeData[idx]
const ingredientsFor = (idx) => recipeData[idx][4]
const mainOptions = [3, 4, 5, 9, 10, 11, 12, 13, 18, 19, 20, 21, 22, 23]
const optionsBySlot = [
  [0, 1, 2, 14, 15, 16, 17],
  mainOptions,
  [6, 7, 8, 24, 25, 26, 27, 28, 29, 30],
  mainOptions,
]
const dishType = (idx) =>
  extraTypes[idx] ||
  (idx < 3
    ? 'Breakfast'
    : idx >= 6 && idx <= 8
      ? 'Vitamix'
      : [9, 12].includes(idx)
        ? 'Fish'
        : idx === 13
          ? 'Lamb'
          : 'Chicken')
function menuFor(d) {
  const day = db[dateKey(d)] || {}
  return plannedMenu(d).map(
    (base, j) =>
      day.dishes?.[j] ?? (j === 1 && dow(d) === 5 && day.lamb ? 13 : base),
  )
}
function recipeNote(idx) {
  if (dishType(idx) === 'Chicken')
    return 'Start with cooked chicken breast. If cooking from raw, cook separately to 165°F (74°C). Weigh chicken cooked. Weigh instant couscous dry.'
  if (dishType(idx) === 'Vitamix')
    return 'Use one labeled serving of your Ascent whey. Nutrition estimates include the milk and add-ins.'
  if (idx === 13)
    return 'Use cooked lamb and rice. Allow extra time if roasting the lamb from raw.'
  return ''
}
function recipeBody(idx) {
  const [prep, cook, equipment, steps] = methodFor(idx)
  const list = ingredientsFor(idx)
    .map(([name, n]) => n + ' ' + name)
    .join(' · ')
  return (
    '1 serving · ' +
    prep +
    ' min prep · ' +
    (cook ? cook + ' min cooking' : 'No cooking') +
    ' · ' +
    equipment +
    '\n' +
    list +
    '\n\n' +
    steps.map((t, n) => n + 1 + '. ' + t).join('\n')
  )
}

meals.forEach((meal, idx) => {
  meal[1] = recipeBody(idx) + (recipeNote(idx) ? '\n' + recipeNote(idx) : '')
})
function recipeCard(idx) {
  const [prep, cook, equipment, steps] = methodFor(idx)
  const [title, , kcal, protein] = meals[idx]
  return `<div class="recipeCard"><small>1 serving · ${kcal} kcal · ${protein} g protein</small>
 <div class="recipeTiming"><b>${prep} min prep${idx === 0 ? ' + soak' : ''}</b><b>${cook ? cook + ' min cook' : 'No cooking'}</b></div>
 <p>${equipment}</p><h3>Ingredients</h3>
 <dl>${ingredientsFor(idx)
   .map(([name, n]) => `<div><dt>${name}</dt><dd>${n}</dd></div>`)
   .join('')}</dl>
 ${recipeNote(idx) ? '<p class="muted">' + recipeNote(idx) + '</p>' : ''}
 <h3>Step by step</h3><ol>${steps.map((t) => `<li>${t}</li>`).join('')}</ol></div>`
}
function showRecipe(j, idx = menuFor(date)[j], preview = false) {
  const [title, body] = meals[idx]
  const action = preview
    ? `<div class="recipeButtons"><button onclick="chooseDish(${j})">Back</button><button class="dark" onclick="pickDish(${j},${idx})">Use this ${j === 2 ? 'shake' : 'meal'}</button></div>`
    : ''
  panel(
    title,
    recipeCard(idx) +
      action +
      `<button class="wide" onclick="sendText(meals[${idx}][0]+'\\n'+meals[${idx}][1])">Share recipe</button>`,
  )
  $('modal').scrollTop = 0
}
function chooseDish(j, quick = false) {
  const current = menuFor(date)[j]
  const choices = optionsBySlot[j].filter(
    (idx) =>
      idx !== current &&
      (!quick || (recipeData[idx][0] + recipeData[idx][1] <= 12 && idx !== 0)),
  )
  const original = plannedMenu(date)[j]
  const scheduled = new Map(
    days.flatMap((day, n) =>
      n === i ? [] : [[menuFor(plus(mon, n))[j], day]],
    ),
  )
  choices.sort((a, b) => Number(scheduled.has(a)) - Number(scheduled.has(b)))
  panel(
    j === 2 ? 'Change shake' : 'Swap ' + mealTitles[j].toLowerCase(),
    `<p>Tap a name to swap for ${fmt(date)} only. Preview the recipe first if you like.</p><p class="muted">Your grocery list, daily totals and shared menu will update.</p>` +
      (j === 2
        ? ''
        : '<div class="actions shopSwitch"><button aria-pressed="' +
          !quick +
          '" onclick="chooseDish(' +
          j +
          ')">All</button><button aria-pressed="' +
          quick +
          '" onclick="chooseDish(' +
          j +
          ',true)">12 min or less</button></div>') +
      choices
        .map((idx) => {
          const [prep, cook] = methodFor(idx)
          return `<div class="swapRow"><button class="dishChoice" onclick="pickDish(${j},${idx})">${meals[idx][0]}${idx === original ? ' · Original' : ''}<small>${dishType(idx)} · ${prep + cook} min${idx === 0 ? ' + soak' : ''}${scheduled.has(idx) ? ' · Also ' + scheduled.get(idx) : ''}</small><small>${meals[idx][2]} kcal · ${meals[idx][3]} g protein</small></button><button class="previewChoice" aria-label="Preview ${meals[idx][0]}" onclick="showRecipe(${j},${idx},true)">Preview</button></div>`
        })
        .join(''),
  )
  $('modal').scrollTop = 0
}
function pickDish(j, idx) {
  if (
    r['m' + j] ||
    entry(j).text ||
    entry(j).skipped ||
    !optionsBySlot[j].includes(idx)
  )
    return
  r.dishes ??= {}
  r.dishes[j] = idx
  $('modal').close()
  render()
  $('slot' + j).scrollIntoView({ block: 'start' })
  toast('Menu and groceries updated')
}
function quantity(n, u) {
  if (!n) return 'Check pantry'
  if (!u) return String(Math.ceil(n))
  if (u === 'g' && n >= 1000) return n / 1000 + ' kg'
  if (u === 'ml' && n >= 1000) return Math.ceil(n / 100) / 10 + ' L'
  if (u === 'tsp' && n >= 6) return n * 5 + ' ml'
  return (
    n +
    ' ' +
    u +
    (n > 1 && ['cup', 'serving', 'slice', 'clove'].includes(u) ? 's' : '')
  )
}
function shopping(weekly = true) {
  const sum = {},
    groups = {}
  const ids = weekly
    ? days.flatMap((_, j) => menuFor(plus(mon, j)))
    : menuFor(date)
  for (const meal of ids)
    for (const [name, n] of Object.entries(ingredients[meal]))
      sum[name] = (sum[name] || 0) + n
  for (const [group, units] of Object.entries(basketGroups)) {
    const rows = []
    for (const [name, u] of Object.entries(units)) {
      if (!(name in sum)) continue
      const qty = quantity(sum[name], u)
      const key =
        'basket:' +
        (weekly ? 'w' + dateKey(mon) : 'd' + id) +
        ':' +
        name +
        ':' +
        qty
      rows.push({ name, qty, key, bought: !!db[key] })
    }
    if (rows.length) groups[group] = rows
  }
  return groups
}
function basketCount(weekly = true) {
  const all = Object.values(shopping(weekly)).flat()
  return all.filter((a) => !a.bought).length + ' of ' + all.length + ' left'
}
function listText(weekly = true, remaining = false) {
  let body = Object.entries(shopping(weekly))
    .map(([g, rows]) => {
      const lines = rows
        .filter((a) => !remaining || !a.bought)
        .map((a) => '• ' + a.name + ' — ' + a.qty)
      return lines.length ? g + '\n' + lines.join('\n') : ''
    })
    .filter(Boolean)
  return (
    'Tempo · ' +
    (remaining ? 'Still needed' : 'Groceries') +
    ' for one · ' +
    (weekly ? 'Week of ' + fmt(mon) : fmt(date)) +
    '\nApproximate raw and dry amounts.\n\n' +
    (body.join('\n\n') || 'All items checked.')
  )
}
let weeklyList = true
function groceries(weekly = true) {
  weeklyList = weekly
  const week = fmt(mon) + ' – ' + fmt(plus(mon, 6)),
    day = fmt(date)
  panel(
    'Grocery list',
    `<div class="actions shopSwitch"><button aria-pressed="${!weekly}" onclick="groceries(false)">${id === dateKey(now()) ? 'Today' : days[i]}</button><button aria-pressed="${weekly}" onclick="groceries(true)">Full week</button></div>
 <b>${weekly ? week : day}</b><p class=muted>One person · approximate raw and dry quantities. Check what you have or buy. Day and week lists save separately.</p>
 <div class="row shopTop"><strong id=leftCount>${basketCount(weekly)}</strong><button class=dark onclick="sendText(listText(weeklyList,true))">${svg('Share')} Share remaining</button></div>
 <div id=items>${Object.entries(shopping(weekly))
   .map(
     ([group, rows]) =>
       '<h3>' +
       group +
       '</h3>' +
       rows
         .map(
           (a) =>
             `<label class="task buy"><input type=checkbox data-key="${esc(a.key)}" ${a.bought ? 'checked' : ''} onchange="boughtItem(this)"><b>${a.name}</b><span>${a.qty}</span></label>`,
         )
         .join(''),
   )
   .join('')}</div>
 <button class=wide onclick="sendText(listText(weeklyList))">Share entire list</button>`,
  )
  $('modal').scrollTop = 0
}
function boughtItem(el) {
  db[el.dataset.key] = el.checked
  save()
  $('leftCount').textContent = basketCount(weeklyList)
  if ($('shopCount')) $('shopCount').textContent = basketCount()
}

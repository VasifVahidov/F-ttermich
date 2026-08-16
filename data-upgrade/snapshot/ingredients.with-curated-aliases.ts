import type { Ingredient } from '@/domain/types';

const P = 'pack.alltag-grundlagen';
const v = 1;

/**
 * Base ingredient library (Alltag / Grundlagen pack).
 * Canonical ids; German + English names, plurals, regional aliases and
 * common misspellings. Aliases must be lowercase.
 * Expand via packs — see docs/PACK_FORMAT.md.
 */
export const INGREDIENTS: Ingredient[] = [
  {
    "id": "carrot",
    "category": "vegetable",
    "illustrationId": "carrot",
    "growable": false,
    "names": {
      "de": {
        "one": "Karotte",
        "other": "Karotten",
        "aliases": [
          "möhre",
          "möhren",
          "moehre",
          "moehren",
          "mohrrübe",
          "karrotte",
          "karrotten",
          "Mohrrüben",
          "gelbe Rübe",
          "gelbe Rüben",
          "Wurzel",
          "Wurzeln"
        ]
      },
      "en": {
        "one": "Carrot",
        "other": "Carrots",
        "aliases": [
          "carot"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        14,
        28
      ],
      "pantry": [
        5,
        10
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "onion",
    "category": "vegetable",
    "illustrationId": "onion",
    "names": {
      "de": {
        "one": "Zwiebel",
        "other": "Zwiebeln",
        "aliases": [
          "zwibel",
          "zwibeln",
          "gelbe zwiebel",
          "Küchenzwiebel",
          "Speisezwiebel",
          "Bolle",
          "Sommerzwiebel",
          "Gemüsezwiebel"
        ]
      },
      "en": {
        "one": "Onion",
        "other": "Onions",
        "aliases": [
          "yellow onion",
          "brown onion",
          "white onion",
          "cooking onion"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        21,
        45
      ],
      "fridge": [
        21,
        45
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "red-onion",
    "category": "vegetable",
    "names": {
      "de": {
        "one": "Rote Zwiebel",
        "other": "Rote Zwiebeln",
        "aliases": [
          "Salatzwiebel",
          "Salatzwiebeln"
        ]
      },
      "en": {
        "one": "Red onion",
        "other": "Red onions",
        "aliases": [
          "salad onion"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        21,
        40
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "spring-onion",
    "category": "vegetable",
    "illustrationId": "spring-onion",
    "growable": true,
    "names": {
      "de": {
        "one": "Frühlingszwiebel",
        "other": "Frühlingszwiebeln",
        "aliases": [
          "lauchzwiebel",
          "lauchzwiebeln",
          "jungzwiebel",
          "Jungzwiebeln",
          "Zwiebellauch"
        ]
      },
      "en": {
        "one": "Spring onion",
        "other": "Spring onions",
        "aliases": [
          "scallion",
          "scallions",
          "green onion",
          "green onions",
          "salad onion"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        5,
        9
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "garlic",
    "category": "vegetable",
    "illustrationId": "garlic",
    "names": {
      "de": {
        "one": "Knoblauch",
        "other": "Knoblauch",
        "aliases": [
          "knobi",
          "knoblauchzehe",
          "knoblauchzehen",
          "Knofi",
          "Knofel"
        ]
      },
      "en": {
        "one": "Garlic",
        "other": "Garlic",
        "aliases": [
          "garlic clove",
          "garlic cloves"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        30,
        90
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "potato",
    "category": "vegetable",
    "illustrationId": "potato",
    "growable": true,
    "preservable": [
      "store-dark"
    ],
    "names": {
      "de": {
        "one": "Kartoffel",
        "other": "Kartoffeln",
        "aliases": [
          "erdapfel",
          "erdäpfel",
          "kartofeln",
          "kartoffel festkochend",
          "Grundbirne",
          "Grumbeere",
          "festkochende Kartoffel",
          "mehligkochende Kartoffel",
          "vorwiegend festkochende Kartoffel"
        ]
      },
      "en": {
        "one": "Potato",
        "other": "Potatoes",
        "aliases": [
          "potatos",
          "spud",
          "spuds"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        21,
        60
      ],
      "cellar": [
        30,
        90
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "tomato",
    "category": "vegetable",
    "illustrationId": "tomato",
    "growable": true,
    "preservable": [
      "cook-sauce",
      "freeze-after-prep"
    ],
    "names": {
      "de": {
        "one": "Tomate",
        "other": "Tomaten",
        "aliases": [
          "tomatte",
          "strauchtomate",
          "strauchtomaten",
          "Paradeiser",
          "Fleischtomate",
          "Fleischtomaten",
          "Ochsenherz"
        ]
      },
      "en": {
        "one": "Tomato",
        "other": "Tomatoes",
        "aliases": [
          "tomatoe",
          "tomatos",
          "fresh tomato",
          "beef tomato",
          "beefsteak tomato",
          "vine tomato"
        ]
      }
    },
    "shelfLife": {
      "counter": [
        3,
        7
      ],
      "fridge": [
        5,
        10
      ]
    },
    "defaultLocation": "counter",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "cherry-tomato",
    "category": "vegetable",
    "growable": true,
    "names": {
      "de": {
        "one": "Kirschtomate",
        "other": "Kirschtomaten",
        "aliases": [
          "cocktailtomate",
          "cocktailtomaten",
          "Cherrytomate",
          "Cherrytomaten",
          "Datteltomate",
          "Datteltomaten"
        ]
      },
      "en": {
        "one": "Cherry tomato",
        "other": "Cherry tomatoes",
        "aliases": [
          "grape tomato"
        ]
      }
    },
    "shelfLife": {
      "counter": [
        3,
        7
      ]
    },
    "defaultLocation": "counter",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "cucumber",
    "category": "vegetable",
    "preservable": [
      "pickle-fridge",
      "salad"
    ],
    "names": {
      "de": {
        "one": "Gurke",
        "other": "Gurken",
        "aliases": [
          "salatgurke",
          "salatgurken",
          "Schlangengurke",
          "Landgurke"
        ]
      },
      "en": {
        "one": "Cucumber",
        "other": "Cucumbers",
        "aliases": [
          "English cucumber"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        5,
        10
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "bell-pepper-red",
    "category": "vegetable",
    "growable": true,
    "names": {
      "de": {
        "one": "Rote Paprika",
        "other": "Rote Paprika",
        "aliases": [
          "paprikaschote",
          "paprikaschoten",
          "rote Paprikaschote",
          "Paprika rot",
          "Paprikaschote rot",
          "Gemüsepaprika rot"
        ]
      },
      "en": {
        "one": "Red bell pepper",
        "other": "Red bell peppers",
        "aliases": [
          "bell pepper",
          "bell peppers",
          "capsicum",
          "red pepper",
          "red capsicum"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        7,
        14
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "zucchini",
    "category": "vegetable",
    "names": {
      "de": {
        "one": "Zucchini",
        "other": "Zucchini",
        "aliases": [
          "zuccini",
          "zucchinis",
          "Zucchino",
          "grüne Zucchini",
          "gelbe Zucchini"
        ]
      },
      "en": {
        "one": "Zucchini",
        "other": "Zucchini",
        "aliases": [
          "courgette",
          "courgettes",
          "summer squash"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        5,
        10
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "leek",
    "category": "vegetable",
    "names": {
      "de": {
        "one": "Lauch",
        "other": "Lauch",
        "aliases": [
          "porree",
          "lauchstange",
          "lauchstangen",
          "Winterlauch",
          "Sommerlauch"
        ]
      },
      "en": {
        "one": "Leek",
        "other": "Leeks",
        "aliases": []
      }
    },
    "shelfLife": {
      "fridge": [
        7,
        14
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "celeriac",
    "category": "vegetable",
    "allergens": [
      "celery"
    ],
    "names": {
      "de": {
        "one": "Knollensellerie",
        "other": "Knollensellerie",
        "aliases": [
          "sellerie",
          "Wurzelsellerie",
          "Selleriknolle"
        ]
      },
      "en": {
        "one": "Celeriac",
        "other": "Celeriac",
        "aliases": [
          "celery root",
          "knob celery"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        14,
        28
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "mushroom",
    "category": "vegetable",
    "names": {
      "de": {
        "one": "Champignon",
        "other": "Champignons",
        "aliases": [
          "pilz",
          "pilze",
          "champingnons",
          "Egerling",
          "Egerlinge",
          "Zuchtchampignon",
          "brauner Champignon",
          "weißer Champignon"
        ]
      },
      "en": {
        "one": "Mushroom",
        "other": "Mushrooms",
        "aliases": [
          "button mushroom",
          "brown mushroom",
          "cremini",
          "chestnut mushroom",
          "white mushroom"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        3,
        6
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "spinach",
    "category": "vegetable",
    "names": {
      "de": {
        "one": "Spinat",
        "other": "Spinat",
        "aliases": [
          "blattspinat",
          "Babyspinat",
          "junger Spinat",
          "TK-Spinat",
          "Rahmspinat"
        ]
      },
      "en": {
        "one": "Spinach",
        "other": "Spinach",
        "aliases": [
          "baby spinach",
          "fresh spinach",
          "leaf spinach"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        2,
        4
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "frozen-peas",
    "category": "vegetable",
    "names": {
      "de": {
        "one": "Erbsen (TK)",
        "other": "Erbsen (TK)",
        "aliases": [
          "erbsen",
          "tk-erbsen",
          "tiefkühlerbsen",
          "gefrorene Erbsen",
          "Erbsen tiefgekühlt"
        ]
      },
      "en": {
        "one": "Frozen peas",
        "other": "Frozen peas",
        "aliases": [
          "peas",
          "garden peas",
          "sweet peas"
        ]
      }
    },
    "shelfLife": {
      "freezer": [
        180,
        365
      ]
    },
    "defaultLocation": "freezer",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "parsley",
    "category": "herb",
    "growable": true,
    "preservable": [
      "freeze-chopped",
      "dry-herbs"
    ],
    "names": {
      "de": {
        "one": "Petersilie",
        "other": "Petersilie",
        "aliases": [
          "petersillie",
          "peterle",
          "glatte Petersilie",
          "krause Petersilie",
          "italienische Petersilie",
          "Peterling",
          "Peterlein"
        ]
      },
      "en": {
        "one": "Parsley",
        "other": "Parsley",
        "aliases": [
          "flat-leaf parsley",
          "curly parsley",
          "Italian parsley",
          "fresh parsley"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        4,
        8
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "chives",
    "category": "herb",
    "growable": true,
    "preservable": [
      "freeze-chopped"
    ],
    "names": {
      "de": {
        "one": "Schnittlauch",
        "other": "Schnittlauch",
        "aliases": [
          "Schnittlauchröllchen"
        ]
      },
      "en": {
        "one": "Chives",
        "other": "Chives",
        "aliases": [
          "fresh chives"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        4,
        8
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "basil",
    "category": "herb",
    "growable": true,
    "names": {
      "de": {
        "one": "Basilikum",
        "other": "Basilikum",
        "aliases": [
          "basilkum",
          "Basilikumblätter"
        ]
      },
      "en": {
        "one": "Basil",
        "other": "Basil",
        "aliases": [
          "sweet basil",
          "fresh basil"
        ]
      }
    },
    "shelfLife": {
      "counter": [
        3,
        6
      ]
    },
    "defaultLocation": "counter",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "apple",
    "category": "fruit",
    "names": {
      "de": {
        "one": "Apfel",
        "other": "Äpfel",
        "aliases": [
          "äpfel",
          "aepfel",
          "apfel"
        ]
      },
      "en": {
        "one": "Apple",
        "other": "Apples",
        "aliases": []
      }
    },
    "shelfLife": {
      "fridge": [
        21,
        45
      ],
      "counter": [
        5,
        10
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "banana",
    "category": "fruit",
    "preservable": [
      "freeze-banana",
      "bake-banana"
    ],
    "names": {
      "de": {
        "one": "Banane",
        "other": "Bananen",
        "aliases": [
          "bananne"
        ]
      },
      "en": {
        "one": "Banana",
        "other": "Bananas",
        "aliases": []
      }
    },
    "shelfLife": {
      "counter": [
        3,
        6
      ]
    },
    "defaultLocation": "counter",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "lemon",
    "category": "fruit",
    "illustrationId": "lemon",
    "names": {
      "de": {
        "one": "Zitrone",
        "other": "Zitronen",
        "aliases": [
          "zitrohne",
          "Bio-Zitrone"
        ]
      },
      "en": {
        "one": "Lemon",
        "other": "Lemons",
        "aliases": []
      }
    },
    "shelfLife": {
      "fridge": [
        21,
        40
      ],
      "counter": [
        7,
        14
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "egg",
    "category": "protein",
    "illustrationId": "egg",
    "allergens": [
      "egg"
    ],
    "highRisk": true,
    "names": {
      "de": {
        "one": "Ei",
        "other": "Eier",
        "aliases": [
          "eier",
          "Hühnerei",
          "Hühnereier",
          "Bio-Ei",
          "Bio-Eier"
        ]
      },
      "en": {
        "one": "Egg",
        "other": "Eggs",
        "aliases": [
          "chicken egg",
          "chicken eggs"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        14,
        28
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "chickpeas-canned",
    "category": "canned",
    "names": {
      "de": {
        "one": "Kichererbsen (Dose)",
        "other": "Kichererbsen (Dose)",
        "aliases": [
          "kichererbsen",
          "kichererbsen dose",
          "Kichererbsen aus der Dose",
          "Garbanzo",
          "Ceci"
        ]
      },
      "en": {
        "one": "Canned chickpeas",
        "other": "Canned chickpeas",
        "aliases": [
          "chickpeas",
          "chick peas",
          "tinned chickpeas",
          "garbanzo beans",
          "garbanzos"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        720
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "red-lentils",
    "category": "grain",
    "illustrationId": "red-lentils",
    "names": {
      "de": {
        "one": "Rote Linsen",
        "other": "Rote Linsen",
        "aliases": [
          "linsen rot",
          "rote linse",
          "geschälte rote Linsen",
          "türkische Linsen"
        ]
      },
      "en": {
        "one": "Red lentils",
        "other": "Red lentils",
        "aliases": [
          "red lentil",
          "lentils",
          "split red lentils",
          "masoor dal"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        720
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "tofu",
    "category": "protein",
    "allergens": [
      "soy"
    ],
    "names": {
      "de": {
        "one": "Tofu",
        "other": "Tofu",
        "aliases": [
          "Sojabohnenkäse",
          "Naturtofu",
          "Räuchertofu",
          "Seidentofu"
        ]
      },
      "en": {
        "one": "Tofu",
        "other": "Tofu",
        "aliases": [
          "bean curd",
          "silken tofu",
          "firm tofu",
          "smoked tofu"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        3,
        7
      ]
    },
    "defaultLocation": "fridge",
    "highRisk": true,
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "milk",
    "category": "dairy",
    "illustrationId": "milk",
    "allergens": [
      "milk"
    ],
    "highRisk": true,
    "names": {
      "de": {
        "one": "Milch",
        "other": "Milch",
        "aliases": [
          "vollmilch",
          "frischmilch",
          "Kuhmilch",
          "H-Milch",
          "fettarme Milch",
          "3,5% Milch",
          "1,5% Milch"
        ]
      },
      "en": {
        "one": "Milk",
        "other": "Milk",
        "aliases": [
          "cow milk",
          "whole milk",
          "semi-skimmed milk",
          "skimmed milk"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        3,
        6
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "butter",
    "category": "dairy",
    "allergens": [
      "milk"
    ],
    "names": {
      "de": {
        "one": "Butter",
        "other": "Butter",
        "aliases": [
          "buter",
          "Süßrahmbutter",
          "Sauerrahmbutter",
          "Deutsche Markenbutter"
        ]
      },
      "en": {
        "one": "Butter",
        "other": "Butter",
        "aliases": [
          "unsalted butter"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        21,
        45
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "yogurt",
    "category": "dairy",
    "allergens": [
      "milk"
    ],
    "highRisk": true,
    "names": {
      "de": {
        "one": "Joghurt",
        "other": "Joghurt",
        "aliases": [
          "jogurt",
          "naturjoghurt",
          "Naturjogurt",
          "Vollmilchjoghurt",
          "Magerjoghurt",
          "griechischer Joghurt"
        ]
      },
      "en": {
        "one": "Yogurt",
        "other": "Yogurt",
        "aliases": [
          "yoghurt",
          "plain yogurt",
          "natural yogurt",
          "Greek yogurt"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        5,
        14
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "quark",
    "category": "dairy",
    "allergens": [
      "milk"
    ],
    "highRisk": true,
    "names": {
      "de": {
        "one": "Quark",
        "other": "Quark",
        "aliases": [
          "magerquark",
          "speisequark",
          "Sahnequark",
          "20% Quark",
          "40% Quark"
        ]
      },
      "en": {
        "one": "Quark",
        "other": "Quark",
        "aliases": [
          "curd cheese",
          "fresh curd cheese"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        5,
        12
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "cheese",
    "category": "dairy",
    "allergens": [
      "milk"
    ],
    "names": {
      "de": {
        "one": "Käse",
        "other": "Käse",
        "aliases": [
          "gouda",
          "käse gerieben",
          "reibekäse",
          "Emmentaler",
          "Bergkäse"
        ]
      },
      "en": {
        "one": "Cheese",
        "other": "Cheese",
        "aliases": [
          "grated cheese",
          "hard cheese"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        10,
        21
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "cream",
    "category": "dairy",
    "allergens": [
      "milk"
    ],
    "highRisk": true,
    "names": {
      "de": {
        "one": "Sahne",
        "other": "Sahne",
        "aliases": [
          "schlagsahne",
          "kochsahne",
          "Rahm",
          "Süßrahm",
          "süße Sahne"
        ]
      },
      "en": {
        "one": "Cream",
        "other": "Cream",
        "aliases": [
          "heavy cream",
          "whipping cream",
          "double cream",
          "single cream"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        4,
        8
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "oat-milk",
    "category": "dairy",
    "names": {
      "de": {
        "one": "Haferdrink",
        "other": "Haferdrink",
        "aliases": [
          "hafermilch",
          "Hafer-Drink"
        ]
      },
      "en": {
        "one": "Oat milk",
        "other": "Oat milk",
        "aliases": [
          "oat drink",
          "oat beverage"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        4,
        8
      ],
      "pantry": [
        90,
        240
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "rice",
    "category": "grain",
    "illustrationId": "rice",
    "names": {
      "de": {
        "one": "Reis",
        "other": "Reis",
        "aliases": [
          "langkornreis",
          "basmati",
          "basmatireis",
          "reiss",
          "weißer Reis",
          "Basmati-Reis",
          "Jasminreis",
          "Milchreis",
          "Parboiled Reis",
          "Risottoreis"
        ]
      },
      "en": {
        "one": "Rice",
        "other": "Rice",
        "aliases": [
          "white rice",
          "basmati rice",
          "long-grain rice",
          "jasmine rice",
          "arborio rice"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        999
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "pasta",
    "category": "grain",
    "illustrationId": "pasta",
    "allergens": [
      "gluten"
    ],
    "names": {
      "de": {
        "one": "Nudeln",
        "other": "Nudeln",
        "aliases": [
          "spaghetti",
          "penne",
          "fusilli",
          "nudel",
          "pasta",
          "Teigwaren",
          "Makkaroni",
          "Rigatoni",
          "Farfalle",
          "Tagliatelle"
        ]
      },
      "en": {
        "one": "Pasta",
        "other": "Pasta",
        "aliases": [
          "spaghetti",
          "noodles",
          "penne",
          "macaroni",
          "fusilli",
          "rigatoni",
          "farfalle",
          "tagliatelle"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        999
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "bread",
    "category": "grain",
    "illustrationId": "bread",
    "allergens": [
      "gluten"
    ],
    "preservable": [
      "freeze-bread"
    ],
    "names": {
      "de": {
        "one": "Brot",
        "other": "Brot",
        "aliases": [
          "brötchen",
          "semmel",
          "semmeln",
          "toast",
          "toastbrot",
          "graubrot",
          "Brotscheibe",
          "Brotscheiben",
          "Laib",
          "Brotlaib"
        ]
      },
      "en": {
        "one": "Bread",
        "other": "Bread",
        "aliases": [
          "toast",
          "bread roll",
          "rolls",
          "loaf",
          "sliced bread"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        2,
        5
      ],
      "freezer": [
        60,
        120
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "flour",
    "category": "baking",
    "allergens": [
      "gluten"
    ],
    "names": {
      "de": {
        "one": "Mehl",
        "other": "Mehl",
        "aliases": [
          "weizenmehl",
          "mehl 405",
          "Type 405",
          "Type 550",
          "Auszugsmehl",
          "Haushaltsmehl"
        ]
      },
      "en": {
        "one": "Flour",
        "other": "Flour",
        "aliases": [
          "wheat flour",
          "all-purpose flour",
          "plain flour"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        180,
        365
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "oats",
    "category": "grain",
    "allergens": [
      "gluten"
    ],
    "names": {
      "de": {
        "one": "Haferflocken",
        "other": "Haferflocken",
        "aliases": [
          "hafer",
          "haferflocke",
          "kernige Haferflocken",
          "zarte Haferflocken",
          "Vollkornhaferflocken",
          "Porridge",
          "Frühstücksflocken"
        ]
      },
      "en": {
        "one": "Oats",
        "other": "Oats",
        "aliases": [
          "rolled oats",
          "oatmeal",
          "porridge oats",
          "quick oats"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        180,
        365
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "canned-tomatoes",
    "category": "canned",
    "names": {
      "de": {
        "one": "Tomaten (Dose)",
        "other": "Tomaten (Dose)",
        "aliases": [
          "dosentomaten",
          "gehackte tomaten",
          "tomaten dose",
          "passierte tomaten",
          "Tomaten aus der Dose",
          "geschälte Tomaten",
          "Pizzatomaten",
          "Pomodori pelati"
        ]
      },
      "en": {
        "one": "Canned tomatoes",
        "other": "Canned tomatoes",
        "aliases": [
          "tinned tomatoes",
          "chopped tomatoes",
          "passata",
          "peeled tomatoes"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        720
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "tomato-paste",
    "category": "canned",
    "names": {
      "de": {
        "one": "Tomatenmark",
        "other": "Tomatenmark",
        "aliases": [
          "Tomatenkonzentrat",
          "dreifach konzentriertes Tomatenmark",
          "Tomatenpüree"
        ]
      },
      "en": {
        "one": "Tomato paste",
        "other": "Tomato paste",
        "aliases": [
          "tomato puree",
          "tomato purée",
          "tomato concentrate",
          "double concentrate tomato paste"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        180,
        540
      ],
      "fridge": [
        14,
        30
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "stock-cube",
    "category": "canned",
    "allergens": [
      "celery"
    ],
    "names": {
      "de": {
        "one": "Brühwürfel",
        "other": "Brühwürfel",
        "aliases": [
          "gemüsebrühe",
          "brühe",
          "bruehe",
          "bouillon",
          "Suppenwürfel",
          "Gemüsebrühwürfel",
          "Hühnerbrühwürfel",
          "Rinderbrühwürfel",
          "Instantbrühe",
          "Fondor"
        ]
      },
      "en": {
        "one": "Stock cube",
        "other": "Stock cubes",
        "aliases": [
          "bouillon",
          "vegetable stock",
          "broth",
          "stock",
          "bouillon cube",
          "broth cube",
          "vegetable stock cube",
          "chicken stock cube"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        720
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "coconut-milk",
    "category": "canned",
    "names": {
      "de": {
        "one": "Kokosmilch",
        "other": "Kokosmilch",
        "aliases": [
          "Kokosnussmilch"
        ]
      },
      "en": {
        "one": "Coconut milk",
        "other": "Coconut milk",
        "aliases": []
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        720
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "oil",
    "category": "oil",
    "names": {
      "de": {
        "one": "Öl",
        "other": "Öl",
        "aliases": [
          "sonnenblumenöl",
          "rapsöl",
          "pflanzenöl",
          "bratöl",
          "oel",
          "Speiseöl"
        ]
      },
      "en": {
        "one": "Oil",
        "other": "Oil",
        "aliases": [
          "sunflower oil",
          "vegetable oil",
          "rapeseed oil",
          "canola oil",
          "cooking oil"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        180,
        365
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "olive-oil",
    "category": "oil",
    "names": {
      "de": {
        "one": "Olivenöl",
        "other": "Olivenöl",
        "aliases": [
          "olivenoel",
          "natives Olivenöl",
          "extra vergine",
          "Olivenöl extra vergine",
          "kaltgepresstes Olivenöl",
          "natives Olivenöl extra"
        ]
      },
      "en": {
        "one": "Olive oil",
        "other": "Olive oil",
        "aliases": [
          "extra virgin olive oil",
          "EVOO",
          "light olive oil"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        180,
        365
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "vinegar",
    "category": "sauce",
    "names": {
      "de": {
        "one": "Essig",
        "other": "Essig",
        "aliases": [
          "weißweinessig",
          "apfelessig",
          "branntweinessig",
          "Speiseessig",
          "Tafelessig",
          "Kräuteressig"
        ]
      },
      "en": {
        "one": "Vinegar",
        "other": "Vinegar",
        "aliases": [
          "white vinegar",
          "apple cider vinegar",
          "table vinegar",
          "wine vinegar",
          "cider vinegar"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        999
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "soy-sauce",
    "category": "sauce",
    "allergens": [
      "soy",
      "gluten"
    ],
    "names": {
      "de": {
        "one": "Sojasoße",
        "other": "Sojasoße",
        "aliases": [
          "sojasauce",
          "sojasosse",
          "Soja-Soße",
          "helle Sojasauce",
          "dunkle Sojasauce",
          "Kikkoman"
        ]
      },
      "en": {
        "one": "Soy sauce",
        "other": "Soy sauce",
        "aliases": [
          "soya sauce",
          "shoyu",
          "light soy sauce",
          "dark soy sauce",
          "tamari"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        720
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "mustard",
    "category": "sauce",
    "allergens": [
      "mustard"
    ],
    "names": {
      "de": {
        "one": "Senf",
        "other": "Senf",
        "aliases": [
          "Dijonsenf",
          "mittelscharfer Senf",
          "süßer Senf",
          "Weißwurstsenf",
          "scharfer Senf",
          "grober Senf"
        ]
      },
      "en": {
        "one": "Mustard",
        "other": "Mustard",
        "aliases": [
          "Dijon mustard",
          "wholegrain mustard",
          "yellow mustard"
        ]
      }
    },
    "shelfLife": {
      "fridge": [
        90,
        240
      ]
    },
    "defaultLocation": "fridge",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "honey",
    "category": "baking",
    "names": {
      "de": {
        "one": "Honig",
        "other": "Honig",
        "aliases": [
          "Bienenhonig",
          "Waldhonig",
          "Blütenhonig"
        ]
      },
      "en": {
        "one": "Honey",
        "other": "Honey",
        "aliases": [
          "runny honey"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        999
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "salt",
    "category": "spice",
    "illustrationId": "salt",
    "names": {
      "de": {
        "one": "Salz",
        "other": "Salz",
        "aliases": [
          "speisesalz",
          "salz und pfeffer",
          "Meersalz",
          "Tafelsalz",
          "Kochsalz",
          "Steinsalz",
          "grobes Salz",
          "feines Salz"
        ]
      },
      "en": {
        "one": "Salt",
        "other": "Salt",
        "aliases": [
          "table salt",
          "sea salt",
          "kosher salt",
          "cooking salt"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        999,
        999
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "pepper",
    "category": "spice",
    "names": {
      "de": {
        "one": "Pfeffer",
        "other": "Pfeffer",
        "aliases": [
          "schwarzer pfeffer",
          "pfefer",
          "gemahlener Pfeffer",
          "Pfefferkörner",
          "frisch gemahlener Pfeffer"
        ]
      },
      "en": {
        "one": "Black pepper",
        "other": "Black pepper",
        "aliases": [
          "pepper",
          "ground pepper",
          "peppercorns"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        999
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "paprika-sweet",
    "category": "spice",
    "names": {
      "de": {
        "one": "Paprikapulver",
        "other": "Paprikapulver",
        "aliases": [
          "paprika edelsüß",
          "paprikagewürz",
          "edelsüßes Paprikapulver",
          "Paprika süß",
          "ungarisches Paprikapulver",
          "Rosenpaprika"
        ]
      },
      "en": {
        "one": "Sweet paprika",
        "other": "Sweet paprika",
        "aliases": [
          "paprika powder",
          "paprika",
          "Hungarian paprika",
          "mild paprika"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        720
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "cumin",
    "category": "spice",
    "names": {
      "de": {
        "one": "Kreuzkümmel",
        "other": "Kreuzkümmel",
        "aliases": [
          "cumin",
          "kumin",
          "gemahlener Kreuzkümmel"
        ]
      },
      "en": {
        "one": "Cumin",
        "other": "Cumin",
        "aliases": [
          "ground cumin",
          "jeera"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        720
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "chili-flakes",
    "category": "spice",
    "names": {
      "de": {
        "one": "Chiliflocken",
        "other": "Chiliflocken",
        "aliases": [
          "pul biber",
          "chilli",
          "chili",
          "Chili-Flocken",
          "Peperoncino",
          "getrocknete Chili"
        ]
      },
      "en": {
        "one": "Chili flakes",
        "other": "Chili flakes",
        "aliases": [
          "red pepper flakes",
          "chilli flakes",
          "crushed chili",
          "pul biber"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        720
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "bay-leaf",
    "category": "spice",
    "names": {
      "de": {
        "one": "Lorbeerblatt",
        "other": "Lorbeerblätter",
        "aliases": [
          "lorbeer"
        ]
      },
      "en": {
        "one": "Bay leaf",
        "other": "Bay leaves",
        "aliases": [
          "laurel leaf"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        999
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "nutmeg",
    "category": "spice",
    "names": {
      "de": {
        "one": "Muskatnuss",
        "other": "Muskatnuss",
        "aliases": [
          "muskat",
          "Muskatpulver",
          "geriebene Muskatnuss"
        ]
      },
      "en": {
        "one": "Nutmeg",
        "other": "Nutmeg",
        "aliases": [
          "ground nutmeg",
          "grated nutmeg"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        999
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "marjoram",
    "category": "spice",
    "names": {
      "de": {
        "one": "Majoran",
        "other": "Majoran",
        "aliases": [
          "getrockneter Majoran"
        ]
      },
      "en": {
        "one": "Marjoram",
        "other": "Marjoram",
        "aliases": [
          "dried marjoram"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        720
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "curry-powder",
    "category": "spice",
    "names": {
      "de": {
        "one": "Currypulver",
        "other": "Currypulver",
        "aliases": [
          "curry",
          "Currygewürz",
          "Curry-Pulver"
        ]
      },
      "en": {
        "one": "Curry powder",
        "other": "Curry powder",
        "aliases": [
          "curry",
          "madras curry powder"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        365,
        720
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
  {
    "id": "sugar",
    "category": "baking",
    "names": {
      "de": {
        "one": "Zucker",
        "other": "Zucker",
        "aliases": [
          "weißer zucker",
          "Kristallzucker",
          "Streuzucker",
          "Haushaltszucker",
          "Feinzucker",
          "Puderzucker",
          "Rohrzucker"
        ]
      },
      "en": {
        "one": "Sugar",
        "other": "Sugar",
        "aliases": [
          "white sugar",
          "granulated sugar",
          "caster sugar",
          "cane sugar"
        ]
      }
    },
    "shelfLife": {
      "pantry": [
        999,
        999
      ]
    },
    "defaultLocation": "pantry",
    "packId": "pack.alltag-grundlagen",
    "version": 1
  },
];

/**
 * Ambiguous folded lowercase terms → the canonical IDs they could plausibly
 * refer to. Recorded here so the parser reports ambiguity instead of guessing.
 * "Paprika" in German is the archetype: could be the vegetable (bell pepper)
 * or the spice (paprika powder). Add new entries here rather than trying to
 * pick a default in code.
 */
export const AMBIGUOUS_TERMS: Record<string, string[]> = {
  paprika: ['bell-pepper-red', 'paprika-sweet'],
};

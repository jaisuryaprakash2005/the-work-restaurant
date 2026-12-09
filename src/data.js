/* =====================================================================
   THE WOK — all site content lives here.
   Change a price, a dish or the opening hours in this file only;
   every section (hero table, "Set your own table", menu book, booking)
   reads from it.
   ===================================================================== */
export const DATA = {
  brand: {
    name: "The Wok",
    tagline: "Chinese kitchen by the sea",
    phone: "+91 00000 00000",          // TODO: real number
    email: "hello@thewok.example",     // TODO: real address
    address: "Beach Road, by the sea",  // TODO: real address
    currency: "₹"
  },

  /* Opening hours. 0 = Sunday … 6 = Saturday. null = closed. */
  hours: {
    0: ["12:00", "23:30"],
    1: null,
    2: ["12:00", "23:30"],
    3: ["12:00", "23:30"],
    4: ["12:00", "23:30"],
    5: ["12:00", "00:30"],
    6: ["12:00", "00:30"]
  },
  /* Bookable time slots (filtered against the hours above). */
  slots: ["12:30", "13:00", "13:30", "14:00", "14:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"],

  ticker: [
    "Sunset tables open from 5:45 PM",
    "Private beach cabanas for celebrations",
    "Tea pairing menu now pouring",
    "Live wok station every evening",
    "Dim sum brunch · Saturday & Sunday"
  ],

  /* Every dish. `img` is a transparent top-down flat-lay unless `photo: true`. */
  dishes: {
    xlb:      { name: "Truffle Xiao Long Bao", cat: "start", price: 595, veg: false, img: "dish-xlb", desc: "Six soup dumplings, eighteen pleats each, a shaving of black truffle on top.", props: ["ginger", "spring", "anise"] },
    wontons:  { name: "Red Oil Wontons", cat: "start", price: 475, veg: false, img: "dish-wontons", desc: "Silky pork wontons in Sichuan chilli oil and black vinegar, crushed peanuts.", props: ["chilli", "peppercorn", "spring", "garlic"] },
    rolls:    { name: "Crispy Spring Rolls", cat: "start", price: 345, veg: true, img: "dish-wontons", desc: "Golden rolls of cabbage, carrot and glass noodles with sweet chilli dip.", props: ["chilli", "lime"] },
    hargow:   { name: "Prawn Har Gow", cat: "start", price: 495, veg: false, img: "dish-xlb", desc: "Translucent crystal-skin dumplings filled with whole prawn and bamboo shoot.", props: ["ginger", "spring"] },
    kungpao:  { name: "Kung Pao Prawns", cat: "wok", price: 895, veg: false, img: "dish-kungpao", desc: "Tiger prawns tossed at full flame with dried chillies, cashews and numbing Sichuan pepper.", props: ["chilli", "cashew", "peppercorn", "garlic", "spring"] },
    pakchoi:  { name: "Fire-tossed Pak Choi", cat: "wok", price: 425, veg: true, img: "dish-greens", desc: "Baby pak choi charred in a smoking wok with golden garlic and dried chilli.", props: ["garlic", "chilli", "anise"] },
    chilliChicken: { name: "Chilli Garlic Chicken", cat: "wok", price: 645, veg: false, img: "dish-kungpao", desc: "Crisp chicken thigh, wok-blistered chillies, black bean and garlic.", props: ["chilli", "garlic"] },
    duck:     { name: "Cantonese Roast Duck", cat: "roast", price: 1295, veg: false, img: "combo-duck", photo: true, desc: "Half duck, lacquered and roasted until the skin shatters. Plum sauce, cucumber.", props: ["anise", "spring"] },
    charsiu:  { name: "Honey Char Siu", cat: "roast", price: 745, veg: false, img: "combo-duck", photo: true, desc: "Pork shoulder in honey and five-spice, roasted to a sticky glaze.", props: ["anise", "garlic"] },
    dandan:   { name: "Dan Dan Noodles", cat: "noodles", price: 545, veg: false, img: "dish-dandan", desc: "Hand-cut noodles, red chilli-sesame sauce, crispy minced chicken, peanuts.", props: ["chilli", "peppercorn", "spring", "cashew"] },
    xorice:   { name: "Prawn XO Fried Rice", cat: "noodles", price: 595, veg: false, img: "dish-dandan", desc: "Smoky jasmine rice, egg and prawns, finished with a spoon of house XO.", props: ["spring", "garlic"] },
    mango:    { name: "Mango Pomelo Sago", cat: "sweet", price: 395, veg: true, img: "dish-mango", desc: "Chilled mango cream, sago pearls, pomelo and fresh mango cubes.", props: ["lime", "mint", "mango"] },
    pancake:  { name: "Mango Snow Pancake", cat: "sweet", price: 375, veg: true, img: "dish-mango", desc: "Paper-thin crêpe folded around fresh cream and Alphonso mango.", props: ["mango", "mint"] }
  },

  /* The 6 dishes on the rotating hero table, in order around the ring. */
  heroTable: [
    { id: "kungpao", chapter: "From the wok", lines: ["Kung Pao", "Prawns"] },
    { id: "pakchoi", chapter: "From the wok", lines: ["Fire-tossed", "Pak Choi"] },
    { id: "xlb", chapter: "Dim sum", lines: ["Truffle", "Xiao Long Bao"] },
    { id: "wontons", chapter: "Dim sum", lines: ["Red Oil", "Wontons"] },
    { id: "dandan", chapter: "Noodles", lines: ["Dan Dan", "Noodles"] },
    { id: "mango", chapter: "Something sweet", lines: ["Mango", "Pomelo Sago"] }
  ],

  tableTabs: [
    { id: "start", label: "To start" },
    { id: "wok", label: "From the wok" },
    { id: "roast", label: "From the roast" },
    { id: "noodles", label: "Noodles & rice" },
    { id: "sweet", label: "Something sweet" }
  ],

  combos: [
    { name: "Dim Sum Party Box", items: "4 baskets · 2 teas · for 2", img: "combo-dimsum", tag: "Chef's pick", cat: "Steamer", rating: "4.9", reviews: "3.8K", was: 2180, now: 1690 },
    { name: "Roast Duck Feast", items: "Half duck · fried rice · 2 cocktails", img: "combo-duck", tag: "Signature", cat: "Roast", rating: "4.9", reviews: "2.1K", was: 3450, now: 2750 },
    { name: "Wok & Spritz for Two", items: "2 wok mains · noodles · 2 spritz", img: "combo-wok", tag: "Date night", cat: "Wok", rating: "4.8", reviews: "1.6K", was: 2690, now: 2190 },
    { name: "Sunset Table for Six", items: "Hotpot · 6 mains · pitcher", img: "combo-hotpot", tag: "Group", cat: "Sharing", rating: "5.0", reviews: "940", was: 8900, now: 6990 }
  ],

  strips: [
    { name: "Roast Duck", img: "combo-duck" },
    { name: "Dim Sum", img: "dimsum-steam" },
    { name: "Wok Station", img: "kitchen-fire" },
    { name: "Dumpling Bar", img: "combo-dimsum" },
    { name: "Fire Pan", img: "combo-wok" },
    { name: "Long Tables", img: "combo-hotpot" },
    { name: "The Bar", img: "cocktail-jasmine-negroni" },
    { name: "Sunset Deck", img: "night-late" }
  ],

  cocktails: [
    { name: "Neon Sour", notes: "Bourbon, yuzu, red wine float", price: 650, img: "cocktail-neon-sour" },
    { name: "Jasmine Negroni", notes: "Jasmine gin, Campari, vermouth", price: 695, img: "cocktail-jasmine-negroni" },
    { name: "Oolong Fashioned", notes: "Oolong-washed rye, demerara, bitters", price: 725, img: "cocktail-oolong-fashioned" },
    { name: "Yuzu Sunset", notes: "Tequila, yuzu, blood orange", price: 650, img: "cocktail-yuzu-sunset" },
    { name: "Lychee Spritz", notes: "Lychee, elderflower, prosecco", price: 595, img: "night-pour" },
    { name: "Sichuan Rita", notes: "Blood orange, chilli salt rim", price: 675, img: "night-sichuan-rita" },
    { name: "Red Room", notes: "Plum, rum, smoked cinnamon", price: 695, img: "night-red-room" },
    { name: "Terrace Rosé", notes: "Rosé, peach, sea salt foam", price: 625, img: "night-late" }
  ],
  ribbon: ["Negroni", "Lychee spritz", "Champagne nights", "Sunset sessions", "Neon Fridays", "Yuzu sunset", "Oolong hour"],

  offers: [
    { script: "Hand-folded", big: "Dim Sum", sub: "Brunch Feast", when: "Saturday & Sunday", badge: ["Up to", "Save", "30%", "off"], img: "dish-xlb", cutout: true, cta: "Order now", side: ["12–4", "Bottomless tea"] },
    { script: "Golden", big: "Happy", sub: "Hour", when: "Daily · 5:45 – 7:30 PM", badge: ["Every", "Pour", "2 for 1", "drinks"], img: "cocktail-yuzu-sunset", cta: "Book the deck", side: ["5:45", "Sunset start"] },
    { script: "Fire-roasted", big: "Duck", sub: "Thursdays", when: "Every Thursday night", badge: ["Half", "Duck", "20%", "off"], img: "combo-duck", cta: "Reserve", side: ["7 PM", "Carved tableside"] }
  ],

  /* Menu book: one chapter per spread. */
  chapters: [
    { id: "dimsum", label: "Dim Sum", zh: "点心", photo: "dimsum-steam", sub: "Folded by hand every morning, steamed to order", items: [
      ["Truffle Xiao Long Bao", "Soup dumplings, black truffle, ginger vinegar", 595, false],
      ["Crystal Prawn Har Gow", "Translucent wheat-starch skin, bamboo shoot", 545, false],
      ["Red Oil Wontons", "Pork & chive, Sichuan chilli oil, black vinegar", 475, false],
      ["Golden Pot Stickers", "Pan-crisped, lacy base, sesame soy dip", 445, false],
      ["Jade Spinach Dumplings", "Water chestnut, shiitake, glass noodle", 425, true]
    ]},
    { id: "wok", label: "From the Wok", zh: "镬炒", photo: "kitchen-fire", sub: "Seared at full flame, tossed in seconds", items: [
      ["Kung Pao Prawns", "Dried chilli, cashew, Sichuan pepper", 895, false],
      ["Chilli Garlic Chicken", "Black bean, blistered chillies", 645, false],
      ["Fire-tossed Pak Choi", "Golden garlic, dried chilli", 425, true],
      ["Mapo Tofu", "Silken tofu, fermented bean, numbing oil", 495, true],
      ["Black Pepper Lamb", "Onion, capsicum, cracked pepper", 945, false]
    ]},
    { id: "roast", label: "Roast", zh: "烧味", photo: "combo-duck", sub: "Lacquered, hung and roasted over charcoal", items: [
      ["Cantonese Roast Duck", "Half bird, plum sauce, cucumber", 1295, false],
      ["Honey Char Siu", "Pork shoulder, five-spice glaze", 745, false],
      ["Crispy Pork Belly", "Crackling, mustard, pickles", 795, false],
      ["Soy Chicken", "Rose wine soy, ginger scallion", 695, false],
      ["Roast Platter", "Duck, char siu, pork belly", 1650, false]
    ]},
    { id: "noodles", label: "Noodles & Rice", zh: "面饭", photo: "combo-wok", sub: "Pulled, tossed and finished in the wok", items: [
      ["Dan Dan Noodles", "Chilli-sesame, crispy chicken, peanut", 545, false],
      ["Prawn XO Fried Rice", "Jasmine rice, egg, house XO", 595, false],
      ["Hand-pulled Chilli Noodles", "Biang biang style, garlic oil", 495, true],
      ["Beef Ho Fun", "Wok-charred flat noodles, bean sprout", 645, false],
      ["Egg Fried Rice", "Spring onion, white pepper", 345, true]
    ]},
    { id: "bar", label: "Bar & Tea", zh: "茶酒", photo: "cocktail-oolong-fashioned", sub: "Shaken with tea, spice and the sea breeze", items: [
      ["Oolong Fashioned", "Oolong-washed rye, demerara", 725, true],
      ["Jasmine Negroni", "Jasmine gin, Campari, vermouth", 695, true],
      ["Sichuan Rita", "Blood orange, chilli salt rim", 675, true],
      ["Aged Pu-erh Pot", "Ten-year leaf, poured gongfu style", 395, true],
      ["Lychee Spritz (0%)", "Lychee, elderflower, soda", 345, true]
    ]},
    { id: "tasting", label: "Tasting", zh: "品鉴", photo: "combo-hotpot", sub: "Seven courses, the chef's choice, the whole table", items: [
      ["I · Steamer", "Truffle xiao long bao, har gow", 0, false],
      ["II · Cold", "Smacked cucumber, red oil wonton", 0, false],
      ["III · Fire", "Kung pao prawns, pak choi", 0, false],
      ["IV · Roast", "Roast duck, plum, pancake", 0, false],
      ["V · Sweet", "Mango pomelo sago", 0, true]
    ], note: "₹3,450 per guest · ₹1,800 tea or cocktail pairing" }
  ],

  nights: [
    { name: "Sunset Sessions", day: "Daily", img: "cocktail-yuzu-sunset", cat: "On the deck", desc: "Two-for-one spritzes as the sun drops into the sea. DJ from 6." },
    { name: "Neon Fridays", day: "Friday", img: "night-neon", cat: "Party", desc: "Lights down, volume up. House DJ till 1 AM, neon sours all night." },
    { name: "Ladies Night", day: "Wednesday", img: "night-pour", cat: "Wednesday", desc: "A complimentary lychee spritz and dim sum to share for every table." },
    { name: "Red Room", day: "The lounge", img: "night-red-room", cat: "Lounge", desc: "Low lights, plum old fashioneds and vinyl in the back lounge." },
    { name: "Sichuan Rita", day: "Signature", img: "night-sichuan-rita", cat: "Signature", desc: "Blood orange, chilli salt rim, a sprig of fire." },
    { name: "Late Night", day: "Weekends", img: "night-late", cat: "Weekends", desc: "Kitchen open till 12:30 on Fridays and Saturdays. Noodles after midnight." },
    { name: "Live Sets", day: "Saturday", img: "cocktail-jasmine-negroni", cat: "Music", desc: "Jazz trio on the terrace from 8 PM. Tables near the stage go first." },
    { name: "Oolong Hour", day: "Sunday", img: "cocktail-oolong-fashioned", cat: "Tea & spirits", desc: "Tea-washed classics and a tea master pouring gongfu at the bar." }
  ],

  zones: [
    { id: "bar", name: "Bar counter", img: "cocktail-neon-sour" },
    { id: "terrace", name: "Terrace", img: "night-late" },
    { id: "lounge", name: "Lounge", img: "night-red-room" },
    { id: "deck", name: "Sunset deck", img: "cocktail-yuzu-sunset" }
  ]
};

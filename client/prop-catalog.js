// Reelify Studio Reel Studio — 7,200+ Parametric Prop & Component Catalog
// Works identically in Browser (window.PropCatalog) AND Node (scripts/dev.mjs).
// 12 categories × 600 deterministic unique variants = 7,200 real spawnable 3D assets.
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.PropCatalog = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  const PALETTES = [
    { name: "Crimson", hex: 0xdc2626, accent: 0xfef08a, css: "#dc2626" },
    { name: "Royal Blue", hex: 0x2563eb, accent: 0xe0f2fe, css: "#2563eb" },
    { name: "Emerald", hex: 0x16a34a, accent: 0xdcfce7, css: "#16a34a" },
    { name: "Gold", hex: 0xf59e0b, accent: 0x1f1306, css: "#f59e0b" },
    { name: "Obsidian", hex: 0x1f2937, accent: 0xf2c977, css: "#1f2937" },
    { name: "Ivory", hex: 0xf3f4f6, accent: 0x1d3557, css: "#f3f4f6" },
    { name: "Saffron", hex: 0xf97316, accent: 0xfff7ed, css: "#f97316" },
    { name: "Violet", hex: 0x7c3aed, accent: 0xfde047, css: "#7c3aed" },
    { name: "Teal", hex: 0x0d9488, accent: 0xccfbf1, css: "#0d9488" },
    { name: "Coral", hex: 0xf43f5e, accent: 0xffe4e6, css: "#f43f5e" },
    { name: "Bronze", hex: 0x92400e, accent: 0xfde68a, css: "#92400e" },
    { name: "Slate", hex: 0x64748b, accent: 0xf8fafc, css: "#64748b" },
  ];

  const SIZES = [
    { label: "Mini", s: 0.72 },
    { label: "Compact", s: 0.85 },
    { label: "Std", s: 1.0 },
    { label: "Pro", s: 1.12 },
    { label: "Jumbo", s: 1.24 },
  ];

  const CATEGORIES = [
    {
      id: "daily_life",
      label: "Daily Life",
      icon: "🎒",
      items: [
        ["Backpack", "backpack", "bag"],
        ["Suitcase", "box_gadget", "bag"],
        ["Water Bottle", "bottle_cup", "drink"],
        ["Coffee Mug", "bottle_cup", "mug"],
        ["Thermos Flask", "bottle_cup", "flask"],
        ["Umbrella", "umbrella", "rain"],
        ["Wall Clock", "tv_board", "time"],
        ["Helmet", "helmet_hat", "safety"],
        ["Bucket", "cooking_pot", "wash"],
        ["Table Fan", "fan_unit", "cool"],
        ["Lantern", "lamp_tower", "light"],
        ["Tool Box", "box_gadget", "fix"],
        ["Briefcase", "box_gadget", "work"],
        ["Sunglasses Case", "box_gadget", "style"],
        ["Torchlight", "bottle_cup", "light"],
        ["Alarm Clock", "tv_board", "morning"],
        ["Laundry Basket", "cooking_pot", "hostel"],
        ["Shoe Box", "box_gadget", "wear"],
        ["Power Plug Strip", "box_gadget", "wire"],
        ["First Aid Kit", "box_gadget", "med"],
      ],
      styles: ["Classic", "Urban", "Rugged", "Desi", "Sport", "Retro"],
    },
    {
      id: "kitchen_food",
      label: "Kitchen & Food",
      icon: "🍲",
      items: [
        ["Chai Kulhad Stool", "chai_stool", "chai"],
        ["Aloo Patila Stove", "cooking_pot", "aloo"],
        ["Pressure Cooker", "cooking_pot", "cook"],
        ["Frying Pan", "cooking_pot", "pan"],
        ["Maggi Cup", "bottle_cup", "maggi"],
        ["Tiffin Box", "box_gadget", "lunch"],
        ["Gas Cylinder", "bottle_cup", "gas"],
        ["Mini Fridge", "box_gadget", "fridge"],
        ["Microwave", "tv_board", "oven"],
        ["Water Cooler", "box_gadget", "water"],
        ["Samosa Crate", "box_gadget", "snack"],
        ["Chai Kettle", "cooking_pot", "tea"],
        ["Steel Thali Stand", "chair_stool", "food"],
        ["Mixer Grinder", "bottle_cup", "mix"],
        ["Toaster", "box_gadget", "bread"],
        ["Ice Bucket", "cooking_pot", "cold"],
        ["Dinner Pot", "cooking_pot", "meal"],
        ["Spice Rack", "bed_desk", "masala"],
        ["Food Cart", "auto_rickshaw", "street"],
        ["Electric Kettle", "cooking_pot", "boil"],
      ],
      styles: ["Hostel", "Dhaba", "Steel", "Deluxe", "open world", "Chef"],
    },
    {
      id: "furniture_hostel",
      label: "Furniture & Hostel",
      icon: "🪑",
      items: [
        ["Study Desk", "bed_desk", "desk"],
        ["Hostel Bunk Bed", "bed_desk", "bed"],
        ["Plastic Chair", "chair_stool", "chair"],
        ["Office Chair", "chair_stool", "seat"],
        ["Wooden Stool", "chair_stool", "stool"],
        ["Bookshelf", "bed_desk", "shelf"],
        ["Steel Almirah", "box_gadget", "cupboard"],
        ["Iron Trunk", "box_gadget", "trunk"],
        ["Sofa Bench", "chair_stool", "sofa"],
        ["Coffee Table", "bed_desk", "table"],
        ["Floor Lamp", "lamp_tower", "lamp"],
        ["Side Table", "bed_desk", "nightstand"],
        ["Bean Bag", "helmet_hat", "chill"],
        ["Ceiling Fan", "fan_unit", "fan"],
        ["Notice Board", "tv_board", "board"],
        ["Shoe Rack", "bed_desk", "rack"],
        ["Foldable Cot", "bed_desk", "charpai"],
        ["Mirror Stand", "tv_board", "mirror"],
        ["Trash Can", "bottle_cup", "bin"],
        ["Podium Stand", "chair_stool", "lectern"],
      ],
      styles: ["Oak", "Steel", "Warden", "Modern", "Vintage", "Cozy"],
    },
    {
      id: "electronics",
      label: "Electronics & Tech",
      icon: "📱",
      items: [
        ["Smartphone", "phone_card", "phone"],
        ["Gaming Laptop", "laptop", "laptop"],
        ["Desktop PC", "laptop", "computer"],
        ["LED Monitor", "tv_board", "screen"],
        ["Smart TV", "tv_board", "tv"],
        ["Bluetooth Speaker", "box_gadget", "speaker"],
        ["Mic Stand", "lamp_tower", "mic"],
        ["Cinema Camera", "drone", "camera"],
        ["Tripod Rig", "lamp_tower", "tripod"],
        ["WiFi Router", "box_gadget", "wifi"],
        ["Power Bank", "phone_card", "battery"],
        ["Signal Tower", "signal_tower", "network"],
        ["Quad Drone", "drone", "drone"],
        ["DJ Console", "bed_desk", "music"],
        ["Ring Light", "lamp_tower", "studio"],
        ["UPS Battery", "box_gadget", "power"],
        ["VR Headset", "helmet_hat", "vr"],
        ["Server Rack", "box_gadget", "server"],
        ["Tablet Display", "phone_card", "tablet"],
        ["Megaphone", "bottle_cup", "loud"],
      ],
      styles: ["Pro", "RGB", "Creator", "Studio", "Stealth", "Retro"],
    },
    {
      id: "vehicles",
      label: "Vehicles & Bikes",
      icon: "🚗",
      items: [
        ["Sedan Car", "car", "car"],
        ["SUV Jeep", "car", "suv"],
        ["Sports Car", "car", "sports"],
        ["Hatchback", "car", "hatch"],
        ["Auto Rickshaw", "auto_rickshaw", "auto"],
        ["open world Bus", "bus", "bus"],
        ["Cargo Truck", "bus", "truck"],
        ["Ambulance", "bus", "medical"],
        ["Police Cruiser", "car", "police"],
        ["Mini Tractor", "car", "tractor"],
        ["Motorcycle", "bike", "bike"],
        ["Scooter Activa", "bike", "scooter"],
        ["Electric EV Cart", "auto_rickshaw", "ev"],
        ["Bicycle", "bike", "cycle"],
        ["Fire Engine", "bus", "fire"],
        ["Taxi Cab", "car", "taxi"],
        ["Vintage Jeep", "car", "jeep"],
        ["Racing Kart", "car", "kart"],
        ["Delivery Van", "bus", "van"],
        ["Chopper Bike", "bike", "chopper"],
      ],
      styles: ["City", "Turbo", "Desi", "Armored", "Tour", "Drift"],
    },
    {
      id: "aviation_space",
      label: "Aeroplanes & Space",
      icon: "✈️",
      items: [
        ["Airliner Jet", "aeroplane", "airplane"],
        ["Fighter Jet", "aeroplane", "fighter"],
        ["Cargo Plane", "aeroplane", "cargo"],
        ["Private Jet", "aeroplane", "jet"],
        ["Prop Biplane", "aeroplane", "prop"],
        ["Stealth Bomber", "aeroplane", "stealth"],
        ["Glider Plane", "aeroplane", "glider"],
        ["Seaplane", "aeroplane", "sea"],
        ["Chopper Heli", "helicopter", "helicopter"],
        ["Rescue Heli", "helicopter", "rescue"],
        ["Attack Heli", "helicopter", "apache"],
        ["Space Rocket", "rocket", "rocket"],
        ["Orbital Shuttle", "rocket", "shuttle"],
        ["Satellite Pod", "drone", "satellite"],
        ["Mars Rover", "car", "rover"],
        ["Lunar Lander", "signal_tower", "moon"],
        ["Hot Air Balloon", "balloon", "balloon"],
        ["Weather Blimp", "balloon", "blimp"],
        ["FPV Cine Drone", "drone", "fpv"],
        ["UFO Saucer", "ufo", "ufo"],
      ],
      styles: ["Commercial", "Sky", "Supersonic", "Aero", "Space", "X-Wing"],
    },
    {
      id: "humans",
      label: "Human Models",
      icon: "🧍",
      items: [
        ["College Boy", "human", "student"],
        ["College Girl", "human", "girl"],
        ["friend", "human", "papa"],
        ["Hostel Friend", "human", "friend"],
        ["Professor", "human", "teacher"],
        ["Chaiwala", "human", "chaiwala"],
        ["Security Guard", "human", "guard"],
        ["Traffic Police", "human", "police"],
        ["Doctor", "human", "doctor"],
        ["Chef", "human", "chef"],
        ["Vlogger", "human", "creator"],
        ["News Anchor", "human", "reporter"],
        ["Musician", "human", "singer"],
        ["Athlete", "human", "runner"],
        ["Astronaut", "human", "astronaut"],
        ["Pilot", "human", "pilot"],
        ["DJ Artist", "human", "dj"],
        ["Mechanic", "human", "mechanic"],
        ["Photographer", "human", "camera"],
        ["Warden Ji", "human", "warden"],
      ],
      styles: ["Casual", "Formal", "Studio", "Creator Voice", "Sporty", "Swag"],
    },
    {
      id: "academics",
      label: "Academics & Docs",
      icon: "📄",
      items: [
        ["BACK Marksheet", "doc_card", "marksheet"],
        ["Exam Form", "doc_card", "form"],
        ["Studio ID Card", "studio_id_card", "Studio ID"],
        ["Book Stack", "book_stack", "books"],
        ["University Flag", "flag_pole", "flag"],
        ["AWARD Trophy", "trophy_award", "trophy"],
        ["Gold Medal", "trophy_award", "medal"],
        ["Whiteboard", "tv_board", "whiteboard"],
        ["Chalkboard", "tv_board", "blackboard"],
        ["Lab Beaker", "bottle_cup", "chem"],
        ["Microscope", "lamp_tower", "bio"],
        ["Calculator", "phone_card", "math"],
        ["Laptop Notes", "laptop", "notes"],
        ["Diploma Scroll", "bottle_cup", "degree"],
        ["Certificate Frame", "doc_card", "cert"],
        ["Notice Sign", "doc_card", "notice"],
        ["Attendence Sheet", "doc_card", "attendance"],
        ["Clipboard", "doc_card", "clip"],
        ["Study Globe", "balloon", "globe"],
        ["Lectern Stand", "bed_desk", "podium"],
      ],
      styles: ["Reelify", "Honors", "AWARD", "Lab", "Final", "Draft"],
    },
    {
      id: "nature_outdoors",
      label: "Nature & Outdoors",
      icon: "🌲",
      items: [
        ["Pine Tree", "tree_nature", "pine"],
        ["Maple Tree", "tree_nature", "tree"],
        ["Palm Tree", "tree_nature", "palm"],
        ["Flower Bush", "tree_nature", "flower"],
        ["Moss Boulder", "boulder", "rock"],
        ["Mountain Peak", "boulder", "hill"],
        ["Rain Cloud", "cloud_fx", "rain"],
        ["Fluffy Cloud", "cloud_fx", "cloud"],
        ["Campfire", "campfire", "fire"],
        ["Park Bench", "chair_stool", "bench"],
        ["Fountain", "cooking_pot", "water"],
        ["Snowman", "human", "snow"],
        ["Cactus Pot", "tree_nature", "desert"],
        ["Mushroom", "umbrella", "fungi"],
        ["Wooden Crate", "box_gadget", "wood"],
        ["Garden Lamp", "lamp_tower", "lamp"],
        ["Signpost", "flag_pole", "sign"],
        ["Picnic Table", "bed_desk", "picnic"],
        ["Bamboo Stalk", "lamp_tower", "bamboo"],
        ["Lantern Tree", "tree_nature", "glow"],
      ],
      styles: ["Alpine", "Lush", "Autumn", "Snow", "Tropical", "Wild"],
    },
    {
      id: "world_arch",
      label: "open world & Buildings",
      icon: "🏛️",
      items: [
        ["Hostel Block", "building_arch", "hostel"],
        ["Uni Gate Arch", "building_arch", "gate"],
        ["Bus Stop Shed", "building_arch", "busstop"],
        ["Chai Kiosk", "building_arch", "shop"],
        ["Billboard Sign", "tv_board", "billboard"],
        ["Street Lamp", "lamp_tower", "streetlight"],
        ["Traffic Cone", "signal_tower", "cone"],
        ["Road Barricade", "bed_desk", "barrier"],
        ["Water Tank", "cooking_pot", "tank"],
        ["Clock Tower", "building_arch", "tower"],
        ["Vending Machine", "box_gadget", "vending"],
        ["ATM Booth", "box_gadget", "atm"],
        ["Guard Cabin", "building_arch", "cabin"],
        ["Arch Pillar", "lamp_tower", "pillar"],
        ["Solar Panel", "tv_board", "solar"],
        ["Stage Platform", "bed_desk", "stage"],
        ["Flag Mast", "flag_pole", "mast"],
        ["Cafe Canopy", "umbrella", "canopy"],
        ["Bench Shelter", "chair_stool", "shelter"],
        ["Statue Base", "trophy_award", "statue"],
      ],
      styles: ["Reelify", "Brick", "Concrete", "Glass", "Heritage", "Night"],
    },
    {
      id: "sports_gym",
      label: "Sports & Gym",
      icon: "🏏",
      items: [
        ["Cricket Bat", "flag_pole", "cricket"],
        ["Stumps Set", "signal_tower", "wickets"],
        ["Football", "balloon", "football"],
        ["Basketball Hoop", "lamp_tower", "basketball"],
        ["Dumbbell Pair", "box_gadget", "gym"],
        ["Barbell Rack", "bed_desk", "benchpress"],
        ["Treadmill", "laptop", "cardio"],
        ["Boxing Bag", "bottle_cup", "boxing"],
        ["Skateboard", "car", "skate"],
        ["Scoreboard", "tv_board", "score"],
        ["Winner Podium", "trophy_award", "podium"],
        ["Badminton Net", "bed_desk", "badminton"],
        ["Tennis Ball", "balloon", "tennis"],
        ["Gold Cup", "trophy_award", "cup"],
        ["Kettlebell", "cooking_pot", "weight"],
        ["Stopwatch", "phone_card", "timer"],
        ["Yoga Mat", "doc_card", "yoga"],
        ["Target Board", "tv_board", "darts"],
        ["Hurdle Gate", "chair_stool", "track"],
        ["Medal Stand", "trophy_award", "awards"],
      ],
      styles: ["Pro", "Varsity", "Street", "Olympic", "Home", "Turbo"],
    },
    {
      id: "comedy_vfx",
      label: "Comedy & Meme FX",
      icon: "😂",
      items: [
        ["Banana Peel", "banana_peel", "slip"],
        ["Guru Halo", "guru_halo", "halo"],
        ["Angry Steam", "angry_steam", "angry"],
        ["Confetti Shower", "confetti", "party"],
        ["Heart Sparkles", "heart_burst", "love"],
        ["Mini T-Rex", "dino_mini", "dinosaur"],
        ["Money Stack", "box_gadget", "cash"],
        ["Treasure Chest", "box_gadget", "gold"],
        ["Giant Dice", "box_gadget", "dice"],
        ["Party Rocket", "rocket", "boom"],
        ["UFO Beam", "ufo", "alien"],
        ["Rain Cloud FX", "cloud_fx", "sad"],
        ["Star Cluster", "heart_burst", "stars"],
        ["Siren Beacon", "signal_tower", "alert"],
        ["Meme Banner", "flag_pole", "meme"],
        ["Warning Sign", "doc_card", "warning"],
        ["Magic Crown", "trophy_award", "king"],
        ["Bomb Timer", "cooking_pot", "bomb"],
        ["Disco Ball", "balloon", "disco"],
        ["Trophy Boom", "trophy_award", "winner"],
      ],
      styles: ["Viral", "Creator Voice", "Meme", "Epic", "Retro", "Neon"],
    },
  ];

  // Generate exact 7,200 deterministic catalog entries (12 × 20 × 6 × 5 = 7,200)
  const CATALOG = [];
  const BY_ID = new Map();

  for (const cat of CATEGORIES) {
    let localIdx = 0;
    for (let i = 0; i < cat.items.length; i++) {
      const [baseName, archetype, tag] = cat.items[i];
      for (let st = 0; st < cat.styles.length; st++) {
        const styleName = cat.styles[st];
        for (let sz = 0; sz < SIZES.length; sz++) {
          const sizeObj = SIZES[sz];
          const pal = PALETTES[(i * 3 + st * 2 + sz) % PALETTES.length];
          const id = `${cat.id}_${tag}_${localIdx}`;
          const entry = {
            id,
            name: `${styleName} ${pal.name} ${baseName}${sizeObj.label !== "Std" ? " (" + sizeObj.label + ")" : ""}`,
            shortName: `${pal.name} ${baseName}`,
            category: cat.id,
            catLabel: cat.label,
            icon: cat.icon,
            archetype,
            tag,
            color: pal.hex,
            accent: pal.accent,
            css: pal.css,
            scale: sizeObj.s,
            style: styleName,
          };
          CATALOG.push(entry);
          BY_ID.set(id, entry);
          localIdx++;
        }
      }
    }
  }

  function search(query = "", category = "all", limit = 60, offset = 0) {
    const q = String(query || "").trim().toLowerCase();
    const terms = q ? q.split(/\s+/).filter(Boolean) : [];
    const matches = [];
    for (let i = 0; i < CATALOG.length; i++) {
      const e = CATALOG[i];
      if (category && category !== "all" && e.category !== category) continue;
      if (terms.length) {
        const hay = `${e.name} ${e.catLabel} ${e.tag} ${e.archetype} ${e.style}`.toLowerCase();
        let ok = true;
        for (let t = 0; t < terms.length; t++) {
          if (!hay.includes(terms[t])) { ok = false; break; }
        }
        if (!ok) continue;
      }
      matches.push(e);
    }
    return {
      total: matches.length,
      items: matches.slice(offset, offset + limit),
    };
  }

  function getById(id) {
    return BY_ID.get(id) || null;
  }

  return {
    COUNT: CATALOG.length,
    CATEGORIES: CATEGORIES.map((c) => ({ id: c.id, label: c.label, icon: c.icon, count: 600 })),
    CATALOG,
    search,
    getById,
  };
});

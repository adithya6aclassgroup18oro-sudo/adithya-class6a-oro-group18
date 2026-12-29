/* ==========================================================================
   Birds of Telangana — Vanilla JavaScript Module
   Pure client-side static script (no frameworks, no build step, no Node.js).
   Handles navigation, 12-species dataset, custom field-guide SVG plates,
   habitat filters, live search, sorting, accessible plate modal,
   personal sighting notebook (localStorage), and interactive quiz engine.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_SIGHTINGS = "telangana_birds_sightings_v1";
  const STORAGE_NOTES = "telangana_birds_notes_v1";
  const STORAGE_QUIZ_BEST = "telangana_birds_quiz_best_v1";

  const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

  /* ========================================================================
     Custom Hand-Crafted Field-Guide SVG Illustrations (Plates without photos)
     Authentic plumage, botanical hairline rulers & minimalist ink styling.
     ======================================================================== */
  function plateFrameSvg(plateNo, bgTop, bgBot, accentHex, innerArt) {
    return `
      <svg class="plate-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Field-guide illustration for Plate ${plateNo}">
        <defs>
          <linearGradient id="bg-${plateNo}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${bgTop}"/>
            <stop offset="100%" stop-color="${bgBot}"/>
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#bg-${plateNo})"/>
        <!-- Archival ruled hairlines & subtle field grid -->
        <rect x="16" y="16" width="368" height="268" fill="none" stroke="#c5cdc0" stroke-width="1"/>
        <line x1="28" y1="256" x2="372" y2="256" stroke="#d1d8cc" stroke-width="1"/>
        <!-- Bottom scale ruler ticks -->
        <g stroke="#8e9a91" stroke-width="1">
          <line x1="40" y1="256" x2="40" y2="262"/>
          <line x1="80" y1="256" x2="80" y2="260"/>
          <line x1="120" y1="256" x2="120" y2="262"/>
          <line x1="160" y1="256" x2="160" y2="260"/>
          <line x1="200" y1="256" x2="200" y2="262"/>
        </g>
        <!-- Plate accent dot rule -->
        <circle cx="352" cy="36" r="14" fill="none" stroke="${accentHex}" stroke-opacity="0.28" stroke-width="1"/>
        <path d="M352 26 L354 34 L362 36 L354 38 L352 46 L350 38 L342 36 L350 34 Z" fill="${accentHex}" fill-opacity="0.18"/>
        <text x="28" y="38" fill="#5b665f" font-size="11" letter-spacing="1.4">PLATE ${plateNo}</text>
        ${innerArt}
        <text x="372" y="274" text-anchor="end" fill="#5b665f" font-size="10" letter-spacing="0.8">FIELD DRAWING</text>
      </svg>
    `;
  }

  const SVG_PLATES = {
    "indian-pitta": plateFrameSvg("05", "#f6f8f3", "#e6ece1", "#1d7a8a", `
      <!-- Soft botanical branch -->
      <path d="M68 228 Q165 206 318 220" fill="none" stroke="#6d5c46" stroke-width="5" stroke-linecap="round"/>
      <path d="M128 214 Q112 192 98 190 Q106 205 128 214Z" fill="#5e8755" fill-opacity="0.65"/>
      <path d="M276 216 Q298 192 316 198 Q296 212 276 216Z" fill="#5e8755" fill-opacity="0.6"/>
      <!-- Legs -->
      <line x1="196" y1="184" x2="192" y2="215" stroke="#c89486" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="212" y1="186" x2="216" y2="215" stroke="#c89486" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Crimson vent & buff belly -->
      <ellipse cx="204" cy="158" rx="46" ry="34" fill="#d9b482"/>
      <path d="M160 165 Q182 196 218 188 Q200 184 182 170 Z" fill="#c14338"/>
      <!-- Emerald green back & turquoise shoulder -->
      <path d="M148 156 Q178 106 238 122 Q246 144 218 164 Q180 176 148 156 Z" fill="#2c7a4b"/>
      <path d="M158 150 Q186 124 220 132 Q212 152 172 162 Z" fill="#1e88a8"/>
      <!-- Short dark tail tipped blue -->
      <path d="M146 154 L126 144 L132 159 L152 164 Z" fill="#1f2d27"/>
      <path d="M132 159 L126 144 L134 148 L138 158 Z" fill="#2299b5"/>
      <!-- Head with black stripe & brown crown -->
      <circle cx="242" cy="112" r="24" fill="#1f2421"/>
      <path d="M218 108 Q242 82 266 104 Q244 96 218 108 Z" fill="#8b5a2b"/>
      <path d="M222 104 Q242 96 258 102" fill="none" stroke="#f0d9b5" stroke-width="3" stroke-linecap="round"/>
      <path d="M226 122 Q244 134 258 120 Z" fill="#faf9f5"/>
      <!-- Bill & eye -->
      <polygon points="264,108 294,114 264,120" fill="#2a2826"/>
      <circle cx="249" cy="111" r="3.4" fill="#0f1210"/>
      <circle cx="250" cy="110" r="1.1" fill="#ffffff"/>
    `),

    "white-bellied-drongo": plateFrameSvg("06", "#f5f7f5", "#e4e9ec", "#2f4358", `
      <!-- High snag perch -->
      <path d="M110 218 Q200 180 308 168" fill="none" stroke="#685e51" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M258 176 L278 148" fill="none" stroke="#685e51" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Deeply forked tail sweeping downward -->
      <path d="M174 164 L106 232 L126 218 L112 246 L142 216 L184 176 Z" fill="#1e2731"/>
      <path d="M174 164 L132 238 L148 214 L152 244 L164 202 L188 176 Z" fill="#2c3a49"/>
      <!-- Legs -->
      <line x1="204" y1="166" x2="206" y2="188" stroke="#1e2428" stroke-width="3" stroke-linecap="round"/>
      <line x1="216" y1="165" x2="220" y2="186" stroke="#1e2428" stroke-width="3" stroke-linecap="round"/>
      <!-- Crisp white belly -->
      <ellipse cx="212" cy="144" rx="28" ry="30" transform="rotate(-18 212 144)" fill="#f4f6f4" stroke="#d5dce0" stroke-width="1"/>
      <!-- Slate-indigo breast & back -->
      <path d="M180 156 Q178 106 226 100 Q238 118 230 138 Q206 140 180 156 Z" fill="#273445"/>
      <path d="M176 158 Q192 124 226 120 Q218 152 178 172 Z" fill="#3a4b5f"/>
      <!-- Head & dark throat -->
      <circle cx="222" cy="94" r="19" fill="#1e2731"/>
      <!-- Stout hooked bill & crimson eye -->
      <polygon points="240,89 266,94 240,101" fill="#121619"/>
      <circle cx="229" cy="92" r="3.4" fill="#9b2c2c"/>
      <circle cx="230" cy="91" r="1" fill="#ffffff"/>
    `),

    "yellow-wattled-lapwing": plateFrameSvg("09", "#f8f6ef", "#ebe6d7", "#a98316", `
      <!-- Ground & Deccan pebbles -->
      <path d="M40 236 Q190 232 360 236" fill="none" stroke="#9e9278" stroke-width="1.6"/>
      <ellipse cx="118" cy="236" rx="18" ry="5" fill="#b4aa95"/>
      <ellipse cx="294" cy="235" rx="12" ry="4" fill="#a89d87"/>
      <path d="M74 235 L68 206 M74 235 L82 212 M268 235 L276 205" stroke="#8b9467" stroke-width="2" stroke-linecap="round"/>
      <!-- Long yellow legs -->
      <polyline points="196,174 188,205 188,236" fill="none" stroke="#c89e1f" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>
      <polyline points="214,174 222,205 216,236" fill="none" stroke="#c89e1f" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>
      <!-- White belly & sandy brown upperparts -->
      <ellipse cx="204" cy="154" rx="54" ry="30" fill="#f6f4ec" stroke="#dad3c3" stroke-width="1"/>
      <path d="M148 150 Q188 112 246 126 Q244 152 204 160 Q168 162 148 150 Z" fill="#a38b6b"/>
      <path d="M148 150 L116 146 L124 160 L158 162 Z" fill="#1e201f"/>
      <!-- Neck & breast band -->
      <path d="M226 106 Q250 108 248 144 Q236 164 218 156 Q220 132 226 106 Z" fill="#9a8263"/>
      <path d="M222 156 Q238 158 248 146" fill="none" stroke="#262522" stroke-width="4" stroke-linecap="round"/>
      <!-- Black crown & white ring -->
      <circle cx="242" cy="100" r="18" fill="#a38b6b"/>
      <path d="M224 96 Q242 74 260 94 Q244 92 224 96 Z" fill="#1b1e1c"/>
      <path d="M228 96 Q244 89 258 96" fill="none" stroke="#f5f3ea" stroke-width="2"/>
      <!-- Signature yellow facial wattle -->
      <polygon points="256,98 265,103 257,114 251,106" fill="#d9ad19"/>
      <polygon points="259,99 282,102 259,106" fill="#232220"/>
      <circle cx="248" cy="99" r="3" fill="#e5c845"/>
      <circle cx="248" cy="99" r="1.4" fill="#111"/>
    `),

    "purple-sunbird": plateFrameSvg("10", "#f4f6f8", "#e4e9ee", "#3d336e", `
      <!-- Flowering neem/hibiscus twig -->
      <path d="M78 214 Q170 184 316 146" fill="none" stroke="#6c5d49" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M262 156 Q292 128 310 150 Q286 168 262 156 Z" fill="#b74b41" fill-opacity="0.72"/>
      <circle cx="294" cy="148" r="5" fill="#e8c35f"/>
      <path d="M138 196 Q116 172 96 184 Q118 202 138 196 Z" fill="#4f7b52" fill-opacity="0.65"/>
      <!-- Legs -->
      <line x1="184" y1="168" x2="180" y2="188" stroke="#222226" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="196" y1="166" x2="196" y2="185" stroke="#222226" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Tail -->
      <polygon points="148,162 104,174 108,182 154,170" fill="#1e1b35"/>
      <!-- Iridescent purple-blue body -->
      <ellipse cx="188" cy="146" rx="40" ry="26" transform="rotate(-18 188 146)" fill="#2b2656"/>
      <path d="M160 150 Q186 116 216 124 Q206 148 168 158 Z" fill="#3f3a7d"/>
      <!-- Subtle yellow pectoral tuft hint -->
      <path d="M196 138 Q208 136 214 146 Q204 148 196 142 Z" fill="#d9a628" fill-opacity="0.88"/>
      <!-- Head & curved nectar bill -->
      <circle cx="218" cy="116" r="18" fill="#231e47"/>
      <path d="M234 114 Q264 118 278 134 Q260 124 234 122 Z" fill="#18181b"/>
      <circle cx="223" cy="113" r="2.8" fill="#0d0d10"/>
      <circle cx="224" cy="112" r="0.9" fill="#ffffff"/>
    `),

    "red-vented-bulbul": plateFrameSvg("11", "#f6f5f2", "#e8e6e0", "#b22d2d", `
      <!-- Courtyard twig -->
      <path d="M78 212 Q188 194 316 210" fill="none" stroke="#665845" stroke-width="4" stroke-linecap="round"/>
      <path d="M118 206 Q98 182 86 196 Q104 210 118 206 Z" fill="#5e8050" fill-opacity="0.62"/>
      <!-- Legs -->
      <line x1="196" y1="176" x2="192" y2="202" stroke="#292624" stroke-width="3" stroke-linecap="round"/>
      <line x1="210" y1="176" x2="212" y2="202" stroke="#292624" stroke-width="3" stroke-linecap="round"/>
      <!-- Long tail with crisp white tip -->
      <polygon points="154,160 88,184 94,196 164,172" fill="#2b2623"/>
      <polygon points="88,184 100,180 105,192 94,196" fill="#f3f4ef"/>
      <!-- Signature crimson vent & white rump -->
      <ellipse cx="164" cy="166" rx="16" ry="11" fill="#c0322b"/>
      <ellipse cx="168" cy="144" rx="16" ry="10" fill="#eef0eb"/>
      <!-- Scalloped sooty brown body -->
      <ellipse cx="200" cy="148" rx="44" ry="29" transform="rotate(-14 200 148)" fill="#6a5c50"/>
      <path d="M172 152 Q196 122 228 132 Q218 158 178 164 Z" fill="#4e433a"/>
      <path d="M188 150 Q198 144 208 150 M202 140 Q212 134 222 140" fill="none" stroke="#c8beb1" stroke-width="1.4" stroke-opacity="0.7"/>
      <!-- Black crested head -->
      <path d="M214 114 Q224 88 242 92 Q256 98 250 122 Q232 132 214 114 Z" fill="#1d1b19"/>
      <path d="M222 96 L228 82 L236 93 Z" fill="#1d1b19"/>
      <polygon points="248,105 274,110 248,116" fill="#171615"/>
      <circle cx="238" cy="107" r="3" fill="#0f0f0f"/>
      <circle cx="239" cy="106" r="1" fill="#ffffff"/>
    `),

    "coppersmith-barbet": plateFrameSvg("12", "#f5f8f2", "#e3ece0", "#b8352c", `
      <!-- Banyan/fig branch -->
      <path d="M72 224 Q192 198 320 218" fill="none" stroke="#6f614d" stroke-width="5.5" stroke-linecap="round"/>
      <circle cx="136" cy="206" r="8" fill="#a85643" fill-opacity="0.72"/>
      <circle cx="274" cy="208" r="7" fill="#a85643" fill-opacity="0.65"/>
      <path d="M286 210 Q312 184 328 200 Q306 216 286 210 Z" fill="#4f7c4a" fill-opacity="0.68"/>
      <!-- Reddish feet -->
      <line x1="194" y1="184" x2="190" y2="208" stroke="#be6254" stroke-width="3.6" stroke-linecap="round"/>
      <line x1="210" y1="184" x2="214" y2="208" stroke="#be6254" stroke-width="3.6" stroke-linecap="round"/>
      <!-- Plump leaf-green body -->
      <ellipse cx="204" cy="150" rx="46" ry="38" fill="#c7d5aa"/>
      <!-- Green streaks on breast -->
      <path d="M188 158 L184 180 M202 160 L200 184 M218 158 L218 180" stroke="#4f7f45" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Leaf-green wings & back -->
      <path d="M150 156 Q170 108 228 118 Q228 156 172 174 Z" fill="#417a3f"/>
      <path d="M148 156 L124 152 L128 164 L156 168 Z" fill="#326130"/>
      <!-- Yellow cheek/throat framing crimson patch -->
      <circle cx="232" cy="116" r="24" fill="#d9c644"/>
      <path d="M214 106 Q236 86 254 108 Q242 104 214 106 Z" fill="#1e2721"/>
      <!-- Crimson forehead & breast bib -->
      <path d="M226 94 Q244 86 254 102 Q240 104 226 94 Z" fill="#bf3128"/>
      <path d="M216 130 Q232 148 244 128 Q232 126 216 130 Z" fill="#bf3128"/>
      <!-- Stout barbet bill & eye -->
      <polygon points="252,107 282,115 252,122" fill="#232422"/>
      <circle cx="238" cy="112" r="3.4" fill="#101210"/>
      <circle cx="239" cy="111" r="1.1" fill="#ffffff"/>
    `)
  };

  /* ========================================================================
     12 Documented Species of Telangana (3 per major habitat)
     1 = Peak / Common, 2 = Resident All Year, 0 = Absent / Rare, 0.5 = Occasional
     ======================================================================== */
  const SPECIES = [
    {
      id: "indian-roller",
      plate: "01",
      name: "Indian Roller",
      scientific: "Coracias benghalensis",
      telugu: "Pala Pitta",
      family: "Coraciidae",
      habitat: "scrub",
      habitatLabel: "Scrub & Grassland",
      status: "Resident",
      statusKind: "resident",
      iucn: "Least Concern",
      lengthCm: 32,
      sizeNote: "30–34 cm · Crow-like perch posture",
      stateBird: true,
      image: "images/indian-roller.jpg",
      imageAlt: "Indian Roller perched on an acacia branch in misty morning light over Telangana grassland",
      excerpt: "State Bird of Telangana. Quietly brown at rest, then flashes electric cerulean and cobalt wings in undulating display flights.",
      description: "Revered across Telangana as the Pala Pitta and traditionally spotted during Dasara, the Indian Roller patrols open farmland, electric wires, and granite-dotted scrubland from a single vantage perch before dropping onto beetles and grasshoppers.",
      fieldMarks: "Pale turquoise crown, warm rufous-brown breast streaked pale on the throat, and broad electric-blue bands across both wings and tail visible immediately on take-off.",
      call: "Harsh, grating 'rak-ak-ak' cackles given sharply during looping courtship flights.",
      diet: "Grasshoppers, beetles, crickets, small lizards, and frogs.",
      sites: "KBR periphery, Shameerpet scrub, Ananthagiri edges, farmland around Kundapally",
      months: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]
    },
    {
      id: "painted-stork",
      plate: "02",
      name: "Painted Stork",
      scientific: "Mycteria leucocephala",
      telugu: "Rangula Konga",
      family: "Ciconiidae",
      habitat: "wetlands",
      habitatLabel: "Wetlands",
      status: "Winter & Local Breeder",
      statusKind: "migrant",
      iucn: "Near Threatened",
      lengthCm: 98,
      sizeNote: "93–102 cm · Large wading stork",
      stateBird: false,
      image: "images/painted-stork.jpg",
      imageAlt: "Painted Stork wading calmly in shallow freshwater marsh reeds with water reflection",
      excerpt: "Wades slowly through shallow cheruvu shallows sweeping a slightly open yellow bill side to side for fish.",
      description: "One of the most unmistakable waterbirds at Telangana's historic lakes and irrigation tanks. Painted Storks roost in noisy colonial groups in waterside trees and forage methodically in muddy reed margins during cooler morning hours.",
      fieldMarks: "Bare orange-yellow face, decurved yellow bill, white body with fine black-barred wings, black chest band, and delicate rose-pink feathers near the tail.",
      call: "Mostly silent away from nests; clatters bills and gives soft moaning grunts in breeding colonies.",
      diet: "Small fish, frogs, freshwater crustaceans, and large aquatic insects.",
      sites: "Ameenpur Lake, Manjeera Sanctuary, Pocharam Lake, Osman Sagar reedbeds",
      months: [1, 1, 1, 0.5, 0, 0, 0.5, 0.5, 1, 1, 1, 1]
    },
    {
      id: "spot-billed-pelican",
      plate: "03",
      name: "Spot-billed Pelican",
      scientific: "Pelecanus philippensis",
      telugu: "Chukka Mukku Guda",
      family: "Pelecanidae",
      habitat: "wetlands",
      habitatLabel: "Wetlands",
      status: "Winter Visitor",
      statusKind: "migrant",
      iucn: "Near Threatened",
      lengthCm: 140,
      sizeNote: "125–152 cm · Broad soaring waterbird",
      stateBird: false,
      image: "images/spot-billed-pelican.jpg",
      imageAlt: "Spot-billed Pelican resting on calm dawn freshwater lake in Telangana",
      excerpt: "Glides serenely across deep open tanks and scoops schooling fish cooperatively in crescent-shaped flocks.",
      description: "Historically abundant across Deccan water tanks, the Spot-billed Pelican now relies heavily on protected reservoirs and clean community lakes in Telangana. Watch for their slow, buoyant flocks rising on midday thermals.",
      fieldMarks: "Pale grey-white plumage, shaggy tuft on the nape, and a long pinkish-buff bill pouch lined with distinct dark spots along the upper ridge.",
      call: "Very quiet at sea and lakes; occasional low croaks at roosting islands.",
      diet: "Mainly fish gathered near the water surface using its elastic throat pouch.",
      sites: "Osman Sagar, Himayat Sagar, Manjeera Dam, Ameenpur Lake",
      months: [1, 1, 1, 0.5, 0, 0, 0, 0.5, 0.5, 1, 1, 1]
    },
    {
      id: "common-kingfisher",
      plate: "04",
      name: "Common Kingfisher",
      scientific: "Alcedo atthis",
      telugu: "Chinna Neela Pitta",
      family: "Alcedinidae",
      habitat: "wetlands",
      habitatLabel: "Wetlands",
      status: "Resident",
      statusKind: "resident",
      iucn: "Least Concern",
      lengthCm: 17,
      sizeNote: "16–18 cm · Compact jewel-like diver",
      stateBird: false,
      image: "images/common-kingfisher.jpg",
      imageAlt: "Common Kingfisher perched on a twig just above still slate-green wetland water",
      excerpt: "Darts low like a bright turquoise spark across quiet ponds, bobbing its head before plunging cleanly for minnows.",
      description: "Smaller than a sparrow in body yet fearless over water, the Common Kingfisher watches patiently from reeds, low stones, or overhanging twigs along canals and village tanks, plunging beak-first to snatch tiny fish.",
      fieldMarks: "Electric blue-green back strip, bright orange-rufous underparts and ear patch, white throat and neck flash, and a sharp straight dagger bill.",
      call: "High, piercing, rapid 'chee-chee-chee' whistle given straight in fast low flight.",
      diet: "Tiny fish, tadpoles, aquatic beetles, and dragonfly larvae.",
      sites: "Ameenpur edges, botanical park ponds, Pocharam canals, irrigation tanks",
      months: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]
    },
    {
      id: "indian-pitta",
      plate: "05",
      name: "Indian Pitta",
      scientific: "Pitta brachyura",
      telugu: "Navaranga Pitta",
      family: "Pittidae",
      habitat: "forest",
      habitatLabel: "Forest",
      status: "Monsoon Visitor",
      statusKind: "migrant",
      iucn: "Least Concern",
      lengthCm: 19,
      sizeNote: "18–20 cm · Round ground-dwelling songbird",
      stateBird: false,
      image: null,
      imageAlt: "Field-guide illustration of Indian Pitta showing emerald wings, turquoise patch and crimson vent",
      excerpt: "Called the nine-coloured bird, it arrives with early monsoon showers and calls loudly from shaded leaf litter.",
      description: "Shy and wonderfully patterned, the Indian Pitta spends most of its time hopping briskly through damp leaf litter under dense canopy cover. Often heard long before it is seen at dawn and dusk.",
      fieldMarks: "Nine-hue plumage featuring emerald back, turquoise shoulder patch, black eye mask, buff belly, and striking crimson patch under a stubby blue-tipped tail.",
      call: "Loud, clear two-note whistle 'whee-tew' repeated rhythmically, earning its 'six o'clock bird' nickname.",
      diet: "Ants, earthworms, beetles, snails, and forest-floor grubs.",
      sites: "Kawal Tiger Reserve, Ananthagiri Hills, Amrabad forest, KBR dense patches",
      months: [0, 0, 0, 0.5, 1, 1, 1, 1, 1, 0.5, 0, 0]
    },
    {
      id: "white-bellied-drongo",
      plate: "06",
      name: "White-bellied Drongo",
      scientific: "Dicrurus caerulescens",
      telugu: "Pasarika Pitta",
      family: "Dicruridae",
      habitat: "forest",
      habitatLabel: "Forest",
      status: "Resident",
      statusKind: "resident",
      iucn: "Least Concern",
      lengthCm: 24,
      sizeNote: "24 cm · Slender acrobatic aerial hunter",
      stateBird: false,
      image: null,
      imageAlt: "Field-guide illustration of White-bellied Drongo with slate back, white belly and forked tail",
      excerpt: "Perches upright on bare woodland branches and sallies out gracefully to snap flying insects in mid-air.",
      description: "A crisp woodland relative of the Black Drongo, readily separated by its clean white underside. Frequently joins mixed foraging flocks moving through dry deciduous trees across Telangana.",
      fieldMarks: "Glossy dark slate-indigo upperparts and breast cleanly cut off against a crisp white belly, deep forked tail, and dark crimson eye.",
      call: "Musical series of rolling whistles mixed with convincing mimicry of other forest birds.",
      diet: "Flying termites, moths, beetles, wasps, and occasional nectar.",
      sites: "Kawal woodland, Ananthagiri slopes, Nehru Zoo Park groves, KBR National Park",
      months: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]
    },
    {
      id: "paradise-flycatcher",
      plate: "07",
      name: "Indian Paradise Flycatcher",
      scientific: "Terpsiphone paradisi",
      telugu: "Toka Pitta",
      family: "Monarchidae",
      habitat: "forest",
      habitatLabel: "Forest",
      status: "Resident & Local Migrant",
      statusKind: "migrant",
      iucn: "Least Concern",
      lengthCm: 35,
      sizeNote: "19–22 cm body · Ribbons reach 35+ cm",
      stateBird: false,
      image: "images/paradise-flycatcher.jpg",
      imageAlt: "White morph male Indian Paradise Flycatcher with long ribbon tail perched in leafy Deccan woodland",
      excerpt: "Male birds trail silky white or rufous twin ribbons twice their body length as they weave between shady tree trunks.",
      description: "Spotting a white-morph male Paradise Flycatcher drifting quietly across dappled green forest shade is a highlight for student birders. Females and young males wear warm cinnamon-rufous backs with shorter tails.",
      fieldMarks: "Glossy black head topped by a pointed crest, crisp white body (white morph) or rich chestnut back (rufous morph), and extremely long fluttering central tail streamers.",
      call: "Sharp nasal 'twee' and harsh 'zweet' scolding notes near shaded streams.",
      diet: "Flies, mosquitoes, midges, moths, and delicate winged insects caught on the wing.",
      sites: "KBR National Park, Ananthagiri Hills, Pocharam forest edge, Amrabad",
      months: [1, 1, 1, 1, 1, 0.5, 0.5, 0.5, 1, 1, 1, 1]
    },
    {
      id: "indian-peafowl",
      plate: "08",
      name: "Indian Peafowl",
      scientific: "Pavo cristatus",
      telugu: "Nemali",
      family: "Phasianidae",
      habitat: "scrub",
      habitatLabel: "Scrub & Grassland",
      status: "Resident",
      statusKind: "resident",
      iucn: "Least Concern",
      lengthCm: 110,
      sizeNote: "100–115 cm body · Male train up to 230 cm",
      stateBird: false,
      image: "images/indian-peafowl.jpg",
      imageAlt: "Indian Peafowl peacock standing near grey Telangana granite boulders and scrub grass",
      excerpt: "National Bird of India. Strides confidently over rocky Deccan boulder fields and rings out bugle calls before rain.",
      description: "Thriving across Telangana's stony scrub edges, village commons, and wooded campuses, the Indian Peafowl forages in loose groups on the ground by day and flies heavily into tall roosting trees at sunset.",
      fieldMarks: "Iridescent sapphire-blue neck, fan-shaped blue head crest, and long bronze-green train dotted with iridescent eye-spots in adult males; peahens are softer brown with green necks.",
      call: "Loud, carrying trumpet-like 'may-awe' calls heard across valleys at dawn and before monsoon storms.",
      diet: "Seeds, fallen berries, grain, insects, snails, and small snakes.",
      sites: "KBR National Park, University of Hyderabad campus, Ananthagiri, rocky hills across Telangana",
      months: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]
    },
    {
      id: "yellow-wattled-lapwing",
      plate: "09",
      name: "Yellow-wattled Lapwing",
      scientific: "Vanellus malabaricus",
      telugu: "Tittuva",
      family: "Charadriidae",
      habitat: "scrub",
      habitatLabel: "Scrub & Grassland",
      status: "Resident",
      statusKind: "resident",
      iucn: "Least Concern",
      lengthCm: 27,
      sizeNote: "26–28 cm · Upright dry-ground plover",
      stateBird: false,
      image: null,
      imageAlt: "Field-guide illustration of Yellow-wattled Lapwing with black cap, yellow facial wattle and long legs",
      excerpt: "Favours dry open stony fields over mudflats, camouflaging speckled eggs directly among sun-warmed pebbles.",
      description: "Unlike the louder Red-wattled Lapwing of wet banks, the Yellow-wattled Lapwing belongs squarely to Telangana's dry Deccan plateau grasslands and fallow agricultural fields. It freezes motionless when disturbed.",
      fieldMarks: "Warm sandy-brown back, clean black cap separated by a thin white halo, unmistakable bright yellow facial flaps (wattles), and long pale yellow legs.",
      call: "Clear, sharp rising-falling 'ti-ee-eee' whistle sounding gentler than its Red-wattled cousin.",
      diet: "Ground beetles, grasshoppers, ants, and tiny dry-ground invertebrates.",
      sites: "Kundapally open fields, Outer Ring Road grasslands, dry edges of Himayat Sagar",
      months: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]
    },
    {
      id: "purple-sunbird",
      plate: "10",
      name: "Purple Sunbird",
      scientific: "Cinnyris asiaticus",
      telugu: "Tene Pitta",
      family: "Nectariniidae",
      habitat: "urban",
      habitatLabel: "Urban & Gardens",
      status: "Resident",
      statusKind: "resident",
      iucn: "Least Concern",
      lengthCm: 10,
      sizeNote: "10–11 cm · Tiny hovering nectar sipper",
      stateBird: false,
      image: null,
      imageAlt: "Field-guide illustration of Purple Sunbird perched near a red flower with slender curved bill",
      excerpt: "Hovers momentarily before hibiscus and bougainvillea blossoms, probing deep nectar tubes with a curved bill.",
      description: "One of the easiest garden birds to watch right outside classroom windows. Males shine dark iridescent violet-blue in breeding plumage, while females and non-breeding males wear calm olive-yellow coats.",
      fieldMarks: "Minute body size, slender downward-curved black bill, dark violet-blue sheen (black in shade) on breeding males; females are plain yellow below and olive-grey above.",
      call: "Energetic jingling 'chweet-chweet' phrases and soft rapid metallic chirps.",
      diet: "Flower nectar supplemented with spiders and tiny soft-bodied insects.",
      sites: "School gardens, parks, balcony planters, residential avenues across Telangana",
      months: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]
    },
    {
      id: "red-vented-bulbul",
      plate: "11",
      name: "Red-vented Bulbul",
      scientific: "Pycnonotus cafer",
      telugu: "Pigli Pitta",
      family: "Pycnonotidae",
      habitat: "urban",
      habitatLabel: "Urban & Gardens",
      status: "Resident",
      statusKind: "resident",
      iucn: "Least Concern",
      lengthCm: 20,
      sizeNote: "20 cm · Lively crested garden songbird",
      stateBird: false,
      image: null,
      imageAlt: "Field-guide illustration of Red-vented Bulbul showing dark crest, white rump and crimson vent",
      excerpt: "A cheerful daily neighbour across schoolyards and hedges, easily recognised by its bright crimson patch beneath the tail.",
      description: "Sociable, vocal, and alert, the Red-vented Bulbul travels in pairs or lively family parties searching hedges for ripe berries, figs, and insects. Watch the crisp white patch above its tail flash as it glides to another tree.",
      fieldMarks: "Dark slightly crested black head, brown body patterned with pale scales, bright white rump visible in flight, white-tipped dark tail, and bright red undertail patch.",
      call: "Cheerful bubbling whistles and quick 'be-care-ful' alarm calls when cats or kites approach.",
      diet: "Berries, figs, flower petals, beetles, caterpillars, and ants.",
      sites: "CMR School surroundings, Kundapally gardens, city parks, orchards statewide",
      months: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]
    },
    {
      id: "coppersmith-barbet",
      plate: "12",
      name: "Coppersmith Barbet",
      scientific: "Psilopogon haemacephalus",
      telugu: "Tukurupitta",
      family: "Megalaimidae",
      habitat: "urban",
      habitatLabel: "Urban & Gardens",
      status: "Resident",
      statusKind: "resident",
      iucn: "Least Concern",
      lengthCm: 17,
      sizeNote: "17 cm · Plump leaf-green canopy caller",
      stateBird: false,
      image: null,
      imageAlt: "Field-guide illustration of Coppersmith Barbet with crimson forehead, yellow face rings and stout bill",
      excerpt: "Sounds like a tiny distant hammer tapping copper metal—'tuk-tuk-tuk'—echoing steadily from tall avenue banyans.",
      description: "Master of tree-canopy camouflage despite bold head colours, the Coppersmith Barbet carves tidy circular nest holes inside soft dead branches of neem, gulmohar, and fig trees across towns and villages.",
      fieldMarks: "Chunky leaf-green body streaked green below, crimson forehead and breast bib, vivid yellow face rings around dark eyes, stout bill, and short stubby tail.",
      call: "Hypnotic metallic 'tuk... tuk... tuk...' repeated steadily for minutes on end in warm sun.",
      diet: "Banyan and peepal figs, berries, small fruits, and occasional winged termites.",
      sites: "Avenue banyans, public parks, campuses, village peepal trees across Telangana",
      months: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]
    }
  ];

  const HABITAT_LABELS = {
    all: "All Habitats",
    wetlands: "Wetlands",
    forest: "Forest",
    scrub: "Scrub & Grassland",
    urban: "Urban & Gardens"
  };

  /* ========================================================================
     Storage Helpers (Safe localStorage access for offline static sites)
     ======================================================================== */
  function readJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      /* Storage unavailable (private mode); silently continue in memory */
    }
  }

  let sightings = new Set(readJson(STORAGE_SIGHTINGS, []));
  let fieldNotes = readJson(STORAGE_NOTES, {});

  function saveSightings() {
    writeJson(STORAGE_SIGHTINGS, Array.from(sightings));
  }

  function saveNotes() {
    writeJson(STORAGE_NOTES, fieldNotes);
  }

  /* ========================================================================
     UI Helpers
     ======================================================================== */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById("site-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "site-toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-open");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove("is-open");
    }, 2400);
  }

  function renderPlateMedia(bird) {
    if (bird.image) {
      return `
        <div class="plate-frame">
          <span class="plate-tick plate-tick--tl" aria-hidden="true"></span>
          <span class="plate-tick plate-tick--br" aria-hidden="true"></span>
          <img src="${escapeHtml(bird.image)}" alt="${escapeHtml(bird.imageAlt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
        </div>
      `;
    }
    const svg = SVG_PLATES[bird.id] || "";
    return `
      <div class="plate-frame plate-frame--svg">
        <span class="plate-tick plate-tick--tl" aria-hidden="true"></span>
        <span class="plate-tick plate-tick--br" aria-hidden="true"></span>
        ${svg}
      </div>
    `;
  }

  function renderSeasonStrip(months) {
    const cells = months.map(function (val, idx) {
      let cls = "";
      let desc = "Rare or absent";
      if (val === 2) { cls = "is-resident"; desc = "Resident all year"; }
      else if (val === 1) { cls = "is-peak"; desc = "Common / peak season"; }
      else if (val === 0.5) { cls = "is-occasional"; desc = "Occasional / passage"; }
      return `
        <div class="season-cell" title="${MONTHS[idx]}: ${desc}">
          <span class="season-bar ${cls}" aria-hidden="true"></span>
          <span class="season-month">${MONTHS[idx]}</span>
        </div>
      `;
    }).join("");

    return `
      <div class="season-strip" role="img" aria-label="Monthly sighting likelihood across January to December">
        ${cells}
      </div>
      <div class="season-legend">
        <span class="legend-item"><span class="legend-swatch" style="background:var(--olive)"></span>Resident</span>
        <span class="legend-item"><span class="legend-swatch" style="background:var(--azure)"></span>Peak visitor</span>
        <span class="legend-item"><span class="legend-swatch" style="background:var(--azure-line)"></span>Occasional</span>
      </div>
    `;
  }

  function statusClass(bird) {
    if (bird.iucn === "Near Threatened") return "status-concern";
    return bird.statusKind === "resident" ? "status-resident" : "status-migrant";
  }

  function renderSpeciesCard(bird) {
    const seen = sightings.has(bird.id);
    const metaRight = bird.stateBird ? "State Bird" : bird.iucn;
    const statusText = bird.status;
    return `
      <article class="species-card is-visible" data-species-id="${escapeHtml(bird.id)}" data-habitat="${escapeHtml(bird.habitat)}">
        ${renderPlateMedia(bird)}
        <div class="species-body">
          <div class="species-kicker">
            <span class="tabular">Plate ${escapeHtml(bird.plate)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(bird.habitatLabel)}</span>
            <span style="margin-left:auto" class="${bird.iucn === "Near Threatened" ? "status-concern" : ""}">${escapeHtml(metaRight)}</span>
          </div>
          <h3 class="species-title">
            <button type="button" data-open-plate="${escapeHtml(bird.id)}">${escapeHtml(bird.name)}</button>
          </h3>
          <p class="species-binomial">
            <span class="binomial">${escapeHtml(bird.scientific)}</span>
            <span class="meta-sep"> · </span>
            <span>${escapeHtml(bird.telugu)}</span>
          </p>
          <p class="species-excerpt">${escapeHtml(bird.excerpt)}</p>
          <div class="meta-line">
            <span class="status-label ${statusClass(bird)}">${escapeHtml(statusText)}</span>
            <span class="meta-sep">·</span>
            <span class="tabular">${escapeHtml(bird.lengthCm)} cm</span>
          </div>
          <div class="species-actions">
            <button type="button" class="text-link" style="background:none;border:0;padding:0;cursor:pointer;" data-open-plate="${escapeHtml(bird.id)}">
              View plate <span aria-hidden="true">&rarr;</span>
            </button>
            <button type="button" class="sighting-btn ${seen ? "is-observed" : ""}" data-toggle-seen="${escapeHtml(bird.id)}" aria-pressed="${seen}">
              <span aria-hidden="true">${seen ? "✓" : "+"}</span>
              <span>${seen ? "Observed" : "Mark seen"}</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  /* ========================================================================
     Global Mobile Menu Toggle
     ======================================================================== */
  function initNavigation() {
    const toggle = document.getElementById("menu-toggle");
    const mobileNav = document.getElementById("mobile-nav");
    if (!toggle || !mobileNav) return;

    toggle.addEventListener("click", function () {
      const open = mobileNav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileNav.classList.contains("is-open")) {
        mobileNav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ========================================================================
     Global Accessible Species Plate Modal (shared across Home & Species)
     ======================================================================== */
  let activeModalIndex = -1;
  let lastFocusedTrigger = null;

  function ensureModal() {
    let backdrop = document.getElementById("plate-modal");
    if (backdrop) return backdrop;

    backdrop = document.createElement("div");
    backdrop.id = "plate-modal";
    backdrop.className = "modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "modal-bird-title");
    backdrop.innerHTML = `
      <div class="modal-dialog" tabindex="-1">
        <div class="modal-topbar">
          <div class="meta-line">
            <span id="modal-plate-no" class="tabular"></span>
            <span class="meta-sep">·</span>
            <span id="modal-habitat"></span>
          </div>
          <div class="modal-nav-group">
            <button type="button" class="icon-btn" id="modal-prev" aria-label="Previous species plate">&larr;</button>
            <button type="button" class="icon-btn" id="modal-next" aria-label="Next species plate">&rarr;</button>
            <button type="button" class="icon-btn" id="modal-close" aria-label="Close species plate">&times;</button>
          </div>
        </div>
        <div class="modal-content" id="modal-body"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeModal();
    });

    backdrop.querySelector("#modal-close").addEventListener("click", closeModal);
    backdrop.querySelector("#modal-prev").addEventListener("click", function () { stepModal(-1); });
    backdrop.querySelector("#modal-next").addEventListener("click", function () { stepModal(1); });

    document.addEventListener("keydown", function (e) {
      if (!backdrop.classList.contains("is-open")) return;
      if (e.key === "Escape") closeModal();
      else if (e.key === "ArrowLeft" && document.activeElement.tagName !== "TEXTAREA") stepModal(-1);
      else if (e.key === "ArrowRight" && document.activeElement.tagName !== "TEXTAREA") stepModal(1);
    });

    return backdrop;
  }

  function renderModalContent(bird) {
    const backdrop = ensureModal();
    const seen = sightings.has(bird.id);
    const note = fieldNotes[bird.id] || "";
    const pct = Math.max(7, Math.min(100, Math.round((bird.lengthCm / 150) * 100)));

    backdrop.querySelector("#modal-plate-no").textContent = "Plate " + bird.plate;
    backdrop.querySelector("#modal-habitat").textContent = bird.habitatLabel;

    backdrop.querySelector("#modal-body").innerHTML = `
      <div class="modal-media-col">
        <div class="modal-plate-box">
          ${renderPlateMedia(bird)}
        </div>
        <div>
          <p class="eyebrow" style="margin-bottom:0.25rem">Seasonal Presence in Telangana</p>
          ${renderSeasonStrip(bird.months)}
        </div>
        <div class="size-scale">
          <p class="eyebrow" style="margin-bottom:0.25rem">Approximate Body Length</p>
          <div class="size-track" aria-hidden="true">
            <div class="size-fill" style="width:${pct}%"></div>
          </div>
          <div class="size-labels tabular">
            <span>${escapeHtml(bird.sizeNote)}</span>
            <span>Scale: 0–150 cm</span>
          </div>
        </div>
      </div>
      <div class="modal-info-col">
        <div>
          <div class="meta-line">
            <span class="status-label ${statusClass(bird)}">${escapeHtml(bird.status)}</span>
            <span class="meta-sep">·</span>
            <span>IUCN: ${escapeHtml(bird.iucn)}</span>
            ${bird.stateBird ? '<span class="meta-sep">·</span><span style="color:var(--azure);font-weight:600">State Bird of Telangana</span>' : ""}
          </div>
          <h2 id="modal-bird-title" class="modal-title">${escapeHtml(bird.name)}</h2>
          <p class="species-binomial" style="margin-top:0.2rem">
            <span class="binomial">${escapeHtml(bird.scientific)}</span>
            <span class="meta-sep"> · </span>
            <span>Telugu: ${escapeHtml(bird.telugu)}</span>
            <span class="meta-sep"> · </span>
            <span>${escapeHtml(bird.family)}</span>
          </p>
        </div>

        <p class="modal-desc">${escapeHtml(bird.description)}</p>

        <dl class="modal-dl">
          <div class="modal-dl-row">
            <dt>Key marks</dt>
            <dd>${escapeHtml(bird.fieldMarks)}</dd>
          </div>
          <div class="modal-dl-row">
            <dt>Voice &amp; call</dt>
            <dd>${escapeHtml(bird.call)}</dd>
          </div>
          <div class="modal-dl-row">
            <dt>Diet</dt>
            <dd>${escapeHtml(bird.diet)}</dd>
          </div>
          <div class="modal-dl-row">
            <dt>Where to look</dt>
            <dd>${escapeHtml(bird.sites)}</dd>
          </div>
        </dl>

        <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <button type="button" class="btn ${seen ? "btn-secondary" : "btn-primary"}" id="modal-seen-btn" aria-pressed="${seen}">
            <span aria-hidden="true">${seen ? "✓" : "+"}</span>
            <span>${seen ? "Observed in notebook" : "Mark as observed"}</span>
          </button>
          <a href="quiz.html" class="text-link">Practice in field quiz <span aria-hidden="true">&rarr;</span></a>
        </div>

        <div class="note-box">
          <label for="modal-note-input">Personal field note (saved in your browser)</label>
          <textarea id="modal-note-input" class="note-textarea" placeholder="Example: Spotted near Ameenpur west bund at 6:45 AM...">${escapeHtml(note)}</textarea>
          <p id="modal-note-status" class="note-status" aria-live="polite"></p>
        </div>
      </div>
    `;

    backdrop.querySelector("#modal-seen-btn").addEventListener("click", function () {
      toggleSighting(bird.id);
      renderModalContent(bird);
    });

    const noteInput = backdrop.querySelector("#modal-note-input");
    const noteStatus = backdrop.querySelector("#modal-note-status");
    let noteTimer = null;
    noteInput.addEventListener("input", function () {
      fieldNotes[bird.id] = noteInput.value;
      saveNotes();
      if (noteTimer) window.clearTimeout(noteTimer);
      noteStatus.textContent = "Saved locally";
      noteTimer = window.setTimeout(function () { noteStatus.textContent = ""; }, 1800);
    });
  }

  function openModal(birdId, triggerEl) {
    const idx = SPECIES.findIndex(function (s) { return s.id === birdId; });
    if (idx === -1) return;
    activeModalIndex = idx;
    lastFocusedTrigger = triggerEl || document.activeElement;
    const backdrop = ensureModal();
    renderModalContent(SPECIES[idx]);
    backdrop.classList.add("is-open");
    document.body.style.overflow = "hidden";
    backdrop.querySelector("#modal-close").focus();
  }

  function stepModal(delta) {
    if (activeModalIndex === -1) return;
    activeModalIndex = (activeModalIndex + delta + SPECIES.length) % SPECIES.length;
    renderModalContent(SPECIES[activeModalIndex]);
  }

  function closeModal() {
    const backdrop = document.getElementById("plate-modal");
    if (!backdrop) return;
    backdrop.classList.remove("is-open");
    document.body.style.overflow = "";
    activeModalIndex = -1;
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  function toggleSighting(birdId) {
    const bird = SPECIES.find(function (s) { return s.id === birdId; });
    if (!bird) return;
    if (sightings.has(birdId)) {
      sightings.delete(birdId);
      showToast("Removed " + bird.name + " from your sighting notebook.");
    } else {
      sightings.add(birdId);
      showToast("Marked " + bird.name + " as observed.");
    }
    saveSightings();
    syncSightingUI();
  }

  function syncSightingUI() {
    document.querySelectorAll("[data-toggle-seen]").forEach(function (btn) {
      const id = btn.getAttribute("data-toggle-seen");
      const seen = sightings.has(id);
      btn.classList.toggle("is-observed", seen);
      btn.setAttribute("aria-pressed", String(seen));
      btn.innerHTML = `<span aria-hidden="true">${seen ? "✓" : "+"}</span><span>${seen ? "Observed" : "Mark seen"}</span>`;
    });

    const homeCount = document.getElementById("home-observed-count");
    if (homeCount) homeCount.textContent = sightings.size + " / " + SPECIES.length;

    const notebookCount = document.getElementById("notebook-observed-count");
    if (notebookCount) notebookCount.textContent = sightings.size + " of " + SPECIES.length;
  }

  /* Bind clicks across cards anywhere on page */
  function bindCardDelegation() {
    document.addEventListener("click", function (e) {
      const openBtn = e.target.closest("[data-open-plate]");
      if (openBtn) {
        e.preventDefault();
        openModal(openBtn.getAttribute("data-open-plate"), openBtn);
        return;
      }
      const seenBtn = e.target.closest("[data-toggle-seen]");
      if (seenBtn) {
        e.preventDefault();
        toggleSighting(seenBtn.getAttribute("data-toggle-seen"));
      }
    });
  }

  /* ========================================================================
     HOME PAGE INITIALIZER
     ======================================================================== */
  function initHomePage() {
    const previewContainer = document.getElementById("home-featured-grid");
    if (!previewContainer) return;

    const featuredIds = ["painted-stork", "paradise-flycatcher", "common-kingfisher"];
    const featured = featuredIds
      .map(function (id) { return SPECIES.find(function (s) { return s.id === id; }); })
      .filter(Boolean);

    previewContainer.innerHTML = featured.map(renderSpeciesCard).join("");

    const seasonHolder = document.getElementById("state-bird-season");
    if (seasonHolder) {
      const roller = SPECIES.find(function (s) { return s.id === "indian-roller"; });
      if (roller) seasonHolder.innerHTML = renderSeasonStrip(roller.months);
    }

    syncSightingUI();
  }

  /* ========================================================================
     SPECIES CATALOGUE PAGE INITIALIZER (Habitat Filters, Search, Sort, Export)
     ======================================================================== */
  function initSpeciesPage() {
    const grid = document.getElementById("species-grid");
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    const initialHabitat = params.get("habitat");
    let state = {
      habitat: HABITAT_LABELS[initialHabitat] ? initialHabitat : "all",
      query: "",
      sort: "plate",
      observedOnly: false
    };

    const searchInput = document.getElementById("species-search");
    const sortSelect = document.getElementById("species-sort");
    const observedToggle = document.getElementById("observed-filter-btn");
    const resultSummary = document.getElementById("results-summary");
    const exportBtn = document.getElementById("export-notes-btn");
    const resetInlineBtn = document.getElementById("reset-filters-btn");
    const tabButtons = Array.from(document.querySelectorAll("[data-habitat-filter]"));

    /* Populate counts inside habitat filter buttons */
    tabButtons.forEach(function (btn) {
      const key = btn.getAttribute("data-habitat-filter");
      const count = key === "all"
        ? SPECIES.length
        : SPECIES.filter(function (s) { return s.habitat === key; }).length;
      const countEl = btn.querySelector(".filter-tab-count");
      if (countEl) countEl.textContent = "(" + count + ")";
    });

    function getFilteredList() {
      const q = state.query.trim().toLowerCase();
      let list = SPECIES.filter(function (bird) {
        if (state.habitat !== "all" && bird.habitat !== state.habitat) return false;
        if (state.observedOnly && !sightings.has(bird.id)) return false;
        if (!q) return true;
        const haystack = [
          bird.name,
          bird.scientific,
          bird.telugu,
          bird.habitatLabel,
          bird.status,
          bird.fieldMarks,
          bird.sites
        ].join(" ").toLowerCase();
        return haystack.includes(q);
      });

      if (state.sort === "name") {
        list.sort(function (a, b) { return a.name.localeCompare(b.name); });
      } else if (state.sort === "size-asc") {
        list.sort(function (a, b) { return a.lengthCm - b.lengthCm; });
      } else if (state.sort === "size-desc") {
        list.sort(function (a, b) { return b.lengthCm - a.lengthCm; });
      } else {
        list.sort(function (a, b) { return Number(a.plate) - Number(b.plate); });
      }
      return list;
    }

    let transitionTimer = null;

    function renderGrid(animate) {
      tabButtons.forEach(function (btn) {
        const active = btn.getAttribute("data-habitat-filter") === state.habitat;
        btn.setAttribute("aria-pressed", String(active));
      });
      if (observedToggle) {
        observedToggle.setAttribute("aria-pressed", String(state.observedOnly));
        observedToggle.classList.toggle("btn-primary", state.observedOnly);
        observedToggle.classList.toggle("btn-secondary", !state.observedOnly);
      }

      const list = getFilteredList();
      if (resultSummary) {
        const habitatName = HABITAT_LABELS[state.habitat] || "All Habitats";
        resultSummary.textContent =
          "Showing " + list.length + " of " + SPECIES.length + " plates in " + habitatName +
          (state.observedOnly ? " · Observed only" : "");
      }

      const draw = function () {
        if (list.length === 0) {
          grid.innerHTML = `
            <div class="empty-state" style="grid-column:1 / -1;">
              <h3>No matching species plates</h3>
              <p>Try clearing your search term or switching to another Telangana habitat.</p>
              <button type="button" class="btn btn-primary" id="empty-reset-btn">Reset all filters</button>
            </div>
          `;
          const emptyReset = document.getElementById("empty-reset-btn");
          if (emptyReset) emptyReset.addEventListener("click", resetFilters);
          return;
        }

        grid.innerHTML = list.map(renderSpeciesCard).join("");
        if (animate) {
          const cards = Array.from(grid.querySelectorAll(".species-card"));
          cards.forEach(function (card, i) {
            card.classList.remove("is-visible");
            card.classList.add("is-entering");
            window.requestAnimationFrame(function () {
              window.setTimeout(function () {
                card.classList.remove("is-entering");
                card.classList.add("is-visible");
              }, Math.min(i * 35, 220));
            });
          });
        }
      };

      if (transitionTimer) window.clearTimeout(transitionTimer);
      if (animate && grid.children.length > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        Array.from(grid.querySelectorAll(".species-card")).forEach(function (c) {
          c.classList.add("is-exiting");
        });
        transitionTimer = window.setTimeout(draw, 120);
      } else {
        draw();
      }
    }

    function resetFilters() {
      state = { habitat: "all", query: "", sort: "plate", observedOnly: false };
      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "plate";
      try {
        const cleanUrl = window.location.pathname;
        window.history.replaceState(null, "", cleanUrl);
      } catch (_err) { /* ignore */ }
      renderGrid(true);
    }

    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const next = btn.getAttribute("data-habitat-filter");
        if (next === state.habitat) return;
        state.habitat = next;
        try {
          const url = next === "all" ? window.location.pathname : window.location.pathname + "?habitat=" + encodeURIComponent(next);
          window.history.replaceState(null, "", url);
        } catch (_err) { /* ignore */ }
        renderGrid(true);
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.query = searchInput.value;
        renderGrid(false);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        state.sort = sortSelect.value;
        renderGrid(true);
      });
    }

    if (observedToggle) {
      observedToggle.addEventListener("click", function () {
        state.observedOnly = !state.observedOnly;
        renderGrid(true);
      });
    }

    if (resetInlineBtn) {
      resetInlineBtn.addEventListener("click", resetFilters);
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        const observedList = SPECIES.filter(function (s) { return sightings.has(s.id); });
        const lines = [
          "Birds of Telangana — Personal Sighting Notebook",
          "CMR School, Kundapally | Powered by Oroindia.com",
          "Exported: " + new Date().toLocaleDateString(),
          "Observed: " + observedList.length + " of " + SPECIES.length + " species",
          "",
          observedList.length === 0
            ? "No birds marked as observed yet."
            : observedList.map(function (b) {
                const note = fieldNotes[b.id] ? " — Note: " + fieldNotes[b.id].replace(/\s+/g, " ") : "";
                return "[x] Plate " + b.plate + ": " + b.name + " (" + b.scientific + ", " + b.telugu + ")" + note;
              }).join("\n")
        ];
        const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "birds-of-telangana-sightings.txt";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(a.href);
        showToast("Downloaded your sighting notebook (.txt).");
      });
    }

    syncSightingUI();
    renderGrid(true);
  }

  /* ========================================================================
     QUIZ PAGE INITIALIZER (Modes, Hints, Instant Feedback, Answer Review)
     ======================================================================== */
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function initQuizPage() {
    const root = document.getElementById("quiz-card-root");
    if (!root) return;

    let bestScore = readJson(STORAGE_QUIZ_BEST, null);
    let config = { mode: "all", count: 6 };
    let session = null;

    const bestEl = document.getElementById("quiz-best-score");
    const liveScoreEl = document.getElementById("quiz-live-score");
    const liveStreakEl = document.getElementById("quiz-live-streak");

    function updateSidebar() {
      if (bestEl) bestEl.textContent = bestScore ? bestScore.correct + " / " + bestScore.total + " (" + bestScore.pct + "%)" : "Not yet played";
      if (liveScoreEl) liveScoreEl.textContent = session ? session.score + " / " + session.questions.length : "0 / " + config.count;
      if (liveStreakEl) liveStreakEl.textContent = session ? String(session.streak) : "0";
    }

    function getPoolForMode(mode) {
      if (mode === "wetlands") return SPECIES.filter(function (s) { return s.habitat === "wetlands"; });
      if (mode === "forest_scrub") return SPECIES.filter(function (s) { return s.habitat === "forest" || s.habitat === "scrub"; });
      if (mode === "urban") return SPECIES.filter(function (s) { return s.habitat === "urban"; });
      return SPECIES.slice();
    }

    function buildQuestions() {
      const primaryPool = getPoolForMode(config.mode);
      const count = Math.min(config.count, SPECIES.length);
      let chosen = shuffle(primaryPool).slice(0, count);
      if (chosen.length < count) {
        const extras = shuffle(SPECIES.filter(function (s) {
          return !chosen.some(function (c) { return c.id === s.id; });
        }));
        chosen = chosen.concat(extras.slice(0, count - chosen.length));
      }

      return chosen.map(function (bird, idx) {
        const distractors = shuffle(SPECIES.filter(function (s) { return s.id !== bird.id; })).slice(0, 3);
        const options = shuffle([bird].concat(distractors));
        const askBy = idx % 3 === 1 ? "telugu" : idx % 3 === 2 ? "habit" : "visual";
        return {
          bird: bird,
          options: options,
          askBy: askBy,
          answered: false,
          selectedId: null,
          correct: false,
          clueOpen: false
        };
      });
    }

    function renderSetup() {
      session = null;
      updateSidebar();
      root.innerHTML = `
        <div class="quiz-setup">
          <div>
            <p class="eyebrow">Practice Setup</p>
            <h2 style="margin:0;font-size:1.45rem;font-weight:700;">Test your Telangana field-mark recognition</h2>
            <p style="margin:0.45rem 0 0;color:var(--ink-body);font-size:0.95rem;">
              Identify species from specimen plates, Telugu names, habitats, and key field clues. Press keys 1–4 to answer quickly.
            </p>
          </div>

          <div>
            <p class="setup-group-label">Habitat focus</p>
            <div class="segmented-row">
              ${[
                ["all", "All Birds"],
                ["wetlands", "Wetlands & Water"],
                ["forest_scrub", "Forest & Scrub"],
                ["urban", "Urban & Gardens"]
              ].map(function (item) {
                return `<button type="button" class="filter-tab" data-mode="${item[0]}" aria-pressed="${config.mode === item[0]}">${item[1]}</button>`;
              }).join("")}
            </div>
          </div>

          <div>
            <p class="setup-group-label">Quiz length</p>
            <div class="segmented-row">
              ${[6, 10].map(function (n) {
                return `<button type="button" class="filter-tab" data-count="${n}" aria-pressed="${config.count === n}">${n} Questions</button>`;
              }).join("")}
            </div>
          </div>

          <div style="padding-top:0.5rem;border-top:1px solid var(--rule-soft);display:flex;align-items:center;gap:1rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="start-quiz-btn">Start Field Quiz</button>
            <a href="species.html" class="text-link">Review species plates first <span aria-hidden="true">&rarr;</span></a>
          </div>
        </div>
      `;

      root.querySelectorAll("[data-mode]").forEach(function (b) {
        b.addEventListener("click", function () {
          config.mode = b.getAttribute("data-mode");
          renderSetup();
        });
      });

      root.querySelectorAll("[data-count]").forEach(function (b) {
        b.addEventListener("click", function () {
          config.count = Number(b.getAttribute("data-count"));
          renderSetup();
        });
      });

      root.querySelector("#start-quiz-btn").addEventListener("click", function () {
        session = {
          questions: buildQuestions(),
          index: 0,
          score: 0,
          streak: 0,
          answers: []
        };
        renderQuestion();
      });
    }

    function renderQuestion() {
      const q = session.questions[session.index];
      const pct = Math.round(((session.index) / session.questions.length) * 100);
      const bird = q.bird;

      let promptText = "Which Telangana bird is shown in this field plate?";
      if (q.askBy === "telugu") {
        promptText = "Which species is locally known in Telugu as “" + bird.telugu + "”?";
      } else if (q.askBy === "habit") {
        promptText = "Which bird matches this field clue: " + bird.call;
      }

      updateSidebar();

      root.innerHTML = `
        <div class="quiz-progress-head">
          <span class="tabular">Question ${session.index + 1} of ${session.questions.length}</span>
          <span class="meta-line">
            <span>${escapeHtml(bird.habitatLabel)}</span>
            <span class="meta-sep">·</span>
            <span>${escapeHtml(bird.status)}</span>
          </span>
        </div>
        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="quiz-stage">
          <div class="quiz-media-grid">
            <div class="quiz-plate">
              ${renderPlateMedia(bird)}
            </div>
            <div>
              <p class="eyebrow" style="margin-bottom:0.35rem">Field Prompt</p>
              <h2 class="quiz-prompt">${escapeHtml(promptText)}</h2>
              <div style="margin-top:0.85rem">
                <button type="button" class="btn btn-secondary btn-compact" id="clue-toggle-btn" aria-expanded="${q.clueOpen}">
                  ${q.clueOpen ? "Hide field clue" : "Show field clue"}
                </button>
                ${q.clueOpen ? `<div class="clue-drawer"><strong>Key mark:</strong> ${escapeHtml(bird.fieldMarks)}</div>` : ""}
              </div>
            </div>
          </div>

          <div class="options-grid" role="group" aria-label="Answer choices">
            ${q.options.map(function (opt, idx) {
              let cls = "quiz-option";
              if (q.answered) {
                if (opt.id === bird.id) cls += " is-correct";
                else if (opt.id === q.selectedId) cls += " is-wrong";
              }
              return `
                <button type="button" class="${cls}" data-answer="${escapeHtml(opt.id)}" ${q.answered ? "disabled" : ""}>
                  <span class="option-key tabular">${idx + 1}</span>
                  <span>${escapeHtml(opt.name)}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${q.answered ? `
            <div class="quiz-feedback ${q.correct ? "is-correct" : "is-wrong"}" role="status" aria-live="polite">
              <div class="quiz-feedback-head">${q.correct ? "✓ Correct identification" : "× Not quite — this is the " + escapeHtml(bird.name)}</div>
              <div>
                <span class="binomial">${escapeHtml(bird.scientific)}</span> (${escapeHtml(bird.telugu)}) · ${escapeHtml(bird.fieldMarks)}
              </div>
            </div>
          ` : ""}

          <div class="quiz-stage-foot">
            <button type="button" class="btn btn-quiet" id="quiz-quit-btn">Change mode</button>
            ${q.answered ? `
              <button type="button" class="btn btn-primary" id="quiz-next-btn">
                ${session.index + 1 < session.questions.length ? "Next question →" : "See final results →"}
              </button>
            ` : `<span style="font-size:0.82rem;color:var(--ink-muted)">Keys 1–4 select an option</span>`}
          </div>
        </div>
      `;

      const clueBtn = root.querySelector("#clue-toggle-btn");
      if (clueBtn) {
        clueBtn.addEventListener("click", function () {
          q.clueOpen = !q.clueOpen;
          renderQuestion();
        });
      }

      root.querySelectorAll("[data-answer]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          handleAnswer(btn.getAttribute("data-answer"));
        });
      });

      root.querySelector("#quiz-quit-btn").addEventListener("click", renderSetup);

      const nextBtn = root.querySelector("#quiz-next-btn");
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (session.index + 1 < session.questions.length) {
            session.index += 1;
            renderQuestion();
          } else {
            renderResults();
          }
        });
        nextBtn.focus();
      }
    }

    function handleAnswer(selectedId) {
      if (!session) return;
      const q = session.questions[session.index];
      if (q.answered) return;

      q.answered = true;
      q.selectedId = selectedId;
      q.correct = selectedId === q.bird.id;
      if (q.correct) {
        session.score += 1;
        session.streak += 1;
      } else {
        session.streak = 0;
      }
      session.answers.push({
        bird: q.bird,
        correct: q.correct
      });
      renderQuestion();
    }

    function renderResults() {
      const total = session.questions.length;
      const pct = Math.round((session.score / total) * 100);
      if (!bestScore || pct >= bestScore.pct) {
        bestScore = { correct: session.score, total: total, pct: pct };
        writeJson(STORAGE_QUIZ_BEST, bestScore);
      }
      updateSidebar();

      let tier = "Beginner Birder";
      if (pct === 100) tier = "Deccan Master Naturalist";
      else if (pct >= 80) tier = "Keen Field Observer";
      else if (pct >= 60) tier = "Growing Birdwatcher";

      root.innerHTML = `
        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" style="width:100%"></div>
        </div>
        <div class="quiz-results">
          <div>
            <p class="eyebrow">Quiz Complete · ${escapeHtml(tier)}</p>
            <div class="score-summary">
              <span class="score-big tabular">${session.score} / ${total}</span>
              <span style="font-size:1.1rem;color:var(--ink-body);font-weight:600" class="tabular">${pct}% accuracy</span>
            </div>
          </div>

          <div>
            <h3 style="margin:0 0 0.75rem;font-size:1.05rem;">Plate-by-plate review</h3>
            <div class="review-list">
              ${session.answers.map(function (item) {
                return `
                  <div class="review-row">
                    <span class="review-mark ${item.correct ? "ok" : "no"}">${item.correct ? "✓" : "×"}</span>
                    <div>
                      <strong>${escapeHtml(item.bird.name)}</strong>
                      <span class="meta-sep"> · </span>
                      <span class="binomial" style="color:var(--ink-muted)">${escapeHtml(item.bird.scientific)}</span>
                      <div style="font-size:0.84rem;color:var(--ink-body);margin-top:0.2rem;">${escapeHtml(item.bird.fieldMarks)}</div>
                    </div>
                    <span class="tabular" style="font-size:0.82rem;color:var(--ink-muted)">Plate ${escapeHtml(item.bird.plate)}</span>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:0.9rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="retry-quiz-btn">Try another round</button>
            <button type="button" class="btn btn-secondary" id="setup-quiz-btn">Change habitat or length</button>
            <a href="species.html" class="text-link">Browse all species <span aria-hidden="true">&rarr;</span></a>
          </div>
        </div>
      `;

      root.querySelector("#retry-quiz-btn").addEventListener("click", function () {
        session = {
          questions: buildQuestions(),
          index: 0,
          score: 0,
          streak: 0,
          answers: []
        };
        renderQuestion();
      });
      root.querySelector("#setup-quiz-btn").addEventListener("click", renderSetup);
    }

    document.addEventListener("keydown", function (e) {
      if (!session || e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const q = session.questions[session.index];
      if (!q) return;
      if (!q.answered && ["1", "2", "3", "4"].includes(e.key)) {
        const opt = q.options[Number(e.key) - 1];
        if (opt) handleAnswer(opt.id);
      } else if (q.answered && e.key === "Enter") {
        const nextBtn = root.querySelector("#quiz-next-btn");
        if (nextBtn) nextBtn.click();
      }
    });

    renderSetup();
  }

  /* ========================================================================
     Boot on DOM Ready
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", function () {
    initNavigation();
    bindCardDelegation();
    initHomePage();
    initSpeciesPage();
    initQuizPage();
  });
})();

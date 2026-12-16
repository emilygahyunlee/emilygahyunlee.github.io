/* Project content. Edit words here; layout lives in the other files.
   Every number and quote comes from Gahyun's own decks and scripts.
   dots / sole.spots: [x %, y %, title, text] on the picture they belong to.
   To add a project: copy one block, give it an id, and add its pictures to /img. */
const mb = (id, n) => Array.from({ length: n }, (_, i) => `mb-${id}-${String(i + 1).padStart(2, '0')}`);
window.SITE = {
  email: 'ghjw0906@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/emilygahyunlee',
    instagram: 'https://www.instagram.com/gahyun_in_design',
    behance: ''
  },
  projects: [
    {
      facts: [['Role', 'Designer, solo'], ['Tools', 'Hand sketching, Vizcom and Weavy for renders'], ['Made', '30 upper and 10 tooling ideations, outsole, CMF, renders']],
      id: 'aplomb', research: ['u-aplomb-1', 'u-aplomb-2', 'u-aplomb-3'], researchBy: ['eedgar ivann', 'Brendan Sapp', 'Jametlene Reskp'], then: 'Wear-test the outsole with first-time players, then tighten the tech pack for a small sample run.', name: 'Aplomb', kind: 'Pickleball shoe', year: '2026',
      bg: '#D4E157', ink: '#15170A', cut: 'aplomb', hero: 'h-aplomb', heroR: 1600 / 893,
      line: 'A steady first step, not the riskiest one.',
      brief: 'A court shoe for people playing pickleball for the first time. The forefoot takes the load first, the midfoot is locked down, and a thinner, firmer midsole keeps the foot low.',
      q: 'What if your first step wasn’t your riskiest?',
      why: ['Pickleball has a reputation as one of the easiest sports to pick up. Injuries from playing it grew almost nine times over ten years, and 91% of them hit players over fifty, mostly people who were not very active before (AOSSM, 2023).',
        'It isn’t really about age. It’s bodies that aren’t ready, jumping straight into short, sharp side-to-side movement. And most pickleball shoes on the market are tennis shoes with a new name.'],
      numbers: [['9×', 'more injuries in ten years'], ['91%', 'of injuries are players over 50'], ['−20%', 'braking once the outsole wears'], ['60–80 h', 'of play before a pair is done']],
      pains: [['Lateral support', 'Play happens at the net in constant side-to-side resets, so the midfoot has to lock down harder than in tennis.'],
        ['Reversed grip logic', 'Tennis tread is made for controlled sliding on the baseline. Pickleball needs a firm stop.'],
        ['Forefoot first', 'The back foot pivots onto the ball of the foot on recovery, so cushioning moves from the heel to the forefoot.'],
        ['Toe wear', 'Players drag their toes near the net, so toe reinforcement is durability, not style.'],
        ['Rebadged shoes', 'Babolat’s own pickleball shoe is a tennis shoe with a Michelin outsole, not tuned for the sport.']],
      who: 'First-time and casual players, especially people in their forties and fifties coming from golf. Accessible performance, not entry level: a wider platform, a reinforced heel, a little more cushioning and tread that honestly signals grip.',
      idea: 'Babolat was founded in 1875 and has worked with Michelin on materials for over twenty years, yet still sells rebadged tennis shoes for pickleball. Aplomb is French for physical steadiness and calm confidence. Cushion the forefoot first, lock down the midfoot, keep the midsole thin and firm. Built like an anchor, not an arrow.',
      made: '30 upper ideations and 10 tooling ideations. The correction I made most was the toe, rounder each round for a forgiving beginner fit. The lace-zone overlay changed most, from a flat strap into a curved wing that reinforces the lockdown beneath it.',
      mood: mb('aplomb', 12), moodLine: 'Quiet confidence. Engineered ease.',
      colorLine: 'A light neutral base with black as the only accent.',
      swatches: [['Black Beauty', '#26262B', '19-3911 TCX'], ['Oatmeal', '#CBC1AD', ''], ['Pearled Ivory', '#F0EBDD', '']],
      dots: [
        [77, 72, 'Open mesh vamp', 'Dot jacquard mesh, placed where heat and friction are highest.'],
        [93, 83, 'Embossed hot melt', 'Reinforces toe and heel without adding bulk.'],
        [39, 67, 'TPU overlay', 'Welded and structural, carrying a halftone wordmark. Not decoration.'],
        [45, 48, 'Support underlay', 'A bonded layer that locks the midfoot and shows through the mesh.'],
        [5, 42, 'Black accent', 'Heel patch, wordmark stripe and trim line. Nothing else gets black.']
      ],
      sole: {
        img: 'aplomb-sole', r: 2458 / 2560,
        line: 'Every zone ties back to a real movement or injury statistic. None of it is decoration.',
        spots: [
          [65, 26, 'Pivot medallion', 'On the lateral edge, where cut and pivot load concentrates. A softer center disc for rotation inside a harder ring. Shore A 55–60 / 65–70.'],
          [86, 24, 'Forefoot dot zone', 'Split from the chevron zone along the natural flex line. Same compound, different tread depth. Shore A 60–63.'],
          [77, 40, 'Forefoot chevron zone', 'Grip for the sharp stop and start of a lateral reset.'],
          [73, 8, 'Toe-tip flex grooves', 'The hardest compound on the shoe, at the highest-wear zone. Shore A 65–70.'],
          [56, 33, 'Lateral herringbone and zigzag', 'Side tread that resists sliding out sideways. Shore A 60–63.'],
          [72, 62, 'Hollowed arch', 'Bridged by a rigid TPU shank with a debossed wordmark. Shore D 55–60.'],
          [72, 86, 'Heel chevron', 'Forward-pointing and firmer than the forefoot, for backstep control. Shore A 62–65.']
        ]
      },
      renders: ['aplomb', 'aplomb-34', 'aplomb-front', 'aplomb-side', 'aplomb-heel', 'aplomb-top'],
      process: ['p-aplomb-1', 'p-aplomb-2']
    },
    {
      facts: [['Role', 'Designer, solo'], ['Tools', 'Hand sketching, Vizcom and Weavy for renders'], ['Made', '20 upper sketches, outsole, callout sheet, renders']],
      id: 'marrow', research: ['u-marrow-1', 'u-marrow-2', 'u-marrow-3'], researchBy: ['Jezael Melgoza', 'Gijs Coolen', 'Harley-Davidson'], then: 'Build the dock latch at full scale and test the release and SOS flow with real riders.', name: 'Marrow', kind: 'E-moto riding boot', year: '2026',
      bg: '#1B3BD1', ink: '#F4F6FF', cut: 'marrow', hero: 'h-marrow', heroR: 1600 / 893,
      line: 'Holds on while you ride. Lets go when it matters.',
      brief: 'A riding boot for electric motorcycle riders. It docks to the bike to charge and share data, releases in a crash, and sends the rider’s location as an SOS.',
      q: 'What if your boot knew when to let go?',
      why: ['Every riding boot today is built to hold on. Electric motorcycles changed how people ride, and riding boots haven’t changed with them.',
        'In a study of 212 motorcycle crashes in Australia, armored riding gear cut the risk of foot injury by about 45%. And drivers failing to see the motorcycle is the leading cause of crashes (Hurt Report, 1981). On a bike that makes almost no sound, being seen matters even more.'],
      numbers: [['45%', 'lower foot injury risk with armored gear'], ['53%', 'higher risk in ordinary shoes'], ['2 of 3', 'multi-vehicle crashes where the driver took the rider’s right of way'], ['$450–700', 'for today’s premium race boots']],
      pains: [['Quiet bikes, no sound rule', 'The U.S. minimum-sound rule covers four-wheeled vehicles only. Electric motorcycles were dropped from the final rule.'],
        ['Unseen riders', 'Drivers failing to detect the motorcycle is the leading cause of crashes.'],
        ['Bike-only SOS', 'Emergency-call systems send the bike’s location. They can’t report a rider thrown clear of the bike.'],
        ['A legacy layout', 'Electric bikes have no clutch and no gears, but every premium race boot still has a shift pad.'],
        ['Selective stiffness', 'Stiff boots protect the ankle but raise landing impact. A boot should be flexible by default and rigid on impact.']],
      who: 'Urban and sport riders moving to electric bikes like Zero and LiveWire, riding every day in mixed traffic.',
      idea: 'Dock. Release. Signal. Like AirPods in their case: connected while you ride, separated the moment it matters. Marrow lives inside the bone, and here the lattice and electronics live inside a translucent shell.',
      made: '20 upper sketches. The correction I made most was the mass, from a thin TPU skin toward chunky, armor-like volume. The final came from sketch 14: every line kept, with the mass, the material and the sole changed.',
      flow: [['Riding', 'The boot sits docked on the footpeg, charging the midsole battery.'], ['Crash', 'Bike sensors trigger the electronic release. Without power, the magnetic hold still lets go above a set force.'], ['After', 'The release is the SOS trigger. The boot sends the rider’s own location, and the ankle dome lights the rider up.']],
      flowNote: 'A concept diagram of design intent. The mechanism would still need real testing.',
      mood: mb('marrow', 8), moodLine: 'Bone, cartilage and ligament.',
      colorLine: 'Translucent pearl, so the light and the structure read first.',
      swatches: [['Pearl', '#ECE9EE', 'Translucent polymer'], ['Pale grey', '#C9CBD2', ''], ['Satin silver', '#A9ADB5', '']],
      dots: [
        [72, 5, 'Status light and SOS cancel', 'Shows the boot state and lets the rider cancel a false alarm before the SOS is sent.'],
        [92, 19, 'LED ankle dome', 'A raised dome that armors the ankle bone and glows from inside.'],
        [63, 31, 'Bone-like exoskeleton', 'A semi-translucent polymer shell with branching tendrils that protects shin and calf.'],
        [57, 45, 'Lattice inner layer', 'Semi-matte TPU that breathes and flexes under the glossy shell.'],
        [42, 73, 'Auto-lock instep', 'Stepped plates close the boot. No laces, buckles or straps to snag.'],
        [92, 89, 'Heel ring and pods', 'Two pods inside the heel cushion take impact at heel strike and on landing.']
      ],
      sole: {
        img: 'o-marrow', r: 1088 / 930,
        line: 'The outsole is where the boot meets the bike, so the dock, the release and the bone-like struts all live here.',
        spots: [
          [70, 24, 'Bike dock and frosted lens', 'A keyhole dock in the forefoot. Spring-loaded magnetic contacts, like a pogo-pin connector, charge the boot and share sensor data.'],
          [60, 40, 'Dual release latch', 'Bike sensors trigger an electronic release first. If power fails, the magnetic hold still breaks away above a set force.'],
          [44, 57, 'Skeletal struts', 'Bone-like struts along the load paths with open cells between. The footprint was widened for stability.'],
          [13, 80, 'Heel ring and twin pods', 'Two pods set inside the translucent heel cushion.']
        ]
      },
      renders: ['marrow-night', 'marrow-white', 'marrow-mono', 'marrow-rl', 'marrow-medial', 'marrow-front', 'marrow-rear', 'marrow-top'],
      process: []
    },
    {
      facts: [['Role', 'Designer, solo'], ['Tools', 'Hand sketching, Vizcom and Weavy for renders'], ['Made', '20 upper sketches, construction layers, storyboard, 3 colorways, renders']],
      id: 'alias', research: ['u-alias-1', 'u-alias-2', 'u-alias-3'], researchBy: ['Patrick Tomasso', 'Wolfgang Hasselmann', 'Andre Benz'], then: 'Mock it up on a last and check how the hidden details read in motion, out on real streets.', name: 'Alias', kind: 'Running shoe', year: '2026',
      bg: '#4A0E19', ink: '#FBF1F2', cut: 'alias', hero: 'h-alias', heroR: 1600 / 893,
      line: 'A running shoe with a cover story.',
      brief: 'A Spider-Man signature shoe for someone who isn’t a fan of character collabs. No logo, no costume colors, no laces: one cord tightens the whole upper.',
      q: 'How do you design for Spider-Man without it looking like Spider-Man?',
      why: ['I’m not a fan of character collabs. They usually become a costume for the foot. So my rule was: obvious if you know, invisible if you don’t.',
        'Then I realized Peter Parker has the same problem. In Spider-Man 2 he’s a physics student, a freelance photographer and a pizza delivery guy. Broke, always late, always running, and he can’t afford to be caught. So the shoe hides too.'],
      numbers: [['~120', 'days of precipitation a year in New York'], ['28–30 in', 'of snow a year in Central Park'], ['8th of 31', 'cities for walking speed, 2006 study']],
      pains: [['Wet streets and snow', 'He runs through a wet city, so the outsole needs wet and snow traction.'],
        ['Weight', 'He runs everywhere, so the shoe has to stay light.'],
        ['On and off fast', 'No laces to tie. One pull and a soft collar.'],
        ['A costume', 'Character shoes become costumes. This one carries no logo and no suit colors.']],
      who: 'Peter Parker in Spider-Man 2, and anyone who wants a lifestyle runner that keeps its story to itself.',
      idea: 'Cling, velocity, duality. Web cords rise from the midsole struts into one hub at the tongue. Pull up and the whole upper tightens, pull down and it releases. Underfoot, fangs at the toe and a web with a pair of spider eyes at the heel. Flip it over and it’s Spider-Man.',
      made: '20 upper sketches across four axes: web structure, overlay frame, midsole windows and outsole. What changed most was how the cords and struts hold the foot, from decoration to structure. The final is sketch 17.',
      eyes: [['Spider’s eyes', 'Sealed smoked air units along the side: cushioning that stares back.'], ['Suit lenses', 'Large mesh windows backed with dark lining that ventilate the foot.'], ['Outsole eyes', 'A pair on the heel of the outsole, seen only when the foot lifts.']],
      flip: { img: 'alias-sole-sketch', r: 680 / 540, line: 'The part nobody sees when he walks. Flip it over, and it’s Spider-Man.',
        points: [['Fangs at the toe', 'Fang-like lugs grab the ground.'], ['A web at the heel', 'A web with a pair of spider eyes.'], ['Rough and smooth', 'A hybrid rubber pattern for wet floors.']] },
      mood: mb('alias', 6), moodLine: 'Obvious if you know. Invisible if you don’t.',
      colorLine: '',
      ways: [['All black', 'alias'], ['Black to burgundy', 'alias-burgundy'], ['Silver web', 'alias-silver']],
      swatches: [['Black Beauty', '#26262B', '19-3911 TCX'], ['Burgundy', '#5A1622', ''], ['Metallic silver', '#B9BCC2', '']],
      dots: [
        [54, 15, 'One pull cord', 'Matte round cord, 2.5 mm, with a domed lock hub. Pull up to tighten, down to release.'],
        [33, 67, 'TPU web struts', 'High-gloss TPU, 1.5 mm, hot-melt bonded over the upper.'],
        [82, 52, 'Sheer coated fabric', 'A smoky, semi-translucent 0.3 mm layer. The only stitching on the upper.'],
        [81, 87, 'Smoked air units', 'Sealed translucent TPU along the side. The first of three kinds of eyes.'],
        [10, 90, 'Fang lugs', 'Black wet-grip rubber with fang-like lugs that grab the ground.'],
        [47, 84, 'Dual-density midsole', 'EVA at two hardnesses, softer in the forefoot, with a TPU shank.'],
        [91, 16, 'Nylon collar', 'Soft matte black nylon, so the foot slides out in one motion.']
      ],
      renders: ['alias-night', 'alias-stand', 'alias-web', 'alias-pair', 'alias-hang', 'alias-roof', 'alias-float', 'alias-fl', 'alias-rl', 'alias-front', 'alias-rear', 'alias-top'],
      process: ['p-alias-1', 'p-alias-2', 'p-alias-3', 'p-alias-4', 'p-alias-5'],
      timeline: [
        ['Discover', 'Pan right across the shoe on a rooftop ledge.', 'sb-1'],
        ['Put on', 'Zoom in as the pull cord is tightened.', 'sb-2'],
        ['Cling', 'Zoom in. The upper hugs the foot.', 'sb-3'],
        ['Velocity', 'Tracking shot, mid-run.', 'sb-4'],
        ['Jump', 'Tilt up as the shoe leaves the ground.', 'sb-5'],
        ['Landing', 'Static. The shoe grips the ledge.', 'sb-6']
      ],
      timelineNote: 'Told at shoe level: no face, no character. A design assumption, not film canon.'
    },
    {
      facts: [['Role', 'Designer, solo'], ['Tools', 'Hand sketching, Vizcom and Weavy for renders'], ['Made', '20 upper sketches, mechanism prototype studies, renders']],
      id: 'interval', research: ['u-interval-1', 'u-interval-2', 'u-interval-3'], researchBy: ['Yns Plt', 'Chaewool Kim', 'Taylor Kopel'], then: 'Prototype the pull loop in a wearable sample and time rest-to-send switches at the gym.', name: 'Zenist Interval', kind: 'Climbing shoe', year: '2026',
      bg: '#2EC4E6', ink: '#06222E', cut: 'interval', hero: 'h-interval', heroR: 1600 / 893,
      line: 'The rest is part of the send.',
      brief: 'A training shoe for Colin Duffy’s 601 days to LA28. One heel loop switches the pair between rest and send.',
      q: 'What if a shoe could rest between attempts?',
      why: ['Colin Duffy finished 4th at Paris 2024, 3.2 points from bronze. Counted from December 1, 2026, LA28 is 601 training days away.',
        'He wins by solving problems, and he solves them between attempts. That’s exactly when climbers pull their tight shoes off. He’s still growing, and the best support a shoe designer can give is to become his feet.'],
      numbers: [['3.2', 'points from bronze in Paris'], ['601', 'training days to LA28'], ['45%', 'of 53 climbers surveyed felt pain while climbing']],
      pains: [['Pain in long sessions', 'Pros choose the tightest fit, and nearly half of climbers surveyed felt pain while climbing.'],
        ['On and off', 'Tight shoes come off between every attempt.'],
        ['Shape loss', 'A shoe survives one to three resoles and loses its shape on the way.'],
        ['Breathability and odor', 'Bare feet, long sessions, little air.'],
        ['Slipping when sweaty', 'The foot moves inside the shoe as it heats up.']],
      who: 'Colin Duffy, two-time Olympian and Evolv athlete, training for Boulder and Lead at LA28.',
      idea: 'In my research, no climbing shoe changes shape between rest and attempt. Interval has two modes. Rest is a performance fit to read the wall. Send is a max-performance downturn, about 4 to 8 mm, locked in with one pull.',
      made: '20 upper sketches in top view. The final direction combines sketches 9 and 19, followed by rounds of mechanism and silhouette ideation.',
      mechanism: [['Rest', 'The sole sits flat and the shoe is loose enough to wear between attempts.'], ['Pull', 'Pull the blue loop. Vectran lines hidden in the midsole take the load.'], ['Send', 'Press the loop onto the heel velcro. The lines shorten under the sole and lock the downturn.']],
      proto: ['m-interval-2', 'm-interval-3', 'm-interval-4', 'm-interval-5', 'm-interval-1'],
      protoNote: 'Prototype studies of the mechanism. A design proposal, not yet tested under load.',
      mood: mb('interval', 7), moodLine: 'Tension, tendon, translucency.',
      colorLine: 'White and black, with one LA28 blue that shows what moves.',
      swatches: [['White', '#ECEBE7', ''], ['Black', '#2A2A2C', ''], ['Bluebell', '#029DD3', '#029DD3']],
      dots: [
        [5, 9, 'Rest / Send loop', 'Pull the blue loop and press it onto the heel velcro. The sole curls into a downturn.'],
        [38, 85, 'Tension line', 'Vectran inside the midsole. Very low stretch, and hidden because UV weakens it.'],
        [29, 44, 'Woven upper', 'Woven Dyneema over a TENCEL lining: light, tear resistant, soft on bare skin.'],
        [62, 32, 'Two narrow straps', 'Parallel straps with a clear TPU buckle.'],
        [85, 66, 'Toe patch', 'Black rubber rand and patch for toe hooks.'],
        [14, 90, 'Split outsole', 'Separate heel and toe pads in Evolv TRAX rubber, resoled the standard way.']
      ],
      renders: ['interval-rock', 'interval-wall', 'interval-tag', 'interval-34', 'interval-exploded', 'interval', 'interval-top'],
      process: []
    },
    {
      facts: [['Role', 'Designer, solo'], ['Tools', 'Hand sketching, Vizcom and Weavy for renders'], ['Made', '20 upper and tooling ideations, 2 seasonal versions, campaign film']],
      id: 'ukki', research: ['u-ukki-1', 'u-ukki-2', 'u-ukki-3'], researchBy: ['Bob Brewer', 'Igor Karimov', 'Krzysztof Hepner'], then: 'Sample the folds and fur in real materials and shoot the winter and summer pair as one family.', name: 'Ukki 02', kind: 'Mule', year: '2026',
      bg: '#F6C62F', ink: '#33200F', cut: 'ukki', hero: 'h-ukki', heroR: 893 / 1600,
      line: 'Gentle outside. Monkey inside.',
      brief: 'A daily mule for a Gentle Monster Banana Collection concept. People who don’t know see a beautiful mule. People who know see a monkey.',
      q: 'If I hide what I love inside one object, will people still feel it?',
      why: ['I love monkeys. I wear Gentle Monster. And I need a shoe I can wear every day. So I hid all three inside one object and told no one.',
        'I’ve loved characters my whole life: Sanrio as a kid, Monchhichi as an adult, and now a whole shelf of monkey plush. I didn’t pick the monkey because it’s trending. Then I checked whether the world agreed.'],
      numbers: [['+185%', 'Monchhichi sales in one fiscal year'], ['28%', 'of global toy sales go to adults'], ['2×', 'US searches for “emotional support monkey” after Punch']],
      pains: [['Small-looking feet', 'With oversized clothes, slim shoes at true size make feet look tiny.'],
        ['Tired of chunky', 'Low profile is back.'],
        ['Seconds to slip on', 'A daily shoe has to go on and off in seconds.'],
        ['Costume shoes', 'Character shoes can’t go to work or to dinner.']],
      who: 'A woman who wants one long, low, quiet shoe for every day, with a monkey only she knows about.',
      idea: 'The tail becomes the folded loop heel. The hands become ruched leather gripping the vamp. Fingernails become pearl clasps at each pinch, and the face sits on the footbed, seen only when you step out. At a glance, never more than three show. The name comes from ukkikki, the Korean monkey sound.',
      made: '20 upper and tooling ideations. Faculty feedback led me to combine sketches 1, 3 and 5 for the upper and 9 for the heel. The first render looked crumpled, not gripped, so the pinch stayed only on the sketch line, went two tone, with a lower toe and pearl nails.',
      mood: mb('ukki', 10), moodLine: 'Fur, folds and fingernails.',
      colorLine: 'Espresso, soft walnut and pearl, in matte nappa with a very fine grain.',
      ways: [['Winter', 'ukki', 'Espresso nappa with a shearling collar.'], ['Summer', 'ukki-tan', 'Soft walnut nappa with airy mesh panels. No fur, no full-leather shell.']],
      swatches: [['Espresso', '#3B2418', ''], ['Soft Walnut', '#735443', '#735443'], ['Pearl', '#EFE7DA', '']],
      dots: [
        [86, 62, 'Folded loop heel', 'The tail, curled into structure. Thick at the ground, curling at the top.'],
        [49, 60, 'Ruched hand panel', 'Gathered leather that hugs the vamp like a hand, in soft walnut.'],
        [41, 45, 'Nail clasps', 'One at each pinch, like fingernails.'],
        [76, 19, 'Shearling lining', 'A soft touch of fur, only inside.'],
        [12, 71, 'Espresso nappa body', 'Dark fur, translated: matte leather with a very fine grain.']
      ],
      dots2: [
        [86, 62, 'Folded loop heel', 'The tail, curled into structure. Same in every season.'],
        [49, 60, 'Ruched mesh panel', 'The same gathered folds, switched to airy mesh for summer.'],
        [41, 45, 'Nail clasps', 'One at each pinch, like fingernails.'],
        [76, 19, 'Leather lining', 'No fur in summer. Smooth walnut nappa sits against the skin.'],
        [12, 71, 'Walnut nappa and mesh', 'Leather only where structure needs it. Mesh keeps it light.']
      ],
      campaign: ['c-ukki-1', 'c-ukki-2', 'c-ukki-3', 'c-ukki-4', 'c-ukki-5'],
      video: 'ukki-hang',
      renders: [],
      process: ['p-ukki-2', 'p-ukki-3', 'p-ukki-4']
    },
    {
      id: 'realneon', name: 'REALNEON', kind: 'Signage studio, design lead', year: '2022–24',
      bg: '#1C3184', ink: '#FFFFFF', pane: 'rn-laser', hero: 'h-realneon', heroR: 1600 / 1067,
      line: 'How do I make this not depend on me?',
      brief: 'A custom LED sign studio in Korea. I joined in 2022 and led the design team from 2023, building the pricing, production and QC systems around the product.'
    },
    {
      id: 'resonance', name: 'Project Resonance', kind: 'Wearable interface, concept', year: '2026',
      bg: '#0E1317', ink: '#FFFFFF', pane: 'res-02', hero: 'res-02', heroR: 1493 / 2000,
      line: 'A suit for people who can hold the Core.',
      brief: 'A wearable interface for a world shaped by the Core, a material that turns human neural signals into energy.'
    }
  ]
};

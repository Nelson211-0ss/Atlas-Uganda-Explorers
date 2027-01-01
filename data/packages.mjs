// The package catalogue. Prices, inclusions and booking conditions come from the owner's rate sheet.
// "intro" and "about" are drafted descriptions: the rate sheet left them blank.
// Change a package here, then run: node scripts/build.mjs
const perPerson = 'per person', perFamily = 'per family';

export const packages = [
  { slug: 'jinja-market-photography-tour', cat: 'culture', name: 'Jinja Local Market & Photography Tour', card: 'Market and photography tour',
    price: 10, unit: perPerson, imgs: ['market-stall', 'market-aisle', 'market-chillies', 'market-herbs'], who: ['solo', 'friends', 'family'], label: 'Highlights',
    intro: 'A guided walk through a working Jinja market, with time to talk to traders and take photographs.',
    about: 'See how Jinja shops, bargains and trades. Your guide leads you through the stalls, introduces you to local traders and explains the products and merchandise on sale. Bring a camera or a phone.',
    items: ['Guided local market exploration', 'Traditional Ugandan trading culture', 'Local products and merchandise', 'Photography opportunities', 'Guided interaction with local traders'] },

  { slug: 'jinja-community-experience', cat: 'culture', name: 'Jinja Local Community Experience', card: 'Local community experience',
    price: 15, unit: perPerson, min: 6, billMin: true, words: 'Spend time with a Jinja community, not just near one.', tone: 'orange', who: ['friends', 'family', 'company'], label: 'What to expect',
    intro: 'Spend time with a local community in Jinja, as a group of six or more.',
    about: 'This is a visit for people who want to meet Jinja rather than drive past it. It works well for groups of friends, students and faith groups. Tell us what your group is interested in and we will shape the visit with you.',
    items: ['A local community visit in Jinja', 'A group of at least six paying guests'],
    note: 'Smaller groups can book by paying the equivalent of six guests.' },

  { slug: 'charity-community-hope-tour', cat: 'culture', name: 'Charity & Community Hope Tour', card: 'Charity and community hope tour',
    price: 100, unit: perPerson, imgs: ['charity-hug', 'charity-handshake', 'charity-donations', 'charity-visit'], transport: true, who: ['solo', 'friends', 'family', 'company'], label: 'Included',
    intro: 'Visit a participating children\'s care institution and bring a pre-arranged donation of basic necessities.',
    about: 'A day built around giving. We arrange the transport, the visit and the donation of basic necessities in advance, so that your contribution is planned with the institution before you arrive.',
    items: ['Transportation', 'Visit to a participating children\'s care institution', 'Pre-arranged donation of basic necessities'],
    note: 'Please ask before taking any photographs during the visit.' },

  { slug: 'jinja-heritage-tour', cat: 'culture', name: 'Jinja Cultural & Historical Heritage Tour', card: 'Cultural and historical heritage tour',
    price: 75, unit: perPerson, min: 4, billMin: true, transport: true, imgs: ['source-of-the-nile', 'nile-jetty', 'sunset-cruise'], who: ['friends', 'family', 'company'], label: 'Included',
    intro: 'Jinja\'s culture and history with a guide and driver, plus a boat cruise to the Source of the Nile.',
    about: 'Travel with a professional guide who can explain what you are looking at, and finish on the water at the Source of the Nile. Entrance fees and transport are in the price.',
    items: ['All listed entrance fees', 'Transportation', 'Source of the Nile boat cruise', 'Professional tour guide', 'Driver'],
    note: 'Groups smaller than four can book by paying the equivalent of four guests.',
    extra: { title: 'Heritage places we can take you', text: 'Tell us which of these interest you. We confirm the route in your quote.', items: ['Busoga Royal Kingdom\'s Palace', 'Jinja local market and craft shops', 'Cultural research centre and museum', 'Mabira Forest community walk', 'Kagulu Rock', 'Jinja Railway Museum'] } },

  { slug: 'eco-adventure-mini', cat: 'nature', name: 'Jinja Eco-Adventure Mini Package', card: 'Eco-Adventure Mini',
    price: 120, unit: perPerson, min: 4, transport: true, imgs: ['waterfall-massage', 'boat-cruise-group', 'rapids-friends'], who: ['friends', 'family', 'company'], label: 'Included',
    intro: 'Two boat cruises, Busowoko Falls, tubing, a nature walk and Busoga dance, with transport and fees covered.',
    about: 'Start on the Nile and Lake Victoria, then head to Busowoko Falls to stand under the water and float the calm stretches on a tube. A nature walk and a Busoga cultural dance complete the package.',
    items: ['Source of the Nile boat cruise', 'Lake Victoria cruise and Jinja Port visit', 'Busowoko Falls experience', 'Water massage safety fees', 'Flat-water tubing', 'Nature walk', 'Busoga cultural dance experience', 'Transportation and entrance fees', 'Listed activity tips and applicable fees'] },

  { slug: 'eco-adventure-classic', cat: 'nature', name: 'Jinja Eco-Adventure Classic Package', card: 'Eco-Adventure Classic',
    price: 100, unit: perPerson, min: 4, transport: true, imgs: ['nile-boat', 'river-tubing', 'waterfall-massage'], who: ['friends', 'family', 'company'], label: 'Included',
    intro: 'The Nile, Lake Victoria, Busowoko Falls, tubing and Busoga dance, with whole fish and fries.',
    about: 'Cruise to the Source of the Nile and out to Jinja Port, then spend time at Busowoko Falls with a water massage and flat-water tubing. A plate of whole fish and fries is part of the package.',
    items: ['Source of the Nile boat cruise', 'Lake Victoria cruise and Jinja Port visit', 'Busowoko Falls experience', 'Water massage safety fees', 'Flat-water tubing', 'Nature walk', 'Busoga cultural dance experience', 'Whole fish and fries', 'Transportation and entrance fees', 'Listed activity tips and applicable fees'] },

  { slug: 'eco-adventure-grand', cat: 'nature', name: 'Jinja Eco-Adventure Grand Package', card: 'Eco-Adventure Grand',
    price: 150, unit: perPerson, min: 4, minSoft: true, imgs: ['falls-sunset', 'sunset-cruise', 'river-tubing'], who: ['friends', 'company'], label: 'Included',
    intro: 'The full eco-adventure by day, then Jinja\'s nightlife with a guide and transport.',
    about: 'Everything on the water and at the falls, whole fish and fries, and then an evening out. Your nightlife guide and night transport are included, so nobody in the group has to drive.',
    items: ['Source of the Nile boat cruise', 'Lake Victoria cruise and Jinja Port visit', 'Busowoko Falls experience', 'Water massage safety fees', 'Flat-water tubing', 'Nature walk', 'Busoga cultural dance experience', 'Whole fish and fries', 'Jinja nightlife experience', 'Nightlife guide and transportation', 'Applicable entrance and activity fees'],
    note: 'Drinks, nightlife spending and personal purchases are separate. Ask us about them when you book.' },

  { slug: 'family-outing-resort-experience', cat: 'family', name: 'Jinja Family Outing & Resort Experience', card: 'Family outing and resort experience',
    price: 300, unit: perFamily, imgs: ['resort-pool', 'lakeside-lawn', 'resort-path', 'boat-guests'], who: ['family'], label: 'Highlights',
    intro: 'Boat cruises, selected resorts and Busowoko Falls for one family price.',
    about: 'An easy-going outing for parents and children. Cruise the Nile and Lake Victoria, visit selected resorts, and see Busowoko Falls, with time to relax in between.',
    items: ['Source of the Nile boat cruise', 'Lake Victoria boat cruise', 'Visits to selected resorts', 'Busowoko Falls experience', 'Family leisure and relaxation'],
    note: 'Resort facilities and entrance fees vary. We confirm which ones the family price covers before you book.' },

  { slug: 'nile-landmarks-waterfalls-family-tour', cat: 'family', name: 'Jinja Nile Landmarks & Waterfalls Family Tour', card: 'Nile landmarks and waterfalls family tour',
    price: 350, unit: perFamily, imgs: ['nile-dam-aerial', 'rapids-friends', 'nile-boat', 'river-sunset'], who: ['family'], label: 'Included',
    intro: 'The railway museum, the New Nile Bridge, Nalubaale Dam and two waterfalls, with a family lunch.',
    about: 'A sightseeing route for curious families. It links Jinja\'s railway history with the bridge and dam that cross the Nile, then carries on to Busowoko and Itanda Falls. Lunch for up to six is included.',
    items: ['Uganda Railway Museum visit', 'New Nile Bridge photography stop', 'Nalubaale Dam visit', 'Busowoko Falls experience', 'Itanda Falls visit', 'Applicable entrance fees', 'Family lunch for up to six guests'],
    note: 'Ask us about transport and guiding. We confirm both in your quote.' },

  { slug: 'corporate-team-building', cat: 'group', name: 'Corporate Team-Building Experience', card: 'Corporate team building',
    price: 1600, unit: '', transport: true, imgs: ['team-tug-of-war', 'team-lawn', 'team-game', 'team-group'], who: ['company'], label: 'Included',
    intro: 'A day of structured team activities with an instructor, lunch and return transport.',
    about: 'Take the team out of the office. A professional instructor runs the activities and draws out the lessons, lunch is served outdoors, and everyone leaves with a memory gift. It is designed for companies, NGOs, banks, institutions and regional business groups.',
    items: ['Return transportation to the venue', 'Outdoor lunch', 'Professional team-building instructor', 'Structured team-building activities and lessons', 'Surprise memory gifts for participants'],
    note: 'Tell us how many people are coming. We confirm the group size this price covers in your quote.' },

  { slug: 'multi-activity-adventure', cat: 'group', name: 'Jinja Multi-Activity Adventure Mini Package', card: 'Multi-activity adventure',
    price: 300, unit: perPerson, transport: true, imgs: ['zipline-platform', 'water-cycling', 'waterfall-massage', 'water-bike'], who: ['solo', 'friends', 'company'], label: 'Included',
    intro: 'Zip-lining, quad biking, water cycling, the Gogolo slide and Busowoko Falls in one package.',
    about: 'For people who want to try everything. Move between the zip-line, the quad bikes and the water, then cool off with a water massage and flat-water tubing. Lunch is at Busowoko Falls.',
    items: ['Transportation', 'Zip-lining', 'Water cycling', 'Gogolo slide', 'Busowoko Falls experience', 'Water massage', 'Flat-water tubing', 'Quad biking', 'Lunch at Busowoko Falls'] },

  { slug: 'white-water-rafting', cat: 'group', name: 'White Water Rafting on the River Nile', card: 'White water rafting, full day',
    price: 125, unit: perPerson, transport: true, duration: 'P1D', imgs: ['rafting-wave', 'rafting-raft', 'rafting-rapids', 'rafting-falls'], who: ['solo', 'friends', 'company'], label: 'Included',
    intro: 'One full day of rafting on the Nile, with meals, photographs and transport from and back to your hotel.',
    about: 'Paddle the Nile for a full day. Breakfast comes before the river, fruit is shared on a break mid-river, and lunch is included. You also get high-quality pictures of the day.',
    items: ['Transport to the starting point and back to your hotel', 'Breakfast', 'Lunch', 'Fruit during a break in the middle of the river', 'High-quality pictures'] },
];

// The stops on the home page's river, in the order the water reaches them. "match" finds the trips that list the place.
export const places = [
  { id: 'lake-victoria', name: 'Lake Victoria', text: 'Cruise the lake before the river starts. The Mini, Classic and Grand packages also visit Jinja Port.', short: 'A cruise on the lake, before the river starts.', match: /Lake Victoria/, img: 'boat-cruise-group' },
  { id: 'source-of-the-nile', name: 'Source of the Nile', text: 'Take a boat to the place where the River Nile leaves Lake Victoria.', match: /Source of the Nile/, img: 'source-of-the-nile' },
  { id: 'bridge-and-dam', name: 'New Nile Bridge and Nalubaale Dam', text: 'Stop for photographs at the bridge, then visit the dam.', match: /New Nile Bridge|Nalubaale/, img: 'nile-dam-aerial' },
  { id: 'busowoko-falls', name: 'Busowoko Falls', text: 'Stand under the water, then float the flat stretch on a tube.', short: 'Time at the falls and by the river.', match: /Busowoko/, img: 'rapids-friends' },
  { id: 'itanda-falls', name: 'Itanda Falls', text: 'A second waterfall, for families who want to see more of the river.', match: /Itanda/, img: 'falls-sunset' },
];

// The order of the trips on the home page.
export const homeOrder = ['white-water-rafting', 'eco-adventure-classic', 'family-outing-resort-experience', 'jinja-heritage-tour', 'multi-activity-adventure', 'eco-adventure-mini', 'jinja-market-photography-tour', 'nile-landmarks-waterfalls-family-tour', 'eco-adventure-grand', 'jinja-community-experience', 'corporate-team-building', 'charity-community-hope-tour'];

// The part of a photo to keep in view when it is cropped. Photos not listed keep their centre.
export const focus = { 'market-aisle': '50% 12%', 'charity-hug': '55% 35%', 'charity-handshake': '72% 50%', 'charity-donations': '62% 50%', 'charity-visit': '60% 50%', 'rafting-wave': '45% 50%', 'rafting-rapids': '35% 40%', 'airport-welcome': '35% 50%', 'rafting-raft': '50% 60%', 'nile-boat': '60% 50%', 'resort-pool': '50% 60%', 'source-of-the-nile': '50% 66%', 'zipline-platform': '50% 72%', 'waterfall-massage': '50% 62%', 'nile-dam-aerial': '50% 42%', 'falls-sunset': '50% 55%', 'team-tug-of-war': '60% 50%', 'river-tubing': '58% 60%', 'guide-and-guest': '50% 70%', 'river-sunset': '50% 74%', 'boat-guests': '50% 65%', 'rapids-friends': '50% 60%', 'sipi-falls-guide': '50% 65%', 'sipi-falls-banner': '50% 65%', 'sunset-cruise': '50% 65%', 'nile-jetty': '50% 60%', 'boat-cruise-group': '50% 60%', 'water-bike': '50% 40%', 'water-cycling': '50% 32%' };

export const alts = {
  'team-group': 'Team-building group with their banner on a lawn beside the Nile', 'team-tug-of-war': 'Colleagues pulling together in a tug of war', 'team-game': 'Team in yellow headbands working on a ground puzzle', 'team-lawn': 'Large team-building group gathered on a lawn by the river',
  'resort-pool': 'Guest relaxing beside a resort pool that overlooks the water', 'boat-guests': 'Guests in life jackets on a covered boat', 'lakeside-lawn': 'Palm trees and picnic tables on a lakeside lawn', 'sunset-couple': 'Couple watching the sunset over the river', 'resort-path': 'Stone path across a lawn to a resort house', 'rapids-friends': 'Three friends standing on rocks among the rapids', 'nile-dam-aerial': 'Aerial view of a curved dam on the River Nile', 'river-sunset': 'Sunset over the river and its rocks',
  'sunset-cruise': 'Guests on a boat cruise at sunset', 'source-of-the-nile': 'Group in life jackets at the Source of the Nile sign in Jinja', 'nile-boat': 'Covered tour boat carrying guests along the river',
  'water-bike': 'Guest riding a water bike', 'rafting-raft': 'Rafting crew in helmets waving from a yellow raft', 'rafting-team': 'Rafting group in helmets and life jackets before the trip', 'river-tubing': 'Guest floating down the river between rocks', 'falls-sunset': 'Waterfall on the river at sunset', 'kayaking': 'Four kayakers raising their arms on the water', 'boat-cruise-group': 'Guests seated along both sides of a cruise boat', 'zipline-platform': 'Two guests in harnesses on a zip-line platform', 'rafting-falls': 'Rafting group with paddles on a rock beside the rapids', 'waterfall-massage': 'Guest smiling under a waterfall', 'water-cycling': 'Two guests in life jackets riding water bikes',
  'nile-jetty': 'Traveller resting on a wooden jetty at the Source of the Nile', 'sipi-falls-guide': 'Guide standing beneath a tall waterfall at Sipi', 'sipi-falls-banner': 'Guide holding a banner in front of Sipi Falls', 'falls-bridge': 'White footbridge above the rapids', 'guide-and-guest': 'Atlas Uganda Explorers guide with a guest beside the rapids', 'rafting-rapid': 'Raft entering white water on the Nile',
  'rafting-wave': 'Raft crew paddling through a breaking wave', 'rafting-rapids': 'Guide steering a yellow raft of guests through white water', 'shuttle-minibus': 'White minibus parked on a paved yard', 'airport-welcome': 'Atlas Uganda Explorers team member beside a van in an airport car park',
  'hotel-courtyard': 'Hotel courtyard at dusk, with plants along four floors of balconies',
  'market-stall': 'Market stall stacked with cabbages, peppers, beans and cucumbers', 'market-aisle': 'Aisle between banana and vegetable stalls in a covered market', 'market-chillies': 'Red chillies in a sack beside a basket of beans and a pile of pineapples', 'market-herbs': 'Ginger, onions, peppers, herbs and cucumbers on a market stall',
  'charity-hug': 'Two people hugging outside a house', 'charity-handshake': 'Two people clasping hands and smiling outside a house', 'charity-donations': 'Bananas, pineapples and a box of donations on a patterned mat', 'charity-visit': 'People seated together outdoors, two of them clasping hands',
};

// Business facts and page wording that do not change often. Packages and photos live in the database.
export const site = {
  name: 'Atlas Uganda Explorers',
  url: 'https://atlasugandaexplorers.com',
  tagline: "Gateway to Nature's Wonders",
  email: 'atlasugandaexplorers@gmail.com',
  phone: '+256 752 983 701',
  phoneRaw: '256752983701',
  street: 'Plot 32/34 Kutch Road East, Ground Floor, Royal Park Hotel Building',
  landmark: 'Opposite Jinja Central Market, next to Jinja Taxi Park',
  city: 'Jinja',
  map: 'https://www.google.com/maps?cid=2876403368028462159',
  // The Google Business Profile. Copy the rating and count from it as they are, and change the month when you do.
  google: { url: 'https://www.google.com/maps?cid=2876403368028462159', rating: '4.9', reviews: 7, checked: 'January 2027' },
  // Add full profile addresses here and they appear in the footer and in the search data.
  social: [] as string[],
};

export const nav = [
  ['/tours', 'Trips and prices'], ['/services', 'Services'], ['/guides', 'Jinja guide'], ['/about', 'About'], ['/faq', 'Questions'], ['/contact', 'Contact'],
] as const;

export const categories = [
  { id: 'culture', name: 'Culture, community and heritage' },
  { id: 'nature', name: 'Nature, Nile and eco-adventure' },
  { id: 'family', name: 'Family and leisure' },
  { id: 'group', name: 'Adventure, groups and team building' },
] as const;

export const whoOptions = [['', 'with anyone'], ['solo', 'alone or as two'], ['friends', 'with friends'], ['family', 'with family'], ['company', 'with my company']];
export const catOptions = [['', 'to see everything'], ['nature', 'the Nile and nature'], ['culture', 'culture and heritage'], ['family', 'an easy family day'], ['group', 'adventure or team days']];

// The stops on the home page's river, in the order the water reaches them. "match" finds the trips that list the place.
export const places = [
  { id: 'lake-victoria', name: 'Lake Victoria', text: 'Cruise the lake before the river starts. The Mini, Classic and Grand packages also visit Jinja Port.', short: 'A cruise on the lake, before the river starts.', match: /Lake Victoria/i, img: 'boat-cruise-group' },
  { id: 'source-of-the-nile', name: 'Source of the Nile', text: 'Take a boat to the place where the River Nile leaves Lake Victoria.', match: /Source of the Nile/i, img: 'source-of-the-nile' },
  { id: 'bridge-and-dam', name: 'New Nile Bridge and Nalubaale Dam', text: 'Stop for photographs at the bridge, then visit the dam.', match: /New Nile Bridge|Nalubaale/i, img: 'nile-dam-aerial' },
  { id: 'busowoko-falls', name: 'Busowoko Falls', text: 'Stand under the water, then float the flat stretch on a tube.', short: 'Time at the falls and by the river.', match: /Busowoko/i, img: 'rapids-friends' },
  { id: 'itanda-falls', name: 'Itanda Falls', text: 'A second waterfall, for families who want to see more of the river.', match: /Itanda/i, img: 'falls-sunset' },
];

export const services = [
  ['family-and-group-tours', 'Family and group tours', 'Itineraries for families and groups of all sizes, arranged so that everyone has something to enjoy.', 'boat-guests', '/tours?who=family', 'See family tours'],
  ['custom-itineraries', 'Custom itineraries and quotes', 'Tell us your dates, interests and budget. We prepare a travel itinerary and a quote for you, in Jinja or further across Uganda.', 'nile-jetty', '/contact', 'Request an itinerary'],
  ['shuttle', 'Shuttle services', 'Transport for individuals and groups. Send us the pick-up point, destination, date and number of passengers for a quote.', 'shuttle-minibus', '/contact', 'Ask for a shuttle quote'],
  ['team-building', 'Corporate team building', 'A day of structured activities with a professional instructor, outdoor lunch and return transport.', 'team-game', '/tours?who=company', 'See team building'],
  ['couples', 'Honeymoon and couple trips', 'Quiet cruises, sunsets and time together for honeymoons and anniversaries.', 'sunset-couple', '/contact', 'Plan a couple trip'],
  ['guided-tours', 'Guided tours and safaris', 'Tours with knowledgeable guides, from Jinja to destinations across Uganda.', 'guide-and-guest', '/tours', 'See tours'],
  ['hotels', 'Hotel booking and reservations', 'We help you find and book a place to stay in Jinja, from budget to luxury.', 'hotel-courtyard', '/contact', 'Ask about hotels'],
  ['airport', 'Airport meet and greet', 'Someone to meet you when you land and help you start the journey.', 'airport-welcome', '/contact', 'Arrange a meeting'],
] as const;

// Photos the page layouts use by name. The dashboard can replace these but not delete them.
export const sitePhotos = [...new Set<string>([...places.map((p) => p.img), ...services.map((s) => s[3]),
  'river-tubing', 'river-sunset', 'team-tug-of-war', 'guide-and-guest', 'sipi-falls-guide', 'sipi-falls-banner', 'kayaking', 'falls-bridge', 'team-group', 'nile-boat'])];

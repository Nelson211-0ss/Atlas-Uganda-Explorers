// Travel guides. Facts that are not the company's own come from the sources listed with each guide. Check them when you change "updated".
// Text may hold links written as [words](/address). Prices and trips come from the packages, so nothing here repeats them.
import type { Package } from './types';

export type Section = { h: string; text: string[]; items?: string[]; table?: { head: string[]; rows: string[][] } };
export type Guide = {
  slug: string; name: string; h1: string; title: string; desc: string; photo: string; updated: string;
  answer: string; sections: Section[]; qs: [string, string][]; trips: (p: Package) => boolean; tripsHeading: string;
  place?: { type: string; name: string }; sources: [string, string][];
};
const has = (re: RegExp) => (p: Package) => p.items.some((i) => re.test(i));
const by = (...slugs: string[]) => (p: Package) => slugs.includes(p.slug);

export const guides: Guide[] = [
  {
    slug: 'things-to-do-in-jinja', name: 'Things to do in Jinja', h1: 'Things to do in Jinja', photo: 'boat-cruise-group', updated: '2027-01-01',
    title: 'Things to Do in Jinja, Uganda: a Local Guide',
    desc: 'What to do in Jinja, Uganda: the Source of the Nile, rafting, Busowoko Falls, markets and family days, with plans for one or two days and real prices.',
    answer: 'The best things to do in Jinja are a boat ride to the Source of the Nile, white water rafting, and an afternoon at Busowoko Falls. If you have one day, pair the boat ride with the falls. If you have two, give the second day to rafting.',
    sections: [
      { h: 'On the river and the lake', text: ['Jinja sits where the Nile leaves Lake Victoria, so most days here start on the water.'], items: ['Boat ride to the [Source of the Nile](/guides/source-of-the-nile)', 'Lake Victoria cruise and Jinja Port', '[White water rafting](/packages/white-water-rafting)', 'Kayaking, jet skiing and sport fishing, on request', 'Sunset cruise'] },
      { h: 'At the waterfalls', text: ['[Busowoko Falls](/guides/waterfalls-near-jinja) is where you get in: a water massage, then a float on a tube. Itanda Falls is for looking, because its rapids are among the most powerful on this part of the river.'] },
      { h: 'In town', text: ['Our office is opposite Jinja Central Market, and a walk between the stalls is the cheapest good morning in the city. The railway museum and Busoga culture fill an easy half day.'], items: ['[Market and photography walk](/packages/jinja-market-photography-tour)', '[Culture and heritage tour](/packages/jinja-heritage-tour)', '[A visit to a local community](/packages/jinja-community-experience)'] },
      { h: 'On land, at speed', text: ['Zip-lining, quad biking, water cycling and the Gogolo slide can be done in one go on our [multi-activity package](/packages/multi-activity-adventure). Ask us to add bungee jumping or horse riding.'] },
      { h: 'One day or two?', text: ['One day: a morning boat ride to the source, then Busowoko Falls after lunch. The [Eco-Adventure packages](/tours#compare) follow this plan.', 'Two days: add a full day of rafting, or the bridge, dam and waterfalls on the [Nile landmarks family tour](/packages/nile-landmarks-waterfalls-family-tour).'] },
    ],
    qs: [
      ['How many days do you need in Jinja?', 'One full day covers the Source of the Nile and Busowoko Falls. Stay for two if you want to raft as well, because rafting takes a day of its own.'],
      ['Is Jinja good for families?', 'Yes. Boat cruises, resorts and family lunches suit children, and our family packages are one price for the family. Keep children away from the edge at the falls, because the rocks are slippery.'],
      ['Can you visit Jinja as a day trip from Kampala?', 'Yes. It is about 80 km each way, so leave early to have a full day.'],
    ],
    trips: () => true, tripsHeading: 'What it costs with us', place: { type: 'City', name: 'Jinja' },
    sources: [['Wikivoyage: Jinja', 'https://en.wikivoyage.org/wiki/Jinja'], ['Daily Monitor: Itanda Falls', 'https://www.monitor.co.ug/uganda/lifestyle/reviews-profiles/itanda-falls-jinja-s-hidden-jewel-1522642']],
  },
  {
    slug: 'source-of-the-nile', name: 'Source of the Nile', h1: 'Visiting the Source of the Nile', photo: 'source-of-the-nile', updated: '2027-01-01',
    title: 'Source of the Nile, Jinja: How to Visit',
    desc: 'How to visit the Source of the Nile in Jinja, Uganda: where it is, what you see, how long the boat ride takes, and which trips include it.',
    answer: 'The Source of the Nile is in Jinja, Uganda, at the point where the river leaves Lake Victoria. You visit it by boat, and the ride takes about 30 minutes. A sign marks the spot where the Nile begins its journey to the Mediterranean.',
    sections: [
      { h: 'What you will see', text: ['There is a sign to stand beside, a moving line of water where the lake turns into a river, and a lot of birds. Small shops and a boat dock are close to the marker. There is also a memorial to Mahatma Gandhi, some of whose ashes were scattered here.'] },
      { h: 'Why this is called the source', text: ['In 1862 the explorer John Hanning Speke reached Ripon Falls, where Lake Victoria spilled into the Nile, and declared it the source of the river. People had lived beside it long before he arrived.', 'You will not see the falls today. The dam completed downstream in 1954 raised the water and covered them, and a ripple on the surface is what remains. Rivers also flow into Lake Victoria, which is why some geographers look further upstream.'] },
      { h: 'How to plan the visit', text: ['The boat ride is short, so most people combine it with something else. Go early for calm water and birds, or late for the light.'], items: ['Bring a hat, sunscreen and a phone pouch', 'Wear the life jacket for the whole ride', 'Add [Busowoko Falls](/guides/waterfalls-near-jinja) to make a full day'] },
    ],
    qs: [
      ['Where exactly is the Source of the Nile?', 'It is in Jinja, in eastern Uganda, where the Nile flows out of Lake Victoria. Jinja is about 80 km east of Kampala by road.'],
      ['How long does the boat ride take?', 'About 30 minutes to the marker. Allow longer if you want to continue onto Lake Victoria.'],
      ['Can you still see Ripon Falls?', 'No. The falls were covered when the dam downstream was completed in 1954. You can see the water ripple where they used to be.'],
    ],
    trips: has(/Source of the Nile/i), tripsHeading: 'Trips that go to the source', place: { type: 'TouristAttraction', name: 'Source of the Nile' },
    sources: [['Fodor’s: Jinja and the River Nile', 'https://www.fodors.com/world/africa-and-middle-east/uganda/jinja-and-the-river-nile'], ['Atlas Obscura: Source of the Nile at Jinja', 'https://www.atlasobscura.com/places/source-of-the-nile-at-jinja'], ['Wikipedia: Jinja, Uganda', 'https://en.wikipedia.org/wiki/Jinja,_Uganda'], ['Wikivoyage: Jinja', 'https://en.wikivoyage.org/wiki/Jinja']],
  },
  {
    slug: 'waterfalls-near-jinja', name: 'Busowoko and Itanda Falls', h1: 'Busowoko and Itanda Falls', photo: 'waterfall-massage', updated: '2027-01-01',
    title: 'Busowoko Falls and Itanda Falls, Jinja: a Guide',
    desc: 'Busowoko Falls or Itanda Falls? How far each is from Jinja, what you can do there, how the water massage works, and how to stay safe.',
    answer: 'Busowoko Falls, about 19 km from Jinja, is the waterfall to visit if you want to get in the water. Itanda Falls, about 30 km from Jinja, is wilder and is for watching. Both are on the Nile, and one trip can cover the two.',
    sections: [
      { h: 'Busowoko and Itanda compared', text: [], table: { head: ['', 'Busowoko Falls', 'Itanda Falls'], rows: [['Distance from Jinja', 'About 19 km', 'About 30 km'], ['Best for', 'Water massage, tubing, a long afternoon', 'Watching big rapids, photographs'], ['In the water?', 'Yes, with a guide', 'No. The currents are dangerous'], ['Road', 'Rough and dusty, slippery after rain', 'Partly unpaved and poorly signed']] } },
      { h: 'What a water massage is', text: ['You crouch in a natural basin in the rock while the river pours over your back and shoulders. It is strong. Go with a guide, tie your swimwear tightly, and step out when you have had enough. The level of the river changes, so on some days the basin is fuller than on others.'] },
      { h: 'Staying safe at the falls', text: ['The rocks at both falls are slippery, and the water is stronger than it looks.'], items: ['Get in only where your guide says so', 'Wear shoes with grip', 'Do not swim at Itanda', 'Hold children’s hands near the edge', 'Tell us if anyone in the group cannot swim'] },
      { h: 'What happened to Bujagali Falls?', text: ['Older guidebooks send you to Bujagali Falls. They are under water now, covered by the reservoir of the Bujagali dam. Busowoko is the place people go instead.'] },
    ],
    qs: [
      ['How far is Busowoko Falls from Jinja?', 'About 19 km, in Budondo on the east bank of the Nile. The last part of the road is rough, so a high vehicle helps.'],
      ['Can you swim at Busowoko Falls?', 'You can get into the water with a guide for the water massage and for flat-water tubing. You should be comfortable in water, and you should stay where the guide tells you.'],
      ['What should I bring to the falls?', 'Swimwear, a towel, dry clothes, shoes with grip, sunscreen and a waterproof pouch for your phone.'],
    ],
    trips: has(/Busowoko|Itanda/i), tripsHeading: 'Trips that go to the falls', place: { type: 'TouristAttraction', name: 'Busowoko Falls' },
    sources: [['Daily Monitor: Water massage at Busowoko Falls', 'https://www.monitor.co.ug/uganda/lifestyle/travel/a-sweet-pain-water-massage-awaits-you-at-busowoko-falls-3985648'], ['Daily Monitor: Busowoko, weekend hideout', 'https://www.monitor.co.ug/uganda/lifestyle/travel/busowoko-the-fastest-growing-weekend-hideout-in-jinja-city-3858780'], ['Daily Monitor: Itanda Falls', 'https://www.monitor.co.ug/uganda/lifestyle/reviews-profiles/itanda-falls-jinja-s-hidden-jewel-1522642']],
  },
  {
    slug: 'sipi-falls', name: 'Sipi Falls', h1: 'Sipi Falls and Mount Elgon', photo: 'sipi-falls-guide', updated: '2027-01-01',
    title: 'Sipi Falls Tour from Jinja: What to Expect',
    desc: 'Sipi Falls guide: three waterfalls on Mount Elgon, how long the hikes take, coffee tours and abseiling, and how to plan a trip there from Jinja.',
    answer: 'Sipi Falls is a set of three waterfalls on the slopes of Mount Elgon, in eastern Uganda. The tallest drops almost 100 metres. You walk between them with a local guide, and it is best as an overnight trip. We plan Sipi trips to order from Jinja.',
    sections: [
      { h: 'The three waterfalls', text: ['The Sipi River falls three times on its way down the mountain. The lowest is the tallest, at just under 100 metres, and it is the one in most photographs. Sipi village is at about 1,775 metres, so evenings are cool.'] },
      { h: 'How long the walks take', text: [], table: { head: ['Walk', 'Time'], rows: [['Trading centre to the foot of the main fall', 'About 20 minutes each way'], ['On to the caves above the river', 'Another 20 to 30 minutes']] } },
      { h: 'What else to do there', text: ['Arabica coffee grows all over these slopes, and a coffee tour takes you from the tree to the cup.'], items: ['Coffee tour', 'Abseiling beside the highest fall', 'Caves', 'King’s Viewpoint over the Karamoja plains', 'Guided hiking and camping on Mount Elgon'] },
      { h: 'Getting there', text: ['Sipi is about 45 km from Mbale on a good road, and about 270 km from Kampala. Jinja is on the way, so the two fit together well: a day or two on the Nile, then the mountain.'] },
    ],
    qs: [
      ['How much does a Sipi Falls tour cost?', 'We quote each Sipi trip separately, because the price depends on your dates, group size, transport and where you stay. Send us those on WhatsApp for a quote.'],
      ['Can you do Sipi Falls in one day from Jinja?', 'It makes a very long day. We suggest staying one night, so that you can walk to the falls without rushing.'],
      ['Do you need a guide at Sipi Falls?', 'Yes, plan on having one. The paths cross private land, and the fee for a local guide includes something for the landowners.'],
    ],
    trips: () => false, tripsHeading: '', place: { type: 'TouristAttraction', name: 'Sipi Falls' },
    sources: [['Bradt Guides: Sipi Falls', 'https://www.bradtguides.com/?p=19252'], ['Wikipedia: Sipi Falls', 'https://en.wikipedia.org/wiki/Sipi_Falls']],
  },
  {
    slug: 'kampala-to-jinja', name: 'Kampala to Jinja', h1: 'How to get from Kampala to Jinja', photo: 'shuttle-minibus', updated: '2027-01-01',
    title: 'Kampala to Jinja: Distance, Time and Transport',
    desc: 'Kampala to Jinja is about 80 km and usually takes two to three hours by road. Compare shared taxis, private shuttles and airport pick-ups.',
    answer: 'Jinja is about 80 km east of Kampala by road, and the drive usually takes two to three hours because of traffic. You can take a shared minibus taxi, drive, or book a private shuttle. From Entebbe Airport it is about 117 km.',
    sections: [
      { h: 'Your options', text: [], table: { head: ['How', 'Good for', 'Keep in mind'], rows: [['Shared taxi or coaster', 'The lowest fare', 'Leaves when full, little room for bags'], ['Private shuttle', 'Groups, families, luggage', 'Agree the price and pick-up point first'], ['Your own car', 'Stopping on the way', 'Trucks and slow traffic on a single carriageway']] } },
      { h: 'The route', text: ['The road runs through Mukono and Lugazi, passes Mabira Forest, and crosses the Nile at Njeru just before Jinja. Leave Kampala before the morning traffic if you are coming for the day.'] },
      { h: 'From Entebbe Airport', text: ['The airport is on the far side of Kampala, so allow at least an hour more than from the city. If you land in the evening, think about sleeping in Entebbe or Kampala and travelling in daylight.'] },
      { h: 'Let us drive you', text: ['We run [shuttles](/services#shuttle) and [airport meet and greet](/services#airport). Send the pick-up point, date, time and number of passengers for a quote.'] },
    ],
    qs: [
      ['How far is Jinja from Kampala?', 'About 80 km by road, which usually takes two to three hours.'],
      ['How far is Jinja from Entebbe Airport?', 'About 117 km by road. You pass through or around Kampala, so traffic decides how long it takes.'],
      ['Where do taxis arrive in Jinja?', 'Many stop at Jinja Taxi Park, in the centre. Our office is next to it, in the Royal Park Hotel Building opposite Jinja Central Market.'],
    ],
    trips: (p) => p.transport, tripsHeading: 'Trips with transport included',
    sources: [['Wikivoyage: Jinja', 'https://en.wikivoyage.org/wiki/Jinja'], ['Wikipedia: Kampala–Jinja Highway', 'https://en.wikipedia.org/wiki/Jinja_Road']],
  },
  {
    slug: 'best-time-to-visit-jinja', name: 'Best time to visit Jinja', h1: 'The best time to visit Jinja', photo: 'river-sunset', updated: '2027-01-01',
    title: 'Best Time to Visit Jinja: Weather by Month',
    desc: 'When to visit Jinja, Uganda: temperature, rainfall and wet days for every month, the driest months, and what to pack for the river.',
    answer: 'You can visit Jinja all year. January, February and June to August are usually the driest months, and April is the wettest. Days are warm in every month, with highs of 27 to 30°C, and rain often falls in bursts rather than all day.',
    sections: [
      { h: 'Jinja weather by month', text: ['These are long-term averages. Any single week can be wetter or drier.'], table: { head: ['Month', 'High', 'Low', 'Rain', 'Wet days'], rows: [['January', 29, 16, 73, 11], ['February', 30, 16, 86, 13], ['March', 29, 17, 141, 17], ['April', 28, 17, 219, 22], ['May', 28, 17, 160, 21], ['June', 27, 16, 82, 13], ['July', 27, 15, 75, 12], ['August', 28, 16, 83, 14], ['September', 28, 16, 107, 16], ['October', 29, 16, 133, 19], ['November', 28, 16, 159, 19], ['December', 29, 16, 104, 14]].map(([m, hi, lo, mm, d]) => [`${m}`, `${hi}°C`, `${lo}°C`, `${mm}\u00a0mm`, `${d}`]) } },
      { h: 'Does rain stop the trips?', text: ['Usually not. On the river you get wet anyway. Rain matters more for the road to the falls, which turns muddy. If the forecast looks bad, message us before you set out.'] },
      { h: 'What to pack', text: [], items: ['Swimwear and a towel', 'A light rain jacket', 'Shoes with grip that can get wet', 'Sunscreen and a hat', 'Insect repellent', 'Something warm for evenings and for Sipi'] },
    ],
    qs: [
      ['What is the driest month in Jinja?', 'January and July have the least rain on average, at about 73 and 75 mm.'],
      ['What is the rainiest month in Jinja?', 'April, with about 219 mm of rain over 22 wet days on average.'],
      ['Can you raft the Nile in the rainy season?', 'Yes. Rafting runs through the year, because the flow of the Nile here is controlled by the dams near Lake Victoria.'],
    ],
    trips: by('white-water-rafting', 'eco-adventure-classic', 'jinja-heritage-tour'), tripsHeading: 'Trips for any season',
    sources: [['Weather2Travel: Jinja climate', 'https://weather2travel.com/uganda/jinja/climate/']],
  },
];
export const guidePath = (g: Pick<Guide, 'slug'>) => `/guides/${g.slug}`;
// Which guide explains each stop on the home page's river
export const guideForPlace: Record<string, string> = { 'source-of-the-nile': 'source-of-the-nile', 'busowoko-falls': 'waterfalls-near-jinja', 'itanda-falls': 'waterfalls-near-jinja' };
export const guidesFor = (p: Package) => guides.filter((g) => (g.slug === 'things-to-do-in-jinja' ? false : g.trips(p)) || g.slug === 'best-time-to-visit-jinja').slice(0, 3);

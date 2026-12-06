import { cardTrips } from "./cardTrips.ts";
import type { Trip } from "./types.ts";

/**
 * Sample content from the approved design. Replace this module with an API call when real trips
 * exist: nothing else in the app knows where trips come from.
 *
 * Dates other than the start are worked out in `domain/dates.ts`, so they can't disagree.
 */
/** Trips with full pages, plus the first few card-only trips. Tests of the filter logic use these. */
export const featuredTrips: Trip[] = [
  {
    id: "table",
    slug: "the-long-table",
    title: "The long table",
    place: "Alentejo, Portugal",
    location: { country: "PT", regions: ["Évora", "Beja", "Portalegre"], cities: ["Évora"] },
    summary: "Bake with the village baker, then cook for the neighbours.",
    photo: "table",
    moods: ["eat", "slow"],
    days: 5,
    pace: "slow",
    groupSize: "5 to 8 people",
    priceFrom: 890,
    months: [4, 9],
    suits: ["solo", "two", "group"],
    details: {
      length: "Five days",
      intro:
        "Five days of baking, walking and eating well with up to seven people you haven’t met yet.",
      facts: {
        pace: "Up to 6 km of walking a day, and two free afternoons",
        group: "One host with you throughout",
        solo: "Every dinner is shared, so nobody eats alone",
        room: "Four nights in one farmhouse",
      },
      story: [
        "You’ll stay in a working farmhouse outside Évora and spend most of your time within a few kilometres of it. Some mornings start early. Most evenings end late.",
        "You’ll cook with people who live here, walk where they walk, and eat at the same table every night. By the last dinner, your group does the hosting.",
      ],
      itinerary: [
        {
          title: "Thursday: arrive hungry",
          moments: [
            {
              time: "Afternoon",
              title: "Meet at Évora station",
              text: "Inês drives you to the farmhouse. Unpack, then look around.",
            },
            {
              time: "Evening",
              title: "Dinner before introductions",
              text: "Cook and eat first. Job titles can wait.",
              detour: true,
            },
          ],
        },
        {
          title: "Friday: bread",
          moments: [
            {
              time: "Morning",
              title: "Bake with the village baker",
              text: "A 7:00 start. Breakfast is whatever comes out of the oven.",
            },
            { time: "Afternoon", title: "Free time", text: "Sleep, read or borrow a bicycle." },
            {
              time: "Evening",
              title: "Dinner at a neighbour’s",
              text: "Walk over with the bread you made and swap it for a seat.",
              detour: true,
            },
          ],
        },
        {
          title: "Saturday: the long way round",
          moments: [
            {
              time: "Morning",
              title: "Walk through the cork oaks",
              text: "An easy 6 km with a stop for coffee.",
            },
            {
              time: "Afternoon",
              title: "The group picks the turning",
              text: "At the last crossroads, you decide which way to go.",
              detour: true,
            },
            {
              time: "Evening",
              title: "A simple supper",
              text: "Soup, bread and an early night if you want one.",
            },
          ],
        },
        {
          title: "Sunday: your turn to host",
          moments: [
            {
              time: "Morning",
              title: "Shop for dinner in Évora",
              text: "Plan a menu together and split the list.",
            },
            {
              time: "Afternoon",
              title: "Free time",
              text: "Stay in town or head back to the farmhouse.",
            },
            {
              time: "Evening",
              title: "You set the long table",
              text: "Your group cooks for the people you’ve met this week.",
              detour: true,
            },
          ],
        },
        {
          title: "Monday: one last breakfast",
          moments: [
            {
              time: "Morning",
              title: "Breakfast, no hurry",
              text: "Finish the bread and swap numbers if you’d like to.",
            },
            {
              time: "Midday",
              title: "Back at Évora station",
              text: "You’ll be there by 12:00 Portugal time.",
            },
          ],
        },
      ],
      bandPhoto: "bread",
      host: {
        name: "Inês",
        bio: [
          "Inês Carvalho lives four kilometres from the farmhouse and has baked with the village baker since childhood.",
          "Inês meets you at the station, joins every shared meal and stays until the last breakfast. You’ll get a direct number before you travel.",
        ],
      },
      suited: [
        "You’d rather know one place than see six",
        "You’re happy to cook, at any skill level",
        "You want company, with time to yourself",
      ],
      unsuited: [
        "You want nightlife or a beach",
        "You need step-free access, as the farmhouse has stairs",
        "You can’t eat gluten, as flour is everywhere",
      ],
      schedule: "Every trip runs Thursday to Monday.",
      included: [
        "Four nights in the farmhouse",
        "Every breakfast and dinner",
        "Baking, walks and all ingredients",
        "Transfers to and from Évora station",
      ],
      excluded: [
        "Flights and travel to Évora",
        "Travel insurance and visa fees",
        "Lunch on your free afternoons",
      ],
      minimumPeople: 5,
      places: 8,
      nights: 4,
      roomPrice: { shared: 890, private: 1070 },
      extraNight: {
        label: "Wednesday night",
        text: "Stay at the farmhouse the night before, with breakfast.",
        price: 85,
      },
      departures: [
        { id: "apr", start: "2027-04-15", placesLeft: 3 },
        { id: "may", start: "2027-05-13", placesLeft: 0 },
        { id: "sep", start: "2027-09-16", placesLeft: 6 },
      ],
      meeting: {
        point: "Évora station",
        by: "15:00 Portugal time",
        travel: "The nearest major airport is Lisbon.",
        summary:
          "Meet at Évora station on Thursday by 15:00 Portugal time. The nearest major airport is Lisbon.",
      },
      visa: { label: "Portugal’s official visa site", url: "https://vistos.mne.gov.pt/en/" },
      needsHint: "There’s flour in the kitchen every day.",
      confirmationTitle: "There’s a seat for you at the long table",
      countdownName: "the long table",
      arrivalNote: "arrive hungry",
      fellowTravellers: [
        { id: "priya", name: "Priya", text: "Bringing a sourdough starter. It has a name." },
        { id: "jonas", name: "Jonas", text: "First trip on my own. Keen walker, slow cook." },
      ],
    },
  },
  {
    id: "clay",
    slug: "clay-and-salt",
    title: "Clay and salt",
    place: "Sifnos, Greece",
    location: { country: "GR", regions: ["South Aegean"], cities: [] },
    summary: "Learn to throw a pot, then swim while it dries.",
    photo: "clay",
    moods: ["make", "slow"],
    days: 6,
    pace: "slow",
    groupSize: "4 to 6 people",
    priceFrom: 980,
    months: [5, 10],
    suits: ["solo", "two"],
    details: {
      length: "Six days",
      intro:
        "Six days of making pots, swimming and eating outside with up to five people you haven’t met yet.",
      facts: {
        pace: "About three hours in the studio most days, and plenty of free time",
        group: "One host with you throughout",
        solo: "Every dinner is shared, so nobody eats alone",
        room: "Five nights in the studio house",
      },
      story: [
        "You’ll stay above a working pottery studio, a short walk from the sea. Your first pots will probably collapse. So did everyone’s.",
        "Mornings are for clay and afternoons are mostly for salt water. Pots need longer to dry than you’ll have, so Eleni fires them after you leave and posts one to you.",
      ],
      itinerary: [
        {
          title: "Saturday: off the ferry",
          moments: [
            {
              time: "Afternoon",
              title: "Meet at Kamares port",
              text: "Eleni drives you up to the studio house. Unpack, then find the sea.",
            },
            {
              time: "Evening",
              title: "Dinner on other people’s pots",
              text: "Every dish was made here, including the wonky ones.",
              detour: true,
            },
          ],
        },
        {
          title: "Sunday: your first pot",
          moments: [
            {
              time: "Morning",
              title: "Sit down at the wheel",
              text: "Learn to centre the clay. It’s harder than it looks.",
            },
            {
              time: "Afternoon",
              title: "Free time",
              text: "Swim, sleep or go back for another try.",
            },
            {
              time: "Evening",
              title: "Walk up for supper",
              text: "Follow the old steps to the village and eat in the square.",
            },
          ],
        },
        {
          title: "Monday: where it comes from",
          moments: [
            {
              time: "Morning",
              title: "Dig your own clay",
              text: "Leave the studio and follow Eleni up the hill with a bucket.",
              detour: true,
            },
            {
              time: "Afternoon",
              title: "Build without a wheel",
              text: "Use your hands, a board and whatever you dug up.",
            },
            {
              time: "Evening",
              title: "Dinner at the house",
              text: "Grilled fish, greens and an early night.",
            },
          ],
        },
        {
          title: "Tuesday: no clay today",
          moments: [
            { time: "Morning", title: "Free time", text: "Nobody will ask where you’re going." },
            {
              time: "Midday",
              title: "Lunch across the bay",
              text: "Swim to it, or take the path and carry the dry clothes.",
              detour: true,
            },
            {
              time: "Evening",
              title: "Easy supper",
              text: "Bread, cheese and tomatoes on the terrace.",
            },
          ],
        },
        {
          title: "Wednesday: finish and feast",
          moments: [
            {
              time: "Morning",
              title: "Trim and decorate",
              text: "Choose the one pot you want to keep.",
            },
            { time: "Afternoon", title: "Free time", text: "Last long swim." },
            {
              time: "Evening",
              title: "Cook in clay",
              text: "Chickpeas bake for hours in a clay pot, the island way.",
              detour: true,
            },
          ],
        },
        {
          title: "Thursday: leave it behind",
          moments: [
            {
              time: "Morning",
              title: "Breakfast, then goodbye to your pot",
              text: "Eleni fires it once it’s dry and posts it to you.",
            },
            {
              time: "Midday",
              title: "Back at Kamares port",
              text: "You’ll be there by 12:00 Greek time.",
            },
          ],
        },
      ],
      bandPhoto: "cove",
      host: {
        name: "Eleni",
        bio: [
          "Eleni Vassilaki learned to throw pots from a grandfather, in the same studio you’ll use.",
          "Eleni meets you at the port, teaches every session and joins every shared meal. You’ll get a direct number before you travel.",
        ],
      },
      suited: [
        "You want to learn something with your hands",
        "You don’t mind being bad at it first",
        "You like a swim more than a schedule",
      ],
      unsuited: [
        "You want nightlife or room service",
        "Ferries make you ill, as there’s no airport",
        "You need step-free access, as the studio has stairs",
      ],
      schedule: "Every trip runs Saturday to Thursday.",
      included: [
        "Five nights in the studio house",
        "Every breakfast and dinner",
        "Studio time, clay and one finished pot, posted to you",
        "Transfers to and from Kamares port",
      ],
      excluded: ["Flights and the ferry to Sifnos", "Travel insurance and visa fees", "Lunches"],
      minimumPeople: 4,
      places: 6,
      nights: 5,
      roomPrice: { shared: 980, private: 1220 },
      extraNight: {
        label: "Friday night",
        text: "Stay at the studio house the night before, with breakfast.",
        price: 90,
      },
      departures: [
        { id: "may", start: "2027-05-08", placesLeft: 4 },
        { id: "oct", start: "2027-10-02", placesLeft: 2 },
      ],
      meeting: {
        point: "Kamares port",
        by: "17:00 Greek time",
        travel:
          "Ferries leave from Piraeus, near Athens airport. If you land late, stay the night in Athens.",
        summary:
          "Meet at Kamares port on Saturday by 17:00 Greek time. Ferries leave from Piraeus, near Athens airport. If you land late, stay the night in Athens.",
      },
      visa: { label: "Greece’s foreign ministry site", url: "https://www.mfa.gr/en/" },
      needsHint: "Tell us about allergies, or anything that makes sitting at a wheel difficult.",
      confirmationTitle: "There’s a wheel waiting for you on Sifnos",
      countdownName: "Sifnos",
      arrivalNote: "off the ferry",
      fellowTravellers: [
        { id: "priya", name: "Priya", text: "I’ve broken every mug I own. Here to make more." },
        {
          id: "jonas",
          name: "Jonas",
          text: "First trip on my own. Strong swimmer, nervous potter.",
        },
      ],
    },
  },
  {
    id: "sauna",
    slug: "hot-cold-repeat",
    title: "Hot, cold, repeat",
    place: "Tampere, Finland",
    location: { country: "FI", regions: ["Pirkanmaa"], cities: ["Tampere"] },
    summary: "A weekend of saunas, lake swims and very little else.",
    photo: "sauna",
    moods: ["slow", "outside"],
    days: 3,
    pace: "slow",
    groupSize: "5 to 8 people",
    priceFrom: 520,
    months: [3, 10],
    suits: ["solo", "two", "group"],
    details: {
      length: "Three days",
      intro:
        "A weekend of saunas, lake swims and long dinners with up to seven people you haven’t met yet.",
      facts: {
        pace: "Very little walking, and one free afternoon",
        group: "One host with you throughout",
        solo: "Meals are shared, and every swim is optional",
        room: "Two nights in a lakeside lodge",
      },
      story: [
        "You’ll stay in a wooden lodge on a lake, with a sauna a few steps from the water. You heat up, cool down, sit quietly and do it again.",
        "In March you swim through a hole in the ice. In October the lake is open, and still very cold. Nobody has to go in, and swimwear is worn throughout.",
      ],
      itinerary: [
        {
          title: "Friday: warm up",
          moments: [
            {
              time: "Afternoon",
              title: "Meet at Tampere station",
              text: "Mikko drives you out to the lake. Choose a bed and a towel.",
            },
            {
              time: "Evening",
              title: "Phones go in a basket",
              text: "First sauna, then soup by the stove. Collect your phone whenever you want it.",
              detour: true,
            },
          ],
        },
        {
          title: "Saturday: hot, cold, repeat",
          moments: [
            {
              time: "Morning",
              title: "Light the stove",
              text: "Chop wood, carry water and learn why nobody rushes.",
            },
            { time: "Afternoon", title: "Free time", text: "Nap, read or walk along the shore." },
            {
              time: "Evening",
              title: "Sauna by lamplight",
              text: "Go from the heat to the lake, with only a lamp to follow.",
              detour: true,
            },
          ],
        },
        {
          title: "Sunday: one more round",
          moments: [
            {
              time: "Morning",
              title: "Last swim, long breakfast",
              text: "Go in once more, or cheer from the dock with coffee.",
            },
            {
              time: "Midday",
              title: "Back at Tampere station",
              text: "You’ll be there by 14:00 Finnish time.",
            },
          ],
        },
      ],
      bandPhoto: "steam",
      host: {
        name: "Mikko",
        bio: [
          "Mikko Lahti grew up on this lake and heats a wood-fired sauna nearly every day of the year.",
          "Mikko meets you at the station, shows you how to cool down safely and stays near the water whenever anyone swims. You’ll get a direct number before you travel.",
        ],
      },
      suited: [
        "You need a weekend that asks very little of you",
        "You’re curious about cold water, even if you’re scared",
        "You’re comfortable with quiet company",
      ],
      unsuited: [
        "You want sightseeing or a busy schedule",
        "You’re pregnant or have a heart condition, unless your doctor agrees",
        "You need step-free access, as the path to the lake is steep",
      ],
      schedule: "Every trip runs Friday to Sunday.",
      included: [
        "Two nights in the lakeside lodge",
        "Both breakfasts and both dinners",
        "All saunas, towels and swimming safety kit",
        "Transfers to and from Tampere station",
      ],
      excluded: [
        "Flights and the train to Tampere",
        "Travel insurance and visa fees",
        "Saturday lunch",
      ],
      minimumPeople: 5,
      places: 8,
      nights: 2,
      roomPrice: { shared: 520, private: 640 },
      extraNight: {
        label: "Thursday night",
        text: "Stay at the lodge the night before, with breakfast.",
        price: 75,
      },
      departures: [
        { id: "mar", start: "2027-03-19", placesLeft: 5 },
        { id: "oct", start: "2027-10-15", placesLeft: 7 },
      ],
      meeting: {
        point: "Tampere railway station",
        by: "16:00 Finnish time",
        travel: "The nearest major airport is Helsinki, about two hours away by train.",
        summary:
          "Meet at Tampere railway station on Friday by 16:00 Finnish time. The nearest major airport is Helsinki, about two hours away by train.",
      },
      visa: { label: "Finland’s official visa site", url: "https://finlandvisa.fi/" },
      needsHint:
        "Tell us about heart conditions, pregnancy or anything else that affects how you handle heat and cold.",
      confirmationTitle: "The sauna will be warm when you get there",
      countdownName: "the sauna",
      arrivalNote: "warm up",
      fellowTravellers: [
        { id: "priya", name: "Priya", text: "Never tried cold water. Ask me again on Sunday." },
        {
          id: "jonas",
          name: "Jonas",
          text: "First trip on my own. Happy to keep the stove going.",
        },
      ],
    },
  },
  {
    id: "naples",
    slug: "dinner-in-six-stops",
    title: "Dinner in six stops",
    place: "Naples, Italy",
    location: { country: "IT", regions: ["Campania", "Naples"], cities: ["Naples"] },
    summary: "One city, one long weekend and no reservations.",
    photo: "naples",
    moods: ["eat", "night"],
    days: 3,
    pace: "full",
    groupSize: "6 to 10 people",
    priceFrom: 540,
    months: [3, 11],
    suits: ["solo", "two", "group"],
    details: {
      length: "Three days",
      intro:
        "A long weekend of eating your way across Naples with up to nine people you haven’t met yet.",
      facts: {
        pace: "Up to 10 km of walking a day, and two late nights",
        group: "One host with you throughout",
        solo: "Every meal is shared, so nobody eats alone",
        room: "Two nights in a flat in the old town",
      },
      story: [
        "You’ll stay in a flat in the old town and eat most things standing up, at a counter or on a step. Nothing is booked, because the places worth eating at don’t take bookings.",
        "Each evening is one dinner spread over six stops, from something fried to a late espresso. Some nights end after midnight. You can head back whenever you like.",
      ],
      itinerary: [
        {
          title: "Friday: bring an appetite",
          moments: [
            {
              time: "Afternoon",
              title: "Meet at Napoli Centrale",
              text: "Chiara walks you to the flat. Drop your bag and find a coffee.",
            },
            {
              time: "Evening",
              title: "Six stops, one dinner",
              text: "Fried pizza, a plate of pasta, then wherever Chiara spots a queue.",
              detour: true,
            },
          ],
        },
        {
          title: "Saturday: market to midnight",
          moments: [
            {
              time: "Morning",
              title: "Taste your way through the market",
              text: "Walk the Pignasecca with Chiara and try whatever the stallholders hand you.",
            },
            {
              time: "Afternoon",
              title: "Free time",
              text: "Sleep if you can. It’s going to be a late one.",
            },
            {
              time: "Evening",
              title: "Dinner up the hill",
              text: "Leave the old town on the funicular and eat where the neighbours do.",
              detour: true,
            },
          ],
        },
        {
          title: "Sunday: one more stop",
          moments: [
            {
              time: "Midday",
              title: "Sunday lunch at a family table",
              text: "The ragù has been on since 6:00. Stir it once, then eat it slowly.",
              detour: true,
            },
            {
              time: "Afternoon",
              title: "Back at Napoli Centrale",
              text: "You’ll be there by 15:00 Italian time.",
            },
          ],
        },
      ],
      bandPhoto: "table",
      host: {
        name: "Chiara",
        bio: [
          "Chiara Esposito grew up above a bakery in the Sanità and still knows which counters are worth the queue.",
          "Chiara meets you at the station, leads every stop and walks anyone back who wants an early night. You’ll get a direct number before you travel.",
        ],
      },
      suited: [
        "You’d rather graze than sit through three courses",
        "You’re happy to stay out late",
        "You like a city loud and busy",
      ],
      unsuited: [
        "You want a quiet weekend or early nights",
        "You need step-free access, as the old town is steep and cobbled",
        "You avoid wheat or dairy, as nearly every stop serves both",
      ],
      schedule: "Every trip runs Friday to Sunday.",
      included: [
        "Two nights in the flat",
        "Both breakfasts and every dinner stop",
        "Market tastings and Sunday lunch",
        "Funicular and metro tickets",
      ],
      excluded: [
        "Flights and travel to Naples",
        "Travel insurance and visa fees",
        "Saturday lunch",
      ],
      minimumPeople: 6,
      places: 10,
      nights: 2,
      roomPrice: { shared: 540, private: 650 },
      extraNight: {
        label: "Thursday night",
        text: "Stay at the flat the night before, with breakfast.",
        price: 80,
      },
      departures: [
        { id: "mar", start: "2027-03-12", placesLeft: 4 },
        { id: "nov", start: "2027-11-05", placesLeft: 9 },
      ],
      meeting: {
        point: "Napoli Centrale station",
        by: "16:00 Italian time",
        travel: "Naples airport is about 20 minutes away by bus.",
        summary:
          "Meet at Napoli Centrale station on Friday by 16:00 Italian time. Naples airport is about 20 minutes away by bus.",
      },
      visa: {
        label: "Italy’s official visa site",
        url: "https://vistoperitalia.esteri.it/?lang=en",
      },
      needsHint: "Tell us about allergies, as most stops serve wheat, dairy or seafood.",
      confirmationTitle: "Save your appetite for Naples",
      countdownName: "Naples",
      arrivalNote: "bring an appetite",
      fellowTravellers: [
        { id: "priya", name: "Priya", text: "I’ll try anything once, and twice if it’s fried." },
        {
          id: "jonas",
          name: "Jonas",
          text: "First trip on my own. Night owl, happy to find the last espresso.",
        },
      ],
    },
  },
  {
    id: "huts",
    slug: "hut-to-hut",
    title: "Hut to hut",
    place: "Julian Alps, Slovenia",
    location: {
      country: "SI",
      regions: ["Bled", "Bohinj", "Bovec", "Gorje", "Jesenice", "Kranjska Gora", "Tolmin"],
      cities: ["Bled", "Bohinjska Bistrica", "Bovec", "Kranjska Gora", "Mojstrana", "Tolmin"],
    },
    summary: "Walk all day, share a bunk room and wake above the clouds.",
    photo: "huts",
    moods: ["outside"],
    days: 5,
    pace: "full",
    groupSize: "5 to 8 people",
    priceFrom: 760,
    months: [7, 9],
    suits: ["solo", "group"],
    details: null,
  },
  {
    id: "drums",
    slug: "learn-the-beat",
    title: "Learn the beat",
    place: "Dakar, Senegal",
    location: { country: "SN", regions: ["Dakar"], cities: ["Dakar"] },
    summary: "Daily drum lessons, and a street party where you join in.",
    photo: "drums",
    moods: ["make", "night"],
    days: 7,
    pace: "balanced",
    groupSize: "6 to 10 people",
    priceFrom: 1150,
    months: [2, 11],
    suits: ["solo", "two", "group"],
    details: null,
  },
  {
    id: "boats",
    slug: "two-slow-boats",
    title: "Two slow boats",
    place: "Kerala, India",
    location: { country: "IN", regions: ["Kerala"], cities: ["Alappuzha", "Kottayam"] },
    summary: "Drift the backwaters and stop wherever lunch smells good.",
    photo: "boats",
    moods: ["slow", "eat", "outside"],
    days: 6,
    pace: "slow",
    groupSize: "4 to 8 people",
    priceFrom: 840,
    months: [2, 11],
    suits: ["two", "group"],
    details: null,
  },
  {
    id: "indigo",
    slug: "blue-hands",
    title: "Blue hands",
    place: "Tokushima, Japan",
    location: { country: "JP", regions: ["Tokushima"], cities: ["Tokushima"] },
    summary: "Dye your own cloth with people who grow the indigo.",
    photo: "indigo",
    moods: ["make"],
    days: 6,
    pace: "balanced",
    groupSize: "4 to 6 people",
    priceFrom: 1290,
    months: [4, 10],
    suits: ["solo", "two"],
    details: null,
  },
];

/** Trips with full pages come first, then the card-only trips from `cardTrips.ts`. */
export const trips: Trip[] = [...featuredTrips, ...cardTrips];

export const findTrip = (id: string | null | undefined) => trips.find((trip) => trip.id === id);
export const findTripBySlug = (slug: string) => trips.find((trip) => trip.slug === slug);

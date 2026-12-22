// Everything that makes this site theirs lives in this file.
// Dates, times and the venue are real. All other wording and photos are placeholders.
// Swap the text here, and swap the pictures by replacing the files in img/ or changing the paths.

export const couple = {
  monogram: "R&S",
  names: "Rupali & Sanskar",
  dates: "1 and 2 February 2027",
  backCover: "Your sign-off here",
};

export const venue = {
  name: "Ashokraj Resort, Indore",
  link: "https://www.google.com/maps/search/?api=1&query=Ashokraj+Resort+Indore",
};

export const opening = {
  deva: "रुपाली आणि संस्कार",
  title: "Your headline in three lines",
  lead: "A short first line here.",
};

export const story = {
  photo: "img/page-2.jpg",
  title: "Your story title",
  paragraphs: [
    "This is where your story starts. Two short lines are plenty.",
    "Then a little more about how it went. What changed, what surprised you, and what you remember most about that year.",
    "Tell the bit your friends always ask about, the way you would tell it across a dinner table.",
    "Then how you decided. Who said it first, and what you did straight after.",
  ],
};

export const philosophy = {
  photo: "img/page-3.jpg",
  title: "The wedding you want",
  paragraphs: [
    "A few lines about the kind of wedding you want this to be, and the kind you don't.",
    "Then what these two days are really for, and what you hope everyone goes home with.",
  ],
};

export const plan = {
  title: "Here's the plan",
  note: "Tap a stamp to open its page.",
};

// id picks the stamp's colour and painting, in stamp.js
export const events = [
  {
    id: "sangeet", name: "Sangeet", deva: "संगीत",
    day: "1", date: "1 February, 7 pm", when: "Monday, 1 February, 7 pm",
    line: "an evening of song and dance",
    body: "What happens at the sangeet goes here. Who is dancing, and when the music starts.",
    wear: "a line on what to wear",
  },
  {
    id: "lagn", name: "Shubh Lagn", deva: "शुभ लग्न",
    day: "2", date: "2 February, 11 am", when: "Tuesday, 2 February, 11 am",
    line: "under the kela leaves",
    body: "What happens at the wedding goes here, and what time people should be in their seats.",
    wear: "a line on what to wear",
  },
  {
    id: "reception", name: "Reception", deva: "स्वागत समारोह",
    day: "2", date: "2 February, 7 pm", when: "Tuesday, 2 February, 7 pm",
    line: "one last evening together",
    body: "What happens at the reception goes here. Dinner, photographs, and the last chance to dance.",
    wear: "a line on what to wear",
  },
];

export const pointers = {
  photo: "img/page-5.jpg",
  photoFrom: "bottom",
  title: "Before you pack",
  items: [
    "The first thing guests should know. Two lines fit well.",
    "Something about clothes or the weather, since February evenings can be cold.",
    "Where people are staying, and for how many nights.",
    "A note about being on time.",
    "A warm last line to finish the list.",
  ],
};

export const rsvp = {
  title: "Our wedding slambook",
  relationPlaceholder: "Rupali's cousin, Sanskar's friend…",
  staying: ["Both days", "The 1st", "The 2nd"],
  dietPlaceholder: "write here",
  drinking: ["Yes", "A little", "No"],
  funQuestion: "Your own fun question here?",
  funAnswers: ["First answer", "Second answer", "Third answer"],
  agreement: "By ticking this box, I agree to the small promise you write here.",
  thanks: "Can't wait to see you,",
};

// Made-up entries with stock photos, so the wall can be judged when full.
export const guests = Array.from({ length: 12 }, (_, i) => ({
  name: `Guest ${["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][i]}`,
  relation: i % 3 === 1 ? "how they know the two of you" : "how they know you",
  photo: `img/guest-${i + 1}.jpg`,
}));

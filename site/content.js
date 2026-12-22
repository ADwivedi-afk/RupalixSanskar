// Everything that makes this site theirs lives in this file.
// All wording and photos below are placeholders. Swap the text here, and swap
// the pictures by replacing the files in img/ (same names) or changing the paths.

export const couple = {
  cover: "rupali & sanskar",
  names: "rupali x sanskar",
  dates: "1-2 feb'27",
  backCover: "your sign-off here <3",
};

export const opening = {
  photo: "img/page-1.jpg",
  photoPosition: "50% 62%",
  lead: "a short first line here",
  // the middle word gets the hand-drawn ring
  scriptTop: "your headline in",
  scriptRinged: "three",
  scriptAfter: "lines",
  dates: "1-2 feb'27",
  venue: "venue name, city",
  venueLink: "https://www.google.com/maps",
};

export const story = {
  photo: "img/page-2.jpg",
  title: "your story title, right?",
  paragraphs: [
    "this is where your story starts. two short lines are plenty for this first part.",
    "then a little more about how it went. what changed, what surprised you, and what you remember most about that year.",
    "this is the longest part of the page. tell the bit your friends always ask about, the way you would tell it across a dinner table, and stop before it turns into a speech.",
    "one more moment goes here, something small that felt big at the time and still does.",
    "then how you decided. who said it first, where you both were, and what you did straight after.",
    "and a last line for the people reading, about why you want them there with you for this.",
  ],
};

export const philosophy = {
  photo: "img/page-3.jpg",
  paragraphs: [
    "a few lines about the kind of wedding you want this to be, and the kind you don't want it to be.",
    "how you're keeping it. small or big, loud or quiet, old rituals or your own.",
    "then what these two days are really for. who will be there, what you hope everyone goes home with, and the one thing you would like people to remember when they think of it later on.",
  ],
};

export const plan = {
  photo: "img/page-4.jpg",
  title: "here's the plan",
};

// fabric: butter, green, blue or rose
export const events = [
  {
    title: "haldi",
    when: ["monday, 1 feb", "time to come"],
    body: "what happens at the haldi goes here. how messy it gets, what people should expect, and whether there is food after. three or four lines fit well.",
    outfit: "a line on what to wear",
    fabric: "butter",
    vibe: ["img/haldi-1.jpg", "img/haldi-2.jpg"],
    outfits: ["img/haldi-3.jpg", "img/haldi-4.jpg"],
  },
  {
    title: "sangeet",
    when: ["monday, 1 feb", "time to come"],
    body: "what happens at the sangeet goes here. who is dancing, who should be warned that they are dancing, and when the music starts. this page has room for a longer note, so add the songs, the speeches or the plan for dinner if you like.",
    outfit: "a line on what to wear",
    fabric: "green",
    vibe: ["img/sangeet-1.jpg", "img/sangeet-2.jpg"],
    outfits: ["img/sangeet-3.jpg", "img/sangeet-4.jpg"],
  },
  {
    title: "wedding",
    when: ["tuesday, 2 feb", "time to come"],
    body: "what happens at the wedding goes here. the baraat, the varmala, the pheras, and what time people should be in their seats.",
    outfit: "a line on what to wear, with a second line if you need it",
    fabric: "blue",
    vibe: ["img/wedding-1.jpg", "img/wedding-2.jpg"],
    outfits: ["img/wedding-3.jpg", "img/wedding-4.jpg"],
  },
  {
    title: "reception",
    when: ["tuesday, 2 feb", "time to come"],
    body: "what happens at the reception goes here. dinner, photographs, and the last chance to dance. add anything guests should know about getting back to their rooms or leaving late at night.",
    outfit: "a line on what to wear",
    fabric: "rose",
    vibe: ["img/reception-1.jpg", "img/reception-2.jpg"],
    outfits: ["img/reception-3.jpg", "img/reception-4.jpg"],
  },
];

export const pointers = {
  photo: "img/page-5.jpg",
  photoPosition: "50% 72%",
  title: "a few pointers, before you pack",
  items: [
    "the first thing guests should know. two or three lines fit here before it starts to feel long.",
    "something about clothes or the weather, since evenings in february can be cold.",
    "where people are staying, and for how many nights.",
    "a note about being on time, or about not worrying about being on time.",
    "a warm last line to finish the list.",
  ],
};

export const rsvp = {
  title: "our wedding slambook",
  relationPlaceholder: "rupali's cousin, sanskar's friend…",
  staying: ["both days", "the 1st", "the 2nd"],
  dietPlaceholder: "write here",
  drinking: ["yes", "a little", "no"],
  funQuestion: "your own fun question here?",
  funAnswers: ["first answer", "second answer", "third answer"],
  agreement: "by checking this box, i agree to the small promise you write here. it can run to three short lines, like this one does.",
  thanks: "can't wait to see you,",
};

// Made-up entries with stock photos, so the wall can be judged when full.
export const guests = Array.from({ length: 12 }, (_, i) => ({
  name: `guest ${["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][i]}`,
  relation: i % 3 === 1 ? "how they know the two of you" : "how they know you",
  photo: `img/guest-${i + 1}.jpg`,
}));

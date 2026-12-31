import { defineBadges } from './definition';
import { findLetters, findWord } from './finder';
import { WORD_LISTS } from './wordLists';

type ListName = keyof typeof WORD_LISTS;

/** Name, emoji, rule, poem words, and the list to search. */
type Row = [name: string, emoji: string, rule: string, poem: string, list: ListName];

/** Lists of abbreviations. They would make poor poem words, so the badge doesn't offer them. */
const NOT_WORDS = new Set<ListName>([
  'states', 'houseSpecials', 'agencies', 'airports', 'channels', 'dates',
]);

const FINDS: Row[] = [
  ['Petting Zoo', '🐐', 'Your roll is hiding a four-legged animal, like CAT or GOAT.', 'petting zoo goat nuzzle muddy', 'animals'],
  ['Snack Time', '🍪', 'Your roll is hiding something to eat or drink, like PIE or TACO.', 'snack time cookie crumbs munch', 'foods'],
  ['Small Talk', '☕', 'Your roll contains a greeting, like HI, YO or HELLO.', 'small talk weather coffee nod', 'greetings'],
  ['Family Reunion', '👪', 'Your roll contains a family member, like MOM, DAD or AUNT.', 'family reunion cousins hug potato', 'family'],
  ['SOS', '🆘', 'Your roll contains SOS or HELP.', 'sos help rescue island bottle', 'rescue'],
  ['Do Re Mi', '🎵', 'Your roll contains a singing note, like DO, RE or MI.', 'do sing hills tune whistle', 'notes'],
  ['Road Trip', '🚗', 'Your roll contains a US state’s two-letter code, like CA or NY.', 'road trip map window detour', 'states'],
  ['House Special', '🍽️', 'Your roll contains RLG, RNG, DLE or GDL.', 'house special chef secret recipe', 'houseSpecials'],
  ['Text Speak', '💬', 'Your roll contains some texting shorthand, like LOL, OMG or BRB.', 'text speak thumbs send typing', 'textSpeak'],
  ['Bird Watcher', '🦆', 'Your roll is hiding a bird, like OWL or DUCK.', 'bird watcher feather hush binoculars', 'birds'],
  ['Gone Fishing', '🎣', 'Your roll is hiding a fish or sea creature, like COD or CRAB.', 'gone fishing hook lake patience', 'seaLife'],
  ['Bug Report', '🐞', 'Your roll is hiding a creepy-crawly, like ANT or MOTH.', 'bug report tickle legs scurry', 'bugs'],
  ['Anatomy Class', '💪', 'Your roll is hiding a body part, like ARM or KNEE.', 'anatomy class elbow flex wobbly', 'body'],
  ['Paint Box', '🎨', 'Your roll is hiding a color, like RED or BLUE.', 'paint box brush splash purple', 'colors'],
  ['Weather Report', '☔', 'Your roll is hiding some weather, like FOG or RAIN.', 'weather report puddle drizzle gloomy', 'weather'],
  ['Dress Code', '👔', 'Your roll is hiding something to wear, like HAT or SOCK.', 'dress code button dapper wrinkled', 'clothes'],
  ['Toolbox', '🧰', 'Your roll is hiding a tool, like AXE or DRILL.', 'toolbox hammer wrench fix rusty', 'tools'],
  ['Band Practice', '🥁', 'Your roll is hiding an instrument, like SAX or DRUM.', 'band practice garage noisy trombone', 'instruments'],
  ['Parking Lot', '🅿️', 'Your roll is hiding a way to get around, like CAR or BIKE.', 'parking lot honk circle forgotten', 'vehicles'],
  ['Garden Party', '🌿', 'Your roll is hiding a plant or tree, like IVY or FERN.', 'garden party gnome bloom lemonade', 'plants'],
  ['Board Games', '🎲', 'Your roll is hiding a game or a piece of one, like UNO or DICE.', 'board games roll gloat rematch', 'games'],
  ['By the Numbers', '🔢', 'Your roll is hiding a number, like ONE or SEVEN.', 'numbers dozen count plus infinite', 'numbers'],
  ['Name Tag', '📛', 'Your roll is hiding a first name, like AMY or NOAH.', 'name tag stranger sticker introduce', 'names'],
  ['Stargazer', '🔭', 'Your roll is hiding something from the night sky, like STAR or MOON.', 'stargazer telescope planet drift sparkling', 'space'],
  ['Royal Court', '🤴', 'Your roll is hiding a title, like KING or DUKE.', 'royal court throne jester bow', 'titles'],
  ['Comic Book', '🦸', 'Your roll is hiding a sound effect, like POW or BOOM.', 'comic book hero cape kaboom', 'soundEffects'],
  ['Moo Point', '🐮', 'Your roll is hiding an animal noise, like MOO or OINK.', 'moo point cow rooster dawn', 'animalNoises'],
  ['All the Feels', '🥺', 'Your roll is hiding a feeling, like JOY or LOVE.', 'feels heart sob tender hopeful', 'feelings'],
  ['Crossword Regular', '📰', 'Your roll is hiding a crossword favorite, like ERA or ETUI.', 'crossword regular clue eraser sunday', 'crosswordWords'],
  ['Shiver Me Timbers', '🏴‍☠️', 'Your roll contains some pirate talk, like ARR or MATEY.', 'shiver timbers pirate parrot treasure', 'pirateTalk'],
  ['Trick or Treat', '🎃', 'Your roll is hiding something spooky, like BOO or GHOST.', 'trick treat pumpkin haunted costume', 'spooky'],
  ['Pocket Change', '💰', 'Your roll is hiding some money, like DIME or YEN.', 'pocket change jingle penny rich', 'money'],
  ['Tech Support', '💾', 'Your roll contains a tech word, like USB or WIFI.', 'tech support unplug restart sigh', 'techTerms'],
  ['Red Tape', '🗄️', 'Your roll contains a US government agency, like FBI or NASA.', 'red tape form line stamp', 'agencies'],
  ['Frequent Flyer', '🛫', 'Your roll contains a famous airport code, like LAX or JFK.', 'frequent flyer suitcase pretzel delayed', 'airports'],
  ['Greek Life', '🏺', 'Your roll contains the name of a Greek letter, like PI or BETA.', 'greek life olive myth column', 'greekLetters'],
  ['Star Sign', '♌', 'Your roll contains LEO, ARIES, VIRGO or LIBRA.', 'star sign fate destiny horoscope', 'starSigns'],
  ['Save the Date', '📅', 'Your roll contains a month or day for short, like JAN or FRI.', 'save date calendar someday remember', 'dates'],
  ['Passport Stamp', '🛂', 'Your roll is hiding a country, like PERU or ITALY.', 'passport stamp border postcard faraway', 'countries'],
  ['City Break', '🌆', 'Your roll is hiding a city, like ROME or PARIS.', 'city break skyline taxi lost', 'cities'],
  ['Channel Surfing', '📡', 'Your roll contains a TV channel, like HBO or MTV.', 'channel surfing remote static rerun', 'channels'],
  ['Swear Jar', '🤬', 'Your roll contains a very mild swear, like DRAT or HECK.', 'swear jar coin goodness stubbed', 'mildSwears'],
  ['Straight Answer', '👍', 'Your roll contains a yes or a no, like YEP or NOPE.', 'straight answer yes no perhaps', 'answers'],
];

export const FIND_BADGES = defineBadges(
  'finds',
  FINDS.map(([name, emoji, rule, poem, list]) => ({
    name,
    emoji,
    rule,
    poem,
    ...(NOT_WORDS.has(list) ? findLetters : findWord)(WORD_LISTS[list]),
  })),
);

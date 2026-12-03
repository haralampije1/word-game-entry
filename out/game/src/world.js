// Letter Alchemy - Game World Logic
// The game's rules and state: grid of elemental letters, falling pieces, word detection,
// reactions, score, level. step() advances one fixed step and returns event flags.
// Nothing here allocates after createWorld returns.

import { FIELD, STEP, ELEMENTS, REACTIONS, LETTER_POOL, MIN_WORD_LEN, BASE_LETTER_SCORE, WORD_LEN_MULTIPLIER, FALL, LEVEL, BEST_KEY } from './config.js';

export const EVENT_WORD = 1;      // A word was formed
export const EVENT_REACTION = 2;  // A reaction occurred
export const EVENT_LEVEL_UP = 4;  // Level increased
export const EVENT_OVER = 8;      // Game over

const ELEMENT_IDS = [0, 1, 2, 3]; // FIRE, WATER, EARTH, AIR

/** Simple dictionary for word validation - common English words */
const DICTIONARY = new Set([
  // 3 letters
  'THE','AND','FOR','ARE','BUT','NOT','YOU','ALL','ANY','CAN','HER','WAS','ONE','OUR','OUT','DAY','GET','HAS','HIM','HIS','HOW','ITS','NEW','NOW','OLD','SEE','TWO','WHO','BOY','DID','MAN','MAY','PUT','SAY','SHE','TOO','USE','WAY','CAT','DOG','RUN','SUN','FUN','HAT','BAT','RAT','MAT','SIT','BIT','FIT','HIT','LIT','PIT','WIT','CAR','FAR','JAR','BAR','TAR','WAR','EAR','TEA','SEA','PEA','KEY','SKY','FLY','CRY','TRY','DRY','BOX','FOX','SIX','MIX','FIX','WAX','TAX','VAN','MAN','PAN','CAN','RAN','FAN','TAN','BED','RED','FED','LED','WED','BEG','LEG','PEG','HEY','KEY','BEE','SEE','FEE','TOE','FOE','JOE','DOE','POE','ROW','COW','HOW','NOW','BOW','TOY','BOY','JOY','SOY','DAY','WAY','MAY','PAY','SAY','LAY','RAY','BAY','EYE','ICE','ACE','ACT','ADD','AGE','AIR','ALL','ANT','ANY','APE','ARM','ART','ASK','BAG','BAN','BAR','BAT','BED','BEE','BEG','BET','BIB','BID','BIG','BIN','BIT','BOB','BOG','BOP','BOY','BUD','BUG','BUM','BUN','BUS','BUT','BUY','BYE','CAB','CAD','CAM','CAN','CAP','CAR','CAT','COB','COD','COG','COL','CON','COP','COT','COW','COY','CRY','CUB','CUD','CUP','CUT','DAB','DAD','DAM','DAY','DEN','DEW','DID','DIE','DIG','DIM','DIP','DOE','DOG','DON','DOT','DRY','DUB','DUD','DUE','DUG','EAR','EAT','EBB','EGG','EGO','ELF','ELK','ELM','END','ERA','ERN','ERR','EVE','EWE','EYE','FAD','FAN','FAR','FAT','FAY','FEE','FEW','FIB','FIG','FIN','FIR','FIT','FIX','FLU','FLY','FOE','FOG','FOR','FOX','FRY','FUN','FUR','GAB','GAD','GAG','GAL','GAM','GAP','GAS','GAY','GEL','GEM','GET','GIG','GIN','GOD','GOO','GOT','GUM','GUN','GUT','GUY','GYM','GYP','HAD','HAG','HAM','HAP','HAS','HAT','HAW','HAY','HEM','HEN','HER','HEW','HEY','HID','HIM','HIP','HIS','HIT','HOE','HOG','HOP','HOT','HOW','HUB','HUE','HUG','HUM','HUT','ICE','ILL','IMP','INK','ION','IRE','IRK','IVY','JAB','JAG','JAM','JAR','JAW','JAY','JET','JIG','JOB','JOG','JOY','JUG','JUT','KEG','KEN','KEY','KID','KIN','KIP','KIT','LAB','LAC','LAD','LAG','LAP','LAW','LAX','LAY','LEA','LED','LEE','LEG','LET','LEV','LIE','LIP','LIT','LOB','LOG','LOP','LOT','LOW','LUG','LUX','MAD','MAN','MAP','MAR','MAT','MAW','MAX','MAY','MEN','MET','MID','MIX','MOB','MOD','MOO','MOP','MOW','MUD','MUG','MUM','NAB','NAG','NAP','NAT','NAY','NET','NEW','NIB','NIL','NIP','NIT','NOB','NOD','NOT','NOW','NUN','NUT','OAK','OAR','OAT','ODD','OFF','OFT','OHM','OIL','OLD','ONE','OPT','ORB','ORE','OUR','OUT','OVA','OWE','OWL','OWN','PAD','PAL','PAN','PAR','PAT','PAW','PAY','PEA','PEG','PEN','PEP','PER','PET','PEW','PHI','PIE','PIG','PIN','PIT','PLY','POD','POE','POP','POT','POW','PRO','PRY','PUB','PUG','PUN','PUP','PUT','QUO','RAD','RAG','RAJ','RAM','RAN','RAP','RAT','RAW','RAY','RED','REP','RET','RIB','RID','RIG','RIM','RIP','ROB','ROD','ROE','ROT','ROW','ROY','RUB','RUE','RUG','RUM','RUN','RYE','SAD','SAG','SAL','SAP','SAT','SAW','SAY','SEA','SEC','SEE','SET','SEW','SEX','SHY','SIN','SIP','SIR','SIS','SIT','SIX','SKI','SKY','SLY','SOB','SOD','SON','SOP','SOW','SOY','SPA','SPY','SUB','SUE','SUM','SUN','SUP','TAB','TAD','TAG','TAN','TAP','TAR','TEA','TED','TEE','TEN','THE','THY','TIC','TIE','TIN','TIP','TIS','TOE','TOG','TOM','TON','TOO','TOP','TOY','TRY','TUB','TUG','TWO','USE','VAN','VAT','VEE','VET','VEX','VIA','VIE','VOW','WAD','WAG','WAR','WAS','WAX','WAY','WEB','WED','WEE','WET','WHO','WHY','WIG','WIN','WIT','WOK','WON','WOO','WRY','YAM','YAP','YAW','YAY','YEA','YES','YET','YEW','YOU','ZAP','ZEN','ZIG','ZIP','ZOO',
  // 4 letters
  'ABLE','ACID','AGED','ALSO','AREA','ARMY','AWAY','BABY','BACK','BALL','BAND','BANK','BASE','BEAR','BEAT','BEEN','BEER','BELL','BELT','BEND','BEST','BILL','BIND','BIRD','BLOW','BLUE','BOAT','BODY','BOMB','BOND','BONE','BOOK','BOOM','BORN','BOSS','BOTH','BOWL','BULK','BURN','BUSH','BUSY','CALL','CALM','CAME','CAMP','CARD','CARE','CASE','CASH','CAST','CAVE','CELL','CHAT','CHIP','CITY','CLAN','CLASS','CLEAN','CLEAR','CLIMB','CLOCK','CLOSE','CLOTH','CLOUD','CLUB','COAL','COAT','CODE','COLD','COME','COOK','COOL','COPE','COPY','CORE','COST','CREW','CROP','CROSS','CROWD','CROWN','CRUEL','CRUSH','CRY','CURVE','CUT','DARK','DATA','DATE','DAWN','DAYS','DEAD','DEAF','DEAL','DEAN','DEAR','DEBT','DECK','DEED','DEEP','DEER','DEFT','DEFY','DELL','DEMO','DENT','DENY','DESK','DIAL','DICE','DIET','DIRT','DISC','DISH','DISK','DOES','DOGS','DOOR','DOSE','DOWN','DRAW','DREW','DROP','DRUG','DUAL','DUCK','DUKE','DULL','DUNE','DUSK','DUST','DUTY','EACH','EARL','EARN','EASE','EAST','EASY','ECHO','EDGE','EDIT','ELSE','EVEN','EVER','EVIL','EXIT','FACE','FACT','FADE','FAIL','FAIR','FALL','FARM','FAST','FATE','FEAR','FEED','FEEL','FEET','FELL','FELT','FILE','FILL','FILM','FIND','FINE','FIRE','FIRM','FISH','FIST','FITS','FIVE','FLAG','FLAT','FLEW','FLIP','FLOW','FLUE','FLUX','FOAM','FOLD','FOLK','FOOD','FOOL','FOOT','FORD','FORE','FORK','FORM','FORT','FOUR','FREE','FROM','FUEL','FULL','FUND','GAIN','GAME','GANG','GAPE','GATE','GAVE','GAZE','GEAR','GENE','GIFT','GIRL','GIVE','GLAD','GLASS','GLEN','GLOW','GOAL','GOAT','GOES','GOLD','GOLF','GONE','GOOD','GRAB','GRAD','GRAM','GRAY','GREW','GREY','GRID','GRIM','GRIN','GRIT','GROW','GULF','GUN','GURU','GUSH','GUST','HAIL','HAIR','HALF','HALL','HALT','HAND','HANG','HARD','HARM','HATE','HAVE','HAWK','HEAD','HEAL','HEAP','HEAR','HEAT','HEED','HEEL','HEFT','HELD','HELL','HELM','HELP','HERD','HERE','HERO','HIDE','HIGH','HIKE','HILL','HINT','HIRE','HISS','HITS','HOAX','HOLD','HOLE','HOME','HOPE','HORN','HOSE','HOST','HOUR','HOWL','HUGE','HULL','HUM','HUNT','HURT','ICON','IDEA','IDLE','IDOL','INCH','INTO','IRON','ISLE','ITEM','JADE','JAIL','JAM','JAR','JAW','JAZZ','JEEP','JERK','JEST','JET','JEWL','JIG','JOB','JOIN','JOKE','JOLT','JOY','JUDO','JUG','JUMP','JUNE','JUNK','JURY','JUST','KEEN','KEEP','KENT','KEPT','KEY','KICK','KILL','KIND','KING','KISS','KITE','KNEE','KNEW','KNIT','KNOW','LAB','LACE','LACK','LADY','LAID','LAKE','LAMB','LAME','LAMP','LAND','LANE','LAST','LATE','LAW','LAY','LEAD','LEAF','LEAK','LEAN','LEAP','LEND','LENS','LENT','LESS','LEST','LEVEL','LEVY','LEWD','LICE','LICK','LID','LIE','LIFE','LIFT','LIGHT','LIKE','LIMB','LIME','LINE','LINK','LION','LIP','LIST','LIVE','LOAD','LOAN','LOCK','LOFT','LOG','LOIN','LONE','LONG','LOOK','LOOM','LOON','LOOP','LORE','LOSE','LOSS','LOST','LOT','LOUD','LOVE','LOW','LUCK','LUG','LUMP','LUNG','LURE','LUSH','LUST','LYNX','MADE','MAIL','MAIN','MAKE','MALE','MALL','MALT','MAN','MAP','MASS','MATE','MATH','MAT','MAW','MAY','MEAL','MEAN','MEAT','MEET','MELD','MELT','MEND','MENU','MERE','MESH','MESS','METAL','METER','MICE','MID','MIGHT','MILE','MILK','MILL','MIND','MINE','MINI','MINT','MISS','MIST','MITE','MOAN','MOAT','MODE','MOIST','MOLD','MOLE','MOLT','MONK','MOOD','MOON','MOOR','MOOT','MORE','MORN','MOSS','MOST','MOVE','MUCH','MUCK','MUD','MULE','MULL','MUSE','MUST','MYTH','NAIL','NAME','NAP','NAVY','NEAR','NEAT','NECK','NEED','NEON','NEST','NET','NEWS','NEXT','NICE','NICK','NIGHT','NINE','NOBLE','NOD','NOISE','NONE','NOON','NOR','NORM','NOSE','NOTE','NOUN','NOW','NUB','NULL','NUMB','NUN','NURSE','NUT','OAK','OAR','OATH','OBEY','ODD','ODOR','OF','OFF','OFT','OH','OIL','OK','OLD','ON','ONCE','ONE','ONLY','ONTO','OPEN','OR','ORB','ORE','OUR','OUT','OVAL','OVEN','OVER','OWE','OWN','OX','PACE','PACK','PACT','PAD','PAGE','PAID','PAIN','PAIR','PAL','PAN','PANE','PANT','PAPER','PARK','PART','PASS','PAST','PATH','PAUSE','PAY','PEA','PEAK','PEAR','PEAS','PECK','PEEL','PEEP','PEER','PEG','PEN','PENT','PEP','PER','PET','PHI','PICK','PIE','PIER','PIKE','PILE','PILL','PINE','PINK','PIN','PINT','PIPE','PITY','PIT','PLACE','PLAIN','PLAN','PLAY','PLEA','PLOT','PLUG','PLUM','PLUS','POCKET','POEM','POET','POINT','POISE','POKE','POLE','POLL','POOL','POOR','POPE','PORE','PORT','POSE','POST','POUR','POWER','PRAY','PRESS','PREY','PRICE','PRIDE','PRIME','PRINT','PRIOR','PRIZE','PRO','PROBE','PROD','PROF','PROM','PROP','PROUD','PROVE','PULL','PULP','PUMP','PUN','PUNCH','PUNK','PUPIL','PURE','PUSH','PUT','QUAD','QUAY','QUEEN','QUEST','QUICK','QUIET','QUILT','QUIT','QUIZ','QUOTE','RACE','RACK','RAD','RAFT','RAGE','RAID','RAIL','RAIN','RAISE','RAKE','RALLY','RAM','RAMP','RAN','RANGE','RANK','RAP','RAPID','RASH','RATE','RATIO','RAVE','RAY','REACH','READ','REAL','REAP','REAR','REBEL','RECAP','RED','REED','REEF','REEK','REEL','REFER','REST','RICE','RICH','RIDE','RIFT','RIGHT','RIGID','RIM','RING','RIP','RIPE','RISE','RISK','RITUAL','RIVAL','RIVER','ROAD','ROAM','ROAR','ROAST','ROB','ROBE','ROCK','RODE','ROD','ROGUE','ROLL','ROOF','ROOK','ROOM','ROOT','ROPE','ROSE','ROT','ROUGH','ROUND','ROUTE','ROY','RUB','RUBY','RUDE','RUG','RUIN','RULE','RUN','RUSH','RUST','SACK','SAD','SAFE','SAGE','SAID','SAIL','SAKE','SALE','SALT','SAME','SAND','SANE','SANG','SANK','SAP','SAT','SAVE','SAW','SAY','SCALE','SCAN','SCAR','SCARE','SCENE','SCENT','SCHOOL','SCOOP','SCOPE','SCORE','SCORN','SCOUR','SCOUT','SCOWL','SCRAP','SCREAM','SCREW','SCRUB','SEA','SEAL','SEAM','SEAR','SEAS','SEAT','SEC','SECT','SEE','SEED','SEEK','SEEM','SEEN','SELF','SELL','SEND','SENT','SET','SEW','SHY','SHADE','SHAFT','SHAKE','SHAME','SHAPE','SHARE','SHARK','SHARP','SHAVE','SHE','SHEEP','SHEER','SHEET','SHELF','SHELL','SHIFT','SHINE','SHIP','SHIRE','SHIRT','SHOCK','SHOE','SHOOT','SHOP','SHORE','SHORT','SHOT','SHOULD','SHOUT','SHOVE','SHOW','SHRED','SHRUB','SHRUG','SHUN','SHUT','SHY','SICK','SIDE','SIEGE','SIGH','SIGN','SILENT','SILK','SILL','SILLY','SILVER','SIN','SINCE','SING','SINK','SIN','SIP','SIR','SIS','SIT','SIX','SIZE','SKI','SKILL','SKIN','SKIP','SKIRT','SKULL','SKY','SLAB','SLACK','SLAM','SLAP','SLASH','SLATE','SLAVE','SLAY','SLEEP','SLEET','SLEPT','SLICE','SLIDE','SLIM','SLIP','SLIT','SLOPE','SLOW','SLUG','SLUM','SLUR','SMALL','SMART','SMASH','SMELL','SMILE','SMOKE','SMOOTH','SNAIL','SNAKE','SNAP','SNIFF','SNIP','SNOB','SNORE','SNOW','SO','SOAP','SOAR','SOB','SOCK','SOFT','SOIL','SOLD','SOLE','SOLID','SOLVE','SOME','SON','SONG','SOON','SOOT','SOP','SORE','SORT','SOUL','SOUND','SOUP','SOUR','SOW','SPACE','SPADE','SPARE','SPARK','SPAT','SPEAK','SPEAR','SPEED','SPELL','SPEND','SPENT','SPERM','SPICE','SPIKE','SPIN','SPINE','SPIRIT','SPITE','SPLIT','SPOIL','SPOKE','SPONGE','SPOOL','SPOON','SPORT','SPOT','SPRAY','SPREAD','SPRING','SPRINT','SPUR','SPY','SQUAD','SQUARE','SQUEAK','SQUEEZE','STAB','STACK','STAFF','STAGE','STAIN','STAIR','STAKE','STAMP','STAND','STAR','STARE','START','STATE','STAY','STEAD','STEAK','STEAL','STEAM','STEEL','STEEP','STEER','STEM','STEP','STEREO','STICK','STIFF','STILL','STING','STINK','STIR','STOCK','STOMACH','STONE','STOOD','STOP','STORE','STORM','STORY','STOVE','STRAIGHT','STRANGE','STREAM','STREET','STRENGTH','STRESS','STRETCH','STRICT','STRIKE','STRING','STRIP','STROKE','STRONG','STRUGGLE','STUCK','STUDY','STUFF','STUMBLE','STUN','STYLE','SUB','SUBJECT','SUCCESS','SUCH','SUCK','SUDDEN','SUE','SUFFER','SUGAR','SUIT','SUM','SUMMER','SUN','SUPER','SUPPLY','SURE','SURF','SURGE','SURPRISE','SURROUND','SURVEY','SUSPECT','SUSPEND','SWEAR','SWEAT','SWEET','SWELL','SWIFT','SWIM','SWING','SWITCH','SWORD','SYMBOL','SYSTEM','TAB','TABLE','TACT','TAIL','TAKE','TALE','TALK','TALL','TANK','TAP','TAPE','TARGET','TASK','TASTE','TAUGHT','TAX','TEA','TEACH','TEAM','TEAR','TECH','TELL','TEN','TEND','TERM','TEST','TEXT','THAN','THANK','THAT','THE','THEIR','THEM','THEN','THERE','THESE','THEY','THICK','THIN','THING','THINK','THIRD','THIS','THOSE','THOUGHT','THOUSAND','THREAT','THREE','THREW','THROUGH','THROW','THUMB','THUS','TICK','TIDE','TIE','TIGHT','TILL','TIME','TIN','TINY','TIP','TIRE','TITLE','TO','TOAD','TOAST','TODAY','TOE','TOGETHER','TOLD','TOM','TONE','TONIGHT','TOO','TOOL','TOOTH','TOP','TOPIC','TOTAL','TOUCH','TOUGH','TOUR','TOW','TOWARD','TOWN','TOY','TRACE','TRACK','TRADE','TRAIL','TRAIN','TRAP','TRASH','TRAY','TREAT','TREE','TREND','TRIAL','TRIBE','TRICK','TRIP','TROOP','TROUBLE','TRUE','TRULY','TRUMP','TRUNK','TRUST','TRUTH','TRY','TUB','TUBE','TUCK','TUNE','TURN','TWELVE','TWENTY','TWICE','TWIN','TWO','TYPE','UGLY','UNCLE','UNDER','UNDUE','UNFAIR','UNHAPPY','UNION','UNIT','UNITE','UNIVERSAL','UNKNOWN','UNLESS','UNLIKE','UNLIKELY','UNTIL','UNUSUAL','UP','UPON','UPPER','UPSET','URGE','US','USE','USED','USEFUL','USER','USUAL','VAGUE','VAIN','VALUE','VAN','VAST','VEIN','VEIL','VEIN','VENT','VERY','VEST','VET','VEX','VIA','VICE','VIEW','VILLAGE','VINE','VIOLET','VIRUS','VISIT','VITAL','VIVID','VOICE','VOLUME','VOTE','WAGE','WAIT','WAKE','WALK','WALL','WANDER','WANT','WAR','WARM','WARN','WARP','WAS','WASH','WASTE','WATCH','WATER','WAVE','WAY','WE','WEAK','WEALTH','WEAPON','WEAR','WEATHER','WEB','WED','WEEK','WEIGH','WEIGHT','WELCOME','WELL','WENT','WERE','WEST','WET','WHAT','WHEAT','WHEEL','WHEN','WHERE','WHICH','WHILE','WHITE','WHO','WHOLE','WHOM','WHOSE','WHY','WIDE','WIFE','WILD','WILL','WIN','WIND','WINDOW','WINE','WING','WINTER','WIPE','WIRE','WISE','WISH','WITH','WITHOUT','WOMAN','WONDER','WOOD','WOOL','WORD','WORE','WORK','WORLD','WORM','WORN','WORRY','WORSE','WORTH','WOULD','WOUND','WRAP','WRECK','WREN','WRING','WRITE','WRONG','WROTE','YARD','YEAH','YEAR','YELL','YELLOW','YES','YESTERDAY','YET','YIELD','YOU','YOUNG','YOUR','ZERO','ZINC','ZONE','ZOO','ZOOM',
]);

/** Check if a word is valid (3+ letters, in dictionary) */
export function isValidWord(word) {
  return word.length >= MIN_WORD_LEN && DICTIONARY.has(word.toUpperCase());
}

/** Find all horizontal words in the grid (3+ letters) */
export function findWords(grid, cols, rows) {
  const words = [];
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      if (grid[r * cols + c]) {
        let start = c;
        let word = '';
        let positions = [];
        while (c < cols && grid[r * cols + c]) {
          word += grid[r * cols + c].letter;
          positions.push({ r, c });
          c++;
        }
        if (word.length >= MIN_WORD_LEN && isValidWord(word)) {
          words.push({ word, positions, row: r, startCol: start, endCol: c - 1 });
        }
      } else {
        c++;
      }
    }
  }
  return words;
}

/** Get unique element pairs in a word */
function getElementPairs(wordData) {
  const pairs = new Set();
  for (let i = 0; i < wordData.positions.length - 1; i++) {
    const a = wordData.positions[i];
    const b = wordData.positions[i + 1];
    const elemA = wordData.grid[a.r * wordData.cols + a.c].element;
    const elemB = wordData.grid[b.r * wordData.cols + b.c].element;
    if (elemA !== elemB) {
      const key = elemA.id < elemB.id ? `${elemA.id},${elemB.id}` : `${elemB.id},${elemA.id}`;
      pairs.add(key);
    }
  }
  return pairs;
}

/** Apply reaction effect to grid */
function applyReaction(grid, cols, rows, wordData, reaction, allWords) {
  const cleared = new Set();
  let bonus = reaction.bonus;

  switch (reaction.effect) {
    case 'CLEAR_ROW':
      for (let c = 0; c < cols; c++) cleared.add(`${wordData.row},${c}`);
      break;
    case 'CLEAR_COL':
      for (let r = 0; r < rows; r++) cleared.add(`${r},${wordData.startCol}`);
      break;
    case 'CLEAR_AREA':
      for (let r = Math.max(0, wordData.row - 1); r <= Math.min(rows - 1, wordData.row + 1); r++) {
        for (let c = Math.max(0, wordData.startCol - 1); c <= Math.min(cols - 1, wordData.endCol + 1); c++) {
          cleared.add(`${r},${c}`);
        }
      }
      break;
    case 'CLEAR_ADJ':
      for (let r = Math.max(0, wordData.row - 1); r <= Math.min(rows - 1, wordData.row + 1); r++) {
        for (let c = Math.max(0, wordData.startCol - 1); c <= Math.min(cols - 1, wordData.endCol + 1); c++) {
          if (Math.abs(r - wordData.row) + Math.abs(c - wordData.startCol) <= 1) {
            cleared.add(`${r},${c}`);
          }
        }
      }
      break;
  }

  return { cleared, bonus, reaction };
}

/** Create a random letter piece */
function createPiece(random) {
  const letter = LETTER_POOL[Math.floor(random() * LETTER_POOL.length)];
  const element = ELEMENT_IDS[Math.floor(random() * ELEMENT_IDS.length)];
  return { letter, element, x: 0, y: -1, targetX: 0, targetY: 0, falling: true, landed: false };
}

export function createWorld(random) {
  const cols = FIELD.gridCols;
  const rows = FIELD.gridRows;
  const grid = new Array(cols * rows).fill(null);
  const pieces = [];
  const state = {
    grid,
    pieces,
    currentPiece: null,
    nextPiece: null,
    score: 0,
    level: 1,
    wordsThisLevel: 0,
    fallTimer: 0,
    fallInterval: FALL.initialInterval,
    gameOver: false,
    lastWords: [],
    lastReactions: [],
    shake: 0,
  };

  function reset() {
    for (let i = 0; i < grid.length; i++) grid[i] = null;
    pieces.length = 0;
    state.score = 0;
    state.level = 1;
    state.wordsThisLevel = 0;
    state.fallTimer = 0;
    state.fallInterval = FALL.initialInterval;
    state.gameOver = false;
    state.lastWords = [];
    state.lastReactions = [];
    state.shake = 0;
    spawnNextPiece();
  }

  function spawnNextPiece() {
    state.currentPiece = state.nextPiece || createPiece(random);
    state.nextPiece = createPiece(random);
    state.currentPiece.x = Math.floor(cols / 2) - 1;
    state.currentPiece.y = -1;
    state.currentPiece.targetX = state.currentPiece.x;
    state.currentPiece.targetY = state.currentPiece.y;
    state.currentPiece.falling = true;
    state.currentPiece.landed = false;

    // Check game over
    if (grid[state.currentPiece.y + 1] && grid[state.currentPiece.y + 1][state.currentPiece.x]) {
      state.gameOver = true;
      state.shake = 0.5;
    }
  }

  function rotateElement() {
    if (!state.currentPiece || state.currentPiece.landed) return;
    const idx = ELEMENT_IDS.indexOf(state.currentPiece.element);
    state.currentPiece.element = ELEMENT_IDS[(idx + 1) % ELEMENT_IDS.length];
  }

  function movePiece(dir) {
    if (!state.currentPiece || state.currentPiece.landed) return;
    const newX = state.currentPiece.x + dir;
    if (newX >= 0 && newX < cols) {
      // Check collision
      if (state.currentPiece.y >= 0) {
        if (grid[state.currentPiece.y * cols + newX]) return;
      }
      state.currentPiece.targetX = newX;
    }
  }

  function dropPiece() {
    if (!state.currentPiece || state.currentPiece.landed) return;
    state.currentPiece.falling = false;
    // Hard drop - will land in next step
  }

  function tryLandPiece() {
    if (!state.currentPiece || state.currentPiece.landed) return false;
    const nextY = state.currentPiece.y + 1;
    if (nextY >= rows || (nextY >= 0 && grid[nextY * cols + state.currentPiece.x])) {
      // Land it
      if (state.currentPiece.y >= 0) {
        grid[state.currentPiece.y * cols + state.currentPiece.x] = {
          letter: state.currentPiece.letter,
          element: state.currentPiece.element,
        };
      }
      state.currentPiece.landed = true;
      state.currentPiece.falling = false;
      return true;
    }
    return false;
  }

  function checkWords() {
    const words = findWords(grid, cols, rows);
    if (words.length === 0) return { events: 0, cleared: new Set(), reactions: [], wordScore: 0 };

    let totalCleared = new Set();
    let totalBonus = 0;
    const allReactions = [];
    let wordScore = 0;

    // Calculate word scores first
    for (const w of words) {
      const multiplier = WORD_LEN_MULTIPLIER[w.word.length] || WORD_LEN_MULTIPLIER[8];
      wordScore += Math.floor(BASE_LETTER_SCORE * w.word.length * multiplier);
    }

    // Check reactions for each word
    for (const w of words) {
      const pairs = getElementPairs({ ...w, grid, cols, rows });
      for (const pair of pairs) {
        const reaction = REACTIONS[pair];
        if (reaction) {
          const result = applyReaction(grid, cols, rows, w, reaction, words);
          allReactions.push({ ...result, word: w.word, pair });
          totalBonus += result.bonus;
          for (const pos of result.cleared) totalCleared.add(pos);
        }
      }
    }

    // Clear all marked positions
    for (const pos of totalCleared) {
      const [r, c] = pos.split(',').map(Number);
      grid[r * cols + c] = null;
    }

    // Apply gravity - letters fall down
    for (let c = 0; c < cols; c++) {
      let writeRow = rows - 1;
      for (let r = rows - 1; r >= 0; r--) {
        if (grid[r * cols + c]) {
          if (writeRow !== r) {
            grid[writeRow * cols + c] = grid[r * cols + c];
            grid[r * cols + c] = null;
          }
          writeRow--;
        }
      }
    }

    state.wordsThisLevel += words.length;
    state.lastWords = words.map(w => w.word);
    state.lastReactions = allReactions;
    if (allReactions.length > 0) state.shake = 0.3;

    // Level up check
    let events = EVENT_WORD;
    if (allReactions.length > 0) events |= EVENT_REACTION;
    if (state.wordsThisLevel >= LEVEL.wordsPerLevel) {
      state.level = Math.min(LEVEL.maxLevel, state.level + 1);
      state.wordsThisLevel = 0;
      state.fallInterval = Math.max(FALL.minInterval, state.fallInterval * FALL.intervalDecay);
      events |= EVENT_LEVEL_UP;
    }

    return { events, cleared: totalCleared, reactions: allReactions, wordScore: wordScore + totalBonus };
  }

  function step(dt) {
    let events = 0;
    if (state.gameOver) return EVENT_OVER;

    state.fallTimer += dt;

    // Update current piece
    if (state.currentPiece && !state.currentPiece.landed) {
      // Horizontal movement lerp
      state.currentPiece.x += (state.currentPiece.targetX - state.currentPiece.x) * 0.3;

      // Falling
      if (state.fallTimer >= state.fallInterval) {
        state.fallTimer = 0;
        const nextY = state.currentPiece.y + 1;
        if (nextY >= rows || (nextY >= 0 && grid[nextY * cols + state.currentPiece.x])) {
          // Land
          if (state.currentPiece.y >= 0) {
            grid[state.currentPiece.y * cols + state.currentPiece.x] = {
              letter: state.currentPiece.letter,
              element: state.currentPiece.element,
            };
          }
          state.currentPiece.landed = true;
          state.currentPiece.falling = false;

          // Check words after landing
          const wordResult = checkWords();
          state.score += wordResult.wordScore;
          events |= wordResult.events;
          if (wordResult.events & EVENT_LEVEL_UP) events |= EVENT_LEVEL_UP;
        } else {
          state.currentPiece.y = nextY;
        }
      }
    } else if (state.currentPiece && state.currentPiece.landed) {
      // Spawn next piece
      spawnNextPiece();
    }

    // Decay shake
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2);

    if (state.gameOver) events |= EVENT_OVER;
    return events;
  }

  function getBest() {
    try {
      return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
    } catch {
      return 0;
    }
  }

  function saveBest(value) {
    try {
      window.localStorage.setItem(BEST_KEY, String(value));
    } catch {}
  }

  reset();
  return { state, reset, step, movePiece, rotateElement, dropPiece, getBest, saveBest, spawnNextPiece };
}
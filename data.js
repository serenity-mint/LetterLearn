/**
 * Alphabet data for Hindi (Devanagari) and Malayalam.
 * Organized into traditional learning categories with phonetic sounds
 * and kid-friendly example words.
 */
window.LETTER_DATA = {
  hindi: {
    id: 'hindi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    speechLang: 'hi-IN',
    fontFamily: '"Noto Sans Devanagari", "Nirmala UI", "Mangal", sans-serif',
    tagline: 'स्वर और व्यंजन सीखें!',
    englishTagline: 'Learn Vowels & Consonants',
    accent: '#ff6b35',
    gradient: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
    categories: [
      {
        id: 'hi-vowels',
        title: 'स्वर (Vowels)',
        subtitle: 'अ से अः तक',
        description: '13 basic vowel letters',
        color: '#ff6b6b',
        letters: [
          { char: 'अ', sound: 'a', phonetic: 'uh (like America)', speakPhonetic: 'uh', example: 'अनार (Pomegranate)', emoji: '🍎' },
          { char: 'आ', sound: 'aa', phonetic: 'aa (like father)', speakPhonetic: 'aa', example: 'आम (Mango)', emoji: '🥭' },
          { char: 'इ', sound: 'i', phonetic: 'i (like sit)', speakPhonetic: 'ih', example: 'इमली (Tamarind)', emoji: '🌱' },
          { char: 'ई', sound: 'ee', phonetic: 'ee (like see)', speakPhonetic: 'ee', example: 'ईख (Sugarcane)', emoji: '🎋' },
          { char: 'उ', sound: 'u', phonetic: 'u (like put)', speakPhonetic: 'oo', example: 'उल्लू (Owl)', emoji: '🦉' },
          { char: 'ऊ', sound: 'oo', phonetic: 'oo (like moon)', speakPhonetic: 'ooo', example: 'ऊन (Wool)', emoji: '🧶' },
          { char: 'ऋ', sound: 'ri', phonetic: 'ri (like ribbon)', speakPhonetic: 'ri', example: 'ऋषि (Sage)', emoji: '🧘' },
          { char: 'ए', sound: 'e', phonetic: 'ay (like say)', speakPhonetic: 'ay', example: 'एड़ी (Heel)', emoji: '🦶' },
          { char: 'ऐ', sound: 'ai', phonetic: 'ai (like apple)', speakPhonetic: 'ae', example: 'ऐनक (Glasses)', emoji: '👓' },
          { char: 'ओ', sound: 'o', phonetic: 'o (like go)', speakPhonetic: 'oh', example: 'ओखली (Mortar)', emoji: '🥣' },
          { char: 'औ', sound: 'au', phonetic: 'au (like cow)', speakPhonetic: 'aw', example: 'औरत (Woman)', emoji: '👩' },
          { char: 'अं', sound: 'am', phonetic: 'am / ang', speakPhonetic: 'um', example: 'अंगूर (Grapes)', emoji: '🍇' },
          { char: 'अः', sound: 'aha', phonetic: 'aha', speakPhonetic: 'aha', example: 'प्रातः (Morning)', emoji: '🌅' }
        ]
      },
      {
        id: 'hi-ka-cha',
        title: 'क - च वर्ग (Ka & Cha)',
        subtitle: 'क से ञ तक',
        description: 'First 10 consonants',
        color: '#4ecdc4',
        letters: [
          { char: 'क', sound: 'ka', phonetic: 'ka (like cup)', speakPhonetic: 'ka', example: 'कमल (Lotus)', emoji: '🪷' },
          { char: 'ख', sound: 'kha', phonetic: 'kha (aspirated k)', speakPhonetic: 'kha', example: 'खरगोश (Rabbit)', emoji: '🐇' },
          { char: 'ग', sound: 'ga', phonetic: 'ga (like gum)', speakPhonetic: 'ga', example: 'गमला (Flowerpot)', emoji: '🪴' },
          { char: 'घ', sound: 'gha', phonetic: 'gha (aspirated g)', speakPhonetic: 'gha', example: 'घर (House)', emoji: '🏠' },
          { char: 'ङ', sound: 'nga', phonetic: 'nga (like sing)', speakPhonetic: 'nga', example: 'गंगा (Ganga)', emoji: '🌊' },
          { char: 'च', sound: 'cha', phonetic: 'cha (like chair)', speakPhonetic: 'cha', example: 'चम्मच (Spoon)', emoji: '🥄' },
          { char: 'छ', sound: 'chha', phonetic: 'chha (aspirated ch)', speakPhonetic: 'chha', example: 'छतरी (Umbrella)', emoji: '☂️' },
          { char: 'ज', sound: 'ja', phonetic: 'ja (like jug)', speakPhonetic: 'ja', example: 'जहाज (Ship)', emoji: '🚢' },
          { char: 'झ', sound: 'jha', phonetic: 'jha (aspirated j)', speakPhonetic: 'jha', example: 'झंडा (Flag)', emoji: '🚩' },
          { char: 'ञ', sound: 'nya', phonetic: 'nya', speakPhonetic: 'nya', example: 'चंचल (Playful)', emoji: '✨' }
        ]
      },
      {
        id: 'hi-ta-tha',
        title: 'ट - त वर्ग (Ta & Tha)',
        subtitle: 'ट से न तक',
        description: 'Next 10 consonants',
        color: '#5c7cfa',
        letters: [
          { char: 'ट', sound: 'ta', phonetic: 'ta (hard t, tub)', speakPhonetic: 'ta', example: 'टमाटर (Tomato)', emoji: '🍅' },
          { char: 'ठ', sound: 'tha', phonetic: 'tha (aspirated hard t)', speakPhonetic: 'tha', example: 'ठठेरा (Tinker)', emoji: '🔨' },
          { char: 'ड', sound: 'da', phonetic: 'da (hard d, drum)', speakPhonetic: 'da', example: 'डमरू (Drum)', emoji: '🥁' },
          { char: 'ढ', sound: 'dha', phonetic: 'dha (aspirated hard d)', speakPhonetic: 'dha', example: 'ढोलक (Dholak)', emoji: '🎶' },
          { char: 'ण', sound: 'na', phonetic: 'nna (retroflex n)', speakPhonetic: 'na', example: 'बाण (Arrow)', emoji: '🏹' },
          { char: 'त', sound: 'ta', phonetic: 'ta (soft t)', speakPhonetic: 'ta', example: 'तरबूज (Watermelon)', emoji: '🍉' },
          { char: 'थ', sound: 'tha', phonetic: 'tha (like thumb)', speakPhonetic: 'tha', example: 'थर्मस (Thermos)', emoji: '🧴' },
          { char: 'द', sound: 'da', phonetic: 'da (soft d, the)', speakPhonetic: 'da', example: 'दवात (Inkpot)', emoji: '🖋️' },
          { char: 'ध', sound: 'dha', phonetic: 'dha (aspirated soft d)', speakPhonetic: 'dha', example: 'धनुष (Bow)', emoji: '🏹' },
          { char: 'न', sound: 'na', phonetic: 'na (like nut)', speakPhonetic: 'na', example: 'नल (Tap)', emoji: '🚰' }
        ]
      },
      {
        id: 'hi-pa-ya',
        title: 'प - य वर्ग (Pa & Ya)',
        subtitle: 'प से व तक',
        description: '9 consonants from Pa to Va',
        color: '#a855f7',
        letters: [
          { char: 'प', sound: 'pa', phonetic: 'pa (like pen)', speakPhonetic: 'pa', example: 'पतंग (Kite)', emoji: '🪁' },
          { char: 'फ', sound: 'pha', phonetic: 'pha (like fun/ph)', speakPhonetic: 'pha', example: 'फल (Fruit)', emoji: '🍓' },
          { char: 'ब', sound: 'ba', phonetic: 'ba (like bat)', speakPhonetic: 'ba', example: 'बत्तख (Duck)', emoji: '🦆' },
          { char: 'भ', sound: 'bha', phonetic: 'bha (aspirated b)', speakPhonetic: 'bha', example: 'भालू (Bear)', emoji: '🐻' },
          { char: 'म', sound: 'ma', phonetic: 'ma (like mat)', speakPhonetic: 'ma', example: 'मछली (Fish)', emoji: '🐟' },
          { char: 'य', sound: 'ya', phonetic: 'ya (like yes)', speakPhonetic: 'ya', example: 'यज्ञ (Yagya)', emoji: '🔥' },
          { char: 'र', sound: 'ra', phonetic: 'ra (like run)', speakPhonetic: 'ra', example: 'रथ (Chariot)', emoji: '🛞' },
          { char: 'ल', sound: 'la', phonetic: 'la (like love)', speakPhonetic: 'la', example: 'लड्डू (Laddu)', emoji: '🟠' },
          { char: 'व', sound: 'va', phonetic: 'va (like van)', speakPhonetic: 'va', example: 'वन (Forest)', emoji: '🌲' }
        ]
      },
      {
        id: 'hi-sha-gya',
        title: 'श - ज्ञ वर्ग (Sha to Gya)',
        subtitle: 'श से ज्ञ तक',
        description: '7 final consonants & conjuncts',
        color: '#f59e0b',
        letters: [
          { char: 'श', sound: 'sha', phonetic: 'sha (like shoe)', speakPhonetic: 'sha', example: 'शलगम (Turnip)', emoji: '🥕' },
          { char: 'ष', sound: 'shha', phonetic: 'shha (retroflex sh)', speakPhonetic: 'sha', example: 'षट्कोण (Hexagon)', emoji: '🛑' },
          { char: 'स', sound: 'sa', phonetic: 'sa (like sun)', speakPhonetic: 'sa', example: 'सेब (Apple)', emoji: '🍏' },
          { char: 'ह', sound: 'ha', phonetic: 'ha (like hat)', speakPhonetic: 'ha', example: 'हाथी (Elephant)', emoji: '🐘' },
          { char: 'क्ष', sound: 'ksha', phonetic: 'ksha', speakPhonetic: 'ksha', example: 'क्षत्रिय (Warrior)', emoji: '🛡️' },
          { char: 'त्र', sound: 'tra', phonetic: 'tra', speakPhonetic: 'tra', example: 'त्रिशूल (Trident)', emoji: '🔱' },
          { char: 'ज्ञ', sound: 'gya', phonetic: 'gya', speakPhonetic: 'gya', example: 'ज्ञानी (Wise)', emoji: '📚' }
        ]
      }
    ]
  },

  malayalam: {
    id: 'malayalam',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    speechLang: 'ml-IN',
    fontFamily: '"Noto Sans Malayalam", "Nirmala UI", "Kartika", sans-serif',
    tagline: 'അക്ഷരമാല പഠിക്കാം!',
    englishTagline: 'Learn Vowels, Consonants & Chillu',
    accent: '#10b981',
    gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    categories: [
      {
        id: 'ml-vowels',
        title: 'സ്വരാക്ഷരങ്ങൾ (Vowels)',
        subtitle: 'അ മുതൽ അഃ വരെ',
        description: '15 vowel letters',
        color: '#10b981',
        letters: [
          { char: 'അ', sound: 'a', phonetic: 'a (like America)', speakPhonetic: 'uh', example: 'അമ്മ (Mother)', emoji: '🤱' },
          { char: 'ആ', sound: 'aa', phonetic: 'aa (like father)', speakPhonetic: 'aa', example: 'ആന (Elephant)', emoji: '🐘' },
          { char: 'ഇ', sound: 'i', phonetic: 'i (like sit)', speakPhonetic: 'ih', example: 'ഇല (Leaf)', emoji: '🍃' },
          { char: 'ഈ', sound: 'ee', phonetic: 'ee (like see)', speakPhonetic: 'ee', example: 'ഈച്ച (Fly)', emoji: '🐝' },
          { char: 'ഉ', sound: 'u', phonetic: 'u (like put)', speakPhonetic: 'oo', example: 'ഉറുമ്പ് (Ant)', emoji: '🐜' },
          { char: 'ഊ', sound: 'oo', phonetic: 'oo (like moon)', speakPhonetic: 'ooo', example: 'ഊഞ്ഞാൽ (Swing)', emoji: '🪀' },
          { char: 'ഋ', sound: 'ri', phonetic: 'ru / ri', speakPhonetic: 'ru', example: 'ഋഷി (Sage)', emoji: '🧘' },
          { char: 'എ', sound: 'e', phonetic: 'e (like pet)', speakPhonetic: 'eh', example: 'എലി (Mouse)', emoji: '🐭' },
          { char: 'ഏ', sound: 'ae', phonetic: 'ae (like say)', speakPhonetic: 'ay', example: 'ഏണി (Ladder)', emoji: '🪜' },
          { char: 'ഐ', sound: 'ai', phonetic: 'ai (like eye)', speakPhonetic: 'ai', example: 'ഐസ്ക്രീം (Ice Cream)', emoji: '🍦' },
          { char: 'ഒ', sound: 'o', phonetic: 'o (short o)', speakPhonetic: 'oh', example: 'ഒട്ടകം (Camel)', emoji: '🐪' },
          { char: 'ഓ', sound: 'oo', phonetic: 'oo (like go)', speakPhonetic: 'ooo', example: 'ഓണം (Onam)', emoji: '🌼' },
          { char: 'ഔ', sound: 'au', phonetic: 'au (like cow)', speakPhonetic: 'ow', example: 'ഔഷധം (Medicine)', emoji: '🌿' },
          { char: 'അം', sound: 'am', phonetic: 'am', speakPhonetic: 'um', example: 'അമ്പിളി (Moon)', emoji: '🌙' },
          { char: 'അഃ', sound: 'aha', phonetic: 'aha', speakPhonetic: 'aha', example: 'ദുഃഖം (Sorrow)', emoji: '💧' }
        ]
      },
      {
        id: 'ml-ka-nja',
        title: 'ക - ഞ (Ka to Nja)',
        subtitle: 'ക വർഗ്ഗം & ച വർഗ്ഗം',
        description: 'First 10 consonants',
        color: '#0ea5e9',
        letters: [
          { char: 'ക', sound: 'ka', phonetic: 'ka (like cup)', speakPhonetic: 'ka', example: 'കാക്ക (Crow)', emoji: '🐦‍⬛' },
          { char: 'ഖ', sound: 'kha', phonetic: 'kha (aspirated k)', speakPhonetic: 'kha', example: 'ഖരം (Solid)', emoji: '🪨' },
          { char: 'ഗ', sound: 'ga', phonetic: 'ga (like gum)', speakPhonetic: 'ga', example: 'ഗണപതി (Ganapati)', emoji: '🪷' },
          { char: 'ഘ', sound: 'gha', phonetic: 'gha (aspirated g)', speakPhonetic: 'gha', example: 'ഘടികാരം (Clock)', emoji: '🕰️' },
          { char: 'ങ', sound: 'nga', phonetic: 'nga (like sing)', speakPhonetic: 'nga', example: 'മാങ്ങ (Mango)', emoji: '🥭' },
          { char: 'ച', sound: 'cha', phonetic: 'cha (like chair)', speakPhonetic: 'cha', example: 'ചക്ക (Jackfruit)', emoji: '🍈' },
          { char: 'ഛ', sound: 'chha', phonetic: 'chha (aspirated ch)', speakPhonetic: 'chha', example: 'ഛായ (Shadow)', emoji: '👤' },
          { char: 'ജ', sound: 'ja', phonetic: 'ja (like jug)', speakPhonetic: 'ja', example: 'ജലം (Water)', emoji: '💧' },
          { char: 'ഝ', sound: 'jha', phonetic: 'jha (aspirated j)', speakPhonetic: 'jha', example: 'ഝഷം (Fish)', emoji: '🐟' },
          { char: 'ഞ', sound: 'nja', phonetic: 'nja (like canyon)', speakPhonetic: 'nya', example: 'ഞണ്ട് (Crab)', emoji: '🦀' }
        ]
      },
      {
        id: 'ml-ta-na',
        title: 'ട - ന (Ta to Na)',
        subtitle: 'ട വർഗ്ഗം & ത വർഗ്ഗം',
        description: 'Next 10 consonants',
        color: '#8b5cf6',
        letters: [
          { char: 'ട', sound: 'ta', phonetic: 'ta (hard t)', speakPhonetic: 'ta', example: 'കുട്ട (Basket)', emoji: '🧺' },
          { char: 'ഠ', sound: 'tha', phonetic: 'tha (aspirated hard t)', speakPhonetic: 'tha', example: 'പാഠം (Lesson)', emoji: '📖' },
          { char: 'ഡ', sound: 'da', phonetic: 'da (hard d)', speakPhonetic: 'da', example: 'ഡപ്പി (Box)', emoji: '📦' },
          { char: 'ഢ', sound: 'dha', phonetic: 'dha (aspirated hard d)', speakPhonetic: 'dha', example: 'ഢക്ക (Drum)', emoji: '🥁' },
          { char: 'ണ', sound: 'nna', phonetic: 'nna (retroflex n)', speakPhonetic: 'na', example: 'വീണ (Veena)', emoji: '🪕' },
          { char: 'ത', sound: 'tha', phonetic: 'tha (soft t)', speakPhonetic: 'tha', example: 'തവള (Frog)', emoji: '🐸' },
          { char: 'ഥ', sound: 'thha', phonetic: 'thha (aspirated soft t)', speakPhonetic: 'tha', example: 'കഥ (Story)', emoji: '📚' },
          { char: 'ദ', sound: 'da', phonetic: 'da (soft d)', speakPhonetic: 'da', example: 'ദീപം (Lamp)', emoji: '🪔' },
          { char: 'ധ', sound: 'dha', phonetic: 'dha (aspirated soft d)', speakPhonetic: 'dha', example: 'ധനം (Wealth)', emoji: '🪙' },
          { char: 'ന', sound: 'na', phonetic: 'na (like nut)', speakPhonetic: 'na', example: 'നരി (Tiger)', emoji: '🐯' }
        ]
      },
      {
        id: 'ml-pa-va',
        title: 'പ - വ (Pa to Va)',
        subtitle: 'പ വർഗ്ഗം & യ - വ',
        description: '9 consonants from Pa to Va',
        color: '#ec4899',
        letters: [
          { char: 'പ', sound: 'pa', phonetic: 'pa (like pen)', speakPhonetic: 'pa', example: 'പശു (Cow)', emoji: '🐄' },
          { char: 'ഫ', sound: 'pha', phonetic: 'pha (like fun)', speakPhonetic: 'pha', example: 'ഫലം (Fruit)', emoji: '🍎' },
          { char: 'ബ', sound: 'ba', phonetic: 'ba (like bat)', speakPhonetic: 'ba', example: 'ബലൂൺ (Balloon)', emoji: '🎈' },
          { char: 'ഭ', sound: 'bha', phonetic: 'bha (aspirated b)', speakPhonetic: 'bha', example: 'ഭൂമി (Earth)', emoji: '🌍' },
          { char: 'മ', sound: 'ma', phonetic: 'ma (like mat)', speakPhonetic: 'ma', example: 'മയിൽ (Peacock)', emoji: '🦚' },
          { char: 'യ', sound: 'ya', phonetic: 'ya (like yes)', speakPhonetic: 'ya', example: 'യന്ത്രം (Machine)', emoji: '⚙️' },
          { char: 'ര', sound: 'ra', phonetic: 'ra (like run)', speakPhonetic: 'ra', example: 'രഥം (Chariot)', emoji: '🛞' },
          { char: 'ല', sound: 'la', phonetic: 'la (like love)', speakPhonetic: 'la', example: 'ലഡു (Laddu)', emoji: '🟠' },
          { char: 'വ', sound: 'va', phonetic: 'va (like van)', speakPhonetic: 'va', example: 'വഞ്ചി (Boat)', emoji: '⛵' }
        ]
      },
      {
        id: 'ml-sha-rra',
        title: 'ശ - റ (Sha to Rra)',
        subtitle: 'അന്ത്യ വ്യഞ്ജനങ്ങൾ',
        description: '7 final consonants',
        color: '#f97316',
        letters: [
          { char: 'ശ', sound: 'sha', phonetic: 'sha (like shoe)', speakPhonetic: 'sha', example: 'ശംഖ് (Conch)', emoji: '🐚' },
          { char: 'ഷ', sound: 'shha', phonetic: 'shha (retroflex sh)', speakPhonetic: 'sha', example: 'വിഷം (Poison)', emoji: '🧪' },
          { char: 'സ', sound: 'sa', phonetic: 'sa (like sun)', speakPhonetic: 'sa', example: 'സൂര്യൻ (Sun)', emoji: '☀️' },
          { char: 'ഹ', sound: 'ha', phonetic: 'ha (like hat)', speakPhonetic: 'ha', example: 'ഹംസം (Swan)', emoji: '🦢' },
          { char: 'ള', sound: 'lla', phonetic: 'lla (retroflex l)', speakPhonetic: 'la', example: 'കിളി (Bird)', emoji: '🦜' },
          { char: 'ഴ', sound: 'zha', phonetic: 'zha (unique Malayalam zh)', speakPhonetic: 'zha', example: 'മഴ (Rain)', emoji: '🌧️' },
          { char: 'റ', sound: 'rra', phonetic: 'rra (trilled r)', speakPhonetic: 'ra', example: 'റൊട്ടി (Bread)', emoji: '🍞' }
        ]
      },
      {
        id: 'ml-chillu',
        title: 'ചില്ലക്ഷരങ്ങൾ (Chillu)',
        subtitle: 'ൺ ൻ ർ ൽ ൾ',
        description: '5 pure consonant Chillu letters',
        color: '#14b8a6',
        letters: [
          { char: 'ൺ', sound: 'n', phonetic: 'nn (like in കണ്ണൻ)', speakPhonetic: 'n', example: 'തൂൺ (Pillar)', emoji: '🏛️' },
          { char: 'ൻ', sound: 'n', phonetic: 'n (like in അവൻ)', speakPhonetic: 'n', example: 'മീൻ (Fish)', emoji: '🐟' },
          { char: 'ർ', sound: 'r', phonetic: 'r (like in കാർ)', speakPhonetic: 'r', example: 'കാർ (Car)', emoji: '🚗' },
          { char: 'ൽ', sound: 'l', phonetic: 'l (like in പകൽ)', speakPhonetic: 'l', example: 'കാൽ (Foot)', emoji: '🦶' },
          { char: 'ൾ', sound: 'l', phonetic: 'll (like in അവൾ)', speakPhonetic: 'l', example: 'തോൾ (Shoulder)', emoji: '💪' }
        ]
      }
    ]
  }
};

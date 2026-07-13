// Phonetic Latin -> Gujarati transliteration, in the spirit of Google's Gujarati Input Tools:
// type "kem cho" and get "કેમ છો" as you go. This is a pure, from-scratch implementation (no DOM
// dependency) so it works identically whether the TextInput renders as an HTML <input> (web) or a
// native control (iOS/Android) — see GujaratiTextInput.tsx for how it's wired into typing.
//
// Longest-match-first greedy scanning over known phoneme sequences. Not a full NLP transliterator
// (no dictionary lookup / ambiguity resolution like Google's), but covers standard consonants,
// aspirated consonants, retroflexes, conjuncts, and all vowel matras.

// Independent vowels (used at the start of a word, or right after another vowel).
const INDEPENDENT_VOWELS: [string, string][] = [
  ["aa", "આ"],
  ["ee", "ઈ"],
  ["oo", "ઊ"],
  ["ai", "ઐ"],
  ["au", "ઔ"],
  ["a", "અ"],
  ["i", "ઇ"],
  ["u", "ઉ"],
  ["e", "એ"],
  ["o", "ઓ"],
];

// Vowel matras (combine with the preceding consonant, replacing its inherent "a" sound).
// Empty string for plain "a" -- the consonant's inherent vowel needs no matra.
const MATRAS: [string, string][] = [
  ["aa", "ા"],
  ["ee", "ી"],
  ["oo", "ૂ"],
  ["ai", "ૈ"],
  ["au", "ૌ"],
  ["a", ""],
  ["i", "િ"],
  ["u", "ુ"],
  ["e", "ે"],
  ["o", "ો"],
];

// Consonants, longest phoneme first so e.g. "chh" beats "ch" beats "c".
const CONSONANTS: [string, string][] = [
  ["ksh", "ક્ષ"],
  ["gna", "જ્ઞ"],
  ["chh", "છ"],
  ["kh", "ખ"],
  ["gh", "ઘ"],
  ["ch", "ચ"],
  ["jh", "ઝ"],
  ["th", "થ"],
  ["dh", "ધ"],
  ["ph", "ફ"],
  ["bh", "ભ"],
  ["sh", "શ"],
  ["Th", "ઠ"],
  ["Dh", "ઢ"],
  ["ng", "ઙ"],
  ["ny", "ઞ"],
  ["Sh", "ષ"],
  ["k", "ક"],
  ["g", "ગ"],
  ["c", "ચ"],
  ["j", "જ"],
  ["T", "ટ"],
  ["D", "ડ"],
  ["N", "ણ"],
  ["t", "ત"],
  ["d", "દ"],
  ["n", "ન"],
  ["p", "પ"],
  ["f", "ફ"],
  ["b", "બ"],
  ["m", "મ"],
  ["y", "ય"],
  ["r", "ર"],
  ["l", "લ"],
  ["L", "ળ"],
  ["v", "વ"],
  ["w", "વ"],
  ["s", "સ"],
  ["h", "હ"],
  ["z", "ઝ"],
  ["x", "ક્સ"],
];

const VIRAMA = "્";

// Whole-word overrides for this app's own common vocabulary (party/business terms, common honorifics,
// and English loanwords whose ENGLISH SPELLING doesn't match how they'd be phonetically typed —
// e.g. "plate" is pronounced "plet", "centring" like "sentring", so the pure phonetic rules above would
// mis-convert the literal English spelling). Checked case-insensitively, whole-word, before falling back
// to the phonetic engine. Gujarati spellings here are copied from this app's own real production data
// where available (e.g. "સેન્ટ્રીંગ" appears in the company's own name).
const WORD_DICTIONARY: Record<string, string> = {
  party: "પાર્ટી",
  parties: "પાર્ટીઓ",
  item: "આઇટમ",
  items: "આઇટમો",
  size: "સાઇઝ",
  company: "કંપની",
  challan: "ચલણ",
  chalan: "ચલણ",
  deposit: "ડિપોઝિટ",
  cheque: "ચેક",
  check: "ચેક",
  mobile: "મોબાઈલ",
  address: "એડ્રેસ",
  plate: "પ્લેટ",
  plates: "પ્લેટો",
  centring: "સેન્ટ્રીંગ",
  centering: "સેન્ટ્રીંગ",
  ledger: "લેજર",
  rate: "ભાવ",
  stock: "સ્ટોક",
  bhai: "ભાઈ",
  bhaai: "ભાઈ",
  kaka: "કાકા",
  seth: "શેઠ",
  patel: "પટેલ",
  chauhan: "ચૌહાણ",
  gujarat: "ગુજરાત",
  surat: "સુરત",
  vadodara: "વડોદરા",
  ahmedabad: "અમદાવાદ",
  rajkot: "રાજકોટ",
  road: "રોડ",
  society: "સોસાયટી",
  nagar: "નગર",
};

const SORTED_VOWELS = [...INDEPENDENT_VOWELS].sort((a, b) => b[0].length - a[0].length);
const SORTED_MATRAS = [...MATRAS].sort((a, b) => b[0].length - a[0].length);
const SORTED_CONSONANTS = [...CONSONANTS].sort((a, b) => b[0].length - a[0].length);

function matchAt(text: string, pos: number, table: [string, string][]): [string, string] | null {
  for (const [latin, guj] of table) {
    if (text.startsWith(latin, pos)) return [latin, guj];
  }
  return null;
}

/**
 * Converts a raw Latin (phonetically-typed) string into Gujarati script.
 * Case-insensitive except where case distinguishes retroflex consonants (T/D/N/L/Sh) from
 * their dental counterparts (t/d/n/l/sh) -- matching common ITRANS-style convention.
 *
 * Whole words matching WORD_DICTIONARY are substituted directly (handles English-loanword
 * spellings that don't follow phonetic-typing rules); everything else goes through the
 * phonetic engine below.
 */
export function transliterateToGujarati(input: string): string {
  return input.replace(/[a-zA-Z]+/g, (word) => {
    const dictHit = WORD_DICTIONARY[word.toLowerCase()];
    return dictHit ?? transliterateWord(word);
  });
}

// Doubles standalone short a/i/u into their long forms (aa/ee/oo) -- Gujarati has no long
// e/o distinct from short e/o, so those are left alone. Used to generate a "long vowel" alternate
// reading, since plain phonetic typing is genuinely ambiguous about vowel length (e.g. "tarikh" could
// mean તારીખ (long a) just as easily as a literal short-a reading) and Google's tool resolves this via
// a dictionary/model we don't have -- offering it as a candidate lets the person typing pick correctly.
function expandShortVowels(input: string): string {
  let result = "";
  let i = 0;
  while (i < input.length) {
    const two = input.slice(i, i + 2).toLowerCase();
    if (two === "aa" || two === "ee" || two === "oo" || two === "ai" || two === "au") {
      result += input.slice(i, i + 2);
      i += 2;
      continue;
    }
    const ch = input[i];
    const lower = ch.toLowerCase();
    if (lower === "a") {
      result += ch + ch;
    } else if (lower === "i") {
      result += ch === "i" ? "ee" : "EE";
    } else if (lower === "u") {
      result += ch === "u" ? "oo" : "OO";
    } else {
      result += ch;
    }
    i++;
  }
  return result;
}

// Swaps dental t/d/n/l/sh for their retroflex counterparts (our capital-letter convention),
// generating an alternate reading for English-origin words typed without the capital-letter hint.
function toRetroflex(input: string): string {
  return input
    .replace(/t(?!h)/g, "T")
    .replace(/d(?!h)/g, "D")
    .replace(/n(?!g|y)/g, "N")
    .replace(/l/g, "L")
    .replace(/sh/gi, "Sh");
}

/**
 * Returns a short list of alternate Gujarati readings for a single word currently being typed,
 * for a Google-Input-Tools-style suggestion strip. The first entry is always the same result
 * `transliterateToGujarati` would produce; the rest are the most common ambiguous alternates
 * (long-vowel reading, retroflex reading, long-final-vowel reading, plain phonetic bypassing the
 * word dictionary). Duplicate results are collapsed. Returns [] for an empty word.
 */
export function getTransliterationCandidates(latinWord: string): string[] {
  if (!latinWord) return [];

  const candidates: string[] = [];
  const pushUnique = (s: string) => {
    if (s && !candidates.includes(s)) candidates.push(s);
  };

  pushUnique(transliterateToGujarati(latinWord));
  pushUnique(transliterateWord(latinWord)); // bypass the word dictionary
  pushUnique(transliterateWord(latinWord, false)); // explicit ન્-consonant instead of anusvara
  pushUnique(transliterateWord(expandShortVowels(latinWord)));
  pushUnique(transliterateWord(toRetroflex(latinWord)));
  pushUnique(transliterateWord(toRetroflex(expandShortVowels(latinWord))));

  return candidates.slice(0, 5);
}

const ANUSVARA = "ં";

/**
 * @param nasalAsAnusvara When a plain "n" is immediately followed by another consonant mid-word,
 * write it as anusvara (ં) instead of ન + virama — e.g. "chandu" -> ચંદુ, not ચન્દુ; "pankaj" ->
 * પંકજ, not પન્કજ. This is the far more common convention for casually-typed names/words, so it's
 * the default; pass false to get the explicit spelled-out-consonant form as an alternate candidate.
 */
function transliterateWord(input: string, nasalAsAnusvara = true): string {
  let result = "";
  let i = 0;
  let lastWasConsonant = false;
  let lastConsonantWasPlainN = false;

  while (i < input.length) {
    const ch = input[i];

    // Pass through whitespace/punctuation/digits untouched, and reset word state.
    if (!/[a-zA-Z]/.test(ch)) {
      result += ch;
      i++;
      lastWasConsonant = false;
      lastConsonantWasPlainN = false;
      continue;
    }

    if (lastWasConsonant) {
      const matraMatch = matchAt(input, i, SORTED_MATRAS);
      if (matraMatch) {
        result += matraMatch[1];
        i += matraMatch[0].length;
        lastWasConsonant = false;
        lastConsonantWasPlainN = false;
        continue;
      }
    }

    const consonantMatch = matchAt(input, i, SORTED_CONSONANTS);
    if (consonantMatch) {
      if (lastWasConsonant) {
        if (nasalAsAnusvara && lastConsonantWasPlainN) {
          // Replace the previously-emitted ન with anusvara instead of forming a ન્<consonant> conjunct.
          result = result.slice(0, -1) + ANUSVARA;
        } else {
          // Two consonants back-to-back with no vowel between them: join with a virama (conjunct).
          result += VIRAMA;
        }
      }
      result += consonantMatch[1];
      i += consonantMatch[0].length;
      lastWasConsonant = true;
      lastConsonantWasPlainN = consonantMatch[1] === "ન";
      continue;
    }

    const vowelMatch = matchAt(input, i, SORTED_VOWELS);
    if (vowelMatch) {
      result += vowelMatch[1];
      i += vowelMatch[0].length;
      lastWasConsonant = false;
      lastConsonantWasPlainN = false;
      continue;
    }

    // Unrecognized letter (shouldn't normally happen given the tables above cover a-z) -- pass through.
    result += ch;
    i++;
    lastWasConsonant = false;
    lastConsonantWasPlainN = false;
  }

  return result;
}

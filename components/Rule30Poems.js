import styles from '../styles/Rule30Poems.module.css';

// The exact original poem words, padded to the 19-cell field at generation 9.
const rows = [
  [null, null, null, null, null, null, null, null, null, "I", null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, "too", "was", "once", null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, "easy", "to", null, null, "hold.", null, null, null, null, null, null, null],
  [null, null, null, null, null, null, "I", "was", null, "a", "speck", "of", "night,", null, null, null, null, null, null],
  [null, null, null, null, null, "a", "dark", null, null, "seed", null, null, null, "asleep", null, null, null, null, null],
  [null, null, null, null, "in", "your", null, "palm.", "Look", "now", "at", null, "what", "I’ve", "done.", null, null, null, null],
  [null, null, null, "I", "have", null, null, "split", null, null, null, null, "the", null, null, "snow.", null, null, null],
  [null, null, "And", "in", null, "the", "place", "where", "you", null, null, "first", "laid", "me", "down", "to", "rest,", null, null],
  [null, "some", "days", null, null, "even", null, null, null, "I", "cannot", "say", null, null, null, null, null, "for", null],
  ["certain", "if,", null, "beneath", "all", "these", "flowers,", null, "I", "am", null, null, "still", null, null, null, "there", "at", "all."],
];
const twoClocks = "One.\nThree.\n    then five,\nthe light cone\nopening.\nTwo clocks wake up:\n    the left keeps small time,\n    four, eight, sixteen beats,\nand each hand learns one tune.\nThe right one doubles: two,\n    then four, then eight, then hush —\n    six hands share one long beat,\n    all sixty-four ticks wide,\nand then it doubles on.\n    Between them, the center reads\na left hand not yet in its tune,\na right hand on its first slow turn.\n    Will it repeat? No clock can say.\n    We count. We wait. We do not know.";
const threeOrFive = "Tick, tock, the wall\nholds time.\nEast of it, a row\ncatches\neach beat, and answers\nnow two,\nsoon five, and so on,\n\nuntil caught —\nsnap: the trap.\nNow just three or five,\neach gap, no other.\nEcho, says the wall,\ndark west: each\nsyllable you hear\nends in your left edge,\nnever twice the same.\nThen we count\nrows that match, then fork,\none pair per thirty;\npast twenty, too few.\n        Yet unknown.";

export function Rule30Field() {
  const reading = rows.map(row => row.filter(Boolean).join(' ')).join('\n');
  return (
    <div className={styles.scroll} data-testid="rule30-field-scroll">
      <div className={styles.field} role="img" aria-label={reading} data-testid="rule30-field">
        {rows.map((row, r) => row.map((word, c) => (
          <span key={r * 19 + c} className={word === null ? styles.dot : styles.word}
            aria-hidden="true" data-cell={word === null ? 'white' : 'black'}>
            {word === null ? '·' : word}
          </span>
        )))}
      </div>
    </div>
  );
}

export function Rule30TwoClocks() {
  return <pre className={styles.verse} data-testid="rule30-two-clocks">{twoClocks}</pre>;
}

export function Rule30ThreeOrFive() {
  return <pre className={styles.verse} data-testid="rule30-three-or-five">{threeOrFive}</pre>;
}

const late = "Tick.\nHere a cell flips:\nError.\nSpreading right like light, leftward slow as rust.\n    Each wheel it touches soon forgets\n    Except one thing: its delay.\nDown the left edge, sixteen ticks late,\n    Lies the same seed, a little older.\nAll seeds heal to this one,\nTill a white wheel reads the late bits:\nEight so far.\nRest: noise.";

export function Rule30Late() {
  return <pre className={styles.verse} data-testid="rule30-late">{late}</pre>;
}

const again = "Sparks fade.\nHow long can two clocks share a single hand?\nIn the dark, one little wheel slips a beat.\nFor two ticks, hush.\nThen both\nStart once more, a century apart.";

export function Rule30Again() {
  return <pre className={styles.verse} data-testid="rule30-again">{again}</pre>;
}

const kin = "Twins.\nWait at the same depth;\nEach copy finds its kin and walks in step,\nNone of them is quite the seed:\nTwenty past the front,\nYield as one.";

export function Rule30Kin() {
  return <pre className={styles.verse} data-testid="rule30-kin">{kin}</pre>;
}

const beyond = "Both dark.\nEach window keeps its patch of moonless sky.\nYet in the third a lamp begins to glow.\nOne bell rings out.\nNo feet\nDisturb the snow on the way to school.";

export function Rule30Beyond() {
  return <pre className={styles.verse} data-testid="rule30-beyond">{beyond}</pre>;
}

const west = "Far\nin the west, the last word ends.\n    Nothing but snow beyond.\nIt has said all it came to say.\nThe clock asks:\nElse?";

export function Rule30West() {
  return <pre className={styles.verse} data-testid="rule30-west">{west}</pre>;
}

// Seeded property runner for node:test. No dependency: the repo's tests run on plain node.
// A failure prints the seed and the generated case, so `PROPERTY_SEED=<n>` replays it exactly.

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeRandom(seed) {
  const next = mulberry32(seed)
  const random = {
    float: () => next(),
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    bool: (p = 0.5) => next() < p,
    pick: (items) => items[Math.floor(next() * items.length)],
    string: (alphabet, min, max) => {
      const length = random.int(min, max)
      let out = ''
      for (let i = 0; i < length; i += 1) out += alphabet[Math.floor(next() * alphabet.length)]
      return out
    },
    array: (make, min, max) => Array.from({ length: random.int(min, max) }, () => make(random)),
  }
  return random
}

const BASE_SEED = Number(process.env.PROPERTY_SEED ?? 20261201)
const RUNS = Number(process.env.PROPERTY_RUNS ?? 500)

/** Runs `check(generate(random))` for RUNS seeds. `check` throws (assert) to fail. Async checks are awaited. */
export async function forAll(generate, check, { runs = RUNS } = {}) {
  for (let i = 0; i < runs; i += 1) {
    const seed = BASE_SEED + i
    const value = generate(makeRandom(seed))
    try {
      await check(value)
    } catch (error) {
      error.message = `${error.message}\n  property failed: PROPERTY_SEED=${seed} PROPERTY_RUNS=1\n  case: ${JSON.stringify(value)}`
      throw error
    }
  }
}

// Alphabets chosen to hit the delimiters the code under test splits on.
export const PATH_SEGMENT = 'abcdefghijklmnopqrstuvwxyzABC0123456789-_.~'
export const HOSTILE = 'ab:/?#%;,=* \t\n\r`"\\<>&\u0000\u007f.-_09qQ'

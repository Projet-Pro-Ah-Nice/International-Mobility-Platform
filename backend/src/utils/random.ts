const UINT32_RANGE = 2 ** 32;
const MULBERRY32_INCREMENT = 0x6d2b79f5;

const toUint32 = (value: number): number => value >>> 0;

export class SeededRandom {
  private state: number;

  constructor(seed: number) {
    this.state = toUint32(seed);
  }

  next(): number {
    return this.nextUint32() / UINT32_RANGE;
  }

  gaussian(mean = 0, deviation = 1): number {
    const uniformA = 1 - this.next();
    const uniformB = this.next();
    const standardNormal =
      Math.sqrt(-2 * Math.log(uniformA)) * Math.cos(2 * Math.PI * uniformB);
    return mean + deviation * standardNormal;
  }

  pick<T>(items: readonly T[]): T {
    const index = Math.floor(this.next() * items.length);
    return items[index];
  }

  sampleWeighted<T>(
    items: readonly T[],
    weight: (item: T) => number,
    count: number,
  ): T[] {
    const prioritized = items.map((item) => ({
      item,
      priority: Math.log(1 - this.next()) / weight(item),
    }));
    prioritized.sort((a, b) => b.priority - a.priority);
    return prioritized.slice(0, count).map(({ item }) => item);
  }

  private nextUint32(): number {
    this.state = toUint32(this.state + MULBERRY32_INCREMENT);
    let bits = this.state;
    bits = Math.imul(bits ^ (bits >>> 15), bits | 1);
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
    return toUint32(bits ^ (bits >>> 14));
  }
}

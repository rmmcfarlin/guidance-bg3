export function getRandom<T>(arr: readonly T[]): T {
    const randIndex: number = Math.floor(Math.random() * arr.length)
    return arr[randIndex]
}

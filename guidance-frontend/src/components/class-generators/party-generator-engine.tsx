import { BG3_Classes, type Bg3ClassId } from "../../types/bg3-classes"

export function getRandom<T>(arr: readonly T[]): T {
    const randIndex: number = Math.floor(Math.random() * arr.length)
    return arr[randIndex]
}

// Classes & Subclasses 

export function getClass (noDuplicates: boolean, curResults: Bg3ClassId[] | []) {
    const classArr: Bg3ClassId[] = Object.keys(BG3_Classes)

    if (noDuplicates && curResults.length >= 1) {
        const filteredArr: Bg3ClassId[] = classArr.filter(cls => !classArr.includes(cls))
        return getRandom(filteredArr)
    }

    return getRandom(classArr)
}

export function getSubclass (cls: Bg3ClassId) {
    const subclassArr = Object.keys(BG3_Classes[cls])
    return getRandom(subclassArr)
}
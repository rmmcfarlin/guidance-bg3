import { BG3_Classes, type Bg3ClassId } from '../../types/bg3-classes'
import { type PartyMember } from '../../types/bg3-partymember'
import { Bg3_Races, type Bg3RaceId, companionBackgrounds } from "../../types/bg3-races"
import { Bg3_Backgrounds, type Bg3BackgroundId } from "../../types/bg3-backgrounds"
import { companionNames } from '../../context-providers/generator-provider'
import { type Ability, defaultStats, recommendedStats, recommendedBonuses } from '../../types/bg3-build-info/bg3-stats'
import { getRandom } from './party-generator-engine'

function randItem<T>(arr: readonly T[]): T {
    return arr[Math.floor(Math.random() * arr.length)]
}

const classArr: Bg3ClassId[] = Object.keys(BG3_Classes) as Bg3ClassId[]
const raceArr: Bg3RaceId[] = Object.keys(Bg3_Races) as Bg3RaceId[]
const backgroundArr: Bg3BackgroundId[] = Object.keys(Bg3_Backgrounds) as Bg3BackgroundId[]

export function getKeys<T extends object>(obj: T): (keyof T)[] {
  return Object.keys(obj) as (keyof T)[]
}

export function getClass() {
  const rolledClass = randItem(classArr)

  const subclasses = BG3_Classes[rolledClass].subclasses as (Record<string, { name: string }>)
  const rolledSubclass = randItem(Object.keys(subclasses))

  return {
    classId: rolledClass,
    className: BG3_Classes[rolledClass].name,
    subclassId: rolledSubclass,
    subclassName: subclasses[rolledSubclass].name,
  }
}

export function rerollSubclass (cls: Bg3ClassId) {

  const subclasses = BG3_Classes[cls].subclasses as (Record<string, { name: string }>)
  const rolledSubclass = randItem(Object.keys(subclasses))

  return {
    classId: cls,
    className: BG3_Classes[cls].name,
    subclassId: rolledSubclass,
    subclassName: subclasses[rolledSubclass].name
  }
}


export function getPartyClasses (party: PartyMember[]) {

  const result = []

  for (let i = 0; i < party.length; i++) {
    const rolledClass = randItem(classArr)
    const subclasses = BG3_Classes[rolledClass].subclasses as Record<string, { name: string }>
    const rolledSubclass = randItem(Object.keys(subclasses))

    const memberResult = {
        characterId: party[i].characterId,
        displayName: party[i].displayName,
        classId: rolledClass,
        subclassId: rolledSubclass
    }

    result.push(memberResult)
  }

  return result
}

export function getCharacters (party: PartyMember[])  {

  const result = []
  const partyIds = party.map(mbr => mbr.characterId)
  const includesDurge = partyIds.includes("durge")

  party = getPartyClasses(party)

  for (let i = 0; i < party.length; i++) {

    const id = party[i].characterId
    
    if (!companionNames.includes(party[i].displayName)) {
      const rolledRace = randItem(raceArr)
      let raceId = rolledRace

      console.log(raceId)

      type Subraces = (typeof Bg3_Races)[typeof rolledRace]['subraces']
      let rolledSubrace = null

      if (Object.keys(Bg3_Races[rolledRace].subraces).length > 0) {
        const subraceArr = Object.keys(Bg3_Races[rolledRace].subraces) as (keyof Subraces)[]
          rolledSubrace = randItem(subraceArr)
          raceId = rolledSubrace
      }

      let backgrounds = backgroundArr

      if (includesDurge) {
          backgrounds = backgrounds.filter(bkg => bkg !== "haunted-one")
        }

      const rolledBackground = randItem(backgrounds)

      const memberObj = party.find(obj => obj.characterId == id)

      const memberResult = {
        ...memberObj,
        raceId: raceId,
        backgroundId: rolledBackground
      }

      result.push(memberResult)
    } else {
      const memberObj = party.find(obj => obj.characterId == id)
      const memberResult = {...memberObj, ...companionBackgrounds[id]}

      result.push(memberResult)
    }
  }
  return result
}

// Class & Subclass
export function new_getClass(duplicates: boolean, usedClasses: Set<Bg3ClassId>) {

  let availClasses: Bg3ClassId[] = []

  if (!duplicates) {
    availClasses = classArr.filter(cls => !usedClasses.has(cls))
  } else if (duplicates) {
    availClasses = classArr
  }

  const charClass: Bg3ClassId = getRandom(availClasses)

  const subclassArr = BG3_Classes[charClass].subclasses as (Record<string, { name: string }>)
  const charSubclass = getRandom(Object.keys(subclassArr))

  return {
    classId: charClass,
    className: BG3_Classes[charClass].name,
    subclassId: charSubclass,
    subclassName: BG3_Classes[charClass].subclasses[charSubclass].name
  }
}

// Race
export function new_getRace(memberName: string) {

  const isOrigin: boolean = companionNames.includes(memberName)

  if (isOrigin) {
    return companionBackgrounds[memberName].raceId
  } 

  const rolledRace: Bg3RaceId = randItem(raceArr)

  const subraces = Object.keys(Bg3_Races[rolledRace].subraces)

  if (subraces.length > 0) {
    const subraceArr = subraces as (keyof typeof subraces)[]
    return randItem(subraceArr)
  } 

  return rolledRace
}

// Ability Stats
export function new_getBackground(memberName: string, hasDurge: boolean) {

  const isOrigin: boolean = companionNames.includes(memberName)
  let backgrounds: Bg3BackgroundId[] = backgroundArr
 
  if (isOrigin) {
    return companionBackgrounds[memberName].backgroundId
  }

  if (hasDurge) {backgrounds = backgroundArr.filter(bkg => bkg !== "haunted-one")}

  return getRandom(backgrounds)
}

export function getStats(useRecommended: boolean, cls: Bg3ClassId) {

  if (useRecommended) {
    return {
      stats: recommendedStats[cls],
      plusOne: recommendedBonuses[cls].plusOne,
      plusTwo: recommendedBonuses[cls].plusTwo
    }
  }

  let statRange: number[] = [1, 2, 3, 4, 5, 6, 7]
  const stats: Ability[] = getKeys(defaultStats)

  let statPool: number = 27
  let statPointer: number = 0
  const statResults = {...defaultStats}

  while (statPool > 0) {
    if (statPool < 7) {
      statRange = statRange.filter(num => num <= statPool)
      console.log(statRange)
    }

    let roll = getRandom(statRange)

    let totalPoints = 0

    while (roll > 0) {

      if (statResults[stats[statPointer]] >= 13 && statPool < 2) {
        continue
      } else if (statResults[stats[statPointer]] >= 13 && statResults[stats[statPointer]] != 15) {
        ++statResults[stats[statPointer]]
        roll -= 2
        totalPoints += 2
      } else if (statResults[stats[statPointer]] == 15) {
        roll = 0
      } else {
        ++statResults[stats[statPointer]]
        --roll
        ++totalPoints
      }
    }
    statPool -= totalPoints

    if (statPointer == 5) {
      statPointer = 0
    } else {
      ++statPointer
    }
  }
  const plusTwo: Ability = getRandom(stats)
  const filtered = stats.filter(abil => abil != plusTwo)
  const plusOne: Ability = getRandom(filtered)

  statResults[plusTwo] += 2
  statResults[plusOne] += 1

  return {
    stats: statResults,
    plusOne: plusOne,
    plusTwo: plusTwo
  }
}

// Skill Proficiencies


// Weapon Proficiencies


import { useGeneratorContext, type PartyResult } from "../../context-providers/generator-provider"
import { getDisplayName } from "../../global-functions/parse-display-name"
import { getSubclassIcon, placeholderIcon } from "../../global-functions/get-subclass-icon"
import { getCharacters } from "./generator-engine"
import { StatsDisplay } from "../ui-components/stats-display"
import { TagsContainer } from "../ui-components/tag-container"
import { defaultStats } from "../../types/bg3-build-info/bg3-stats"
import D20svg from '../../assets/ui-icons/d20.svg?react'
import LockedIcon from '../../assets/ui-icons/locked.svg?react'
import UnlockedSideIcon from '../../assets/ui-icons/unlocked-side.svg?react'



export const CharacterGenerator = () => {

    const { partyResult, setPartyResult, lockedMembers, setLockedMembers, getUnlockedMembers, hasRolled, setHasRolled} = useGeneratorContext()

    // tailwind classes
    const charOutputWrapperClass: string = "w-full max-w-md lg:max-w-none lg:w-auto lg:min-w-[225px] lg:min-h-175 flex items-center justify-center p-4 lg:mr-6 lg:last:mr-0"
    const charOutputWrapperBg: string = "bg-radial from-background-char-sheet-primary to-background-char-sheet-secondary"
    const charOutputInner: string = "size-[100%] flex flex-col items-center border-1 border-accent-border p-5"
    const charOutputInnerBg: string = "bg-radial from-background-char-sheet-primary to-background-char-sheet-secondary"

    const charSubclassIconClass: string = "w-[200px]"
    const toolbarIconClass: string = "size-[25px]"
    // 44px tap area; the negative margin keeps the card layout the same as the bare 25px icon
    const toolbarButtonClass: string = "size-11 -m-[9.5px] flex items-center justify-center"
    const buttonPrimaryClass: string = "w-40 h-11 lg:h-10 bg-button-primary text-button-text rounded-xl text-center text-xl font-bold hover:bg-button-hover"
    // Phones: the Roll bar sticks to the bottom of the screen while the stacked cards scroll past.
    // Desktop: an ordinary button under the row of cards.
    const rollBarClass: string = "sticky bottom-0 z-10 w-full flex justify-center mt-5 py-3 bg-background-main/90 backdrop-blur-sm lg:static lg:py-0 lg:bg-transparent lg:backdrop-blur-none"
  
    const statsContainerClass: string = "w-full flex justify-evenly gap-2 lg:gap-1 mt-8"
    const statsHeaderClass: string = "text-text-dark-secondary lg:text-sm text-center"
    const statsNumberClass: string = "text-text-light text-center"

    const proficiencyWrapperClass: string = "flex flex-col items-center mt-8"
    const proficiencyHeaderClass: string = "text-text-dark-secondary text-lg"
    const proficiencyOutputClass: string = "flex flex-wrap w-[75%] justify-evenly gap-3 mt-3"
    const proficiencyClass: string = "text-text-light text-s"
    const weaponProficiencyWrapperClass: string = "flex flex-col items-center my-8"


    const handleGetCharacters = (party: PartyResult) => {
        
        const unlockedMembers = getUnlockedMembers(party)

        const result = getCharacters(unlockedMembers)

        const newParty = party.map(mbr => {
            const id = mbr.characterId
            const memberResult = result.find(char => char.characterId == id)

            if (memberResult) {
            return {   ...mbr,
                classId: memberResult?.classId,
                subclassId: memberResult?.subclassId,
                raceId: memberResult?.raceId,
                backgroundId: memberResult?.backgroundId
            }} else {
                return mbr
            }
        })

        setPartyResult(newParty)
        setHasRolled(true)
    }

    const handleLockPartymember = (memberId: string) => {
        const copy = [...lockedMembers, memberId]
        setLockedMembers(copy)
    }

    const handleUnlockPartymember = (memberId: string) => {
        const filtered = lockedMembers.filter(mbr => mbr !== memberId)

        setLockedMembers(filtered)
    }

    const getIcon = (subClass: string) => {
        return hasRolled ? getSubclassIcon(subClass) : placeholderIcon
    }

    const getLockIcon = (memberId: string) => {
        return lockedMembers.includes(memberId)
    }

    const placeholderSkills = ["Sleight of Hand", "Deception", "Persuasion", "Stealth"]
    const placeholderWeaponSkills = ["Simple Weapons", "Hand Crossbows", "Light Armor", "Daggers", "Rapiers"]
    
    if (partyResult) return(
        <div className="flex flex-col items-center w-full">
            <div id="character-output-container" className="flex flex-col items-center gap-6 w-full px-4 lg:flex-row lg:items-stretch lg:gap-0 lg:px-0 lg:w-auto lg:overflow-x-auto lg:max-w-[73vw]">
                {partyResult.map(member => {
                    if (member.classId && member.subclassId && member.raceId && member.backgroundId) {

                        const {characterId, displayName, classId, subclassId, raceId, backgroundId} = member
                        const className = getDisplayName(classId)
                        const subclassName = getDisplayName(subclassId)
                        const raceName = getDisplayName(raceId)
                        const backgroundName = getDisplayName(backgroundId)
                        const stats = defaultStats
                        // const skills = placeholderSkills

                        const useIcon = getIcon(subclassId)

                        const locked = getLockIcon(characterId)

                        return (
                            <div key={characterId} id={`${characterId}-character-result-wrapper`} className={`${charOutputWrapperClass} ${charOutputWrapperBg}`}>
                              <div id='char-result-wrapper-inner' className={`${charOutputInner} ${charOutputInnerBg}`}>
                                  <div id="char-output-toolbar" className="w-[100%] flex items-center justify-between stroke-text-light">
                                    <D20svg className={`${toolbarIconClass} stroke-15`} />
                                    {locked ? 
                                    <button type="button" aria-label={`Unlock ${displayName}`} className={toolbarButtonClass} onClick={() => handleUnlockPartymember(characterId)}><LockedIcon className={`${toolbarIconClass} stroke-7`} /></button> : 
                                    <button type="button" aria-label={`Lock ${displayName}`} className={toolbarButtonClass} onClick={() => handleLockPartymember(characterId)}><UnlockedSideIcon className={`${toolbarIconClass} stroke-7`} /></button>}
                                </div>
                                <div className="mt-3 text-text-light text-center">
                                    <p className="font-bold text-2xl mb-2">{displayName}</p>
                                    <p className="text-text-light-secondary">{raceName}</p>
                                    <p className="text-text-light-secondary italic">{backgroundName}</p>
                                </div>
                                <img src={useIcon} width={200} height={200} alt={hasRolled ? subclassName : ''} className={charSubclassIconClass}></img>
                                <div className="mt-1 text-text-light text-center">
                                    <p className="text-2xl font-bold">{className}</p>
                                    <p>{subclassName}</p>
                                </div>
                                    <StatsDisplay
                                        statsContainerClass={statsContainerClass}
                                        statsHeaderClass={statsHeaderClass}
                                        statsNumberClass={statsNumberClass}
                                        charStats={stats}
                                    />
                                    <TagsContainer
                                        tagWrapperClass={proficiencyWrapperClass}
                                        tagHeaderClass={proficiencyHeaderClass}
                                        tagOutputClass={proficiencyOutputClass}
                                        tagClass={proficiencyClass}
                                        tagHeader={"Skill Proficiencies"}
                                        tagArr={placeholderSkills}
                                    />
                                    <TagsContainer
                                        tagWrapperClass={weaponProficiencyWrapperClass}
                                        tagHeaderClass={proficiencyHeaderClass}
                                        tagOutputClass={proficiencyOutputClass}
                                        tagClass={proficiencyClass}
                                        tagHeader={"Weapon Proficiencies"}
                                        tagArr={placeholderWeaponSkills}
                                    />
                              </div>
                            </div>
                        )
                    }
                })}

            </div>
            <div className={rollBarClass}>
                <button className={buttonPrimaryClass} onClick={() => handleGetCharacters(partyResult)}>Roll</button>
            </div>
        </div>
    )
}

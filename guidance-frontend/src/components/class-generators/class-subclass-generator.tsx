import type { Bg3ClassId } from "../../types/bg3-classes"
import { getClass, rerollSubclass, getPartyClasses } from "./generator-engine"
import { useState, useRef } from 'react'
import { useGeneratorContext, type PartyMemberOrNull, type PartyResult } from "../../context-providers/generator-provider"
import { type PartyMember } from "../../types/bg3-partymember"
import { type ClassRollResult } from "../../context-providers/generator-provider"
import { useClickOutside } from "../../hooks/use-click-outside"
import { getDisplayName } from "../../global-functions/parse-display-name"
import { getSubclassIcon, placeholderIcon } from "../../global-functions/get-subclass-icon"
import "./class-generator.css"
import D20svg from '../../assets/ui-icons/d20.svg?react'
import LockedIcon from '../../assets/ui-icons/locked.svg?react'
import UnlockedSideIcon from '../../assets/ui-icons/unlocked-side.svg?react'

interface ClassSubclassProps {
    hasRolled: boolean
    setHasRolled: React.Dispatch<React.SetStateAction<boolean>>
}

export const ClassSubclassGenerator = ({ hasRolled, setHasRolled }: ClassSubclassProps) => {
    const ref = useRef<HTMLDivElement>(null)
    const [showReroll, setShowReroll] = useState<PartyMemberOrNull>(null)
    const { partyResult, setPartyResult, lockedMembers, setLockedMembers, getUnlockedMembers } = useGeneratorContext()

    useClickOutside(ref, () => setShowReroll(null))

    const handleRollParty = (party: PartyMember[]) => {
        const copy = party
        

        const unlockedMembers: PartyMember[]= getUnlockedMembers(copy)

        const unlockedMemberIds: string[] = unlockedMembers.map(mbr => mbr.characterId)
        const result: PartyResult = getPartyClasses(unlockedMembers)

        if (!hasRolled) {
            setPartyResult(result)
        }
        
        if (partyResult) {
            const combinedResult = partyResult.map(obj => {
                const id: string = obj.characterId
                if (unlockedMemberIds.includes(id)) {
                    const match = result.find(
                        r => r.characterId === id
                    )
                    if (match) {
                        return match
                    }
                    console.error("no match for unlocked member in party result")
                    return obj
                } else {
                    return obj
                }
            })

            if (combinedResult ) {
                setPartyResult(combinedResult)
            } else {
                console.error("combined locked / unlocked result is undefined")
            }
        }
        setHasRolled(true)

    }

    const handleRerollPartymember = (memberId: string) => {
        const result = getClass()
        const charObject = partyResult.find(obj => obj.characterId == memberId)!
        const dspName = charObject?.displayName

        const newClass: ClassRollResult = {
                characterId: memberId,
                displayName: dspName,
                classId: result.classId,
                subclassId: result.subclassId
            }

        if (partyResult) {
            const newParty = partyResult.map(obj => {
                if (obj.characterId == memberId) {
                    return newClass
                } else {
                    return obj
                }
            })
            setPartyResult(newParty)
        }
    }

    const handleRerollPartymemberSubclass = (memberId: string, cls: Bg3ClassId) => {

        const result = rerollSubclass(cls)
        const charObject = partyResult.find(obj => obj.characterId == memberId)!
        const dspName = charObject?.displayName

        const newClass: ClassRollResult = {
                characterId: memberId,
                displayName: dspName,
                classId: result.classId,
                subclassId: result.subclassId,
        }

        if (partyResult) {
            const newParty = partyResult.map(obj => {
                if (obj.characterId == memberId) {
                    return newClass
                } else {
                    return obj
                }
            })
            setPartyResult(newParty)
        }
    }

    const getIcon = (subClass: string) => {
        return hasRolled ? getSubclassIcon(subClass) : placeholderIcon
    }

    const handleSetRerollDropdown = (member: PartyMember) => {
        if (member == showReroll) {
            setShowReroll(null)
        } else {
            setShowReroll(member)
        }
    }

    const handleRerollDropdownClass = (member: PartyMember) => {
        if (member == showReroll) {
            return "flex flex-col items-center bg-background-generator-secondary p-2 rounded-xl absolute right-full top-1/2 -translate-y-1/2 mr-1 lg:right-auto lg:top-auto lg:translate-y-0 lg:mr-0 lg:left-4 lg:bottom-4 z-10 h-fit"
        } else {
            return "hidden"
        }
    }

    const handleLockPartymember = (memberId: string) => {
        const copy = [...lockedMembers, memberId]
        setLockedMembers(copy)
    }

    const handleUnlockPartymember = (memberId: string) => {
        const filtered = lockedMembers.filter(mbr => mbr !== memberId)

        setLockedMembers(filtered)
    }

    const getLockIcon = (memberId: string) => {
        return lockedMembers.includes(memberId)
    }

    const partymemberOutputClass: string = "flex items-center gap-1.5 xl:gap-2 w-full h-[88px] xl:h-[124px] p-1 xl:p-2 border-b-1 border-b-text-primary justify-between xl:justify-evenly"
    const partyRollButtonClass: string = "bg-button-primary text-button-text w-50 mt-5 rounded-xl py-4 text-center text-xl font-bold hover:bg-button-hover"
    const partymemberIconClass: string = "size-[40px] shrink-0 xl:size-[100px]"

    const buttonPrimaryClass: string = "bg-button-primary text-button-text rounded-xl text-center text-xl font-bold hover:bg-button-hover"
    const buttonSecondaryClass: string = `${hasRolled ? '' : 'hidden'} bg-button-secondary text-button-text-dark rounded-xl hover:bg-button-secondary-hover`
    const rerollIconClass: string = `w-[20px] stroke-text-primary stroke-20`
    const unlockedIconClass: string = `size-[20px] stroke-text-primary stroke-15 lg:ml-4`
    const lockedIconClass: string = `size-[20px] stroke-text-primary stroke-10 lg:ml-4 fill-text-primary`
    // 44px tap area on phones; on desktop the button shrinks to the icon so the layout is unchanged
    const iconButtonClass: string = "size-11 lg:size-auto flex items-center justify-center"

    return (
    <div className="flex bg-background-generator-primary w-[95%] lg:w-[80%] p-2 lg:pt-10 lg:p-3 lg:px-10 justify-center items-center rounded-xl">
            <div className="flex flex-col items-center w-full" ref={ref}>
                    {partyResult.map(member => {
                        if (member.classId && member.subclassId) {
                        
                        const memberId = member.characterId
                        const displayName = member.displayName
                        const memberClassId = member.classId
                        const memberClassName = getDisplayName(memberClassId)
                        const memberSubclassId = member.subclassId
                        const memberSubclassName = memberSubclassId ? getDisplayName(memberSubclassId) : memberSubclassId
                        
                        const useIcon = getIcon(memberSubclassId)

                        const rerollDropdownClass = handleRerollDropdownClass(member)
                        const locked = getLockIcon(memberId)

                        if (partyResult.length == 1) {
                            return (
                                <div key={memberId} id="class-stats-panel" className="flex flex-col w-full items-center">
                                    <img src={useIcon} width={200} height={200} alt={hasRolled ? memberSubclassName : ''} className="w-[200px]"></img>
                                    <div className="flex flex-col items-center">
                                        <span className="text-text-primary font-bold text-4xl">{hasRolled ? memberClassName : ' '}</span>
                                        <span className="text-text-secondary text-3xl mt-2 min-h-[2lh] text-center">{hasRolled ? memberSubclassName : ' '}</span>
                                    </div>
                                    <button onClick={() => handleRerollPartymemberSubclass(memberId, memberClassId)} className={`${buttonSecondaryClass} w-40 py-3 mt-3 border-[2px] border-button-primary`}>Reroll Subclass</button>
                                </div>
                            )   
                        }
                        return (
                            <div key={memberId} className={`partymember-class-output-wrapper ${partymemberOutputClass}`}>
                                <p className="hidden xl:block text-text-primary shrink-0 xl:w-[25%] font-bold text-center xl:text-2xl">{displayName}</p>
                                <div className="flex items-center justify-left flex-1 min-w-0 xl:flex-none xl:w-[340px]">
                                    <img src={useIcon} width={100} height={100} alt={hasRolled ? memberSubclassName : ''} className={partymemberIconClass}></img>
                                    <div className="ml-2 xl:ml-4 min-w-0">
                                        {/* Below xl (phones, tablets, small laptops): the member's name sits above the class, so the text gets the full row width */}
                                        <p className="xl:hidden text-text-secondary text-sm font-bold truncate">{displayName}</p>
                                        <p className="font-semibold text-lg leading-tight xl:text-3xl text-text-primary truncate">{memberClassName}</p>
                                        <p className="text-text-primary text-sm xl:text-2xl leading-tight line-clamp-2">{memberSubclassName}</p>
                                    </div>
                                </div>
                                <div className="relative shrink-0 xl:w-[10%] justify-items-end">
                                    <div className="flex">
                                        <button type="button" aria-label={`Reroll ${displayName}`} className={iconButtonClass} onClick={() => handleSetRerollDropdown(member)}>
                                            <D20svg className={rerollIconClass} />
                                        </button>
                                        {locked ? (
                                            <button type="button" aria-label={`Unlock ${displayName}`} className={iconButtonClass} onClick={() => handleUnlockPartymember(memberId)}>
                                                <LockedIcon className={lockedIconClass} />
                                            </button>
                                        ) : (
                                            <button type="button" aria-label={`Lock ${displayName}`} className={iconButtonClass} onClick={() => handleLockPartymember(memberId)}>
                                                <UnlockedSideIcon className={unlockedIconClass} />
                                            </button>
                                        )
                                        }                                
                                    </div>
                                    <div className={rerollDropdownClass}>
                                        <p className="text-text-primary text-bold">Reroll</p>
                                        <button onClick={() => handleRerollPartymember(memberId)} className={`${buttonPrimaryClass} w-20 min-h-11 lg:w-10 lg:min-h-0 xl:w-25 text-sm lg:text-xs mb-2 font-normal`}>Class</button>
                                        <button onClick={() => handleRerollPartymemberSubclass(memberId, memberClassId)} className={`${buttonSecondaryClass} w-20 min-h-11 lg:w-10 lg:min-h-0 xl:w-25 text-sm lg:text-xs`}>Subclass</button>
                                    </div>
                                </div>
                            </div>
                        )
                    }})}
                    <button className={partyRollButtonClass} onClick={() => handleRollParty(partyResult)}>{hasRolled ? 'Reroll' : 'Roll'}</button>
                </div>
        </div>
    )
}
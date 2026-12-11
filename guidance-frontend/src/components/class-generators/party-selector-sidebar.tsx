import { useState, useRef } from 'react'
import PlusCurved from '../../assets/ui-icons/plus-curved.svg?react'
import { PartySelectorMenu } from './party-selector-menu'
import { type PartyMember } from '../../types/bg3-partymember'
import { type CompanionName, companionNames } from '../../context-providers/generator-provider'
import { useClickOutside } from '../../hooks/use-click-outside'
import { useGeneratorContext } from '../../context-providers/generator-provider'
import { getPortrait } from '../../global-functions/get-portrait'

interface PartySelectorSidebarProps {
    hasRolled: boolean
}

export const PartySelectorSidebar = ({ hasRolled }: PartySelectorSidebarProps) => {
    const ref = useRef<HTMLDivElement>(null)
    const [showPartyDropdown, setShowPartyDropdown] = useState<boolean>(false)
    const [clickedPartymember, setClickedPartymember] = useState<string>('')
    const [partyOptions, setPartyOptions] = useState<CompanionName[]>([
            "Tav", 
            "Durge", 
            "Astarion", 
            "Gale", 
            "Karlach", 
            "Wyll", 
            "Laezel", 
            "Shadowheart", 
            "Minthara", 
            "Halsin", 
            "Jaheira", 
            "Minsc"
        ])

    const { partyResult, setPartyResult, tavCounter, setTavCounter, tavIdArr, setTavIdArr } = useGeneratorContext()
    

    const portraitWrapper: string = "w-[50px] shrink-0 lg:w-[75px] p-0.5 bg-accent-border flex flex-col items-center lg:mb-5"
    const characterPortraitIcon: string = "w-full border-[1px] border-black"
    const removePartymemberButtonClass: string = 'size-full bg-[#8E2A1F] hover:bg-[#B33A2C] text-[#F1E9DA] left-1 p-1 z-10'
    const partyMenuClass: string = `${showPartyDropdown ? '' : 'hidden'} bg-bg-menu-dropdown z-30 fixed left-0 right-0 bottom-0 max-h-[75dvh] overflow-y-auto rounded-t-2xl p-4 pb-8 lg:absolute lg:left-25 lg:right-auto lg:bottom-auto lg:w-40 lg:max-h-[20rem] lg:rounded-xl lg:p-2 lg:z-10`
    const sheetBackdropClass: string = 'fixed inset-0 bg-black/50 z-20 lg:hidden'

    const handleShowPartyMenu = () => {
        setShowPartyDropdown(!showPartyDropdown)
    }
    const getRemoveButtonClass = (memberId: string) => {
        if (memberId == clickedPartymember) {
            return removePartymemberButtonClass
        } else {
            return 'hidden'
        }
    }

    const handleRemoveMember = (memberId: string) => {
        const isTav = memberId.split('-').slice(0, 1).toString() == "tav"

        const copy: PartyMember[] = [...partyResult]
        const filtered: PartyMember[] = copy.filter(char => char.characterId !== memberId)
        setPartyResult(filtered)

        const index = partyResult.findIndex(mbr => mbr.characterId === memberId)
        const displayName = partyResult[index].displayName
        const name = companionNames.includes(displayName) ? (displayName as CompanionName) : null

        if (name) {
            let optionsCopy = partyOptions
            optionsCopy = [...optionsCopy, name]
            setPartyOptions(optionsCopy)
        } 

        if (isTav) {
            setTavCounter(prev => prev -1)
            const copy = [...tavIdArr, memberId]
            setTavIdArr(copy)
        }

        if (isTav && tavCounter >= 4) {
            const name = "Tav"
            let optionsCopy = partyOptions
            optionsCopy = [name, ...optionsCopy]
            setPartyOptions(optionsCopy)
        }

    }

    useClickOutside(ref, () => setClickedPartymember(''))

    if (partyResult) {

    return(
        <div ref={ref} id="party-selector-sidebar" className="flex flex-row items-start gap-3 w-full overflow-x-auto px-4 pb-1 mb-4 lg:flex-col lg:items-center lg:gap-0 lg:w-[8%] lg:overflow-visible lg:px-0 lg:pb-0 lg:mb-0 lg:pt-10 lg:absolute lg:left-10">
            {partyResult.map(member => {
                const memberId = member.characterId
                return (
                    <div className={portraitWrapper} key={memberId}>
                        <img src={getPortrait(memberId)} width={150} height={200} alt={member.displayName} className={characterPortraitIcon} onClick={() => setClickedPartymember(memberId)}></img>
                        <button id={`${member} delete button`} className={getRemoveButtonClass(memberId)} onClick={() => handleRemoveMember(memberId)}>X</button>
                    </div>
                )
            })}
            <div onClick={() => handleShowPartyMenu()} className="w-[50px] h-[66.67px] shrink-0 lg:w-[75px] lg:h-[100px] bg-background-generator-primary flex flex-col items-center justify-center">
                <PlusCurved className="size-[25px] fill-text-primary" />
            </div>
            {showPartyDropdown && <div className={sheetBackdropClass}></div>}
            <PartySelectorMenu 
                partyMenuClass={partyMenuClass}
                setShowPartyDropdown={setShowPartyDropdown}
                hasRolled={hasRolled}
                partyOptions={partyOptions}
                setPartyOptions={setPartyOptions}
                />
        </div>
    )
}
}
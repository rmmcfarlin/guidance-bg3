import SettingsSVG from '../../assets/ui-icons/settings.svg?react'
import XSVG from '../../assets/ui-icons/x-thin.svg?react'
import { type SettingsProps, type SettingsTabOption } from '../app-wrapper'
import { SettingsTab } from './settings-menu-tab'
import { useRef } from 'react'
import { useClickOutside } from '../../hooks/use-click-outside'


interface SettingsMenuProps {
    settingsProps: SettingsProps
}

export const SettingsMenu = ({ settingsProps }: SettingsMenuProps) => {

    const { showSettingsMenu, setShowSettingsMenu, settingsTab, setSettingsTab } = settingsProps
    const ref = useRef<HTMLDivElement>(null)

    // Below lg: bottom sheet (same pattern as the add-member sheet). lg and up: centered modal, as before.
    const settingsMenuClass: string = `${showSettingsMenu ? '' : 'hidden'} bg-background-sidebar-main z-40 fixed left-0 right-0 bottom-0 min-h-[30rem] max-h-[85dvh] overflow-y-auto rounded-t-2xl p-4 pb-8 lg:left-1/2 lg:top-1/2 lg:right-auto lg:bottom-auto lg:-translate-x-1/2 lg:-translate-y-1/2 lg:w-[50vw] lg:h-[30rem] lg:min-h-0 lg:max-h-none lg:overflow-visible lg:rounded-xl lg:p-7`
    const sheetBackdropClass: string = 'fixed inset-0 bg-black/50 z-30 lg:hidden'
    const sheetHandleClass: string = "w-10 h-1 rounded-full bg-text-primary/40 mx-auto mb-3 lg:hidden"
    const closeButtonClass: string = "absolute top-0 right-0 size-11 flex items-center justify-center lg:size-[30px] lg:top-1 lg:right-1"
    const tabContainerClass: string = "flex justify-center w-full pt-2 lg:block lg:w-[40%] lg:pt-10 lg:border-r-[0.5px] lg:border-r-text-primary"
    const settingsTabClass: string = 'flex w-[30%] lg:w-[90%] p-2 rounded-xl'
    const settingsIconClass: string = `inline w-[20px] fill-text-primary mr-2`
    const selectedTabContainerClass: string = "w-full px-2 pt-8 lg:w-[90%] lg:p-12"

    const handleCloseSettings = () => {
        setShowSettingsMenu(false)
    }

    useClickOutside(ref, () => setShowSettingsMenu(false))

    const handleSetTab = (option: SettingsTabOption) => {
        setSettingsTab(option)
    }

    const renderContent = () => {
        if (settingsTab == "Profile") {
            return null
        } else if (settingsTab == "Settings") {
            return(
                <SettingsTab />
            )
        } else {
            return null
        }
    }

    return (
        <>
            {showSettingsMenu && <div className={sheetBackdropClass}></div>}
            <div ref={ref} id="settingsMenu" className={settingsMenuClass}>
                <div className={sheetHandleClass}></div>
                <div id="settingsInnerWrapper" className="flex flex-col lg:flex-row bg-background-sidebar-main size-full relative rounded-xl">
                    <button type="button" aria-label="Close settings" className={closeButtonClass} onClick={() => handleCloseSettings()}>
                        <XSVG className="fill-text-primary size-[30px]" />
                    </button>
                    <div id="settings-tab-container" className={tabContainerClass}>
                        <div className={`${settingsTabClass} ${settingsTab == 'Settings' ? 'bg-sidebar-button-hover' : 'bg-background-sidebar-main'}`} onClick={() => handleSetTab("Settings")}>
                            <SettingsSVG className={settingsIconClass} />
                            <span className="text-text-primary">Settings</span>
                        </div>
                    </div>
                    <div id="selected-tab-container" className={selectedTabContainerClass}>
                        {renderContent()}
                    </div>
                </div>
            </div>
        </>
    )
}

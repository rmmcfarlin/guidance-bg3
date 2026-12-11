import PrismIcon from '../../assets/prism.svg?react'
import SettingsSVG from '../../assets/ui-icons/settings.svg?react'

interface SidebarOptionProps {
    sidebarExpanded: boolean
    onOpenSettings: () => void
}

export const SidebarOptions = ({ sidebarExpanded, onOpenSettings }: SidebarOptionProps ) => {

    const optionIconClass: string = `w-7 stroke-text-primary mr-5`
    const optionButtonClass: string = `text-text-primary text-xl w-full flex items-center justify-left pl-5 pt-5 pb-5 hover:bg-sidebar-button-hover`
    const optionContainerClass: string = "mt-auto mb-auto w-full"
    const optionSubtitleClass: string = 'font-thin italic text-text-primary text-xs'

    return(
        <div id="sidebarOptionsContainer" className={`${optionContainerClass} ${sidebarExpanded ? "" : "hidden"}`}>
            <button className={optionButtonClass}>
                <PrismIcon className={`${optionIconClass} stroke-12`} />
                <div className="flex flex-col items-start">
                    <p>Generator</p>
                    <p className={optionSubtitleClass}>Roll your class, character, or build</p>
                </div>
            </button>
            <button className={optionButtonClass} onClick={onOpenSettings}>
                <SettingsSVG className="w-7 fill-text-primary mr-5" />
                <div className="flex flex-col items-start">
                    <p>Settings</p>
                    <p className={optionSubtitleClass}>Theme and accent colors</p>
                </div>
            </button>
        </div>
    )
}

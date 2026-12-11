interface TagsContainerProps {
    tagWrapperClass: string
    tagHeaderClass: string
    tagOutputClass: string
    tagClass: string
    tagHeader: string
    tagArr: string[]
}

export const TagsContainer = ({ tagWrapperClass, tagHeaderClass, tagOutputClass, tagArr, tagClass, tagHeader }: TagsContainerProps) => {

    const tags = tagArr
    return (
        <div className={tagWrapperClass}>
            <p className={tagHeaderClass}>{tagHeader}</p>
            <div className={tagOutputClass}>
                {tags.map(tag => {
                    return (
                        <p className={tagClass}>{tag}</p>
                    )
                })}
            </div>

        </div>
    )
}
// Vite can only bundle assets it can see at build time. import.meta.glob lists
// every file matching the pattern, so all subclass icons get bundled and we
// get back their final (hashed) URLs, keyed by source path.
const iconModules = import.meta.glob<string>('../assets/subclass-icons/*.{png,svg}', {
    eager: true,
    query: '?url',
    import: 'default',
})

// '../assets/subclass-icons/life.png' -> 'life'
const iconsById: Record<string, string> = {}
for (const [path, url] of Object.entries(iconModules)) {
    const id = path.slice(path.lastIndexOf('/') + 1).replace(/\.(png|svg)$/, '')
    iconsById[id] = url
}

export const placeholderIcon: string = iconsById['swords-icon']

export function getSubclassIcon(subclassId?: string): string {
    return (subclassId && iconsById[subclassId]) || placeholderIcon
}

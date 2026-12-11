// Vite can only bundle assets it can see at build time. import.meta.glob lists
// every file matching the pattern, so all subclass icons get bundled and we
// get back their final (hashed) URLs, keyed by source path.
const iconModules = import.meta.glob<string>('../assets/subclass-icons/*.{webp,svg}', {
    eager: true,
    query: '?url',
    import: 'default',
})

// '../assets/subclass-icons/life.webp' -> 'life'
const iconsById: Record<string, string> = {}
for (const [path, url] of Object.entries(iconModules)) {
    const id = path.slice(path.lastIndexOf('/') + 1).replace(/\.(webp|svg)$/, '')
    iconsById[id] = url
}

export const placeholderIcon: string = iconsById['swords-icon']

export function getSubclassIcon(subclassId?: string): string {
    return (subclassId && iconsById[subclassId]) || placeholderIcon
}

// Rolls show subclasses nobody has seen yet, so without this their icons only
// start downloading at roll time and pop in late. Once the page has loaded and
// the browser is idle, fetch every icon so it's already cached when a roll needs it.
// The Image objects are kept so the decoded images stay in memory.
const preloaded: HTMLImageElement[] = []

export function preloadSubclassIcons(): void {
    const start = () => {
        for (const url of new Set(Object.values(iconsById))) {
            const img = new Image()
            img.decoding = 'async'
            img.src = url
            preloaded.push(img)
        }
    }
    const whenIdle = () => {
        // Safari only shipped requestIdleCallback recently; fall back to a short delay.
        if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 3000 })
        else setTimeout(start, 500)
    }
    if (document.readyState === 'complete') whenIdle()
    else window.addEventListener('load', whenIdle, { once: true })
}

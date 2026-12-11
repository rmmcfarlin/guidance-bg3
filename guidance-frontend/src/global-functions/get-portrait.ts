import astarion from '../assets/character-portraits/portrait-Astarion.png'
import wyll from '../assets/character-portraits/portrait-Wyll.png'
import karlach from '../assets/character-portraits/portrait-Karlach.png'
import shadowheart from '../assets/character-portraits/portrait-Shadowheart.png'
import halsin from '../assets/character-portraits/portrait-Halsin.png'
import minsc from '../assets/character-portraits/portrait-Minsc.png'
import tav from '../assets/character-portraits/portrait-Tav.png'
import minthara from '../assets/character-portraits/portrait-Minthara.png'
import jaheira from '../assets/character-portraits/portrait-Jaheira.png'
import laezel from '../assets/character-portraits/portrait-Laezel.png'
import gale from '../assets/character-portraits/portrait-Gale.png'
import durge from '../assets/character-portraits/portrait-Durge.png'

const portraitMap: Record<string, string> = {
    astarion,
    wyll,
    karlach,
    shadowheart,
    halsin,
    minsc,
    minthara,
    jaheira,
    laezel,
    gale,
    durge,
    tav
}

// Accepts a member id ("astarion", "tav-2") or a companion name ("Astarion", "Tav").
export function getPortrait(idOrName: string): string {
    const key = idOrName.toLowerCase().split('-')[0]
    return portraitMap[key] ?? tav
}

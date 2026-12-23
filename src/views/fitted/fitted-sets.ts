import { addLocalizationTerm } from "../../localize/localization"
import data from "./fitted-sets.json"

export const FittedSlots = ["head", "chest", "wrists", "hands", "waist", "legs", "feet"] as const
export type FittedSlotIdent = typeof FittedSlots[number]
export function getSlotIndex(slot: FittedSlotIdent) {
	return FittedSlots.indexOf(slot)
}

export const FittedSets = Object.keys(data).toSorted() as FittedSetIdent[]
export type FittedSetIdent = keyof typeof data
export type FittedSetData = {
	dupes?: FittedSetIdent[],
	variants?: FittedSetIdent[],
	pieces: FittedSlotIdent[],
}

export function getSetData(set: FittedSetIdent): FittedSetData {
	return data[set] as FittedSetData
}

for (const set of FittedSets)
	addLocalizationTerm("en", "fitted_set: " + set, set)

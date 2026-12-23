import { createModel, type ReadonlySignal, computed, Signal } from '@preact/signals'
import { beginSaver, finishSaver, updaterSignal, type SaveComponent, type SaveTarget, type SaveUpdateable } from "../../saveload/saveload"
import { FittedSets, FittedSlots, getSetData, type FittedSetIdent, type FittedSlotIdent } from './fitted-sets'

export type FittedLinks = {
	dupes?: FittedSetIdent[],
	variants?: FittedSetIdent[],
}

type SavedFittedSet = [string, boolean[]]
export interface IFittedSetModel extends SaveComponent<SavedFittedSet> {
	hasSlot: (slot: FittedSlotIdent) => boolean
	isCollected: (slot: FittedSlotIdent) => boolean
	toggleCollected: (slot: FittedSlotIdent) => void
	claimedToon: ReadonlySignal<string>
	setClaimedToon: (toon: string) => void
	numCollected: ReadonlySignal<number>
	numPieces: ReadonlySignal<number>
	links: ReadonlySignal<FittedLinks | undefined>
}

export const FittedSetModel = createModel<IFittedSetModel, [SaveUpdateable, FittedSetIdent]>((saver: SaveUpdateable, set: FittedSetIdent) => {
	const setData = getSetData(set)
	const claimedToon = updaterSignal(saver, "")
	const pieces: FittedSlotIdent[] = setData.pieces

	const itemStatuses: Record<FittedSlotIdent, Signal<boolean>> = {} as any
	for (const slot of FittedSlots)
		itemStatuses[slot] = updaterSignal(saver, false)

	return {
		hasSlot: (slot: FittedSlotIdent) => pieces.includes(slot),
		isCollected: (slot: FittedSlotIdent) => itemStatuses[slot].value,
		toggleCollected: (slot: FittedSlotIdent) => itemStatuses[slot].value = !itemStatuses[slot].value,
		claimedToon,
		setClaimedToon: (toon: string) => claimedToon.value = toon,
		numCollected: computed(() => {
			let collectedCount = 0
			for (const slot of FittedSlots) {
				if (itemStatuses[slot].value)
					collectedCount++
			}
			return collectedCount
		}),
		numPieces: computed(() => pieces.length),
		links: computed(() => {
			if (setData.dupes || setData.variants) {
				const links: FittedLinks = {}
				if (setData.dupes)
					links.dupes = setData.dupes
				if (setData.variants)
					links.variants = setData.variants
				return links
			}
			return undefined
		}),
		_save: () => [claimedToon.value, FittedSlots.map(slot => itemStatuses[slot].value)],
		_load: (d) => {
			claimedToon.value = d[0]
			const statuses = d[1]
			for (let i = 0; i < statuses.length; i++)
				itemStatuses[FittedSlots[i]].value = statuses[i]
		},
	}
})

type SavedSets = Record<FittedSetIdent, SavedFittedSet>
export interface IFittedModel {
	sets: Record<FittedSetIdent, IFittedSetModel>,
	numSetsCollected: ReadonlySignal<number>,
	numSetsTotal: ReadonlySignal<number>,
	numSetsPercent: ReadonlySignal<string>,
	numItemsCollected: ReadonlySignal<number>,
	numItemsTotal: ReadonlySignal<number>,
	numItemsPercent: ReadonlySignal<string>,
}

export const FittedModel = createModel<IFittedModel>(() => {
	const saver = beginSaver("fitted")

	const sets: Record<FittedSetIdent, IFittedSetModel> = {} as any
	for (const set of FittedSets)
		sets[set] = new FittedSetModel(saver, set)

	finishSaver(
		saver as SaveTarget,
		() => {
			const save: SavedSets = {} as any
			for (const set of FittedSets)
				save[set] = sets[set]._save()
			return save
		},
		(data) => {
			if (data) {
				for (const d of Object.keys(data))
					sets[d as FittedSetIdent]._load(data[d as keyof typeof data])
			}
		}
	)

	const numSetsCollected = computed(() => {
		let collected = 0
		for (const s of FittedSets) {
			const set = sets[s]
			collected += set.numCollected.value == set.numPieces.value ? 1 : 0
		}
		return collected
	})
	const numSetsTotal = computed(() => FittedSets.length)

	const numItemsCollected = computed(() => {
		let collected = 0
		for (const s of FittedSets) {
			collected += sets[s].numCollected.value
		}
		return collected
	})
	const numItemsTotal = computed(() => {
		let total = 0
		for (const s of FittedSets) {
			total += sets[s].numPieces.value
		}
		return total
	})

	return {
		sets,
		numSetsCollected,
		numSetsTotal,
		numSetsPercent: computed(() => (100 * numSetsCollected.value / numSetsTotal.value).toFixed(2)),
		numItemsCollected,
		numItemsTotal,
		numItemsPercent: computed(() => (100 * numItemsCollected.value / numItemsTotal.value).toFixed(2)),
	}
})

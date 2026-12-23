import { html } from "htm/preact"
import { LocalizedElement } from "../../localize/preact"
import { FittedModel, type FittedLinks, type IFittedSetModel } from "./fitted-model"
import { FittedSets, FittedSlots, type FittedSetIdent, type FittedSlotIdent } from "./fitted-sets"
import { GenericTextInput } from "../../components/generic-text-input"
import { StickyGridHeader } from "../../components/sticky-grid-header"

const fittedModel = new FittedModel()

function createSlot(set: IFittedSetModel, slot: FittedSlotIdent) {
	if (set?.hasSlot(slot)) {
		return html`<input type="checkbox" checked=${set.isCollected(slot)} class="checkbox" onclick=${() => set.toggleCollected(slot)} />`
	}
	return html`<div></div>`
}

function createLinks(links: FittedLinks | undefined, linkKind: keyof FittedLinks) {
	if (links) {
		const linkedSets = links[linkKind]
		if (linkedSets) {
			return html`
				<${LocalizedElement} tr=${"fitted_" + linkKind}/>
				${linkedSets.map(s => html`
					<a class="link" href="#${s}">
						<${LocalizedElement} tr=${"fitted_set: " + s}/>
					</a>
				`)}
			`
		}
	}
	return ""
}

function createRow(s: FittedSetIdent) {
	const set = fittedModel.sets[s]
	const links = set.links.value
	return html`
		<${LocalizedElement} class="justify-self-end" tr="fitted_set: ${s}"/>
		<div class="font-mono p-1 ${set.numCollected.value === set.numPieces.value ? "ring-2 ring-success" : ""}">
			${set.numCollected}/${set.numPieces}
		</div>
		${FittedSlots.map(slot => createSlot(set, slot))}
		<${GenericTextInput} class="w-full my-2" value=${set.claimedToon} setter=${set.setClaimedToon}/>
		<span class="w-[95%] m-2 ${links ? "justify-self-start pl-2 max-h-28 overflow-y-scroll bg-base-100/75 ring-2 ring-base-200" : ""}">
			<a id="${s}" class="hidden-table-jump"></a>
			${createLinks(links, "dupes")}
			${createLinks(links, "variants")}
		</span>
	`
}

function createHeader(icon?: String) {
	return html`<${StickyGridHeader} class="items-center" icon=${icon}/>`
}

export function FittedView() {
	return html`
		<${LocalizedElement} class="flex flex-col items-center text-center" tr="fitted_disclaimer" ctx=${fittedModel}/>
		<div class="grid grid-cols-[auto_repeat(8,1fr)_8fr_auto] w-full justify-items-center items-center">
			${createHeader()}
			${createHeader()}
			${createHeader("iconify-[game-icons--crested-helmet]")}
			${createHeader("iconify-[game-icons--t-shirt]")}
			${createHeader("iconify-[game-icons--bracers]")}
			${createHeader("iconify-[game-icons--gloves]")}
			${createHeader("iconify-[game-icons--belt]")}
			${createHeader("iconify-[game-icons--trousers]")}
			${createHeader("iconify-[game-icons--boots]")}
			${createHeader("iconify-[tabler--notes]")}
			${createHeader("iconify-[tabler--link]")}
			${FittedSets.map(createRow)}
		</table>
	`
}

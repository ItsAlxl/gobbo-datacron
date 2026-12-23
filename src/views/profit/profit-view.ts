import { html } from "htm/preact"
import { useCallback } from "preact/hooks"
import { GenericTextInput } from "../../components/generic-text-input"
import { MONEY_FORMAT_OPTIONS, ProfitModel, type IProfitItemModel } from "./profit-model"
import { GenericNumericInput } from "../../components/generic-numeric-input"
import { LocalizedElement } from "../../localize/preact"
import { ProfileSelect } from "../../components/profile-select"
import { StickyGridHeader } from "../../components/sticky-grid-header"

const profitModel = new ProfitModel()

function createProfitItem(item: IProfitItemModel) {
	let diff = 0
	const best = profitModel.bestDeal.value
	if (best)
		diff = item.creditSale.value - best.credsPerFrag.value * item.fragCost.value
	const isBest = item.displayCpf.value !== "" && diff > -0.001

	const remove = useCallback(() => profitModel.removeItem(item), [item])

	return html`
		<button class="btn btn-square btn-neutral justify-self-start my-2" onclick=${remove}>
			<span class="iconify-[tabler--x]"></span>
		</button>
		<${GenericTextInput} class="w-full" value=${item.title} setter=${item.setTitle}/>
		<${GenericNumericInput} value=${item.fragCost} setter=${item.setCost} min=0/>
		<${GenericNumericInput} value=${item.creditSale} setter=${item.setSale} min=0/>
		<div class="font-mono p-1 ${isBest ? "ring-2 ring-secondary" : ""}">${item.displayCpf}</div>
		<div class="font-mono pr-2">${diff.toLocaleString(undefined, MONEY_FORMAT_OPTIONS)}</div>
	`
}

export function ProfitView() {
	return html`
		<${ProfileSelect} class="self-start" profileGroup=${profitModel.profileGroup}/>
		<div class="grid grid-cols-[0.5fr_4fr_2fr_2fr_2fr_3fr] w-full justify-items-end items-center">
			<${StickyGridHeader} class="items-center"/>
			<${StickyGridHeader} class="items-center">
				<${LocalizedElement} class="justify-self-center" tr="profit_title"/>
			<//>
			<${StickyGridHeader} class="items-center">
				<${LocalizedElement} class="justify-self-center" tr="profit_cost"/>
			<//>
			<${StickyGridHeader} class="items-center">
				<${LocalizedElement} class="justify-self-center" tr="profit_sale"/>
			<//>
			<${StickyGridHeader} class="items-end">
				<${LocalizedElement} tr="profit_cpf"/>
			<//>
			<${StickyGridHeader} class="items-end pr-2">
				<${LocalizedElement} tr="profit_compete"/>
			<//>
			${profitModel.items.value.map(createProfitItem)}
		</div>
		<button class="btn btn-square btn-neutral mt-2" onclick=${profitModel.addItem}>
			<span class="iconify-[tabler--plus]"></span>
		</button>
	`
}

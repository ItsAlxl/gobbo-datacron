import { html } from "htm/preact"
import type { ComponentChildren } from "preact"

interface CollapsibleProps {
	class?: string
	icon?: string
	children?: ComponentChildren
}

export function StickyGridHeader(props: CollapsibleProps) {
	return html`
		<div class="flex flex-col sticky my-2 bg-base-200 top-16 z-100 w-full h-full justify-center ${props.class ?? ""}">
			${props.icon ? html`<span class="${props.icon}"></span>` : ""}
			${props.children ?? ""}
		</div>
	`
}

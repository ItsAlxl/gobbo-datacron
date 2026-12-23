// This isn't used in the actual datacron app, but I'm keeping it around nonetheless
// I used this to read all the fitted set information off of swtorista.com (thanks!)

const FITTED_PREFIX = "Fitted "
const SET_SUFFIX = " Set"
const ARMOR_SUFFIX = " Armor"
const ARMOR_PIECE_PREFIX = "armor-pieces-list-"
const OVERVIEW_URL = "https://swtorista.com/armor/category.php?armorsearch=true&category=fitted&page="

const DOM_PARSER = new DOMParser()

const SLOT_RENAME = {
	bracers: "wrists",
	gloves: "hands",
	belt: "waist",
	boots: "feet",
}
const SLOT_ORDER = ["head", "chest", "wrists", "hands", "waist", "legs", "feet"]

async function fetchPageDocument(url) {
	return fetch(url).then(response => response.text()).then(pageText => DOM_PARSER.parseFromString(pageText, "text/html"))
}

function stripFittedSetName(name) {
	name = name.substring(FITTED_PREFIX.length)
	if (name.endsWith(SET_SUFFIX)) {
		name = name.substring(0, name.length - SET_SUFFIX.length)
	}
	if (name.endsWith(ARMOR_SUFFIX)) {
		name = name.substring(0, name.length - ARMOR_SUFFIX.length)
	}
	return name
}

function getSetNames(anchorElement) {
	const titles = anchorElement.title.split("/")
	const sets = []
	for (const title of titles) {
		const t = title.trim()
		if (t.startsWith(FITTED_PREFIX))
			sets.push(stripFittedSetName(t))
	}
	return sets
}

async function scrapeOverview(setsObject, doc = document) {
	const scrapePromises = []
	for (const armor of doc.getElementsByClassName("armorcategory")) {
		const link = armor.firstChild
		if (link) {
			const sets = getSetNames(link)
			sets.sort()
			console.log("Reading", sets)
			scrapePromises.push(fetchPageDocument(link.href).then(specificDoc => {
				const specifics = scrapeSpecific(specificDoc)
				for (const set of sets) {
					const setObj = {}

					if (sets.length > 1)
						setObj["dupes"] = sets.filter(s => s !== set)
					for (const k of Object.keys(specifics))
						setObj[k] = specifics[k]

					setsObject[set] = setObj
				}
				console.log("Finished", sets)
			}))
		}
	}
	return Promise.all(scrapePromises)
}

function scrapeSpecific(doc = document) {
	const fetched = {}
	const piecesLists = doc.getElementsByClassName("armor-pieces-list")
	if (piecesLists.length > 0) {
		const list = piecesLists[0]
		const pieces = []
		for (const child of list.children) {
			const childClass = child.className
			if (childClass && childClass.startsWith(ARMOR_PIECE_PREFIX)) {
				const slot = childClass.substring(ARMOR_PIECE_PREFIX.length)
				pieces.push(SLOT_RENAME.hasOwnProperty(slot) ? SLOT_RENAME[slot] : slot)
			}
		}
		pieces.sort((a, b) => SLOT_ORDER.indexOf(a) > SLOT_ORDER.indexOf(b))
		fetched["pieces"] = pieces
	}

	const variantStarts = doc.getElementsByClassName("similar-title")
	const variantEnds = doc.getElementsByClassName("correction-box")
	if (variantStarts.length > 0 && variantEnds.length > 0) {
		let nextElm = variantStarts[0].parentElement.nextElementSibling
		const end = variantEnds[0]
		const variants = []
		while (nextElm && nextElm != end) {
			const nextClass = nextElm.className
			if (nextClass && nextClass.startsWith("armorcategory")) {
				variants.push(...getSetNames(nextElm.firstChild))
			}
			nextElm = nextElm.nextSibling
		}

		if (variants.length > 0) {
			variants.sort()
			fetched["variants"] = variants
		}
	}
	return fetched
}

async function scrape() {
	const allSets = {}
	const parsePromises = []
	for (let i = 1; i <= 10; i++) {
		console.log("Reading from page", i)
		parsePromises.push(fetchPageDocument(OVERVIEW_URL + i).then(doc => scrapeOverview(allSets, doc)))
	}
	return Promise.all(parsePromises).then(() => allSets)
}

function scrapeAndPrint() {
	scrape().then(r => console.log(r))
}

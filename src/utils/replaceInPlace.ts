/** Overwrite `target` with the entries of `source`, keeping the same object. */
const replaceInPlace = (target: Record<string, unknown>, source: Record<string, unknown>): void => {
	for (const key of Object.keys(target)) {
		delete target[key]
	}
	Object.assign(target, source)
}

export default replaceInPlace

import { useState } from 'react'

import createInitialContext from '../../utils/createInitialContext'
import replaceInPlace from '../../utils/replaceInPlace'

/** How the host hands the kit a new context — each one is something real embeddings do. */
export type SwitchMode =
	'prop' | 'prop-new-conversation' | 'prop-then-new-conversation' | 'remount' | 'late-name' | 'mutate'

/** How long the two-step modes wait before their second step. */
export const SECOND_STEP_MS = 1000

/** The host's half of the context contract: the object handed to `CavellProvider`, plus the provider `key`
 *  that remounts it. Lives above the provider, so the switch panel's drafts survive a remount. */
const useHostContext = () => {
	const [context, setContext] = useState(createInitialContext)
	const [providerKey, setProviderKey] = useState(0)
	const [, setRenderCount] = useState(0)

	const [switchMode, setSwitchMode] = useState<SwitchMode>('prop')
	const [switchDraft, setSwitchDraft] = useState(() => JSON.stringify(createInitialContext(), null, 2))
	const [previousContext, setPreviousContext] = useState<Record<string, unknown> | null>(null)

	const onSwitchContext = (nextContext: Record<string, unknown>) => {
		setPreviousContext({ ...context })
		setSwitchDraft(JSON.stringify(nextContext, null, 2))

		if (switchMode === 'mutate') {
			replaceInPlace(context, nextContext)
			setRenderCount((count) => count + 1)

			return
		}

		if (switchMode === 'late-name') {
			const { patient_name: patientName, ...withoutName } = nextContext
			setContext(withoutName)
			if (patientName !== undefined) {
				// Only onto the patient it belongs to: another switch may have happened meanwhile.
				setTimeout(
					() => setContext((current) => (current === withoutName ? { ...nextContext } : current)),
					SECOND_STEP_MS,
				)
			}

			return
		}

		setContext({ ...nextContext })
		if (switchMode === 'remount') {
			setProviderKey((key) => key + 1)
		}
	}

	return {
		context,
		setContext,
		providerKey,
		contextSwitch: {
			mode: switchMode,
			onModeChange: setSwitchMode,
			draft: switchDraft,
			onDraftChange: setSwitchDraft,
			previousContext,
			onSwitchContext,
		},
	}
}

export type ContextSwitch = ReturnType<typeof useHostContext>['contextSwitch']

export default useHostContext

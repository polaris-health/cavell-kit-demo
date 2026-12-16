import { useState } from 'react'

import { useCavellCompanion } from '@cavell/kit'

import { type ContextSwitch, SECOND_STEP_MS, type SwitchMode } from '../../../../hooks/useHostContext'
import { isContextObject } from '../../../../params/typeguards'
import CONTEXT_PRESETS from '../../../../utils/contextPresets'
import Row from '../shared/Row'
import Section from '../shared/Section'

const SWITCH_MODES: { value: SwitchMode; label: string }[] = [
	{ value: 'prop', label: 'change the context prop only' },
	{ value: 'prop-new-conversation', label: 'change the prop + newConversation() at once' },
	{ value: 'prop-then-new-conversation', label: 'change the prop, newConversation() 1s later' },
	{ value: 'remount', label: 'remount the provider (new key)' },
	{ value: 'late-name', label: 'change the prop, patient_name 1s later' },
	{ value: 'mutate', label: 'mutate the same context object' },
]

const patientOf = (context: Record<string, unknown>): string =>
	String(
		context.current_patient_resource_id ??
			context.patient_resource_id ??
			context.current_patient_id ??
			context.patient_id ??
			'—',
	)

interface Props {
	contextSwitch: ContextSwitch
}

/** Hands the running kit another context WITHOUT reloading the page, in each of the ways hosts do it, and
 *  shows whom the host, the conversation and the server state are about. */
const SwitchPatientTool = (props: Props) => {
	const { contextSwitch } = props
	const { mode, onModeChange, draft, onDraftChange, previousContext, onSwitchContext } = contextSwitch

	const { hostContext, conversationContext, pendingHostPatient, starters, startersLoading, newConversation } =
		useCavellCompanion()

	const [draftError, setDraftError] = useState('')

	const onSwitch = (nextContext: Record<string, unknown>) => {
		setDraftError('')
		onSwitchContext(nextContext)

		if (mode === 'prop-new-conversation') {
			newConversation()
		} else if (mode === 'prop-then-new-conversation') {
			setTimeout(newConversation, SECOND_STEP_MS)
		}
	}

	const onApplyDraft = () => {
		let parsed: unknown
		try {
			parsed = JSON.parse(draft.trim() || '{}')
		} catch {
			parsed = null
		}

		if (!isContextObject(parsed)) {
			setDraftError('not a JSON object')

			return
		}

		onSwitch(parsed)
	}

	const onPickPreset = (key: string) => {
		const preset = CONTEXT_PRESETS.find((candidate) => candidate.key === key)
		if (preset) {
			onDraftChange(JSON.stringify(preset.context, null, 2))
			setDraftError('')
		}
	}

	return (
		<Section title="Switch patient live">
			<div className="kd-config">
				<label>
					how the host switches{' '}
					<select value={mode} onChange={(event) => onModeChange(event.target.value as SwitchMode)}>
						{SWITCH_MODES.map(({ value, label }) => (
							<option key={value} value={value}>
								{label}
							</option>
						))}
					</select>
				</label>
				<label>
					fill from preset{' '}
					<select value="" onChange={(event) => onPickPreset(event.target.value)}>
						<option value="">choose a preset…</option>
						{CONTEXT_PRESETS.map((preset) => (
							<option key={preset.key} value={preset.key}>
								{preset.label}
							</option>
						))}
					</select>
				</label>
				<label className="kd-config-context">
					next context
					<textarea
						value={draft}
						rows={6}
						spellCheck={false}
						onChange={(event) => {
							onDraftChange(event.target.value)
							setDraftError('')
						}}
					/>
				</label>
				{draftError ? (
					<p className="kd-alert" role="alert">
						next context: {draftError}
					</p>
				) : null}
				<div className="kd-btn-row">
					<button className="kd-btn kd-btn-primary" onClick={onApplyDraft}>
						switch without reload
					</button>
					<button
						className="kd-btn"
						disabled={previousContext === null}
						onClick={() => {
							if (previousContext) {
								onSwitch(previousContext)
							}
						}}
					>
						back to previous context
					</button>
				</div>
			</div>
			<Row label="host declares">{patientOf(hostContext)}</Row>
			<Row label="server state is about">{patientOf(conversationContext)}</Row>
			<Row label="switch pending">{pendingHostPatient !== null ? 'yes' : 'no'}</Row>
			<Row label="starters">{startersLoading ? 'loading' : String(starters.length)}</Row>
		</Section>
	)
}

export default SwitchPatientTool

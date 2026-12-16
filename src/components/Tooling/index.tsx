import { useSyncExternalStore } from 'react'

import { ToolCallbackEvent } from '@cavell/kit'

import type { ContextSwitch } from '../../hooks/useHostContext'
import CapabilitiesTool from './components/CapabilitiesTool'
import ConfigTool from './components/ConfigTool'
import ConversationTool from './components/ConversationTool'
import CreditsTool from './components/CreditsTool'
import DictationTool from './components/DictationTool'
import EventsTool from './components/EventsTool'
import FrontendToolsTool from './components/FrontendToolsTool'
import HistoryTool from './components/HistoryTool'
import HostContextTool from './components/HostContextTool'
import InterruptHostTool from './components/InterruptHostTool'
import RecordingTool from './components/RecordingTool'
import SessionTool from './components/SessionTool'
import SwitchPatientTool from './components/SwitchPatientTool'
import ToolingHeader from './components/ToolingHeader'
import { getPanelWidth, setPanelWidth, subscribe } from './panelWidth'

interface Props {
	autoEvents: ToolCallbackEvent[]
	userEvents: ToolCallbackEvent[]
	windowControlsLog: string[]
	errorLog: string[]
	recordingLog: string[]
	difficultWords: string
	onDifficultWordsChange: (words: string) => void
	recordingContext: string
	onRecordingContextChange: (context: string) => void
	/** Timestamps of every `credits.onUpgrade` the host received — the kit fires the intent only. */
	upgradeLog: string[]
	/** The integrator-owned tier ladder, as editable JSON. */
	creditPlans: string
	onCreditPlansChange: (plans: string) => void
	onContextChange: (context: Record<string, unknown>) => void
	contextSwitch: ContextSwitch
}

const Tooling = (props: Props) => {
	const {
		autoEvents,
		userEvents,
		windowControlsLog,
		errorLog,
		recordingLog,
		difficultWords,
		onDifficultWordsChange,
		recordingContext,
		onRecordingContextChange,
		upgradeLog,
		creditPlans,
		onCreditPlansChange,
		onContextChange,
		contextSwitch,
	} = props

	const width = useSyncExternalStore(subscribe, getPanelWidth)

	const startResize = (event: React.PointerEvent) => {
		event.preventDefault()

		const onMove = (move: PointerEvent) => setPanelWidth(window.innerWidth - move.clientX)

		const onUp = () => {
			window.removeEventListener('pointermove', onMove)
			window.removeEventListener('pointerup', onUp)
		}

		window.addEventListener('pointermove', onMove)
		window.addEventListener('pointerup', onUp)
	}

	return (
		<>
			<div
				role="separator"
				className="kd-resizer"
				aria-orientation="vertical"
				aria-label="Resize harness panel"
				onPointerDown={startResize}
			/>
			<aside className="kd-panel" style={{ width }}>
				<ToolingHeader />
				<SessionTool />
				<CapabilitiesTool />
				<FrontendToolsTool />
				<ConversationTool />
				<HostContextTool onContextChange={onContextChange} />
				<SwitchPatientTool contextSwitch={contextSwitch} />
				<RecordingTool
					recordingLog={recordingLog}
					difficultWords={difficultWords}
					onDifficultWordsChange={onDifficultWordsChange}
					recordingContext={recordingContext}
					onRecordingContextChange={onRecordingContextChange}
				/>
				<DictationTool />
				<CreditsTool
					upgradeLog={upgradeLog}
					creditPlans={creditPlans}
					onCreditPlansChange={onCreditPlansChange}
				/>
				<HistoryTool />
				<EventsTool
					errorLog={errorLog}
					autoEvents={autoEvents}
					userEvents={userEvents}
					windowControlsLog={windowControlsLog}
				/>
				<InterruptHostTool />
				<ConfigTool />
			</aside>
		</>
	)
}

export default Tooling

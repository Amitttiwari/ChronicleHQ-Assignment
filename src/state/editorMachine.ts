import { setup, assign, fromPromise } from 'xstate';
import { generateContinuation } from '../api/aiService';
import { historyService, type HistoryEntry } from '../api/historyService';

export const editorMachine = setup({
    types: {
        context: {} as {
            editorContent: string;
            jsonContent: any;
            aiResponse: string | null;
            error: string | null;
            history: HistoryEntry[];
            currentEntryId: string | null;
            currentInstruction?: string;
        },
        events: {} as
            | { type: 'USER_TYPED'; content: string; jsonContent: any }
            | { type: 'CONTINUE_CLICKED' }
            | { type: 'AI_COMMAND'; instruction: string }
            | { type: 'TEXT_INSERTED' }
            | { type: 'RETRY' }
            | { type: 'HISTORY_SELECTED'; entry: HistoryEntry }
            | { type: 'DELETE_HISTORY'; id: string }
            | { type: 'CLEAR_HISTORY' }
            | { type: 'SAVE_HISTORY'; content: any; preview: string; length: number }
            | { type: 'NEW_CHAT' }
    },
    actors: {
        generateText: fromPromise(async ({ input }: { input: { text: string; instruction?: string } }) => {
            return await generateContinuation(input.text, input.instruction);
        })
    }
}).createMachine({
    id: 'editor',
    initial: 'idle',
    context: {
        editorContent: '',
        jsonContent: null as any,
        aiResponse: null,
        error: null,
        history: historyService.getHistory(),
        currentEntryId: historyService.getActiveSessionId(),
        currentInstruction: undefined
    },
    states: {
        idle: {
            on: {
                TEXT_INSERTED: {
                    actions: assign({
                        aiResponse: null,
                        currentInstruction: undefined
                    })
                },
                USER_TYPED: {
                    actions: assign({
                        editorContent: ({ event }) => event.content,
                        jsonContent: ({ event }) => event.jsonContent
                    })
                },
                CONTINUE_CLICKED: {
                    target: 'generating',
                    actions: assign({
                        currentInstruction: 'continue'
                    })
                },
                AI_COMMAND: {
                    target: 'generating',
                    actions: assign({
                        currentInstruction: ({ event }) => event.instruction
                    })
                },
                HISTORY_SELECTED: {
                    target: 'historyRestoring',
                    actions: assign({
                        editorContent: ({ event }) => event.entry.preview,
                        jsonContent: ({ event }) => event.entry.content,
                        currentEntryId: ({ event }) => event.entry.id
                    })
                },
                DELETE_HISTORY: {
                    actions: assign({
                        history: ({ event }) => {
                            historyService.deleteEntry(event.id);
                            return historyService.getHistory();
                        }
                    })
                },
                CLEAR_HISTORY: {
                    actions: assign({
                        history: () => {
                            historyService.clearHistory();
                            return [];
                        }
                    })
                },
                SAVE_HISTORY: {
                    actions: assign({
                        history: ({ event }) => {
                            const newEntry: HistoryEntry = {
                                id: crypto.randomUUID(),
                                timestamp: Date.now(),
                                content: event.content,
                                preview: event.preview,
                                length: event.length
                            };
                            historyService.saveEntry(newEntry);
                            return historyService.getHistory();
                        }
                    })
                },
                NEW_CHAT: {
                    actions: assign({
                        editorContent: '',
                        jsonContent: null,
                        aiResponse: null,
                        currentEntryId: null,
                        error: null,
                        history: () => historyService.getHistory()
                    })
                }
            }
        },
        generating: {
            invoke: {
                src: 'generateText',
                input: ({ context }) => ({
                    text: context.editorContent,
                    instruction: context.currentInstruction
                }),
                onDone: {
                    target: 'idle',
                    actions: assign({
                        aiResponse: ({ event }) => event.output,
                        error: null
                    })
                },
                onError: {
                    target: 'error',
                    actions: assign({
                        error: ({ event }) => (event.error as Error).message
                    })
                }
            }
        },
        error: {
            on: {
                USER_TYPED: {
                    target: 'idle',
                    actions: assign({
                        editorContent: ({ event }) => event.content,
                        error: null
                    })
                },
                RETRY: {
                    target: 'generating'
                }
            }
        },
        historyRestoring: {
            // Transient state to signal restoration
            always: 'idle'
        }
    }
});

export interface HistoryEntry {
    id: string;
    timestamp: number;
    content: any; // ProseMirror JSON
    preview: string;
    length: number; // Character count
}

const STORAGE_KEY = 'chronicle_history';

export const historyService = {
    getHistory: (): HistoryEntry[] => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Failed to load history', e);
            return [];
        }
    },

    saveEntry: (entry: HistoryEntry): void => {
        const history = historyService.getHistory();
        const newHistory = [entry, ...history];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
    },

    updateEntry: (entry: HistoryEntry): void => {
        const history = historyService.getHistory();
        const index = history.findIndex(h => h.id === entry.id);
        if (index !== -1) {
            history[index] = entry;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
        } else {
            historyService.saveEntry(entry);
        }
    },

    deleteEntry: (id: string): void => {
        const history = historyService.getHistory();
        const newHistory = history.filter(h => h.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
    },

    clearHistory: (): void => {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem('chronicle_active_session_id');
    },

    saveActiveSessionId: (id: string | null): void => {
        if (id) {
            localStorage.setItem('chronicle_active_session_id', id);
        } else {
            localStorage.removeItem('chronicle_active_session_id');
        }
    },

    getActiveSessionId: (): string | null => {
        return localStorage.getItem('chronicle_active_session_id');
    }
};

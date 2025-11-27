import React from 'react';
import type { HistoryEntry } from '../api/historyService';
import { HistoryItem } from './HistoryItem';

interface SidebarProps {
    history: HistoryEntry[];
    onSelectHistory: (entry: HistoryEntry) => void;
    onDeleteHistory: (id: string) => void;
    onClearHistory: () => void;
    isOpen: boolean;
    onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
    history,
    onSelectHistory,
    onDeleteHistory,
    onClearHistory,
    isOpen,
    onToggle
}) => {
    const [searchTerm, setSearchTerm] = React.useState('');

    const filteredHistory = history.filter(entry =>
        entry.preview.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (entry.content && JSON.stringify(entry.content).toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <>
            <button
                className={`sidebar-toggle ${isOpen ? 'open' : ''}`}
                onClick={onToggle}
                title={isOpen ? "Close Sidebar" : "Open Sidebar"}
            >
                {isOpen ? '←' : '→'}
            </button>
            <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
                <div className="sidebar-header">
                    <h2>History</h2>
                    {history.length > 0 && (
                        <button className="clear-btn" onClick={onClearHistory}>
                            Clear All
                        </button>
                    )}
                </div>

                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Search history..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="session-list">
                    {filteredHistory.length === 0 ? (
                        <div className="empty-history">
                            {searchTerm ? "No matches found" : "No history yet"}
                        </div>
                    ) : (
                        filteredHistory.map(entry => (
                            <HistoryItem
                                key={entry.id}
                                entry={entry}
                                onClick={() => onSelectHistory(entry)}
                                onDelete={() => onDeleteHistory(entry.id)}
                            />
                        ))
                    )}
                </div>
            </div>
        </>
    );
};

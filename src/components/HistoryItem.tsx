import React from 'react';
import type { HistoryEntry } from '../api/historyService';

interface HistoryItemProps {
    entry: HistoryEntry;
    onClick: () => void;
    onDelete: () => void;
}

export const HistoryItem: React.FC<HistoryItemProps> = ({ entry, onClick, onDelete }) => {
    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="history-item" onClick={onClick}>
            <div className="history-content">
                <div className="history-preview">
                    {entry.preview || "Empty"}
                </div>
                <div className="history-meta">
                    <span className="history-date">{formatDate(entry.timestamp)}</span>
                    <span className="history-length">{entry.length} chars</span>
                </div>
            </div>
            <button
                className="delete-btn"
                onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                }}
                title="Delete entry"
            >
                🗑️
            </button>
        </div>
    );
};

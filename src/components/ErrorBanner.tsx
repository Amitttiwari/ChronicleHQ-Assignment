import React from 'react';

interface ErrorBannerProps {
    message: string;
    onRetry: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({ message, onRetry }) => {
    return (
        <div className="error-banner">
            <span className="error-icon">⚠️</span>
            <span className="error-text">{message}</span>
            <button className="retry-btn" onClick={onRetry}>
                Retry
            </button>
        </div>
    );
};

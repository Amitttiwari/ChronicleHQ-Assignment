
import React from 'react';
import { Loader } from './Loader';

interface ContinueButtonProps {
    onClick: () => void;
    disabled?: boolean;
    loading?: boolean;
}

export const ContinueButton: React.FC<ContinueButtonProps> = ({ onClick, disabled, loading }) => {
    return (
        <button
            className={`continue-button ${loading ? 'loading' : ''}`}
            onClick={onClick}
            disabled={disabled || loading}
        >
            {loading ? (
                <>
                    <Loader />
                    <span>Generating...</span>
                </>
            ) : (
                <>
                    <span className="sparkle-icon">✨</span>
                    <span>Continue Writing</span>
                </>
            )}
        </button>
    );
};

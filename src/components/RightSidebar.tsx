import React from 'react';

interface RightSidebarProps {
    isOpen: boolean;
    onCommand: (command: string) => void;
    isGenerating: boolean;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({ isOpen, onCommand, isGenerating }) => {
    const commands = [
        { id: 'continue', label: 'Continue writing', icon: '✨' },
        { id: 'fix_grammar', label: 'Fix grammar', icon: '🔧' },
        { id: 'summarize', label: 'Summarize', icon: '📝' },
        { id: 'change_tone', label: 'Change tone', icon: '🎭' },
        { id: 'improve', label: 'Improve writing', icon: '🚀' },
    ];

    return (
        <div className={`right-sidebar ${isOpen ? 'open' : ''}`}>
            <div className="right-sidebar-header">
                <h2>AI Tools</h2>
                <span className="ai-icon">🤖</span>
            </div>

            <div className="ai-commands-list">
                {commands.map((cmd) => (
                    <button
                        key={cmd.id}
                        className="ai-command-btn"
                        onClick={() => onCommand(cmd.id)}
                        disabled={isGenerating}
                    >
                        <span className="cmd-icon">{cmd.icon}</span>
                        <span className="cmd-label">{cmd.label}</span>
                    </button>
                ))}
            </div>

            <div className="ai-actions-footer">
                <button
                    className="ai-action-btn secondary"
                    onClick={() => onCommand('regenerate')}
                    disabled={isGenerating}
                >
                    🔄 Regenerate
                </button>
            </div>

            <div className="ai-tips">
                <h3>Tips</h3>
                <p>Select text to apply specific transformations, or just click to continue from cursor.</p>
            </div>
        </div>
    );
};

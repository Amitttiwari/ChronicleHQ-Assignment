import React, { useEffect, useRef, useState } from 'react';
import { EditorView } from 'prosemirror-view';
import { TextSelection } from 'prosemirror-state';
import { createEditorState } from '../editor/create-editor';
import { getEditorText } from '../editor/pm-utils';
import 'prosemirror-view/style/prosemirror.css';

interface EditorPaneProps {
    onViewReady: (view: EditorView) => void;
    onUpdate: (content: string, jsonContent: any) => void;
    isGenerating?: boolean;
    initialContent?: any;
}

export const EditorPane: React.FC<EditorPaneProps> = ({ onViewReady, onUpdate, isGenerating, initialContent }) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const viewRef = useRef<EditorView | null>(null);
    const [stats, setStats] = useState({ words: 0, chars: 0 });

    useEffect(() => {
        if (editorRef.current && !viewRef.current) {
            const state = createEditorState(initialContent);
            const view = new EditorView(editorRef.current, {
                state,
                dispatchTransaction(transaction) {
                    const newState = view.state.apply(transaction);
                    view.updateState(newState);

                    if (transaction.docChanged) {
                        const content = getEditorText(view);
                        const words = content.trim().split(/\s+/).filter(w => w.length > 0).length;
                        const chars = content.length;
                        setStats({ words, chars });
                        onUpdate(content, view.state.doc.toJSON());
                    }
                }
            });
            viewRef.current = view;
            view.focus();
            onViewReady(view);

            // Initial stats
            const content = getEditorText(view);
            setStats({
                words: content.trim().split(/\s+/).filter(w => w.length > 0).length,
                chars: content.length
            });
        }

        return () => {
            if (viewRef.current) {
                viewRef.current.destroy();
                viewRef.current = null;
            }
        };
    }, []); // Run once on mount

    return (
        <div
            className="editor-wrapper"
            onClick={(e) => {
                // Focus if clicking the wrapper or pane background
                if (viewRef.current) {
                    viewRef.current.focus();

                    // If clicking outside the content (wrapper/pane), ensure cursor is at the end
                    if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('editor-pane')) {
                        const { state, dispatch } = viewRef.current;
                        const tr = state.tr.setSelection(TextSelection.create(state.doc, state.doc.content.size));
                        dispatch(tr);
                    }
                }
            }}
        >
            <div ref={editorRef} className={`editor-pane ${isGenerating ? 'generating' : ''}`} />

            {isGenerating && (
                <div className="ai-writing-indicator">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                    AI is writing...
                </div>
            )}

            <div className="editor-status-bar">
                <div className="stats">
                    <span>{stats.words} words</span>
                    <span className="separator">•</span>
                    <span>{stats.chars} characters</span>
                </div>
                <div className="status">
                    {isGenerating ? "Generating..." : "Ready"}
                </div>
            </div>
        </div>
    );
};

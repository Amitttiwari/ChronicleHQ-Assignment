import { useEffect, useRef, useState } from 'react';
import { useMachine } from '@xstate/react';
import { editorMachine } from './state/editorMachine';
import { EditorPane } from './components/EditorPane';
import { ContinueButton } from './components/ContinueButton';
import { insertTextAtCursor } from './editor/pm-utils';
import { EditorView } from 'prosemirror-view';
import { Sidebar } from './components/Sidebar';
import { ErrorBanner } from './components/ErrorBanner';
import { historyService, type HistoryEntry } from './api/historyService';
import './index.css';
import './App.css';

import { RightSidebar } from './components/RightSidebar';

function App() {
  const [state, send] = useMachine(editorMachine);
  const viewRef = useRef<EditorView | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true);

  // Use a ref to track the active session ID synchronously to avoid race conditions during rapid typing
  const activeSessionIdRef = useRef<string | null>(null);

  // Sync ref with state context when it changes (for external updates like selecting history)
  useEffect(() => {
    activeSessionIdRef.current = state.context.currentEntryId;
  }, [state.context.currentEntryId]);

  // Log state transitions for debugging
  useEffect(() => {
    console.log('🤖 State Transition:', {
      value: state.value,
      context: state.context
    });
  }, [state]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const toggleRightSidebar = () => setIsRightSidebarOpen(!isRightSidebarOpen);

  const handleViewReady = (view: EditorView) => {
    viewRef.current = view;
  };

  const handleEditorUpdate = (content: string, jsonContent: any) => {
    send({ type: 'USER_TYPED', content, jsonContent });

    // Auto-save: If no session exists, create one immediately
    // Use the ref to check, as state updates might be too slow for rapid typing
    if (!activeSessionIdRef.current && content.trim().length > 0) {
      const newEntry: HistoryEntry = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        content: jsonContent,
        preview: content.slice(0, 40) + (content.length > 40 ? '...' : ''),
        length: content.length
      };

      // Update ref IMMEDIATELY so the next character sees we have a session
      activeSessionIdRef.current = newEntry.id;

      historyService.saveEntry(newEntry);
      historyService.saveActiveSessionId(newEntry.id);

      // Update machine context to know we are now editing this entry
      send({ type: 'HISTORY_SELECTED', entry: newEntry });
      return;
    }

    // Update existing session
    if (activeSessionIdRef.current) {
      const currentEntry = state.context.history.find(h => h.id === activeSessionIdRef.current);
      // If we can't find it in state yet (because state update is pending), we might need to fetch from service or wait
      // But usually if we set the ref, we also sent the event. 
      // Fallback: if not in state history yet, we might be in the "just created" phase.
      // Ideally we should update the entry in storage directly if we have the ID.

      if (currentEntry) {
        const previewText = content.trim().length > 0
          ? (content.slice(0, 40) + (content.length > 40 ? '...' : ''))
          : "New Chat";

        const updatedEntry: HistoryEntry = {
          ...currentEntry,
          content: jsonContent,
          preview: previewText,
          length: content.length,
          timestamp: Date.now()
        };
        historyService.updateEntry(updatedEntry);
        historyService.saveActiveSessionId(updatedEntry.id);
      } else {
        const history = historyService.getHistory();
        const entry = history.find(h => h.id === activeSessionIdRef.current);
        if (entry) {
          const previewText = content.trim().length > 0
            ? (content.slice(0, 40) + (content.length > 40 ? '...' : ''))
            : "New Chat";

          const updatedEntry: HistoryEntry = {
            ...entry,
            content: jsonContent,
            preview: previewText,
            length: content.length,
            timestamp: Date.now()
          };
          historyService.updateEntry(updatedEntry);
          historyService.saveActiveSessionId(updatedEntry.id);
        }
      }
    }
  };

  const handleContinue = () => {
    send({ type: 'CONTINUE_CLICKED' });
  };

  const handleAICommand = (command: string) => {
    send({ type: 'AI_COMMAND', instruction: command });
  };

  const handleNewChat = () => {
    // Save current session if needed (handled by auto-save, but ensure we don't lose anything)
    if (!activeSessionIdRef.current && state.context.editorContent.trim().length > 0) {
      const scratchpadEntry: HistoryEntry = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        content: state.context.jsonContent,
        preview: state.context.editorContent.slice(0, 40) + (state.context.editorContent.length > 40 ? '...' : ''),
        length: state.context.editorContent.length
      };
      historyService.saveEntry(scratchpadEntry);
    }

    // Create new empty session immediately
    const newEntry: HistoryEntry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      content: null,
      preview: "New Chat",
      length: 0
    };

    activeSessionIdRef.current = newEntry.id;

    historyService.saveEntry(newEntry);
    historyService.saveActiveSessionId(newEntry.id);

    // Select this new history entry
    send({ type: 'HISTORY_SELECTED', entry: newEntry });
    setSessionKey(prev => prev + 1);
  };

  const [sessionKey, setSessionKey] = useState(0);

  // Effect to handle AI text insertion with typewriter effect
  useEffect(() => {
    if (state.context.aiResponse && viewRef.current) {
      const text = state.context.aiResponse;
      let currentIndex = 0;

      const intervalId = setInterval(() => {
        if (currentIndex < text.length) {
          if (viewRef.current) {
            insertTextAtCursor(viewRef.current, text[currentIndex]);
            viewRef.current.focus(); // Ensure editor stays focused
            currentIndex++;
          }
        } else {
          clearInterval(intervalId);
          send({ type: 'TEXT_INSERTED' });
        }
      }, 30); // 30ms per character

      return () => clearInterval(intervalId);
    }
  }, [state.context.aiResponse, send]);

  const isGenerating = state.matches('generating');
  const isError = state.matches('error');
  const isWriting = !!state.context.aiResponse;

  return (
    <div className="app-container">
      <Sidebar
        history={state.context.history}
        onSelectHistory={(entry) => {
          historyService.saveActiveSessionId(entry.id);
          send({ type: 'HISTORY_SELECTED', entry });
          setSessionKey(prev => prev + 1); // Force editor remount
        }}
        onDeleteHistory={(id) => {
          if (state.context.currentEntryId === id) {
            historyService.saveActiveSessionId(null);
          }
          send({ type: 'DELETE_HISTORY', id });
        }}
        onClearHistory={() => {
          historyService.saveActiveSessionId(null);
          send({ type: 'CLEAR_HISTORY' });
        }}
        isOpen={isSidebarOpen}
        onToggle={toggleSidebar}
      />

      <div className={`main-content ${isRightSidebarOpen ? 'right-sidebar-open' : ''}`}>
        <header className="app-header">
          <div className="header-left">
            <img src="/LOGO.png" alt="Scriptify AI Logo" className="app-logo" />
            <h1>Scriptify AI</h1>
          </div>
          <div className="header-right">
            <button className="new-chat-btn-header" onClick={handleNewChat}>
              + New Chat
            </button>
          </div>
        </header>

        <main className="editor-container">
          <div className="editor-card">
            {isError && (
              <ErrorBanner
                message={state.context.error || "An error occurred."}
                onRetry={() => send({ type: 'RETRY' })}
              />
            )}

            <EditorPane
              key={`${sessionKey}-${state.context.currentEntryId}`}
              initialContent={state.context.jsonContent}
              onViewReady={handleViewReady}
              onUpdate={handleEditorUpdate}
              isGenerating={isGenerating || isWriting}
            />

            <div className="toolbar">
              <ContinueButton
                onClick={handleContinue}
                loading={isGenerating}
                disabled={isGenerating || isWriting}
              />
            </div>
          </div>
        </main>
      </div>

      <button
        className={`right-sidebar-toggle ${isRightSidebarOpen ? 'open' : ''}`}
        onClick={toggleRightSidebar}
        title={isRightSidebarOpen ? "Close AI Tools" : "Open AI Tools"}
      >
        {isRightSidebarOpen ? '→' : '←'}
      </button>

      <RightSidebar
        isOpen={isRightSidebarOpen}
        onCommand={handleAICommand}
        isGenerating={isGenerating || isWriting}
      />
    </div>
  );
}

export default App;

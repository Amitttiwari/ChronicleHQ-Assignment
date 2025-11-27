import { useState, useEffect } from 'react';
import type { Session } from '../types/Session';

const STORAGE_KEY = 'chronicle_sessions';

export const useSessions = () => {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

    useEffect(() => {
        const storedSessions = localStorage.getItem(STORAGE_KEY);
        if (storedSessions) {
            try {
                const parsedSessions = JSON.parse(storedSessions);
                setSessions(parsedSessions);
                if (parsedSessions.length > 0) {
                    // Load the most recent session by default, or maybe the last active one if we stored that
                    setCurrentSessionId(parsedSessions[0].id);
                } else {
                    createNewSession();
                }
            } catch (e) {
                console.error("Failed to parse sessions", e);
                createNewSession();
            }
        } else {
            createNewSession();
        }
    }, []);

    useEffect(() => {
        if (sessions.length > 0) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
        }
    }, [sessions]);

    const createNewSession = () => {
        const newSession: Session = {
            id: crypto.randomUUID(),
            title: 'New Conversation',
            content: null, // Empty content
            lastModified: Date.now(),
        };
        setSessions(prev => [newSession, ...prev]);
        setCurrentSessionId(newSession.id);
        return newSession.id;
    };

    const updateSession = (id: string, content: any, title?: string) => {
        setSessions(prev => prev.map(session => {
            if (session.id === id) {
                return {
                    ...session,
                    content,
                    title: title || session.title,
                    lastModified: Date.now()
                };
            }
            return session;
        }).sort((a, b) => b.lastModified - a.lastModified));
    };

    const deleteSession = (id: string) => {
        setSessions(prev => {
            const newSessions = prev.filter(s => s.id !== id);
            if (currentSessionId === id) {
                if (newSessions.length > 0) {
                    setCurrentSessionId(newSessions[0].id);
                } else {
                    // If we deleted the last session, create a new one immediately
                    // But we can't call createNewSession here directly because it depends on state
                    // So we'll handle it in the effect or just let the component handle it
                    // For now, let's just set it to null and let the effect pick it up if we want
                    // Or actually, let's just create one.
                    setTimeout(() => {
                        if (newSessions.length === 0) createNewSession();
                    }, 0);
                    setCurrentSessionId(null);
                }
            }
            return newSessions;
        });
    };

    const loadSession = (id: string) => {
        setCurrentSessionId(id);
    };

    const currentSession = sessions.find(s => s.id === currentSessionId);

    return {
        sessions,
        currentSessionId,
        currentSession,
        createNewSession,
        updateSession,
        deleteSession,
        loadSession
    };
};

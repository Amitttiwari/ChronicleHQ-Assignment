export interface Session {
    id: string;
    title: string;
    content: any; // ProseMirror JSON
    lastModified: number;
}

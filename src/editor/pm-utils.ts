
import { EditorView } from "prosemirror-view";

export const getEditorText = (view: EditorView): string => {
    return view.state.doc.textContent;
};

export const insertTextAtCursor = (view: EditorView, text: string) => {
    const { state, dispatch } = view;
    const tr = state.tr.insertText(text);
    dispatch(tr.scrollIntoView());
};

export const updateEditorContent = (view: EditorView, content: string) => {
    const { state, dispatch } = view;
    // Create a new document with the content
    // This is a simplified version that assumes plain text content wrapped in a paragraph
    const schema = state.schema;
    const textNode = content ? schema.text(content) : null;
    const paragraph = schema.nodes.paragraph.create(null, textNode);
    const tr = state.tr.replaceWith(0, state.doc.content.size, paragraph);
    dispatch(tr);
};

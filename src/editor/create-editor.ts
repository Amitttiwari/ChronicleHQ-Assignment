
import { EditorState } from "prosemirror-state";
import { schema } from "./schema";
import { getPlugins } from "./plugins";
import { Node } from "prosemirror-model";

export const createEditorState = (content?: any) => {
    let doc;
    if (content) {
        try {
            doc = Node.fromJSON(schema, content);
        } catch (e) {
            console.error("Failed to parse initial content", e);
            // Fallback to empty doc if parsing fails
        }
    }

    return EditorState.create({
        schema,
        doc,
        plugins: getPlugins()
    });
};

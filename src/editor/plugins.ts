
import { Plugin } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";
import { history, undo, redo } from "prosemirror-history";
import { keymap } from "prosemirror-keymap";
import { baseKeymap } from "prosemirror-commands";

const placeholderPlugin = (text: string) => new Plugin({
    props: {
        decorations(state) {
            const doc = state.doc;
            // Only show placeholder if doc is empty (one empty paragraph)
            if (doc.childCount > 1 || !doc.firstChild?.isTextblock || doc.firstChild.content.size > 0) {
                return null;
            }

            const placeholder = document.createElement("span");
            placeholder.textContent = text;
            placeholder.className = "editor-placeholder";

            return DecorationSet.create(doc, [Decoration.widget(1, placeholder)]);
        }
    }
});

export const getPlugins = (placeholderText: string = "Start typing...") => [
    history(),
    keymap({ "Mod-z": undo, "Mod-y": redo, "Mod-Shift-z": redo }),
    keymap(baseKeymap),
    placeholderPlugin(placeholderText)
];

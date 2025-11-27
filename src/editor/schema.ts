
import { Schema } from "prosemirror-model";
import { schema as basicSchema } from "prosemirror-schema-basic";

// Using the basic schema which includes doc, paragraph, text, etc.
export const schema = new Schema({
    nodes: basicSchema.spec.nodes,
    marks: basicSchema.spec.marks
});

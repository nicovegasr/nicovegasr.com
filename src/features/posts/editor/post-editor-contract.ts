// What the local editor's page script and its dev-server endpoint agree on. Free of Node imports, so the
// browser script can read it too.
export const POST_EDITOR_ENDPOINT = '/__post-editor';
// Sent by the editor; a page on another site cannot add it without a CORS preflight the dev server refuses.
export const POST_EDITOR_HEADER = 'x-post-editor';

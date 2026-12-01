// Grok Replica - the one live model.
// Every other file reads the model id and label from here, so a future
// model change is one edit, not a hunt through four places.
export const MODEL_ID = 'gemini-3.8-flash';
export const MODEL_LABEL = 'Gemini 3.8 Flash';
export const MODELS = [{ id: MODEL_ID, label: MODEL_LABEL }];
export const DEFAULT_MODEL = MODEL_ID;

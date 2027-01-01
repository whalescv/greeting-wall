export const MIN_WORDS: number, MAX_WORDS: number, MAX_CHARS: number;
export function wordCount(text: unknown): number;
export function validateMessage(raw: unknown): {sender_name:string;recipient_name:string;message:string;is_anonymous:boolean};

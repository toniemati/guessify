export const TOPICS = ['bug', 'idea', 'question', 'other'] as const;

export type ContactState =
    | { status: 'idle' }
    | { status: 'sent' }
    | {
          status: 'error';
          message: string;
          fields?: Partial<Record<'name' | 'email' | 'topic' | 'message', string>>;
          /** What was submitted: React resets the form after an action, so it's restored from here. */
          values?: Record<'name' | 'email' | 'topic' | 'message', string>;
      };

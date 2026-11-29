CREATE TABLE IF NOT EXISTS games (
    id          bigserial PRIMARY KEY,
    user_id     text        NOT NULL,
    playlist_id text        NOT NULL,
    difficulty  text        NOT NULL CHECK (difficulty IN ('easy', 'normal', 'hard')),
    score       integer     NOT NULL,
    volume      real,
    rounds      jsonb       NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS games_leaderboard_idx ON games (playlist_id, difficulty, score DESC);

-- Contact form messages (written by the contact server action only).
CREATE TABLE IF NOT EXISTS messages (
    id          bigserial PRIMARY KEY,
    user_id     text        NOT NULL,
    name        text        NOT NULL,
    email       text        NOT NULL,
    topic       text        NOT NULL CHECK (topic IN ('bug', 'idea', 'question', 'other')),
    message     text        NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS messages_user_recent_idx ON messages (user_id, created_at DESC);

/**
 * Schema migrations, applied in order at startup and recorded in schema_migrations.
 * Never edit a migration that has shipped. Add a new one instead.
 * The SQL is kept in TypeScript so it is bundled with the app on any host.
 */
export interface Migration {
  id: string;
  sql: string;
}

export const MIGRATIONS: Migration[] = [
  {
    id: "001_initial",
    sql: `
CREATE TABLE users (
  id              text PRIMARY KEY,
  phone           text UNIQUE,
  display_name    text NOT NULL,
  rating          real NOT NULL DEFAULT 0,
  review_count    integer NOT NULL DEFAULT 0,
  completion_rate integer NOT NULL DEFAULT 100,
  id_verified     boolean NOT NULL DEFAULT false,
  rebooked        integer NOT NULL DEFAULT 0,
  is_sample       boolean NOT NULL DEFAULT false,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  token_hash  text PRIMARY KEY,
  user_id     text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

CREATE TABLE otp_codes (
  phone         text PRIMARY KEY,
  code_hash     text NOT NULL,
  expires_at    timestamptz NOT NULL,
  attempts      integer NOT NULL DEFAULT 0,
  last_sent_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
  id                   text PRIMARY KEY,
  slug                 text NOT NULL UNIQUE,
  title                text NOT NULL,
  description          text NOT NULL,
  lang                 text NOT NULL,
  category_id          text NOT NULL,
  district_id          text NOT NULL,
  area                 text NOT NULL DEFAULT '',
  lat                  double precision NOT NULL,
  lng                  double precision NOT NULL,
  remote               boolean NOT NULL DEFAULT false,
  timing_type          text NOT NULL,
  timing_date          date,
  time_of_day          text NOT NULL DEFAULT 'anytime',
  budget               integer NOT NULL,
  status               text NOT NULL DEFAULT 'open',
  posted_at            timestamptz NOT NULL DEFAULT now(),
  poster_id            text NOT NULL REFERENCES users(id),
  access_floor         integer,
  access_lift          boolean,
  access_loading_bay   boolean,
  is_sample            boolean NOT NULL DEFAULT false
);
CREATE INDEX tasks_status_posted_idx ON tasks (status, posted_at DESC);
CREATE INDEX tasks_category_idx ON tasks (category_id);
CREATE INDEX tasks_district_idx ON tasks (district_id);
CREATE INDEX tasks_poster_idx ON tasks (poster_id);

CREATE TABLE offers (
  id            text PRIMARY KEY,
  task_id       text NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  tasker_id     text NOT NULL REFERENCES users(id),
  message       text NOT NULL,
  availability  text,
  price         integer,
  posted_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX offers_task_idx ON offers (task_id);

CREATE TABLE questions (
  id               text PRIMARY KEY,
  task_id          text NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  author_id        text NOT NULL REFERENCES users(id),
  text             text NOT NULL,
  reply_author_id  text REFERENCES users(id),
  reply_text       text,
  posted_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX questions_task_idx ON questions (task_id);
`,
  },
  {
    id: "002_task_translations",
    sql: `
CREATE TABLE task_translations (
  task_id      text NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  lang         text NOT NULL,
  title        text NOT NULL,
  description  text NOT NULL,
  PRIMARY KEY (task_id, lang)
);
`,
  },
  {
    id: "003_task_photos",
    sql: `
CREATE TABLE task_photos (
  task_id   text NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  position  integer NOT NULL,
  url       text NOT NULL,
  PRIMARY KEY (task_id, position)
);
`,
  },
  {
    id: "004_translation_usage",
    sql: `
CREATE TABLE translation_usage (
  month  text PRIMARY KEY,
  chars  integer NOT NULL DEFAULT 0
);
`,
  },
  {
    id: "005_offers_flow",
    sql: `
ALTER TABLE tasks ADD COLUMN assigned_offer_id text;
ALTER TABLE tasks ADD COLUMN assigned_at timestamptz;
ALTER TABLE tasks ADD COLUMN completed_at timestamptz;
CREATE UNIQUE INDEX offers_task_tasker_uniq ON offers (task_id, tasker_id);
CREATE INDEX offers_tasker_idx ON offers (tasker_id);
CREATE TABLE messages (
  id          text PRIMARY KEY,
  task_id     text NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  sender_id   text NOT NULL REFERENCES users(id),
  body        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX messages_task_idx ON messages (task_id, created_at);
`,
  },
  {
    id: "006_auth_events",
    sql: `
CREATE TABLE auth_events (
  id          bigserial PRIMARY KEY,
  kind        text NOT NULL,
  key         text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_events_lookup_idx ON auth_events (kind, key, created_at);
`,
  },
];

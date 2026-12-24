CREATE TABLE IF NOT EXISTS native_campaign_frames (
  code TEXT PRIMARY KEY NOT NULL,
  host_seq INTEGER NOT NULL DEFAULT -1,
  guest_seq INTEGER NOT NULL DEFAULT -1,
  host_frame TEXT,
  guest_input TEXT,
  guest_input_at INTEGER NOT NULL DEFAULT 0
);

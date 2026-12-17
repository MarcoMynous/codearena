import {
  pgTable,
  text,
  integer,
  timestamp,
  boolean,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const codingDuels = pgTable("coding_duels", {
  id: text("id").primaryKey(),
  roomCode: text("room_code").unique(),
  mode: text("mode").notNull().default("ranked"), // ranked | casual | private
  status: text("status").notNull().default("WAITING"), // WAITING | ACTIVE | COMPLETED | CANCELLED
  problemSlug: text("problem_slug").notNull(),
  language: text("language").notNull().default("javascript"),
  durationSec: integer("duration_sec").notNull().default(1200),

  hostUserId: text("host_user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  hostHandle: text("host_handle").notNull(),
  hostRatingBefore: integer("host_rating_before").notNull().default(1200),
  hostReady: boolean("host_ready").notNull().default(false),
  hostLastSeenAt: timestamp("host_last_seen_at").notNull().defaultNow(),
  hostBestPassed: integer("host_best_passed").notNull().default(0),
  hostStatus: text("host_status").notNull().default("Waiting"), // Waiting | Writing | Judging | Accepted

  guestUserId: text("guest_user_id").references(() => user.id, {
    onDelete: "set null",
  }),
  guestHandle: text("guest_handle"),
  guestRatingBefore: integer("guest_rating_before").notNull().default(1200),
  guestReady: boolean("guest_ready").notNull().default(false),
  guestLastSeenAt: timestamp("guest_last_seen_at"),
  guestBestPassed: integer("guest_best_passed").notNull().default(0),
  guestStatus: text("guest_status").notNull().default("Waiting"),

  totalTests: integer("total_tests").notNull().default(6),
  isSoloChallenge: boolean("is_solo_challenge").notNull().default(false),

  winnerUserId: text("winner_user_id"), // userId | "DRAW" | null
  winReason: text("win_reason"),
  hostEloDelta: integer("host_elo_delta").notNull().default(0),
  guestEloDelta: integer("guest_elo_delta").notNull().default(0),

  startedAt: timestamp("started_at"),
  expiresAt: timestamp("expires_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const duelSubmissions = pgTable("duel_submissions", {
  id: text("id").primaryKey(),
  duelId: text("duel_id")
    .notNull()
    .references(() => codingDuels.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  language: text("language").notNull().default("javascript"),
  sourceCode: text("source_code").notNull(),
  verdict: text("verdict").notNull(), // Accepted | Wrong Answer | Compilation Error | Runtime Error | Time Limit Exceeded
  passedCount: integer("passed_count").notNull().default(0),
  totalCount: integer("total_count").notNull().default(0),
  runtimeMs: integer("runtime_ms").notNull().default(0),
  isOfficial: boolean("is_official").notNull().default(true),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

import {
  pgTable,
  text,
  integer,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const userMissionProgress = pgTable(
  "user_mission_progress",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    trackSlug: text("track_slug").notNull(),
    missionSlug: text("mission_slug").notNull(),
    status: text("status").notNull().default("COMPLETED"),
    bestScore: integer("best_score").notNull().default(0),
    xpEarned: integer("xp_earned").notNull().default(100),
    lastCode: text("last_code").notNull(),
    completedAt: timestamp("completed_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("user_mission_unique_idx").on(
      table.userId,
      table.trackSlug,
      table.missionSlug,
    ),
  ],
);

export const userCertificates = pgTable(
  "user_certificates",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    handle: text("handle").notNull(),
    trackSlug: text("track_slug").notNull(),
    trackTitle: text("track_title").notNull(),
    issuedAt: timestamp("issued_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("user_certificate_track_idx").on(table.userId, table.trackSlug),
  ],
);

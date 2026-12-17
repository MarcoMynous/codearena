import {
  pgTable,
  text,
  integer,
  timestamp,
  boolean,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const botProjects = pgTable("bot_projects", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  gameSlug: text("game_slug").notNull().default("gridpulse"),
  name: text("name").notNull(),
  language: text("language").notNull().default("python"),
  draftCode: text("draft_code").notNull(),
  deployedVersionNumber: integer("deployed_version_number"),
  isValidated: boolean("is_validated").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const playerRatings = pgTable(
  "player_ratings",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Independent pools: coding_duel:standard | bot:gridpulse:live | bot:gridpulse:automated */
    poolId: text("pool_id").notNull(),
    rating: integer("rating").notNull().default(1200),
    peakRating: integer("peak_rating").notNull().default(1200),
    matchesPlayed: integer("matches_played").notNull().default(0),
    wins: integer("wins").notNull().default(0),
    losses: integer("losses").notNull().default(0),
    draws: integer("draws").notNull().default(0),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("player_ratings_user_pool_idx").on(table.userId, table.poolId),
  ],
);

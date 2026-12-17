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

export const matches = pgTable("matches", {
  id: text("id").primaryKey(),
  mode: text("mode").notNull().default("ranked"), // ranked | casual | automated
  poolId: text("pool_id").notNull(),
  gameSlug: text("game_slug").notNull().default("gridpulse"),
  seed: integer("seed").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  botId: text("bot_id"),
  botName: text("bot_name").notNull(),
  opponentLabel: text("opponent_label").notNull(),
  winner: text("winner").notNull(), // A | B | DRAW
  scoreA: integer("score_a").notNull(),
  scoreB: integer("score_b").notNull(),
  eloBefore: integer("elo_before").notNull(),
  eloAfter: integer("elo_after").notNull(),
  eloDelta: integer("elo_delta").notNull(),
  replayJson: text("replay_json"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const automatedLadderEntries = pgTable(
  "automated_ladder_entries",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    gameSlug: text("game_slug").notNull().default("gridpulse"),
    botId: text("bot_id")
      .notNull()
      .references(() => botProjects.id, { onDelete: "cascade" }),
    botName: text("bot_name").notNull(),
    language: text("language").notNull().default("javascript"),
    versionNumber: integer("version_number").notNull().default(1),
    /** Immutable code snapshot locked for automated ladder battles */
    lockedCode: text("locked_code").notNull(),
    status: text("status").notNull().default("ACTIVE"), // ACTIVE | PAUSED
    lastMatchAt: timestamp("last_match_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("automated_entries_user_game_idx").on(
      table.userId,
      table.gameSlug,
    ),
  ],
);

import {
  boolean,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

export const languageEnum = pgEnum("language", [
  "javascript",
  "typescript",
  "python",
  "rust",
  "go",
  "java",
  "sql",
  "html",
  "css",
  "json",
  "bash",
  "other",
])

export const verdictEnum = pgEnum("verdict", [
  "catastrophic",
  "needs_serious_help",
  "needs_improvement",
  "acceptable",
  "clean_code",
])

export const statusEnum = pgEnum("submission_status", [
  "processing",
  "done",
  "error",
])

export const submissions = pgTable("submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull(),
  language: languageEnum("language").notNull(),
  line_count: integer("line_count").notNull(),
  roast_mode: boolean("roast_mode").default(false).notNull(),
  score: numeric("score", { precision: 4, scale: 2 }).notNull(),
  verdict: verdictEnum("verdict").notNull(),
  roast_text: text("roast_text").notNull(),
  status: statusEnum("status").default("processing").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
})

export type Submission = typeof submissions.$inferSelect
export type NewSubmission = typeof submissions.$inferInsert

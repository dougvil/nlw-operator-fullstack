import { pgTable, text, uuid } from "drizzle-orm/pg-core";
import { submissions } from "./submissions";

export const diffs = pgTable("diffs", {
  id: uuid("id").defaultRandom().primaryKey(),
  submission_id: uuid("submission_id")
    .notNull()
    .references(() => submissions.id, { onDelete: "cascade" }),
  original_code: text("original_code").notNull(),
  improved_code: text("improved_code").notNull(),
});

export type Diff = typeof diffs.$inferSelect;
export type NewDiff = typeof diffs.$inferInsert;

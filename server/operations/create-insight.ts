import { Insight } from "$models/insight.ts";
import type { HasDBClient } from "../shared.ts";
import * as insightsTable from "$tables/insights.ts";

type Input = HasDBClient & {
  insight: insightsTable.Insert;
};

const insightInsertSchema = Insight.omit({ id: true, createdAt: true });

export default (input: Input): Insight | undefined => {
  console.log(`Creating insight:`, input.insight);

  const validated = insightInsertSchema.safeParse(input.insight);
  if (!validated.success) {
    console.log("Validation errors:", validated.error.errors);
    return;
  }

  const insertData = {
    ...validated.data,
    createdAt: new Date().toISOString(),
  };

  // Use the provided insertStatement
  const newId = insightsTable.insertInsight(input.db, insertData);

  // Get the last inserted row (since id is auto-increment)
  const [row] = input.db.sql<insightsTable.Row>`
      SELECT * FROM insights WHERE id = ${newId}
    `;

  if (row) {
    const result = { ...row, createdAt: new Date(row.createdAt) };
    return result;
  }

  return;
};

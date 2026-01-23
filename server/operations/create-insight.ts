import type { Insight } from "$models/insight.ts";
import type { HasDBClient } from "../shared.ts";
import * as insightsTable from "$tables/insights.ts";

type Input = HasDBClient & {
  insight: insightsTable.Insert;
};

export default (input: Input): Insight | undefined => {
  console.log(`Creating insight:`, input.insight);

  // Use the provided insertStatement
  input.db.exec(insightsTable.insertStatement(input.insight));

  // Get the last inserted row (since id is auto-increment)
  const [row] = input.db
    .sql<insightsTable.Row>`SELECT * FROM insights ORDER BY id DESC LIMIT 1`;

  if (row) {
    const result = { ...row, createdAt: new Date(row.createdAt) };
    console.log("Insight created:", result);
    return result;
  }

  console.log("Insight could not be created");
  return;
};

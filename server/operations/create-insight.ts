import type { Insight } from "$models/insight.ts";
import type { HasDBClient } from "../shared.ts";
import type * as insightsTable from "$tables/insights.ts";

type Input = HasDBClient & {
  insight: Insight;
};

export default (input: Input): Insight | undefined => {
  console.log(`Creating insight for brand=${input.insight.brand}`);

  input.db
    .sql`INSERT INTO insights (id, brand, createdAt, text) VALUES (${input.insight.id}, ${input.insight.brand}, ${input.insight.createdAt}, ${input.insight.text})`;

  const [row] = input.db
    .sql<
    insightsTable.Row
  >`SELECT * FROM insights WHERE id = ${input.insight.id} LIMIT 1`;

  if (row) {
    const result = { ...row, createdAt: new Date(row.createdAt) };
    console.log("Insight created:", result);
    return result;
  }

  console.log("Insight could not be created");
  return;
};

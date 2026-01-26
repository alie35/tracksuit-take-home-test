import { expect } from "@std/expect";
import { beforeAll, describe, it } from "@std/testing/bdd";
import { withDB } from "../testing.ts";
import deleteInsight, { type DeleteResult } from "./delete-insight.ts";

describe("deleting insights from the database", () => {
  describe("deleting existing insight", () => {
    withDB((fixture) => {
      let result: DeleteResult;

      beforeAll(() => {
        // Insert a test insight
        fixture.insights.insert([
          {
            brand: 1,
            createdAt: new Date().toISOString(),
            text: "Test insight to delete",
          },
        ]);

        // Get the ID of the inserted insight
        const insights = fixture.insights.selectAll();
        const insightId = insights[0].id;

        // Attempt to delete it
        result = deleteInsight({
          db: fixture.db,
          id: insightId,
        });
      });

      it("returns deleted status", () => {
        expect(result.status).toBe("deleted");
      });

      it("removes the insight from database", () => {
        const insights = fixture.insights.selectAll();
        expect(insights).toHaveLength(0);
      });
    });
  });

  describe("deleting non-existent insight", () => {
    withDB((fixture) => {
      let result: DeleteResult;

      beforeAll(() => {
        result = deleteInsight({
          db: fixture.db,
          id: 999, // Non-existent ID
        });
      });

      it("returns not_found status", () => {
        expect(result.status).toBe("not_found");
      });
    });
  });

  describe("deleting from empty database", () => {
    withDB((fixture) => {
      let result: DeleteResult;

      beforeAll(() => {
        result = deleteInsight({
          db: fixture.db,
          id: 1,
        });
      });

      it("returns not_found status", () => {
        expect(result.status).toBe("not_found");
      });
    });
  });
});

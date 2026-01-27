import { expect } from "@std/expect";
import { beforeAll, describe, it } from "@std/testing/bdd";
import type { Insight } from "$models/insight.ts";
import { withDB } from "../testing.ts";
import createInsight from "./create-insight.ts";

describe("creating insights in the database", () => {
  describe("valid input data", () => {
    withDB((fixture) => {
      let result: Insight | undefined;

      beforeAll(() => {
        const insightResult = createInsight({
          db: fixture.db,
          insight: {
            brand: 1,
            text: "Test insight",
          },
        });
        result = insightResult.ok ? insightResult.data : undefined;
      });

      it("returns a created insight", () => {
        expect(result).toBeDefined();
        expect(result?.id).toBeDefined();
        expect(result?.brand).toBe(1);
        expect(result?.text).toBe("Test insight");
        expect(result?.createdAt).toBeInstanceOf(Date);
      });

      it("persists the insight in the database", () => {
        const insights = fixture.insights.selectAll();
        expect(insights).toHaveLength(1);
        expect(insights[0].brand).toBe(1);
        expect(insights[0].text).toBe("Test insight");
      });
    });
  });

  describe("invalid brand number", () => {
    withDB((fixture) => {
      let result: Insight | undefined;

      beforeAll(() => {
        const insightResult = createInsight({
          db: fixture.db,
          insight: {
            brand: 999, // Invalid brand
            text: "Test insight",
          },
        });
        result = insightResult.ok ? insightResult.data : undefined;
      });

      it("returns undefined for invalid input", () => {
        expect(result).toBeUndefined();
      });

      it("does not persist invalid data", () => {
        const insights = fixture.insights.selectAll();
        expect(insights).toHaveLength(0);
      });
    });
  });

  describe("empty text", () => {
    withDB((fixture) => {
      let result: Insight | undefined;

      beforeAll(() => {
        const insightResult = createInsight({
          db: fixture.db,
          insight: {
            brand: 1,
            text: "", // Empty text
          },
        });
        result = insightResult.ok ? insightResult.data : undefined;
      });

      it("rejects empty text", () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe("text with special characters", () => {
    withDB((fixture) => {
      let result: Insight | undefined;

      beforeAll(() => {
        const insightResult = createInsight({
          db: fixture.db,
          insight: {
            brand: 1,
            text: "Test insight with special characters: !@#$%^&*()",
          },
        });
        result = insightResult.ok ? insightResult.data : undefined;
      });

      it("creates insight with special characters in text", () => {
        expect(result).toBeDefined();
        expect(result?.id).toBeDefined();
        expect(result?.brand).toBe(1);
        expect(result?.text).toBe(
          "Test insight with special characters: !@#$%^&*()",
        );
        expect(result?.createdAt).toBeInstanceOf(Date);
      });
    });
  });

  describe("text length validation", () => {
    withDB((fixture) => {
      let result: Insight | undefined;

      beforeAll(() => {
        const insightResult = createInsight({
          db: fixture.db,
          insight: {
            brand: 1,
            text: "a".repeat(1001), // Exceeds 1000 character limit
          },
        });
        result = insightResult.ok ? insightResult.data : undefined;
      });

      it("rejects insights that exceed 1000 characters", () => {
        expect(result).toBeUndefined();
      });
    });
  });
});

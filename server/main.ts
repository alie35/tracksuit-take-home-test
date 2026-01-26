// deno-lint-ignore-file no-explicit-any
import { Database } from "@db/sqlite";
import * as oak from "@oak/oak";
import * as path from "@std/path";
import { Port } from "../lib/utils/index.ts";
import * as insightsTable from "./tables/insights.ts";
import listInsights from "./operations/list-insights.ts";
import lookupInsight from "./operations/lookup-insight.ts";
import deleteInsight from "./operations/delete-insight.ts";
import createInsight from "./operations/create-insight.ts";

console.log("Loading configuration");

const env = {
  port: Port.parse(Deno.env.get("SERVER_PORT")),
};

const dbFilePath = path.resolve("tmp", "db.sqlite3");

console.log(`Opening SQLite database at ${dbFilePath}`);

await Deno.mkdir(path.dirname(dbFilePath), { recursive: true });
const db = new Database(dbFilePath);

// Create tables
db.exec(insightsTable.createTable);

console.log("Initialising server");

const router = new oak.Router();

router.get("/_health", (ctx) => {
  ctx.response.headers.set("Content-Type", "text/plain");
  ctx.response.body = "OK";
  ctx.response.status = 200;
});

router.get("/insights", (ctx) => {
  ctx.response.headers.set("Content-Type", "application/json");
  const result = listInsights({ db });
  ctx.response.body = result;
  ctx.response.status = 200;
});

router.get("/insights/:id", (ctx) => {
  ctx.response.headers.set("Content-Type", "application/json");
  const params = ctx.params as Record<string, string>;
  const id = parseInt(params.id, 10);
  const result = lookupInsight({ db, id: id });
  ctx.response.body = result;
  ctx.response.status = 200;
});

router.post("/insights", async (ctx) => {
  ctx.response.headers.set("Content-Type", "application/json");
  try {
    const body = await ctx.request.body.json();
    const result = createInsight({ db, insight: body });

    if (!result) {
      ctx.response.status = 400;
      ctx.response.body = {
        error: "Invalid request",
        message: "The provided insight data is invalid",
      };
      return;
    }

    ctx.response.body = result;
    ctx.response.status = 201;
  } catch (error) {
    ctx.response.status = 400;
    ctx.response.body = {
      error: "Invalid request",
      message: error instanceof Error
        ? error.message
        : "Request body must be valid",
    };
  }
});

router.delete("/insights/:id", (ctx) => {
  const params = ctx.params as Record<string, string>;
  const id = parseInt(params.id, 10);
  const result = deleteInsight({ db, id: id });
  if (result.status === "deleted") {
    ctx.response.status = 204;
    return;
  }

  ctx.response.headers.set("Content-Type", "application/json");

  if (result.status === "not_found") {
    ctx.response.status = 404;
    ctx.response.body = { error: "Insight not found" };
    return;
  } else {
    ctx.response.status = 500;
    ctx.response.body = { error: result.message };
    return;
  }
});

const app = new oak.Application();

// CORS middleware
app.use(async (ctx, next) => {
  ctx.response.headers.set("Access-Control-Allow-Origin", "*");
  ctx.response.headers.set(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS",
  );
  ctx.response.headers.set("Access-Control-Allow-Headers", "Content-Type");
  await next();
});

app.use(router.routes());
app.use(router.allowedMethods());

app.listen(env);
console.log(`Started server on port ${env.port}`);

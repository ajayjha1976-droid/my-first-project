import {createServer} from "node:http";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import site from "./dist/server/index.js";

const database = new DatabaseSync(":memory:");
database.exec(readFileSync(new URL("./drizzle/0000_enquiries.sql", import.meta.url), "utf8"));
const env = {DB: {prepare(sql) {
  const statement = database.prepare(sql);
  return {bind: (...args) => ({
    run: () => statement.run(...args),
    first: () => statement.get(...args),
  })};
}}};

const origin = "http://127.0.0.1:4173";
createServer(async (req, res) => {
  try {
    const method = req.method;
    const body = method === "POST" ? req : undefined;
    const result = await site.fetch(new Request(origin + req.url, {
      method,
      headers: {"Content-Type": req.headers["content-type"] ?? "", Origin: req.headers.origin ?? ""},
      body,
      duplex: body ? "half" : undefined,
    }), env);
    res.writeHead(result.status, Object.fromEntries(result.headers));
    res.end(Buffer.from(await result.arrayBuffer()));
  } catch {
    res.writeHead(500);
    res.end("Local preview error");
  }
}).listen(4173, "127.0.0.1", () => console.log(origin));


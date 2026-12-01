import {mkdir, readFile, writeFile, copyFile} from "node:fs/promises";
const contents = await readFile("content.mjs","utf8");
const css = await readFile("styles.css","utf8");
const client = await readFile("client.js","utf8");
const image = await readFile("tiger.jpg");
const site = await readFile("site.mjs","utf8");
await mkdir("dist/server",{recursive:true});
await mkdir("dist/.openai",{recursive:true});
await copyFile(".openai/hosting.json","dist/.openai/hosting.json");
await writeFile("dist/server/index.js", contents + "\nconst css = " + JSON.stringify(css) + ";\nconst client = " + JSON.stringify(client) + ";\nconst portrait = " + JSON.stringify(image.toString("base64")) + ";\n" + site);


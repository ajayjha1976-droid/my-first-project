# Finance & Tax Law India

A dependency-free Node build for a Cloudflare Worker on ChatGPT Sites. The source includes five starter articles, three practice questions, an animated browser lesson, reference links, a founder profile and separate service enquiry and student question flows.

## Build and local preview

Use Node.js 24 or later from this directory.

```sh
node build.mjs
node --check dist/server/index.js
node preview.mjs
```

Open http://127.0.0.1:4173. The preview binds to loopback only. Local form records are stored in memory and reset on restart. ChatGPT sign-in and AI grading require hosted configuration.

## Content and hosting

- Edit `content.mjs` for original articles, practice questions and founder copy. Edit `site.mjs` for page markup and updates. `styles.css` and `client.js` hold the responsive styling and browser interactions.
- The existing Sites project ID is in `.openai/hosting.json`. Reuse this project and its public audience. Publish the exact pushed source commit through Sites, including the Worker build and D1 migration in `drizzle/`. The built entry point is `dist/server/index.js`.
- Canonical URLs and the sitemap use the request origin.
- Set `SITE_NAME` to change the displayed name. Set the `OWNER_EMAIL` secret to the verified ChatGPT account email of the authorized owner, then redeploy and confirm access at `/admin`. The owner reviews inquiries and can post a private reply to a student reference.
- Descriptive grading is disabled pending rubric validation against human-marked samples, private grade records and owner approval for student use. Practice includes a timer, answer-key scoring and manual marking guides.
- Student questions require `STUDENT_DOUBTS_ENABLED=true` after the owner reviews applicable requirements for students and parental consent. Business enquiries require a configured owner and D1.
- Live test anonymous pages, sitemap, sign-in and a protected download, D1 forms and owner replies, plus grading before advertising that feature. Full syllabus coverage, board-specific mock papers, video publishing, current-news summaries and owner content editing are expansion work described in the supplied Codex prompt.


# Launch posts (drafts)

Replace `<STORE_URL>` with the Chrome Web Store link before posting. Attach `docs/demo.gif` wherever images are allowed.

Post one place a day rather than everywhere at once, so you can answer comments and see which one moves installs in the dashboard.

---

## Show HN

**Title** (80 characters max)

```
Show HN: Send-to-Agent – highlight text, press a key, it lands in ChatGPT/Claude
```

**URL:** `https://github.com/osimjee/send-to-agent`

**Text**

```
I kept doing the same loop: highlight something, copy, switch to my ChatGPT or Claude tab, paste, type "explain this". Send-to-Agent cuts that to one keystroke.

Highlight text and press Alt+Shift+S. The first time, you pick where it goes: one of your open ChatGPT or Claude tabs, a new chat, or a sidebar that uses your own API key. After that it goes straight there. The text lands in the prompt box unsent, so you add your instruction and press Enter.

A few details that might interest people here:

- No backend at all. The extension has no servers, no analytics and no account. Text goes from your browser to the site or API you picked, nothing else.
- Typing into ChatGPT and Claude depends on their page structure, which changes. Every send is checked (prompt box found, text went in, message sent). If a step fails, your text goes to the clipboard and a health panel shows what broke. Since 1.1 it also does a read-only check when an agent tab loads, so you hear about a selector change before a send fails.
- The sidebar works with any OpenAI-compatible endpoint, so Ollama or LM Studio work locally.
- Manifest V3, vanilla JS, no build step. MIT.

Chrome Web Store: <STORE_URL>

I'd like to hear where it breaks, and whether a version that pushes highlights into desktop apps (Claude Desktop, Cursor) over MCP would be useful.
```

Tips: post Tuesday to Thursday, around 8–10am US Eastern. Stay around for the first two hours to answer comments. Don't ask anyone to upvote; HN penalizes that.

---

## Reddit

Read each subreddit's rules first. Some only allow self-promotion in a weekly thread, and most require you to say you made it. Lead with the GIF.

### r/ChatGPT or r/ClaudeAI

**Title**

```
I made a free extension: highlight text, press one key, it's waiting in your ChatGPT/Claude prompt box
```

**Body**

```
Got tired of copy → switch tab → paste → "explain this" so I built a small Chrome extension for it.

- Highlight text, press Alt+Shift+S (⌥⇧S on Mac)
- First time, pick where it goes: an open ChatGPT or Claude tab, a new chat, or a sidebar using your own API key
- After that it's one keystroke, and the text waits unsent so you can add your instruction

If you keep several chats open (research, code review…), you can label them and pick one from the right-click menu.

Free, open source, no account, no tracking. Your text only goes to the chat you pick.

Chrome Web Store: <STORE_URL>
Code: https://github.com/osimjee/send-to-agent

Feedback welcome, especially if it breaks on your setup.
```

For r/ClaudeAI, put Claude first in the title and body.

### r/chrome_extensions

```
[Release] Send-to-Agent: send highlighted text to ChatGPT, Claude or your own API key in one keystroke
```

Same body, plus one line on how it's built: "Manifest V3, vanilla JS, about 2,500 lines, no dependencies. Happy to talk about the selector-health approach if anyone else automates sites that change their DOM."

### r/productivity

Lead with the habit, not the tool:

```
The one-keystroke habit that made me actually use AI while reading
```

Then the body above, trimmed to the first three bullets and the links.

---

## X / Bluesky / LinkedIn

Attach the GIF. Keep it short.

```
Highlight. ⌥⇧S. It's in your ChatGPT or Claude prompt box, waiting for "explain this simply".

Made a small free Chrome extension for the copy-switch-paste loop I kept doing all day. No account, no tracking, open source.

<STORE_URL>
```

LinkedIn version: add one line in your own words on why you built it (what you were reading or working on when the copy-paste loop got old) and drop the emoji-style keys if it looks off in the post.

---

## Product Hunt (later)

Save this for after a week or two of feedback and a few store reviews. It needs a tagline (60 characters), a gallery (the store screenshots and the GIF), and a first comment like the Show HN text.

```
Tagline: Highlight text, one key, it's in ChatGPT or Claude
```

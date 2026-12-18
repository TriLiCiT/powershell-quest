# PowerShell Quest

A fantasy-RPG guide to PowerShell 7. Travel a quest map through eight regions, pass quizzes, fight boss battles, collect command cards from treasure chests, unlock trophies, keep a daily streak and spend gold in the shop — while learning every PowerShell 7 command.

## What's inside

Every area is its own page (Home, Daily, Academy, Codex, Grimoire, Trophies, Shop, Alchemy, Arena, Operators, Parameters & variables, Aliases & shortcuts, Chronicle). Desktop uses dropdown menus grouped as Quest / Learn / Play / Hero; phones get a bottom tab bar with pop-up sub-menus. Pages are bookmarkable: `index.html#codex`, `#region-3`, `#cmd-Get-Process`.


- **Academy** — 8 progressive levels (53 lessons) with quizzes and a boss battle per region
- **Codex** — 430 deep command entries (2,800+ parameters, 780+ examples, command builder) plus an index of 1,776 commands
- **Grimoire** — 429 collectible command cards, Common → Legendary
- **Trophies, daily quests, streaks, shop, skins, titles, classes**
- **Alchemy table** (pipeline lab), **Arena** (timed quiz), **Lore library** (operators, variables, aliases, keys), **Chronicle** (version history)

## Run it locally

It's plain HTML/CSS/JS — no build step, no dependencies.

**Option 1 — just open it:** double-click `index.html`.

**Option 2 — local web server (recommended):**

```bash
python -m http.server 8080
# then open http://localhost:8080
```

or

```bash
npx serve .
```

Fonts load from Google Fonts, so you need an internet connection for the fancy lettering (it falls back to system fonts offline).

## Host it on GitHub Pages

1. Push this repo to GitHub.
2. Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → **Save**.
3. After a minute it's live at `https://<your-username>.github.io/<repo-name>/`.

The empty `.nojekyll` file tells GitHub Pages to serve the files as-is.

## File map

| File | What it holds |
|---|---|
| `index.html` | Page layout and all styles |
| `app.js` | Game logic: XP, gold, chests, bosses, trophies, daily quests, codex, builder, lab, arena |
| `data-core.js` | Microsoft.PowerShell.Core, Host, ThreadJob commands |
| `data-mgmt.js` | Microsoft.PowerShell.Management commands |
| `data-util1.js`, `data-util2.js` | Microsoft.PowerShell.Utility commands |
| `data-more.js` | Security, Diagnostics, Archive, PSReadLine, CIM, WSMan, PSResourceGet, LocalAccounts, built-in functions |
| `data-win.js` | Popular Windows-module commands (networking, firewall, storage, tasks, Defender…) |
| `data-index.js` | Full command index from a `Get-Command` dump |
| `data-ref.js` | Modules, verbs, operators, variables, common parameters, aliases, versions, keys |
| `data-lessons.js` | Academy lessons and quizzes |
| `data-rpg.js` | Regions, bosses, classes, shop items, daily quests, legendary cards |

## Adding or editing commands

Each command is one `c(...)` call in a `data-*.js` file:

```js
c("Get-Thing", "Utility", 2, "One-line synopsis.", {
  d: "Longer description.",
  a: "gth",                                   // aliases
  p: [["Name", "string[]", "0VNW", "What it does."]],   // [name, type, flags, description]
  e: [["Get-Thing -Name x", "What this example does."]], // [code, explanation]
  t: ["A tip or gotcha."],
  r: "Set-Thing Remove-Thing"                 // related commands
});
```

Parameter flags: `M` mandatory · `0-9` position · `V` pipeline by value · `N` pipeline by property name · `W` wildcards. Type `sw` = switch. Levels: 1 beginner · 2 intermediate · 3 advanced · 4 expert.

## Notes

- Player progress is saved in the browser's localStorage (key `ps7quest.v2`) — per browser, per device.
- Parameter tables are curated summaries; run `Get-Help <name> -Full` for every detail on your PowerShell version.

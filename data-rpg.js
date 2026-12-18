/* PowerShell 7 Quest — RPG layer: regions, bosses, classes, titles, shop, daily quests, legendary cards */

/* One region per Academy level (same order as LESSONS). x/y = position on the quest map (viewBox 1200x560). */
window.REGIONS = [
  { name: "Promptwood Village", x: 120, y: 455 },
  { name: "Pipeline River",     x: 270, y: 360 },
  { name: "Vault of Variables", x: 430, y: 430 },
  { name: "Logic Labyrinth",    x: 560, y: 315 },
  { name: "Forge of Functions", x: 720, y: 395 },
  { name: "Bugfen Marsh",       x: 850, y: 290 },
  { name: "The Data Spire",     x: 990, y: 360 },
  { name: "Citadel of Automation", x: 1085, y: 200 }
];

/* Bosses: one per level. q = extra boss questions [question, options, correctIndex, explanation].
   The battle also draws on the level's quiz and auto-generated "name that command" questions. */
window.BOSSES = [
  { name: "The Null Imp", title: "Imp-Slayer", hue: "#6fbf73", hp: 6,
    taunt: "You'll never find the command you need… there are thousands!",
    q: [["Which parameter of Get-Help shows only examples?", ["-Brief", "-Examples", "-Samples", "-Usage"], 1, "Get-Help <name> -Examples prints the synopsis and every example."],
        ["`gci` is an alias for…", ["Get-Content", "Get-ChildItem", "Get-CimInstance", "Get-Command"], 1, "gci, ls and dir all point to Get-ChildItem."],
        ["How do you see every parameter set of a command?", ["Get-Command <name> -Syntax", "Get-Member -Syntax", "Show-Help", "Get-Help -Sets"], 0, "Get-Command -Syntax prints each parameter set on its own line."]] },
  { name: "The Pipeline Hydra", title: "Hydra Tamer", hue: "#4ea3ff", hp: 6,
    taunt: "Cut one pipe and two more grow back!",
    q: [["Which cmdlet keeps only objects that match a condition?", ["Select-Object", "Where-Object", "Filter-Object", "Sort-Object"], 1, "Where-Object (aliases where, ?) filters."],
        ["What is `$_` inside ForEach-Object?", ["The previous result", "The current pipeline object", "The pipeline count", "An error"], 1, "$_ (or $PSItem) is the object currently flowing through."],
        ["Which returns the 3 largest files fastest in PS7?", ["gci -File | Sort-Object Length -Descending -Top 3", "gci | Format-Table -First 3", "gci | Measure-Object -Top 3", "gci -Largest 3"], 0, "Sort-Object -Top (7.0+) sorts and trims in one step."]] },
  { name: "The Variable Golem", title: "Golem Breaker", hue: "#c9a46b", hp: 7,
    taunt: "My type is… whatever I feel like today.",
    q: [["What does `[int]'42' + 1` produce?", ["'421'", "43", "An error", "'42 1'"], 1, "The cast makes 42 a number before adding."],
        ["`'5' + 5` evaluates to…", ["10", "'55'", "An error", "$null"], 1, "The left operand is a string, so + concatenates."],
        ["Which tests whether 'b' is in the array 'a','b','c'?", ["'b' -in 'a','b','c'", "'b' -like 'a','b','c'", "'b' -eq @()", "'b' -has 'a','b','c'"], 0, "-in puts the value on the left; -contains puts the collection on the left."]] },
  { name: "The Labyrinth Minotaur", title: "Maze Runner", hue: "#e07a4f", hp: 7,
    taunt: "Left, right, or ternary? You'll never escape.",
    q: [["`$a ?? 'x'` returns 'x' when $a is…", ["0", "$false", "$null", "''"], 2, "Null-coalescing only reacts to $null."],
        ["Which switch parameter matches clauses as regular expressions?", ["-Wildcard", "-Regex", "-Exact", "-Match"], 1, "switch -Regex treats each condition as a regex and fills $Matches."],
        ["What does `continue` do inside a foreach loop?", ["Exits the loop", "Skips to the next item", "Restarts the loop", "Throws"], 1, "continue jumps to the next iteration; break leaves the loop."]] },
  { name: "The Forge Wyrm", title: "Wyrmsmith", hue: "#ff6b3d", hp: 8,
    taunt: "Your functions are brittle. Mine have [ValidateSet()].",
    q: [["Which attribute lets a parameter take input from the pipeline?", ["[Parameter(ValueFromPipeline)]", "[Pipeline()]", "[Input()]", "[AllowPipe()]"], 0, "ValueFromPipeline (and ValueFromPipelineByPropertyName) enable pipeline binding."],
        ["Which variable holds the parameters actually passed to your function?", ["$args", "$PSBoundParameters", "$input", "$MyParams"], 1, "$PSBoundParameters is a dictionary of bound parameters — splat it onward."],
        ["Running `. .\\lib.ps1` does what?", ["Runs it in a child scope", "Dot-sources it into the current scope", "Compiles it", "Imports it as a module"], 1, "Dot-sourcing keeps its functions and variables in your current scope."]] },
  { name: "The Bugfen Banshee", title: "Banshee Hunter", hue: "#9fe0c8", hp: 8,
    taunt: "Your errors are non-terminating… just like my wailing.",
    q: [["Which makes a cmdlet error catchable by try/catch?", ["-ErrorAction Stop", "-ErrorAction Ignore", "-Verbose", "-WhatIf"], 0, "Stop turns non-terminating errors into terminating ones."],
        ["Which cmdlet (7.0+) shows full details of the last error?", ["Get-Error", "Show-Error", "Get-LastError", "Write-Error -Full"], 0, "Get-Error prints the exception, inner exceptions and stack trace."],
        ["`2>&1` means…", ["Send output to file 1", "Merge the error stream into the success stream", "Discard errors", "Run twice"], 1, "Stream 2 (errors) is redirected into stream 1 (success)."]] },
  { name: "The Spire Lich", title: "Lichbane", hue: "#7fd6ff", hp: 9,
    taunt: "I serialized my soul with -Depth 2. You'll never read it all.",
    q: [["Why pass -Raw to Get-Content before ConvertFrom-Json?", ["It's faster only", "So the file arrives as one string", "It removes comments", "It's required by Windows"], 1, "-Raw returns the whole file as a single string for parsing."],
        ["Which cmdlet calls a REST API and parses JSON automatically?", ["Invoke-WebRequest", "Invoke-RestMethod", "Get-Url", "ConvertFrom-Web"], 1, "Invoke-RestMethod converts JSON/XML responses into objects."],
        ["Which reads CSV rows as objects?", ["Get-Csv", "Import-Csv", "Read-Csv", "ConvertTo-Csv"], 1, "Import-Csv turns each row into an object; values are strings."]] },
  { name: "The Automaton King", title: "Archmage of Automation", hue: "#ffcf5a", hp: 10,
    taunt: "A thousand servers kneel to me. How many can you reach in parallel?",
    q: [["Inside ForEach-Object -Parallel, how do you use an outer variable $x?", ["$x", "$using:x", "$global:x", "$outer:x"], 1, "Parallel runspaces need $using: to copy outer values in."],
        ["Which parameter makes Invoke-Command use SSH?", ["-ComputerName", "-HostName", "-SSH", "-Target"], 1, "-HostName user@host switches to SSH transport."],
        ["Which package manager ships in PowerShell 7.4+?", ["Chocolatey", "Microsoft.PowerShell.PSResourceGet", "winget", "PackageManagement 2"], 1, "PSResourceGet: Install-PSResource, Find-PSResource, Update-PSResource…"]] }
];

/* Cosmetic hero classes. */
window.CLASSES = [
  { id: "wizard",  name: "Wizard",  role: "Scripter",  blurb: "Bends the pipeline to their will with one-liners." },
  { id: "paladin", name: "Paladin", role: "Sysadmin",  blurb: "Guardian of servers, keeper of uptime." },
  { id: "ranger",  name: "Ranger",  role: "DevOps",    blurb: "Automates across distant clouds and pipelines." },
  { id: "rogue",   name: "Rogue",   role: "Security",  blurb: "Audits ACLs and signatures from the shadows." }
];

/* Cards that are always Legendary, whatever their level. */
window.LEGENDARY = ["Get-Command", "Get-Help", "Get-Member", "ForEach-Object", "Where-Object", "Select-Object", "Invoke-Command", "Invoke-RestMethod", "Start-ThreadJob", "Set-PSReadLineOption", "Register-ArgumentCompleter", "Trace-Command"];

/* Shop. kind: skin | title | chest. */
window.SHOP = [
  { id: "skin-ember",  kind: "skin",  name: "Emberforge skin",  cost: 300, desc: "Forge-fire reds and molten gold." },
  { id: "skin-frost",  kind: "skin",  name: "Frostpeak skin",   cost: 300, desc: "Glacier blues and starlight." },
  { id: "skin-grove",  kind: "skin",  name: "Verdant Grove skin", cost: 300, desc: "Moss, fireflies and emerald glow." },
  { id: "skin-royal",  kind: "skin",  name: "Royal Court skin", cost: 600, desc: "Midnight velvet and crown gold." },
  { id: "title-verbose",  kind: "title", name: "Title: the Verbose", cost: 150, desc: "Because you always pass -Verbose." },
  { id: "title-baron",    kind: "title", name: "Title: Pipeline Baron", cost: 350, desc: "Lord of the | symbol." },
  { id: "title-whatif",   kind: "title", name: "Title: Keeper of -WhatIf", cost: 350, desc: "Never deletes without looking first." },
  { id: "title-sudo",     kind: "title", name: "Title: Runs As Administrator", cost: 800, desc: "Elevated in every sense." },
  { id: "chest",      kind: "chest", name: "Treasure chest", cost: 60,  desc: "3 random command cards." },
  { id: "chest-epic", kind: "chest", name: "Epic chest",     cost: 250, desc: "3 cards, one guaranteed Epic or better." }
];
window.SKINS = { moon: "Moonlit (default)", ember: "Emberforge", frost: "Frostpeak", grove: "Verdant Grove", royal: "Royal Court" };

/* Daily quest pool. key = counter name tracked by the app. "cotd" is always offered. */
window.DAILY_POOL = [
  { id: "cotd",  key: "cotd",  n: 1, label: "Read the Command of the Day" },
  { id: "study5", key: "study", n: 5, label: "Study 5 commands in the Codex" },
  { id: "arena5", key: "arena", n: 5, label: "Land 5 correct answers in the Arena" },
  { id: "lab",   key: "lab",   n: 1, label: "Brew a 3-stage pipeline at the Alchemy table" },
  { id: "copy3", key: "copy",  n: 3, label: "Forge 3 commands in the builder" },
  { id: "quiz",  key: "quiz",  n: 1, label: "Pass a level quiz or defeat a boss" },
  { id: "chest", key: "chest", n: 1, label: "Open a treasure chest" },
  { id: "alias3", key: "alias", n: 3, label: "Look up 3 commands from the Alias wall" },
  { id: "win3",  key: "win",   n: 3, label: "Scout 3 Windows-module commands" }
];

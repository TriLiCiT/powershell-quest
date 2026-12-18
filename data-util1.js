/* PowerShell 7 Guide — Microsoft.PowerShell.Utility (part 1: objects, formatting, output, streams, data conversion) */

/* ================= OBJECT SHAPING ================= */
c("Select-Object","Utility",1,"Picks properties, creates calculated properties, or selects first/last/unique/skip objects.",{
d:"Two jobs: (1) choose WHICH objects (-First, -Last, -Skip, -Index, -Unique) and (2) choose WHICH properties (-Property, -ExcludeProperty, -ExpandProperty). Calculated properties use a hashtable: @{Name='Label'; Expression={ script }}. Note: Select-Object creates new PSCustomObjects — the original type and methods are gone.",
a:"select",
p:[["Property","object[]","0","Properties to keep, wildcards, or calculated hashtables @{n='Name';e={...}}."],
["ExcludeProperty","string[]","","Properties to drop (works with -Property *)."],
["ExpandProperty","string","","Output the VALUE of one property (unwrap) instead of an object holding it."],
["First","int","","Keep the first N objects (stops the upstream pipeline early!)."],
["Last","int","","Keep the last N objects."],
["Skip","int","","Skip the first N objects."],
["SkipLast","int","","Skip the last N objects."],
["Index","int[]","","Select objects by position (0-based)."],
["SkipIndex","int[]","","7.0+: everything except these positions."],
["Unique","sw","","Drop duplicates (case-sensitive)."],
["CaseInsensitive","sw","","7.4+: make -Unique case-insensitive."],
["Wait","sw","","Turn off the -First optimization (let upstream finish)."],
["InputObject","psobject","V",""]],
e:[["Get-Process | Select-Object Name, Id, CPU","Keep three properties."],
["Get-ChildItem | Select-Object Name, @{Name='KB';Expression={[math]::Round($_.Length/1KB,1)}}","Calculated property."],
["Get-Service | Select-Object -ExpandProperty Name","Plain strings instead of objects with a Name property."],
["Get-Process | Sort-Object CPU -Descending | Select-Object -First 3","Top 3."],
["Get-ChildItem | Select-Object * -ExcludeProperty PS*","Everything except PowerShell's PS* note properties."],
["1,2,2,3,3,3 | Select-Object -Unique","1 2 3"],
["Get-Content big.log | Select-Object -Skip 100 -First 20","Lines 101–120."]],
t:["'Select-Object Name' gives objects; '-ExpandProperty Name' gives strings — the #1 beginner confusion.","Use Select-Object * to reveal properties that the default view hides."],
r:"Where-Object Sort-Object Format-Table Get-Member"});

c("Sort-Object","Utility",1,"Sorts objects by one or more properties (or expressions).",{
a:"sort (Windows only)",
p:[["Property","object[]","0","Property names or hashtables @{Expression='X'; Descending=$true}. Default: object's default sort property."],
["Descending","sw","","Largest/latest first."],["Unique","sw","","Remove duplicates after sorting."],["CaseSensitive","sw","",""],
["Culture","string","","Culture for string comparison."],["Stable","sw","","7.0+: keep original order for equal items."],
["Top","int","","7.0+: return only the first N after sorting (efficient)."],["Bottom","int","","7.0+: return only the last N."],["InputObject","psobject","V",""]],
e:[["Get-Process | Sort-Object WS -Descending","Memory, largest first."],
["Get-ChildItem | Sort-Object Extension, Name","Multi-key sort."],
["Get-Service | Sort-Object @{e='Status';Descending=$true}, @{e='Name';Descending=$false}","Mixed directions per key."],
["Get-Process | Sort-Object CPU -Top 5","Top 5 without Select-Object (7.0+)."],
["'10','9','100' | Sort-Object { [int]$_ }","Numeric sort of strings via script block."]],
r:"Select-Object Group-Object"});

c("Group-Object","Utility",2,"Groups objects that share a property value; outputs Count, Name, Group.",{
a:"group",
p:[["Property","object[]","0","Property names or script blocks to group by."],["NoElement","sw","","Omit the Group member — just counts."],["AsHashTable","sw","","Return a hashtable keyed by group value."],["AsString","sw","","With -AsHashTable: convert keys to strings."],["CaseSensitive","sw","",""],["Culture","string","",""],["InputObject","psobject","V",""]],
e:[["Get-Service | Group-Object Status","How many running vs stopped."],
["Get-ChildItem -Recurse -File | Group-Object Extension -NoElement | Sort-Object Count -Descending","File types by count."],
["$byExt = Get-ChildItem -File | Group-Object Extension -AsHashTable -AsString; $byExt['.ps1']","Instant lookup table."],
["Get-Process | Group-Object { $_.WS -gt 100MB }","Group by a computed condition (True/False)."]],
r:"Sort-Object Measure-Object"});

c("Measure-Object","Utility",1,"Calculates count, sum, average, min, max, std. deviation of numeric properties — or counts lines/words/chars of text.",{
a:"measure",
p:[["Property","PSPropertyExpression[]","0","Property (or script block, 7.0+) to measure."],["Sum","sw","",""],["Average","sw","",""],["Maximum","sw","",""],["Minimum","sw","",""],["StandardDeviation","sw","","7.0+"],["AllStats","sw","","7.0+: all of the above."],["Line","sw","","Text: count lines."],["Word","sw","","Text: count words."],["Character","sw","","Text: count characters."],["IgnoreWhiteSpace","sw","",""],["InputObject","psobject","V",""]],
e:[["Get-ChildItem -File -Recurse | Measure-Object Length -Sum -Average","Folder size and average file size."],
["Get-Process | Measure-Object CPU -AllStats","Full stats on CPU time."],
["Get-Content .\\essay.txt | Measure-Object -Line -Word -Character","wc for PowerShell."],
["(Get-ChildItem).Count","Quick count without Measure-Object."]],
r:"Group-Object Measure-Command"});

c("Compare-Object","Utility",2,"Compares two sets of objects and shows differences with side indicators (<= only in reference, => only in difference).",{
a:"compare · diff (Windows)",
p:[["ReferenceObject","psobject[]","0M","The 'before' set."],["DifferenceObject","psobject[]","1MV","The 'after' set."],["Property","object[]","","Compare these properties instead of whole objects."],["IncludeEqual","sw","","Also show matches (==)."],["ExcludeDifferent","sw","","Only show matches."],["PassThru","sw","","Output original objects with a SideIndicator note property."],["CaseSensitive","sw","",""],["SyncWindow","int","","How far to look for matches in unsorted lists."],["Culture","string","",""]],
e:[["Compare-Object (Get-Content old.txt) (Get-Content new.txt)","Line diff of two files."],
["$before = Get-Process; <# ... #> Compare-Object $before (Get-Process) -Property Name","What processes started/stopped."],
["Compare-Object $listA $listB -IncludeEqual -ExcludeDifferent","Intersection of two lists."]],
r:"Get-FileHash Group-Object"});

c("Tee-Object","Utility",2,"Saves pipeline output to a file or variable AND passes it along — like a T-junction.",{
a:"tee",
p:[["FilePath","string","0M","File to write."],["LiteralPath","string","M",""],["Variable","string","M","Variable name (no $) to store output in."],["Append","sw","",""],["Encoding","Encoding","","7.2+"],["InputObject","psobject","V",""]],
e:[["Get-Process | Tee-Object -FilePath procs.txt | Sort-Object CPU -Desc | Select -First 5","Save everything, display top 5."],
["Get-Service | Tee-Object -Variable svc | Where Status -eq Stopped","Keep all services in $svc."]],
r:"Out-File -OutVariable"});

c("Get-Member","Utility",1,"Shows the type, properties, methods and events of objects — the X-ray of PowerShell.",{
d:"Whenever you wonder 'what can I do with this?', pipe it to Get-Member. It lists the .NET type name (great for searching docs), every property (and whether it's settable), every method with its overloads, plus PowerShell-added members (NoteProperty, ScriptProperty, AliasProperty).",
a:"gm",
p:[["Name","string[]","0","Only members with these names."],["MemberType","PSMemberTypes","","Property, Method, NoteProperty, ScriptProperty, AliasProperty, Event, All..."],["View","PSMemberViewTypes","","Extended, Adapted, Base, All."],["Static","sw","","Static members of the type (e.g. [datetime] | gm -Static)."],["Force","sw","","Include hidden intrinsic members (psbase, psobject...)."],["InputObject","psobject","V",""]],
e:[["Get-Process | Get-Member","Every property/method of a Process."],
["Get-Item .\\file.txt | Get-Member -MemberType Property","Just properties."],
["[string] | Get-Member -Static","String's static methods ([string]::Join, IsNullOrEmpty...)."],
["Get-Member -InputObject @(1,2,3)","The array itself (piping would show Int32 members)."],
["'hello' | gm -Name *Upper*","Find ToUpper / ToUpperInvariant."]],
t:["Piping a collection shows each distinct element type, not the collection type — use -InputObject for the collection."],
r:"Get-Command Get-Help Select-Object"});

c("Add-Member","Utility",3,"Adds custom properties and methods to an existing object instance.",{
p:[["InputObject","psobject","MV",""],["MemberType","PSMemberTypes","0M","NoteProperty, ScriptProperty, ScriptMethod, AliasProperty, CodeProperty..."],["Name","string","1M",""],["Value","object","2","Value or script block."],["SecondValue","object","3","Setter script block for ScriptProperty."],["NotePropertyName","string","0M","Shortcut: just a NoteProperty name."],["NotePropertyValue","object","1M",""],["NotePropertyMembers","IDictionary","0M","Add many NoteProperties from a hashtable."],["TypeName","string","","Add a type name to PSTypeNames (for custom formatting)."],["Force","sw","","Overwrite existing member."],["PassThru","sw","","Output the object (needed for non-PSObject inputs)."]],
e:[["$o = [pscustomobject]@{First='Ada';Last='Lovelace'}; $o | Add-Member -MemberType ScriptProperty -Name Full -Value { \"$($this.First) $($this.Last)\" }","Computed property using $this."],
["Get-ChildItem | Add-Member -NotePropertyName Owner -NotePropertyValue 'me' -PassThru","Tag objects."],
["$o | Add-Member -NotePropertyMembers @{Age=36; Born=1815}","Bulk add."]],
r:"New-Object Select-Object Update-TypeData"});

c("New-Object","Utility",2,"Creates an instance of a .NET or COM object.",{
p:[["TypeName","string","0M",".NET type name."],["ArgumentList","object[]","1","Constructor arguments."],["Property","IDictionary","","Set properties after construction."],["ComObject","string","0M","Windows: COM ProgID, e.g. WScript.Shell, Excel.Application."],["Strict","sw","","Error if a COM object uses an interop assembly."]],
e:[["New-Object System.Net.WebClient","Classic syntax."],["[System.Collections.Generic.List[string]]::new()","Modern, faster alternative: ::new()."],["$sh = New-Object -ComObject WScript.Shell; $sh.Popup('Hi')","COM automation."],["[pscustomobject]@{Name='x';Size=1}","Preferred way to make simple data objects."]],
r:"Add-Type Add-Member"});

c("Get-Unique","Utility",2,"Returns unique items from a SORTED list (adjacent duplicates removed).",{
a:"gu",p:[["InputObject","psobject","V",""],["AsString","sw","","Compare as strings."],["OnType","sw","","Unique by type."],["CaseInsensitive","sw","","7.4+"]],
e:[["Get-Content names.txt | Sort-Object | Get-Unique","Must sort first!"],["Get-ChildItem | Get-Unique -OnType","One object per distinct type."]],
t:["Sort-Object -Unique does both steps in one."],r:"Sort-Object Select-Object"});
c("Update-List","Utility",4,"Adds or removes items in a property value that holds a collection.",{p:[["Property","string","0",""],["Add","object[]","",""],["Remove","object[]","",""],["Replace","object[]","M",""],["InputObject","psobject","V",""]],e:[["$obj | Update-List -Property Tags -Add 'new' -Remove 'old'","Edit a multi-valued property (used by some AD/Exchange cmdlets)."]],r:"Add-Member"});

/* ================= FORMATTING ================= */
c("Format-Table","Utility",1,"Displays objects as a table with selected columns.",{
d:"Format-* cmdlets produce formatting instructions, not data. Use them LAST in a pipeline, only for display. Never pipe Format-Table into Export-Csv or Where-Object.",
a:"ft",
p:[["Property","object[]","0","Columns: names, wildcards, or hashtables @{Label='X';Expression={...};Width=10;Alignment='Right';FormatString='N2'}."],
["AutoSize","sw","","Size columns to content (waits for all objects)."],["Wrap","sw","","Wrap long text instead of truncating with …"],["GroupBy","object","","Separate tables per value of a property."],["HideTableHeaders","sw","",""],["RepeatHeader","sw","","Repeat header each screen page."],["View","string","","Use a named view from format files."],["DisplayError","sw","",""],["ShowError","sw","",""],["Expand","string","","CoreOnly, EnumOnly, Both — how to show collections."],["Force","sw","",""],["InputObject","psobject","V",""]],
e:[["Get-Process | Format-Table Name, Id, CPU -AutoSize","Tight table."],
["Get-Service | Sort Status | Format-Table -GroupBy Status Name, DisplayName","Grouped tables."],
["Get-ChildItem | ft Name, @{L='Size(KB)';E={$_.Length/1KB};FormatString='N1';Align='Right'}","Formatted numeric column."],
["Get-Process | Format-Table -Wrap -Property Name, Path","Wrap long paths."]],
t:["'Filter left, format right.'","For copy-paste-friendly output use | Out-String -Width 300 or ConvertTo-Csv."],
r:"Format-List Format-Wide Select-Object $PSStyle"});
c("Format-List","Utility",1,"Displays each object as a list of 'Property : Value' lines — great for seeing many properties.",{
a:"fl",p:[["Property","object[]","0","Properties to show; * for all."],["GroupBy","object","",""],["View","string","",""],["Expand","string","",""],["Force","sw","",""],["DisplayError","sw","",""],["ShowError","sw","",""],["InputObject","psobject","V",""]],
e:[["Get-Process pwsh | Format-List *","Every property with values."],["Get-Service WinRM | fl Name, Status, StartType, DependentServices","Chosen properties."],["$Error[0] | Format-List * -Force","Full error details (or use Get-Error)."]],
r:"Format-Table Get-Member"});
c("Format-Wide","Utility",2,"Displays one property of each object in multiple columns.",{a:"fw",p:[["Property","object","0",""],["Column","int","","Number of columns."],["AutoSize","sw","","As many columns as fit."],["GroupBy","object","",""],["View","string","",""],["Force","sw","",""],["InputObject","psobject","V",""]],e:[["Get-ChildItem | Format-Wide -Column 4","Compact listing (like ls)."],["Get-Command -Verb Get | fw Name -AutoSize","Lots of names at a glance."]],r:"Format-Table"});
c("Format-Custom","Utility",4,"Displays objects using a custom view showing nested structure.",{a:"fc",p:[["Property","object[]","0",""],["Depth","int","","How deep to expand nested objects."],["View","string","",""],["Expand","string","",""],["Force","sw","",""],["InputObject","psobject","V",""]],e:[["Get-Date | Format-Custom","Shows the object as a nested class structure."],["$obj | Format-Custom -Depth 3","Inspect nested properties."]],r:"Format-List ConvertTo-Json"});
c("Format-Hex","Utility",3,"Shows file or input data as hexadecimal bytes with an ASCII column.",{a:"fhx",p:[["Path","string[]","0M",""],["LiteralPath","string[]","M",""],["InputObject","psobject","MV",""],["Encoding","Encoding","",""],["Count","long","","7.0+: bytes to show."],["Offset","long","","7.0+: start offset."],["Raw","sw","",""]],e:[["Format-Hex .\\file.bin -Count 64","First 64 bytes."],["'Hi😀' | Format-Hex -Encoding utf8","See UTF-8 bytes of a string."]],r:"Get-Content -AsByteStream"});
c("Get-FormatData","Utility",4,"Gets formatting views defined for types.",{p:[["TypeName","string[]","0",""],["PowerShellVersion","Version","",""]],e:[["Get-FormatData System.Diagnostics.Process | Export-FormatData -Path proc.ps1xml","Copy the default view to customize it."]],r:"Export-FormatData Update-FormatData"});
c("Export-FormatData","Utility",4,"Saves formatting data to a .format.ps1xml file.",{p:[["InputObject","ExtendedTypeDefinition[]","MV",""],["Path","string","M",""],["LiteralPath","string","",""],["Force","sw","",""],["NoClobber","sw","",""],["IncludeScriptBlock","sw","",""]],e:[["Get-FormatData System.IO.FileInfo | Export-FormatData -Path file.format.ps1xml -IncludeScriptBlock","Export a view."]],r:"Get-FormatData"});
c("Update-FormatData","Utility",4,"Loads .format.ps1xml files into the session.",{p:[["AppendPath","string[]","0V",""],["PrependPath","string[]","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Update-FormatData -PrependPath .\\MyViews.format.ps1xml","Your view wins over built-ins."]],r:"Get-FormatData"});

/* ================= OUTPUT ================= */
c("Out-File","Utility",1,"Sends output (as it would display on screen) to a file.",{
p:[["FilePath","string","0M","Target file (alias Path)."],["LiteralPath","string","M",""],["Encoding","Encoding","","Default utf8NoBOM."],["Append","sw","",""],["NoClobber","sw","","Don't overwrite an existing file."],["Width","int","","Line width for formatted output."],["NoNewline","sw","",""],["Force","sw","",""],["InputObject","psobject","V",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Get-Process | Out-File procs.txt","Save the table view as text."],["Get-Service | Format-Table -AutoSize | Out-File -Width 300 services.txt","Wide output without truncation."],["'line' | Out-File log.txt -Append","Append."],["Get-Process > procs.txt","The > redirection operator does the same thing."]],
t:["Out-File saves formatted text — for structured data use Export-Csv, ConvertTo-Json, or Export-Clixml."],
r:"Set-Content Add-Content Tee-Object about_Redirection"});
c("Out-String","Utility",2,"Converts objects into the string you'd see on screen.",{a:"oss (function)",p:[["Width","int","",""],["Stream","sw","","One string per line instead of one big string."],["NoNewline","sw","","7.0+"],["InputObject","psobject","V",""]],e:[["$text = Get-Process | Out-String","Capture formatted output as text."],["Get-Service | Out-String -Stream | Select-String Running","grep the formatted output."]],r:"Out-File Format-Table"});
c("Out-GridView","Utility",2,"Shows output in an interactive, sortable, filterable grid window — and can return selected rows (Windows).",{
a:"ogv",p:[["InputObject","psobject","V",""],["Title","string","",""],["PassThru","sw","","Return the rows you select (multi-select)."],["OutputMode","OutputModeOption","","None, Single, Multiple."],["Wait","sw","","Block until the window closes."]],
e:[["Get-Process | Out-GridView","Explore visually."],["Get-Service | Out-GridView -PassThru -Title 'Pick services to restart' | Restart-Service -WhatIf","A quick GUI picker!"]],
t:["In PS7 it lives in the Microsoft.PowerShell.GraphicalTools module (Install-PSResource Microsoft.PowerShell.ConsoleGuiTools gives a cross-platform Out-ConsoleGridView)."],
r:"Format-Table Show-Command"});
c("Out-Printer","Utility",3,"Sends output to a printer (Windows).",{a:"lp",p:[["Name","string","0","Printer name; default printer if omitted."],["InputObject","psobject","V",""]],e:[["Get-Content report.txt | Out-Printer","Print text."],["Get-Process | Out-Printer -Name 'Microsoft Print to PDF'","Print to PDF."]],r:"Out-File"});

/* ================= STREAMS ================= */
c("Write-Output","Utility",1,"Sends objects down the success pipeline (stream 1) — what functions return.",{
a:"echo · write",p:[["InputObject","psobject[]","0MV",""],["NoEnumerate","sw","","Send a collection as ONE object instead of unrolling it."]],
e:[["Write-Output 'done'","Same as just writing 'done'."],["function Get-Pair { Write-Output -NoEnumerate @(1,2) }","Return an array as a single object."]],
t:["Any uncaptured value in a function is output — you rarely need Write-Output explicitly."],r:"Write-Host Out-Host about_Output_Streams"});
c("Write-Host","Utility",1,"Writes colored text directly to the console (Information stream, 6) — for user-facing display, not data.",{
p:[["Object","object","0V","What to print."],["ForegroundColor","ConsoleColor","","Black, DarkBlue, DarkGreen, DarkCyan, DarkRed, DarkMagenta, DarkYellow, Gray, DarkGray, Blue, Green, Cyan, Red, Magenta, Yellow, White."],["BackgroundColor","ConsoleColor","",""],["NoNewline","sw","",""],["Separator","object","","Separator between multiple objects."]],
e:[["Write-Host 'Deploy OK' -ForegroundColor Green","Colored status line."],["Write-Host 'Working...' -NoNewline; Start-Sleep 1; Write-Host ' done'","Same line."],["Write-Host \"$($PSStyle.Bold)Bold$($PSStyle.Reset) and $($PSStyle.Foreground.BrightMagenta)pink$($PSStyle.Reset)\"","ANSI styling with $PSStyle (7.2+)."]],
t:["Since PS5 it writes to the Information stream, so 6>$null or -InformationAction can silence it."],
r:"Write-Output Write-Information $PSStyle"});
c("Write-Verbose","Utility",2,"Writes detailed diagnostic messages (stream 4), shown only with -Verbose or $VerbosePreference='Continue'.",{p:[["Message","string","0MV",""]],e:[["function Test { [CmdletBinding()] param() Write-Verbose 'Connecting...' }; Test -Verbose","Advanced functions get -Verbose for free."]],r:"Write-Debug Write-Information $VerbosePreference"});
c("Write-Debug","Utility",3,"Writes debug messages (stream 5), shown with -Debug or $DebugPreference.",{p:[["Message","string","0MV",""]],e:[["Write-Debug \"x = $x\"; ","In 7.x, -Debug no longer prompts; it just shows messages (Continue)."]],r:"Write-Verbose Set-PSBreakpoint"});
c("Write-Warning","Utility",1,"Writes a yellow WARNING: message (stream 3).",{p:[["Message","string","0MV",""]],e:[["Write-Warning 'Disk is 90% full'","Visible by default."],["Do-Thing -WarningAction SilentlyContinue -WarningVariable w","Silence but capture warnings in $w."]],r:"Write-Error $WarningPreference"});
c("Write-Error","Utility",2,"Writes a non-terminating error record (stream 2).",{
p:[["Message","string","0M",""],["Exception","Exception","M",""],["ErrorRecord","ErrorRecord","M",""],["Category","ErrorCategory","","NotSpecified, ObjectNotFound, InvalidArgument, PermissionDenied, ResourceUnavailable..."],["ErrorId","string","",""],["TargetObject","object","",""],["RecommendedAction","string","",""],["CategoryActivity","string","",""],["CategoryReason","string","",""],["CategoryTargetName","string","",""],["CategoryTargetType","string","",""]],
e:[["Write-Error 'File not found' -Category ObjectNotFound -TargetObject $path","Structured error."],["Write-Error 'fatal' -ErrorAction Stop","Make it terminating (catchable)."],["throw 'fatal'","The keyword for terminating errors."]],
r:"Get-Error about_Try_Catch_Finally about_Throw"});
c("Write-Information","Utility",3,"Writes structured messages to the Information stream (6) with tags.",{p:[["MessageData","object","0M",""],["Tags","string[]","1",""]],e:[["Write-Information 'Step 1 complete' -InformationAction Continue","Show it."],["Do-Thing -InformationVariable info; $info | Where Tags -contains 'Timing'","Capture and filter by tag."]],r:"Write-Host $InformationPreference"});
c("Write-Progress","Utility",2,"Displays a progress bar.",{
p:[["Activity","string","0","Title line (required unless -Completed)."],["Status","string","1",""],["Id","int","2","Bar id (for multiple bars)."],["PercentComplete","int","","0-100."],["SecondsRemaining","int","",""],["CurrentOperation","string","",""],["ParentId","int","","Nest under another bar."],["Completed","sw","","Remove the bar."],["SourceId","int","",""]],
e:[["$files = gci -File; $i=0; foreach ($f in $files) { $i++; Write-Progress -Activity 'Hashing' -Status $f.Name -PercentComplete ($i/$files.Count*100); $null = Get-FileHash $f }; Write-Progress -Activity 'Hashing' -Completed","Classic loop progress."]],
t:["7.2+ shows a compact single-line bar; set $PSStyle.Progress.View = 'Classic' for the old style.","-ProgressAction SilentlyContinue (7.4+) hides progress per command — big speedups for Invoke-WebRequest in 5.1-style scripts."],
r:"$ProgressPreference"});
c("Read-Host","Utility",1,"Reads a line of input from the user (optionally masked).",{p:[["Prompt","object","0",""],["AsSecureString","sw","","Mask input and return SecureString."],["MaskInput","sw","","7.1+: mask input but return a plain string."]],e:[["$name = Read-Host 'Your name'","Prompt."],["$pw = Read-Host 'Password' -AsSecureString","Hidden input."]],r:"Get-Credential"});

/* ================= CONVERSION: CSV / JSON / XML / HTML / CLIXML ================= */
c("Export-Csv","Utility",1,"Converts objects to CSV rows and saves them to a file.",{
d:"Each object becomes a row; property names become the header. PowerShell 7 no longer writes the #TYPE header by default (no need for -NoTypeInformation) and supports -UseQuoteFields / -QuoteFields to control quoting.",
a:"epcsv",
p:[["Path","string","0M",""],["LiteralPath","string","M",""],["InputObject","psobject","MV",""],["Delimiter","char","1","Field separator, e.g. ';' or \"`t\"."],["UseCulture","sw","","Use the culture's list separator."],["Append","sw","",""],["Force","sw","",""],["NoClobber","sw","",""],["Encoding","Encoding","",""],["IncludeTypeInformation","sw","","Add #TYPE line (opposite of old default)."],["NoTypeInformation","sw","","Legacy; default in 7."],["QuoteFields","string[]","","7.0+: only quote these columns."],["UseQuotes","QuoteKind","","7.0+: Always, AsNeeded, Never."],["NoHeader","sw","","7.4+: omit header row."],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Get-Process | Select Name, Id, CPU | Export-Csv procs.csv","Spreadsheet-ready export."],["Get-Service | Export-Csv svc.csv -Delimiter ';' -UseQuotes AsNeeded","Euro-style delimiter, minimal quoting."],["$rows | Export-Csv report.csv -Append","Add rows to an existing CSV (columns must match)."]],
t:["Select-Object first — otherwise you get every property, and nested objects become type names."],
r:"Import-Csv ConvertTo-Csv"});
c("Import-Csv","Utility",1,"Reads a CSV file into objects (one per row, properties = columns).",{
a:"ipcsv",
p:[["Path","string[]","0V",""],["LiteralPath","string[]","",""],["Delimiter","char","1",""],["UseCulture","sw","",""],["Header","string[]","","Supply column names (file has no header)."],["Encoding","Encoding","",""]],
e:[["$users = Import-Csv users.csv; $users[0].Email","Row objects."],["Import-Csv users.csv | Where-Object Department -eq 'IT' | ForEach-Object { New-LocalUser $_.Name -NoPassword }","Bulk automation from a spreadsheet."],["Import-Csv data.tsv -Delimiter \"`t\"","Tab-separated."],["Import-Csv nums.csv | Measure-Object Amount -Sum","All values are strings, but Measure casts numbers."]],
t:["Every value is a STRING — cast when comparing numbers: [int]$_.Age -gt 30."],
r:"Export-Csv ConvertFrom-Csv"});
c("ConvertTo-Csv","Utility",2,"Converts objects to CSV strings in memory (no file).",{p:[["InputObject","psobject","0MV",""],["Delimiter","char","1",""],["UseCulture","sw","",""],["IncludeTypeInformation","sw","",""],["NoTypeInformation","sw","",""],["QuoteFields","string[]","",""],["UseQuotes","QuoteKind","",""],["NoHeader","sw","",""]],e:[["Get-Process | Select -First 3 Name, Id | ConvertTo-Csv | Set-Clipboard","Copy as CSV to paste in Excel."]],r:"ConvertFrom-Csv Export-Csv"});
c("ConvertFrom-Csv","Utility",2,"Converts CSV text (strings) into objects.",{p:[["InputObject","psobject[]","0MV",""],["Delimiter","char","1",""],["UseCulture","sw","",""],["Header","string[]","",""]],e:[["@'\nname,age\nAda,36\n'@ | ConvertFrom-Csv","Inline CSV."],["(Invoke-WebRequest $url).Content | ConvertFrom-Csv","CSV from the web."]],r:"ConvertTo-Csv Import-Csv"});
c("ConvertTo-Json","Utility",1,"Converts objects to a JSON string.",{
p:[["InputObject","object","0MV",""],["Depth","int","","Nesting levels to serialize (default 2! raise it — max 100). Deeper data is ToString()'d with a warning."],["Compress","sw","","No whitespace — one line."],["AsArray","sw","","7.0+: always output a JSON array."],["EnumsAsStrings","sw","","7.0+: enum names instead of numbers."],["EscapeHandling","StringEscapeHandling","","7.0+: Default, EscapeNonAscii, EscapeHtml."]],
e:[["Get-Process pwsh | Select Name, Id, WS | ConvertTo-Json","Pretty JSON."],["@{name='app';ports=@(80,443);env=@{prod=$true}} | ConvertTo-Json -Depth 5 -Compress","Nested hashtable → compact JSON."],["$cfg | ConvertTo-Json -Depth 10 | Set-Content config.json","Save settings."]],
t:["Default -Depth 2 silently flattens deep objects — the most common JSON bug. Always set -Depth for nested data."],
r:"ConvertFrom-Json Test-Json Invoke-RestMethod"});
c("ConvertFrom-Json","Utility",1,"Parses a JSON string into PSCustomObjects (or hashtables).",{
p:[["InputObject","string","0MV",""],["AsHashtable","sw","","7.0+: return (ordered) hashtables — handles duplicate-case keys and is faster."],["Depth","int","","Max nesting (default 1024)."],["NoEnumerate","sw","","7.0+: don't unroll a top-level array."],["DateKind","JsonDateKind","","7.5+: Default, Local, Utc, Offset, String — how date strings are converted."]],
e:[["$cfg = Get-Content appsettings.json -Raw | ConvertFrom-Json; $cfg.Logging.LogLevel.Default","Read a config file."],["'{\"a\":1,\"A\":2}' | ConvertFrom-Json -AsHashtable","Case-sensitive keys via hashtable."],["(Invoke-WebRequest https://api.github.com/repos/PowerShell/PowerShell).Content | ConvertFrom-Json | Select stargazers_count","Parse an API response (Invoke-RestMethod does this automatically)."]],
r:"ConvertTo-Json Test-Json"});
c("Test-Json","Utility",3,"Tests whether a string is valid JSON, optionally against a JSON schema.",{p:[["Json","string","0MV",""],["Path","string","M","7.4+: read JSON from a file."],["LiteralPath","string","M",""],["Schema","string","1","JSON schema text."],["SchemaFile","string","1","Path to a schema file."],["Options","string[]","","7.4+: IgnoreComments, AllowTrailingCommas."]],e:[["Test-Json -Path .\\config.json","Valid JSON?"],["Get-Content order.json -Raw | Test-Json -SchemaFile order.schema.json","Schema validation."]],r:"ConvertFrom-Json"});
c("ConvertTo-Html","Utility",2,"Converts objects into an HTML table or list page.",{p:[["InputObject","psobject","V",""],["Property","object[]","0",""],["As","string","","Table or List."],["Title","string","",""],["Head","string[]","","HTML for <head> (CSS!)."],["Body","string[]","",""],["PreContent","string[]","",""],["PostContent","string[]","",""],["CssUri","Uri","",""],["Fragment","sw","","Only the <table> — combine several into one page."],["Charset","string","",""],["Meta","hashtable","",""],["Transitional","sw","",""]],
e:[["Get-Service | Select Name, Status | ConvertTo-Html -Title 'Services' -Head '<style>td{padding:4px}</style>' | Out-File svc.html; ii svc.html","Instant HTML report."],["$a = Get-Process | Select -First 5 Name,CPU | ConvertTo-Html -Fragment -PreContent '<h2>Top</h2>'","Fragments for multi-section reports."]],r:"ConvertTo-Csv"});
c("ConvertTo-Xml","Utility",3,"Converts objects to an XML document.",{p:[["InputObject","psobject","0MV",""],["Depth","int","",""],["As","string","","Stream, String, or Document (XmlDocument)."],["NoTypeInformation","sw","",""]],e:[["(Get-Date | ConvertTo-Xml).OuterXml","XML string."]],r:"Select-Xml Export-Clixml"});
c("Select-Xml","Utility",3,"Finds text in XML strings or files using XPath queries.",{p:[["XPath","string","0M",""],["Path","string[]","1M",""],["LiteralPath","string[]","M",""],["Xml","XmlNode[]","1MV",""],["Content","string[]","M",""],["Namespace","hashtable","","Prefix → URI map for namespaced XML."]],
e:[["Select-Xml -Path web.config -XPath '//add[@key]' | % { $_.Node.key }","All appSettings keys."],["[xml]$x = Get-Content pom.xml; $x.project.version","Or cast to [xml] and use dot-notation."]],r:"ConvertTo-Xml"});
c("Export-Clixml","Utility",2,"Serializes objects to a CLIXML file that preserves types and nesting (round-trips with Import-Clixml).",{p:[["Path","string","0M",""],["LiteralPath","string","M",""],["InputObject","psobject","MV",""],["Depth","int","","Default 2."],["Encoding","Encoding","",""],["Force","sw","",""],["NoClobber","sw","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Get-Credential | Export-Clixml cred.xml","Save a credential — the password is DPAPI-encrypted, only you on this machine can decrypt (Windows)."],["Get-Process | Export-Clixml procs.xml","Snapshot rich objects."]],r:"Import-Clixml ConvertTo-CliXml"});
c("Import-Clixml","Utility",2,"Imports a CLIXML file back into (deserialized) objects.",{p:[["Path","string[]","0MV",""],["LiteralPath","string[]","M",""],["First","uint64","",""],["Skip","uint64","",""],["IncludeTotalCount","sw","",""]],e:[["$cred = Import-Clixml cred.xml; Invoke-Command srv1 -Credential $cred {...}","Reuse a stored credential."]],r:"Export-Clixml"});
c("ConvertTo-CliXml","Utility",3,"7.5+: Converts objects to a CLIXML string in memory.",{v:"7.5",p:[["InputObject","psobject","0MV",""],["Depth","int","",""]],e:[["$s = Get-Date | ConvertTo-CliXml","Serialize without a file."]],r:"ConvertFrom-CliXml Export-Clixml"});
c("ConvertFrom-CliXml","Utility",3,"7.5+: Converts a CLIXML string back into objects.",{v:"7.5",p:[["InputObject","string","0MV",""]],e:[["$s | ConvertFrom-CliXml","Round-trip."]],r:"ConvertTo-CliXml"});
c("ConvertFrom-StringData","Utility",3,"Converts 'key = value' lines (here-string) into a hashtable.",{p:[["StringData","string","0MV",""],["Delimiter","char","","7.0+: separator other than =."]],e:[["@'\nGreeting = Hello\nFarewell = Bye\n'@ | ConvertFrom-StringData","Localization-style tables."]],r:"Import-LocalizedData"});
c("ConvertFrom-SddlString","Utility",4,"Converts an SDDL security descriptor string into readable access rules.",{p:[["Sddl","string","0MVN",""],["Type","AccessRightTypeNames","","FileSystemRights, RegistryRights, ActiveDirectoryRights..."]],e:[["(Get-Acl C:\\Windows).Sddl | ConvertFrom-SddlString -Type FileSystemRights | Select -Expand DiscretionaryAcl","Decode an ACL."]],r:"Get-Acl"});
c("ConvertFrom-Markdown","Utility",3,"Converts Markdown into HTML or VT100-colored text for the console.",{p:[["Path","string[]","0MV",""],["LiteralPath","string[]","M",""],["InputObject","psobject","MV",""],["AsVT100EncodedString","sw","",""]],e:[["(ConvertFrom-Markdown README.md).Html | Out-File readme.html","Markdown → HTML."]],r:"Show-Markdown"});
c("Show-Markdown","Utility",2,"Renders Markdown in the console with colors (or opens it in a browser).",{p:[["Path","string[]","0MV",""],["LiteralPath","string[]","M",""],["InputObject","psobject","MV",""],["UseBrowser","sw","",""]],e:[["Show-Markdown .\\README.md","Pretty README in your terminal."]],r:"ConvertFrom-Markdown Set-MarkdownOption"});
c("Get-MarkdownOption","Utility",4,"Shows the colors used to render Markdown in the console.",{e:[["Get-MarkdownOption","Header1Color, CodeColor, LinkForegroundColor..."]],r:"Set-MarkdownOption"});
c("Set-MarkdownOption","Utility",4,"Changes the colors used to render Markdown in the console.",{p:[["Header1Color","string","","VT100 escape code."],["Header2Color","string","",""],["Code","string","",""],["LinkForegroundColor","string","",""],["Theme","string","","Dark or Light."],["PassThru","sw","",""]],e:[["Set-MarkdownOption -Theme Light","Light-background preset."]],r:"Show-Markdown"});

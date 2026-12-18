/* PowerShell 7 Guide — command data: Microsoft.PowerShell.Core, Host, ThreadJob
   Param tuple: [Name, Type, Flags, Description]
   Flags: M=mandatory, 0-9=position, V=pipeline by value, N=pipeline by property name, W=wildcards allowed
   Type "sw" = switch parameter.  Levels: 1 beginner · 2 intermediate · 3 advanced · 4 expert */
window.CMD = window.CMD || [];
window.c = function (name, mod, lvl, syn, o) { window.CMD.push(Object.assign({ name: name, mod: mod, lvl: lvl, syn: syn }, o || {})); };

/* ================= DISCOVERY ================= */
c("Get-Command","Core",1,"Finds every command PowerShell can run: cmdlets, functions, aliases, scripts, and native executables.",{
d:"The single most important discovery tool. It searches loaded modules, auto-loadable modules on $env:PSModulePath, and every folder on $env:PATH. Results are CommandInfo objects with Name, CommandType, Source (module), Version, Parameters and more — so you can pipe and filter them like any other data.",
a:"gcm",
p:[["Name","string[]","0VNW","Command name or wildcard pattern (e.g. *Service*). Searches all command types."],
["Verb","string[]","NW","Only commands whose verb matches (Get, Set, New...). Cmdlets/functions only."],
["Noun","string[]","NW","Only commands whose noun matches (Process, Item, NetAdapter...)."],
["Module","string[]","NW","Restrict to one or more modules, e.g. Microsoft.PowerShell.Utility."],
["CommandType","CommandTypes","N","Alias, Function, Filter, Cmdlet, ExternalScript, Application, Script, Configuration, All."],
["ParameterName","string[]","","Only commands that have a parameter with this name (e.g. ComputerName)."],
["ParameterType","PSTypeName[]","","Only commands that have a parameter of this type."],
["Syntax","sw","","Show the syntax of every parameter set instead of CommandInfo objects (alias definition for aliases)."],
["ShowCommandInfo","sw","","Output ShowCommandInfo objects (what Show-Command uses)."],
["All","sw","","Include every match, even commands hidden by others with the same name."],
["ListImported","sw","","Only commands from the current session — skips auto-load scanning (fast)."],
["TotalCount","int","","Return at most this many results."],
["FullyQualifiedModule","ModuleSpecification[]","","Module name + exact version spec, e.g. @{ModuleName='Pester';RequiredVersion='5.5.0'}."],
["UseFuzzyMatching","sw","","Fuzzy name search — finds 'Get-Proces' or 'gtprocss'. Results sorted by closeness."],
["FuzzyMinimumDistance","uint","","Max edit distance accepted with -UseFuzzyMatching (7.4+, default 5)."],
["UseAbbreviationExpansion","sw","","Treat input as abbreviation: 'i-psdf' finds Import-PowerShellDataFile."],
["ArgumentList","object[]","1","Arguments used to resolve dynamic parameters (e.g. a provider path)."]],
e:[["Get-Command *firewall*","Every command whose name contains 'firewall' — the classic 'what can I use?' search."],
["Get-Command -Verb Get -Noun *Net*","Every Get- command dealing with networking."],
["Get-Command -Module Microsoft.PowerShell.Management | Measure-Object","Count how many commands a module exports."],
["Get-Command Get-ChildItem -Syntax","Print all parameter sets — fastest way to see a cmdlet's arguments."],
["Get-Command -ParameterName ComputerName","Find every command that can target a remote machine via -ComputerName."],
["Get-Command git, python -CommandType Application | Select-Object Name, Source","Locate native executables on PATH (like 'which' / 'where.exe')."],
["(Get-Command Copy-Item).Parameters.Keys","List every parameter name, including common parameters."]],
t:["Pair with Get-Help and Get-Member — the 'holy trinity' of discovery.","Get-Command -UseFuzzyMatching is a lifesaver when you only half-remember a name.","An alias result shows its target in the Definition / ResolvedCommand properties."],
r:"Get-Help Get-Member Get-Module Get-Alias Show-Command"});

c("Get-Help","Core",1,"Displays documentation for cmdlets, functions, scripts, providers, and about_ concept topics.",{
d:"Reads comment-based help and XML (MAML) help files. In PowerShell 7 help is not shipped in the box — run Update-Help once (as admin for all users, or -Scope CurrentUser) to download full content. Without local help it shows auto-generated syntax only.",
a:"help (function, pages output) · man",
p:[["Name","string","0W","Command, function, script path, provider name or about_ topic. Wildcards list matching topics."],
["Full","sw","","Everything: description, every parameter with attributes, inputs/outputs, notes and all examples."],
["Detailed","sw","","Description, parameter descriptions and examples (no parameter attribute tables)."],
["Examples","sw","","Only the name, synopsis and all examples. The fastest way to learn by doing."],
["Parameter","string[]","W","Help for just the named parameter(s): description, type, required, position, pipeline, wildcards."],
["Online","sw","","Open the online version on learn.microsoft.com in your browser."],
["ShowWindow","sw","","Windows only: open help in a searchable, resizable window."],
["Category","string[]","","Alias, Cmdlet, Provider, General, FAQ, Glossary, HelpFile, ScriptCommand, Function, Filter, ExternalScript, All, DefaultHelp, DscResource, Class, Configuration."],
["Component","string[]","","Filter by component (e.g. Exchange)."],
["Functionality","string[]","","Filter by functionality text."],
["Role","string[]","","Filter by user role text."],
["Path","string","","Help for how a cmdlet behaves in a specific provider path (e.g. Cert:)."]],
e:[["Get-Help Get-Process -Examples","See only examples — copy, tweak, run."],
["Get-Help Copy-Item -Parameter Recurse","What does -Recurse accept, is it positional, can it come from the pipeline?"],
["Get-Help about_*","List every conceptual topic (about_Operators, about_Splatting, about_Pipelines...)."],
["Get-Help about_Comparison_Operators -ShowWindow","Read a concept topic in a window (Windows)."],
["help Invoke-RestMethod -Online","Open the latest online docs."],
["Update-Help -Scope CurrentUser -UICulture en-US","Download help without admin rights first."]],
t:["'help' is a function that pipes Get-Help through a pager — use it for long topics.","Write comment-based help (.SYNOPSIS, .PARAMETER, .EXAMPLE) in your own functions and Get-Help works on them too."],
r:"Update-Help Save-Help Get-Command about_Comment_Based_Help"});

c("Update-Help","Core",1,"Downloads and installs the newest help files for modules on your computer.",{
d:"PowerShell 7 ships without full help. Update-Help fetches help packages (CAB/ZIP) from each module's HelpInfoUri. By default it updates once per 24 hours per module unless you use -Force. Default scope in 7.x is CurrentUser for non-admin sessions.",
p:[["Module","string[]","0VNW","Modules to update. Default: all modules installed (and auto-loadable)."],
["UICulture","CultureInfo[]","2","Languages to download, e.g. en-US. Default: current UI culture."],
["SourcePath","string[]","1","Folder/UNC share with help previously saved via Save-Help (offline install)."],
["LiteralPath","string[]","N","SourcePath without wildcard interpretation."],
["Recurse","sw","","Search SourcePath recursively."],
["Force","sw","","Ignore the once-per-day limit and version checks; overwrite existing help."],
["Scope","UpdateHelpScope","","CurrentUser or AllUsers (AllUsers requires elevation)."],
["Credential","PSCredential","","Credentials for the SourcePath share."],
["UseDefaultCredentials","sw","","Use current user's credentials for the web request."],
["FullyQualifiedModule","ModuleSpecification[]","","Exact module name+version spec."]],
e:[["Update-Help -Scope CurrentUser -ErrorAction SilentlyContinue","Update everything for yourself, ignoring modules that have no online help."],
["Update-Help -Module Microsoft.PowerShell* -Force","Force-refresh help for the core modules."],
["Update-Help -SourcePath \\\\fileserver\\pshelp -Force","Install help on an offline machine from a share populated by Save-Help."]],
t:["Some modules have broken HelpInfoUri values — expect a few red errors; they're harmless."],
r:"Save-Help Get-Help"});

c("Save-Help","Core",3,"Downloads help files to a folder so you can install them on offline machines with Update-Help -SourcePath.",{
p:[["DestinationPath","string[]","0M","Folder (or share) that receives the help CAB/ZIP files."],
["LiteralDestinationPath","string[]","M","Destination without wildcard parsing."],
["Module","PSModuleInfo[]","1V","Modules whose help to save. Default: all."],
["UICulture","CultureInfo[]","2","Languages to save."],
["Credential","PSCredential","","Credentials for the destination share."],
["UseDefaultCredentials","sw","","Use your current credentials for the web download."],
["Force","sw","","Ignore the once-per-day limit."],
["FullyQualifiedModule","ModuleSpecification[]","","Exact module spec."],
["Scope","UpdateHelpScope","","Which installed modules to inspect: CurrentUser or AllUsers."]],
e:[["Save-Help -DestinationPath D:\\PSHelp -Module * -UICulture en-US","Mirror all help locally."],
["Update-Help -SourcePath D:\\PSHelp","Later, on an air-gapped box, install it."]],
r:"Update-Help Get-Help"});

c("Get-Module","Core",2,"Lists modules imported into the session, or installed modules available to import.",{
d:"Without parameters it shows only modules already loaded. Use -ListAvailable to scan every folder in $env:PSModulePath. Returns PSModuleInfo objects with ExportedCommands, Path, Version, ModuleBase and more.",
a:"gmo",
p:[["Name","string[]","0VW","Module name(s) or patterns."],
["ListAvailable","sw","","Show installed modules from $env:PSModulePath, not just imported ones."],
["All","sw","","Show every module including nested ones and every version (with -ListAvailable shows each file)."],
["Refresh","sw","","With -ListAvailable: rescan disk instead of using the cache."],
["PSEdition","string","","Only modules compatible with Desktop or Core edition."],
["SkipEditionCheck","sw","","Show modules even if CompatiblePSEditions excludes Core."],
["FullyQualifiedName","ModuleSpecification[]","V","Exact name+version spec."],
["PSSession","PSSession","","List modules in a remote session."],
["CimSession","CimSession","","List modules on a remote computer through CIM."],
["CimResourceUri","Uri","","Alternate CIM resource for module discovery."],
["CimNamespace","string","","Alternate CIM namespace."]],
e:[["Get-Module","What is loaded right now?"],
["Get-Module -ListAvailable | Sort-Object Name | Format-Table Name, Version, ModuleBase","Inventory of every installed module."],
["Get-Module -ListAvailable -Name Az.* | Group-Object Name | Where-Object Count -gt 1","Find modules with multiple versions installed."],
["(Get-Module PSReadLine).ExportedCommands.Keys","Commands a loaded module exports."]],
r:"Import-Module Remove-Module Install-PSResource Find-PSResource"});

c("Import-Module","Core",2,"Loads a module (and its commands, providers, variables) into the current session.",{
d:"Modules on $env:PSModulePath auto-load the first time you use one of their commands ($PSModuleAutoLoadingPreference). Import explicitly when you need a specific version, a module from a custom path, a prefix, or to force a reload during development.",
a:"ipmo",
p:[["Name","string[]","0VW","Module name, or path to .psd1/.psm1/.dll file or folder."],
["Force","sw","","Re-import even if already loaded — essential after editing your own module."],
["Prefix","string","","Add a prefix to imported nouns: -Prefix My turns Get-Thing into Get-MyThing."],
["Function","string[]","","Import only these functions."],
["Cmdlet","string[]","","Import only these cmdlets."],
["Variable","string[]","","Import only these variables."],
["Alias","string[]","","Import only these aliases."],
["PassThru","sw","","Output the PSModuleInfo object."],
["AsCustomObject","sw","","Return a custom object whose methods are the module's functions (script modules)."],
["MinimumVersion","Version","","Import only if version ≥ this."],
["MaximumVersion","string","","Import only if version ≤ this."],
["RequiredVersion","Version","","Import exactly this version."],
["ArgumentList","object[]","","Values passed to the module's param() block."],
["Global","sw","","Import into the global scope (important when importing inside another module or script)."],
["Scope","string","","Global or Local."],
["DisableNameChecking","sw","","Suppress the unapproved-verb warning."],
["NoClobber","sw","","Don't import commands that would hide existing commands with the same name."],
["SkipEditionCheck","sw","","Load even if the manifest doesn't list Core compatibility."],
["UseWindowsPowerShell","sw","","Windows only: load the module in a hidden Windows PowerShell 5.1 process via implicit remoting (compatibility layer)."],
["Assembly","Assembly[]","V","Import cmdlets from loaded assembly objects."],
["ModuleInfo","PSModuleInfo[]","V","Import from PSModuleInfo objects (e.g. from Get-Module -ListAvailable)."],
["PSSession","PSSession","","Import a module from a remote session (implicit remoting)."],
["CimSession","CimSession","","Import CIM-based modules from a remote computer."]],
e:[["Import-Module .\\MyTools\\MyTools.psd1 -Force -Verbose","Reload your module after editing it, and see what gets imported."],
["Import-Module Pester -MinimumVersion 5.0","Ensure a modern version is loaded."],
["Import-Module ActiveDirectory -UseWindowsPowerShell","Use a Windows-PowerShell-only module from PS7."],
["Import-Module Microsoft.PowerShell.Utility -Prefix Std -Function Get-Date","Import a renamed copy as Get-StdDate."]],
t:["Classes defined in a module are only visible to callers via 'using module', not Import-Module.","Get-Module after Import-Module confirms which version won."],
r:"Get-Module Remove-Module New-ModuleManifest Export-ModuleMember"});

c("Remove-Module","Core",2,"Unloads modules from the current session (does not uninstall them).",{
a:"rmo",
p:[["Name","string[]","0MW","Name(s) of loaded modules to remove."],
["ModuleInfo","PSModuleInfo[]","0MV","Module objects from Get-Module."],
["FullyQualifiedName","ModuleSpecification[]","MV","Exact name+version."],
["Force","sw","","Remove even read-only modules or ones others depend on."],
["WhatIf","sw","","Preview."],["Confirm","sw","","Prompt first."]],
e:[["Remove-Module MyTools; Import-Module MyTools","Classic dev reload loop (or just Import-Module -Force)."],
["Get-Module Az.* | Remove-Module","Unload every Az module."]],
t:["Compiled binary (.dll) modules can't truly unload — assemblies stay in the AppDomain until the process exits."],
r:"Import-Module Get-Module Uninstall-PSResource"});

c("New-Module","Core",4,"Creates a dynamic in-memory module from a script block — no file needed.",{
a:"nmo",
p:[["ScriptBlock","scriptblock","1M","Body of the module."],["Name","string","0","Module name."],
["Function","string[]","","Functions to export (default all)."],["Cmdlet","string[]","","Cmdlets to export."],
["ReturnResult","sw","","Run the script block and return its output instead of the module."],
["AsCustomObject","sw","","Return an object whose script methods are the module's functions."],
["ArgumentList","object[]","","Arguments for the script block's param()."]],
e:[["$m = New-Module -Name Greeter { function Hi($n){ \"Hi $n\" } } | Import-Module -PassThru","Build and import a throwaway module."],
["$calc = New-Module -AsCustomObject { function Add($a,$b){$a+$b} }; $calc.Add(2,3)","Module as an object with methods."]],
r:"Import-Module Export-ModuleMember"});

c("New-ModuleManifest","Core",3,"Creates a .psd1 module manifest describing a module's version, author, dependencies and exports.",{
d:"Every module you publish needs a manifest. Explicitly listing FunctionsToExport (never '*') makes auto-loading and command discovery fast.",
p:[["Path","string","0M","Output .psd1 path."],["RootModule","string","","The .psm1/.dll loaded when the module is imported."],
["ModuleVersion","Version","","Semantic version, e.g. 1.2.0."],["Guid","Guid","","Unique ID (auto-generated)."],
["Author","string","",""],["CompanyName","string","",""],["Copyright","string","",""],["Description","string","","Shown by Find-PSResource."],
["PowerShellVersion","Version","","Minimum PowerShell version, e.g. 7.2."],
["CompatiblePSEditions","string[]","","Desktop, Core."],
["RequiredModules","object[]","","Modules that must be loaded first (names or hashtables with ModuleVersion)."],
["RequiredAssemblies","string[]","","DLLs to load."],
["NestedModules","object[]","","Additional modules loaded into this module's scope."],
["FunctionsToExport","string[]","","Functions to export — list explicitly for fast auto-loading."],
["CmdletsToExport","string[]","",""],["VariablesToExport","string[]","",""],["AliasesToExport","string[]","",""],
["ScriptsToProcess","string[]","","Scripts run in the caller's scope before import."],
["TypesToProcess","string[]","","*.ps1xml type extension files."],["FormatsToProcess","string[]","","*.ps1xml format files."],
["FileList","string[]","",""],["Tags","string[]","","Gallery search tags."],["ProjectUri","Uri","",""],["LicenseUri","Uri","",""],["IconUri","Uri","",""],
["ReleaseNotes","string","",""],["Prerelease","string","","Prerelease label, e.g. beta1."],
["PassThru","sw","","Also output the manifest text."]],
e:[["New-ModuleManifest .\\MyTools\\MyTools.psd1 -RootModule MyTools.psm1 -ModuleVersion 1.0.0 -Author 'Me' -FunctionsToExport 'Get-Thing','Set-Thing' -PowerShellVersion 7.2","Minimal good manifest."],
["Test-ModuleManifest .\\MyTools\\MyTools.psd1","Validate it."]],
r:"Test-ModuleManifest Update-PSModuleManifest Publish-PSResource"});

c("Test-ModuleManifest","Core",3,"Validates a module manifest (.psd1) and returns the module info it describes.",{
p:[["Path","string","0MVN","Path to the .psd1."]],
e:[["Test-ModuleManifest .\\MyTools.psd1 | Select-Object Name, Version, ExportedFunctions","Check the manifest parses and exports what you expect."]],
r:"New-ModuleManifest"});

c("Export-ModuleMember","Core",3,"Inside a .psm1, declares which functions, cmdlets, variables and aliases the module exports.",{
p:[["Function","string[]","0VW","Functions to export."],["Cmdlet","string[]","NW",""],["Variable","string[]","NW",""],["Alias","string[]","NW",""]],
e:[["Export-ModuleMember -Function Get-Thing, Set-Thing -Alias gth","Put at the end of a .psm1; private helpers stay hidden."]],
t:["If a manifest exists, its *ToExport keys further filter what is exported."],
r:"New-ModuleManifest Import-Module"});

/* ================= PIPELINE CORE ================= */
c("Where-Object","Core",1,"Filters pipeline objects, keeping only those that match a condition.",{
d:"Two syntaxes: the script-block form Where-Object { $_.CPU -gt 100 } (any logic) and the simplified 'comparison statement' form Where-Object CPU -gt 100 (one property, one operator). $_ and $PSItem both mean 'the current object'. Filter as early (left) as possible — ideally with the source cmdlet's own -Filter parameter.",
a:"where · ?",
p:[["FilterScript","scriptblock","0M","Script block evaluated per object; truthy result keeps the object."],
["Property","string","0","Property name (simplified syntax)."],
["Value","object","1","Value to compare against (simplified syntax)."],
["InputObject","psobject","V","Objects to filter (normally from the pipeline)."],
["EQ / NE / GT / GE / LT / LE","sw","","Equality and ordering comparisons (case-insensitive for strings)."],
["CEQ / CNE / CGT / CGE / CLT / CLE","sw","","Case-sensitive versions."],
["Like / NotLike / CLike / CNotLike","sw","","Wildcard match (* ? [a-z])."],
["Match / NotMatch / CMatch / CNotMatch","sw","","Regular-expression match."],
["Contains / NotContains / CContains / CNotContains","sw","","Property is a collection that contains Value."],
["In / NotIn / CIn / CNotIn","sw","","Property value is in the collection Value."],
["Is / IsNot","sw","","Type test: Where-Object Value -Is [int]."],
["Not","sw","","Keep objects whose property is falsy/doesn't exist."]],
e:[["Get-Process | Where-Object CPU -gt 100","Simplified syntax: processes that used >100 s of CPU."],
["Get-Service | Where-Object { $_.Status -eq 'Running' -and $_.StartType -eq 'Manual' }","Script block: combine conditions."],
["Get-ChildItem -File | ? Length -gt 1GB","Huge files using the ? alias and the 1GB numeric suffix."],
["Get-Process | Where-Object Name -In 'pwsh','code','chrome'","Membership test."],
["Get-ChildItem | Where-Object -Not PSIsContainer","Only files (no folders)."],
["(1..20).Where({ $_ % 2 }, 'First', 3)","The .Where() method: faster, with modes First/Last/Skip/Until/SkipUntil/Split."]],
t:["'Filter left, format right': Get-ChildItem -Filter *.log beats Get-ChildItem | ? Name -like *.log by miles.","Use $null -eq $x (null on the left) so arrays don't get filtered by accident."],
r:"Select-Object ForEach-Object Sort-Object about_Comparison_Operators"});

c("ForEach-Object","Core",1,"Runs a script block for each object in the pipeline — or in parallel threads with -Parallel.",{
d:"Use -Process (the default) for per-item work, -Begin/-End for setup and teardown. -MemberName gives shorthand for a property or method. PowerShell 7 added -Parallel, which runs each item in its own runspace (thread) with -ThrottleLimit control — variables from outside must be referenced as $using:var.",
a:"foreach · %",
p:[["Process","scriptblock[]","0M","Script block run for each input object ($_ / $PSItem)."],
["Begin","scriptblock","","Runs once before the first object."],
["End","scriptblock","","Runs once after the last object."],
["RemainingScripts","scriptblock[]","","Positional blocks after -Process (lets you write Begin, Process, End positionally)."],
["MemberName","string","0M","Get a property or call a method on each object: ForEach-Object Name / ForEach-Object ToUpper."],
["ArgumentList","object[]","","Arguments for the method named by -MemberName."],
["InputObject","psobject","V","Input objects."],
["Parallel","scriptblock","M","7.0+: run the block for each item in parallel runspaces. Use $using:x for outer variables."],
["ThrottleLimit","int","","Max concurrent runspaces with -Parallel (default 5)."],
["TimeoutSeconds","int","","Stop waiting for parallel work after N seconds."],
["AsJob","sw","","Return a PSTaskJob immediately; collect results with Receive-Job."],
["UseNewRunspace","sw","","7.1+: fresh runspace per iteration instead of reusing (isolation, slower)."],
["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Get-ChildItem *.txt | ForEach-Object { $_.Name.ToUpper() }","Transform each item."],
["1..5 | % { $_ * $_ }","Square numbers with the % alias."],
["Get-Process | ForEach-Object Name","MemberName shorthand — same as Select-Object -ExpandProperty Name."],
["Get-ChildItem -File | ForEach-Object -Begin { $t = 0 } -Process { $t += $_.Length } -End { \"$([math]::Round($t/1MB,1)) MB\" }","Begin/Process/End accumulator."],
["$servers | ForEach-Object -Parallel { Test-Connection $_ -Count 1 -Quiet } -ThrottleLimit 20","Ping 20 hosts at once (7.0+)."],
["$root = 'C:\\logs'; 1..3 | ForEach-Object -Parallel { Join-Path $using:root \"day$_.log\" }","$using: brings outer variables into parallel runspaces."]],
t:["The 'foreach' keyword (foreach ($x in $list) {}) is a language statement — different from the ForEach-Object cmdlet; the keyword is faster but not streaming.","-Parallel has startup cost per runspace; it only pays off for slow (I/O, network) work.","Don't modify shared collections from -Parallel without thread-safe types like [System.Collections.Concurrent.ConcurrentBag[object]]."],
r:"Where-Object Start-ThreadJob about_Foreach about_Parallel"});

c("Out-Default","Core",4,"Sends output to the default formatter and default output cmdlet (what PowerShell does automatically at the end of every pipeline).",{
p:[["InputObject","psobject","V","Objects to output."],["Transcript","sw","","Send output only to the transcript, not the host."]],
e:[["Get-Date | Out-Default","Explicitly what happens implicitly."]],
r:"Out-Host Out-String"});

c("Out-Host","Core",2,"Sends output straight to the console host, optionally one screen at a time.",{
a:"oh",
p:[["Paging","sw","","Show one page at a time (Space = next page, Enter = next line, Q = quit)."],["InputObject","psobject","V",""]],
e:[["Get-Help about_Operators | Out-Host -Paging","Page through long output."],
["function f { 'debug info' | Out-Host; 42 }","Show text to the user without returning it as function output."]],
t:["Unlike Write-Output, Out-Host output can't be captured in a variable — useful for UI text inside functions."],
r:"Out-Default Write-Host Out-String"});

c("Out-Null","Core",1,"Discards output instead of sending it down the pipeline.",{
p:[["InputObject","psobject","V","Objects to throw away."]],
e:[["New-Item -ItemType Directory build | Out-Null","Create a folder silently."],
["$null = New-Item -ItemType Directory build","Faster equivalent."],
["[void]$list.Add('x')","Also discards — fastest of all."]],
t:["Fastest to slowest: [void](...)  ≈  $null = ...  >  ... > $null  >  ... | Out-Null."],
r:"Out-Default about_Redirection"});

/* ================= JOBS ================= */
c("Start-Job","Core",2,"Runs a command in a background job (separate pwsh process) and returns immediately.",{
d:"Each Start-Job spawns a new child process, so it's isolated but heavier than Start-ThreadJob. Use Receive-Job to collect output, Wait-Job to block, Remove-Job to clean up. In PowerShell 7 you can also append & to any pipeline to make it a background job: Get-Process &.",
a:"sajb",
p:[["ScriptBlock","scriptblock","0M","Commands to run."],
["FilePath","string","M","Run a local script file as the job."],
["LiteralPath","string","M","FilePath without wildcards."],
["Name","string","","Friendly job name."],
["ArgumentList","object[]","","Values for the script block's param() or $args."],
["InputObject","psobject","V","Input available as $input inside the job."],
["InitializationScript","scriptblock","","Runs before the job (e.g. import modules)."],
["Credential","PSCredential","","Run the job as another user."],
["Authentication","AuthenticationMechanism","","Default, Basic, Negotiate, Kerberos, CredSSP..."],
["WorkingDirectory","string","","7.0+: starting directory for the job (defaults to caller's)."],
["PSVersion","Version","","5.1 runs the job in Windows PowerShell (Windows only)."],
["RunAs32","sw","","Run in a 32-bit process (Windows)."],
["DefinitionName","string","M","Start a scheduled-job definition."],["DefinitionPath","string","",""],["Type","string","",""]],
e:[["$j = Start-Job { Get-ChildItem C:\\ -Recurse -ErrorAction SilentlyContinue | Measure-Object }","Kick off a slow task."],
["$j | Wait-Job | Receive-Job","Wait then collect."],
["Start-Job -Name Pinger -ScriptBlock { param($h) Test-Connection $h -Count 4 } -ArgumentList 'github.com'","Pass arguments into a job."],
["Get-Process pwsh &","PS7 background operator — instantly creates a job."]],
t:["Variables from your session aren't available in the job: use -ArgumentList or $using:var."],
r:"Start-ThreadJob Get-Job Receive-Job Wait-Job Remove-Job Stop-Job"});

c("Start-ThreadJob","ThreadJob",2,"Starts a lightweight background job in a thread of the current process — much faster than Start-Job.",{
d:"Ships in PowerShell 7 (module Microsoft.PowerShell.ThreadJob in 7.5+, previously ThreadJob). Jobs share the process, start in milliseconds, and are throttled (default 5 concurrent). Works with all the normal *-Job cmdlets.",
p:[["ScriptBlock","scriptblock","0M","Code to run."],["FilePath","string","M","Script file to run."],
["Name","string","",""],["ArgumentList","object[]","",""],["InputObject","psobject","V",""],
["InitializationScript","scriptblock","",""],
["ThrottleLimit","int","","Max thread jobs running at once (session-wide, default 5)."],
["StreamingHost","PSHost","","Stream Write-Host/Information output directly to this host (e.g. $Host)."]],
e:[["$jobs = 1..10 | % { Start-ThreadJob { param($n) Start-Sleep 1; $n * 2 } -ArgumentList $_ -ThrottleLimit 10 }","10 parallel jobs."],
["$jobs | Receive-Job -Wait -AutoRemoveJob","Collect results and clean up in one step."]],
r:"Start-Job ForEach-Object Receive-Job"});

c("Get-Job","Core",2,"Lists background jobs in the current session.",{
a:"gjb",
p:[["Id","int[]","0N","Job id(s)."],["Name","string[]","0N","Job name(s)."],["InstanceId","guid[]","0N",""],
["State","JobState","N","NotStarted, Running, Completed, Failed, Stopped, Blocked, Suspended, Disconnected..."],
["HasMoreData","bool","","Filter by whether output is waiting to be received."],
["Command","string[]","N","Filter by the command text."],
["IncludeChildJob","sw","","Also show child jobs."],["ChildJobState","JobState","",""],
["Before","datetime","","Jobs that ended before a time."],["After","datetime","",""],["Newest","int","","N most recent."],
["Filter","hashtable","","Filter by job properties (workflow/scheduled jobs)."]],
e:[["Get-Job","All jobs with State and HasMoreData."],
["Get-Job -State Failed | Receive-Job","See why failed jobs failed."]],
r:"Start-Job Receive-Job Remove-Job"});

c("Receive-Job","Core",2,"Gets the output of background jobs.",{
a:"rcjb",
p:[["Job","Job[]","0MV","Job objects."],["Id","int[]","0M",""],["Name","string[]","0M",""],
["Keep","sw","","Keep output in the job so you can receive it again."],
["Wait","sw","","Block until the job finishes, streaming output."],
["AutoRemoveJob","sw","","With -Wait: delete the job afterwards."],
["WriteEvents","sw","","With -Wait: report state changes."],["WriteJobInResults","sw","",""],
["NoRecurse","sw","","Only parent job output."],["ComputerName","string[]","",""],["Location","string[]","",""],["Session","PSSession[]","",""]],
e:[["Receive-Job -Name Pinger -Keep","Peek at output without consuming it."],
["Get-Job | Receive-Job -Wait -AutoRemoveJob","Drain and clean everything."]],
t:["Without -Keep, output is removed once received — a second Receive-Job returns nothing."],
r:"Start-Job Wait-Job"});

c("Wait-Job","Core",2,"Waits until one, all, or any background jobs finish (or a timeout elapses).",{
a:"wjb",
p:[["Job","Job[]","0MV",""],["Id","int[]","0M",""],["Name","string[]","0M",""],["State","JobState","M",""],
["Any","sw","","Return as soon as any one job finishes."],
["Timeout","int","","Max seconds to wait (-1 = forever)."],
["Force","sw","","Also stop waiting on Suspended/Disconnected jobs."]],
e:[["Get-Job | Wait-Job -Timeout 60","Wait up to a minute."],
["$first = $jobs | Wait-Job -Any; Receive-Job $first","React to whichever finishes first."]],
r:"Receive-Job Start-Job"});

c("Stop-Job","Core",2,"Stops running background jobs.",{
a:"spjb",
p:[["Job","Job[]","0MV",""],["Id","int[]","0M",""],["Name","string[]","0M",""],["State","JobState","M",""],
["PassThru","sw","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Get-Job -State Running | Stop-Job","Halt everything running."]],r:"Remove-Job"});

c("Remove-Job","Core",2,"Deletes background jobs and their stored output.",{
a:"rjb",
p:[["Job","Job[]","0MV",""],["Id","int[]","0M",""],["Name","string[]","0M",""],["State","JobState","M",""],["Command","string[]","",""],
["Force","sw","","Remove even running jobs (stops them first)."],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Get-Job | Remove-Job -Force","Clean slate."],["Get-Job -State Completed | Remove-Job","Tidy finished jobs."]],r:"Stop-Job Get-Job"});

c("Debug-Job","Core",4,"Attaches the debugger to a running background job (script-based jobs).",{
p:[["Job","Job","0MV",""],["Id","int","0M",""],["Name","string","0M",""],["BreakAll","sw","","Break at the first statement."]],
e:[["Debug-Job -Name LongTask","Step into a job's script like normal debugging."]],r:"Set-PSBreakpoint"});

/* ================= HISTORY ================= */
c("Get-History","Core",1,"Lists commands entered in the current session.",{
d:"Session history (cleared when you exit). PSReadLine separately keeps a persistent history file across sessions: (Get-PSReadLineOption).HistorySavePath.",
a:"h · history · ghy",
p:[["Id","long[]","0V","History id(s)."],["Count","int","1","Return the last N entries."]],
e:[["Get-History -Count 10","Last 10 commands."],
["Get-History | Select-Object CommandLine, @{n='Secs';e={($_.EndExecutionTime-$_.StartExecutionTime).TotalSeconds}}","How long each command took."],
["Get-Content (Get-PSReadLineOption).HistorySavePath | Select-String docker","Search persistent history across all sessions."]],
r:"Invoke-History Add-History Clear-History"});

c("Invoke-History","Core",2,"Re-runs commands from the session history.",{
a:"r · ihy",
p:[["Id","string","0","History id or the beginning of a command line. Default: last command."]],
e:[["r 12","Re-run history entry 12."],["r Get-Ser","Re-run the most recent command starting with Get-Ser."]],r:"Get-History"});

c("Add-History","Core",3,"Appends entries to the session history.",{
p:[["InputObject","psobject[]","0V","HistoryInfo objects (e.g. from Import-Csv of exported history)."],["Passthru","sw","",""]],
e:[["Get-History | Export-Csv hist.csv; Import-Csv hist.csv | Add-History","Carry session history between sessions."]],r:"Get-History"});

c("Clear-History","Core",2,"Deletes entries from the session history.",{
a:"clhy",
p:[["Id","int[]","0",""],["Count","int","1","Delete this many (newest with -Newest)."],["CommandLine","string[]","",""],["Newest","sw","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Clear-History","Wipe session history."],["Clear-History -CommandLine *password*","Remove sensitive entries."]],
t:["This doesn't clear PSReadLine's history file — delete or edit that file for that."],r:"Get-History"});

/* ================= REMOTING ================= */
c("Invoke-Command","Core",3,"Runs commands on local or remote computers (WinRM or SSH) and returns the results as objects.",{
d:"The workhorse of remoting. One-to-many fan-out: pass many computers and it runs in parallel (ThrottleLimit 32). Results are deserialized objects tagged with PSComputerName. PowerShell 7 supports SSH transport (-HostName / -SSHTransport) for Linux/macOS too.",
a:"icm",
p:[["ScriptBlock","scriptblock","0M","Commands to run remotely. Reference local variables with $using:name."],
["ComputerName","string[]","0N","WinRM targets (default localhost)."],
["HostName","string[]","M","SSH targets: user@host:port."],
["Session","PSSession[]","0","Run in existing persistent sessions."],
["Credential","PSCredential","N",""],
["FilePath","string","1","Run a local script file remotely."],
["ArgumentList","object[]","","Values for param()/$args in the block."],
["InputObject","psobject","V","Pipeline input available as $input."],
["AsJob","sw","","Run as a background job."],
["ThrottleLimit","int","","Concurrent connections (default 32)."],
["HideComputerName","sw","","Omit PSComputerName from output."],
["UserName","string","","SSH user."],["KeyFilePath","string","","SSH private key file."],["Port","int","",""],
["Subsystem","string","","SSH subsystem (default powershell)."],["SSHTransport","sw","",""],["SSHConnection","hashtable[]","","Many SSH targets with per-host options."],
["Options","hashtable","","7.3+: extra SSH -o options."],
["UseSSL","sw","","WinRM over HTTPS."],["Authentication","AuthenticationMechanism","",""],["CertificateThumbprint","string","",""],
["ConfigurationName","string","","Session configuration / JEA endpoint."],
["ConnectionUri","Uri[]","",""],["SessionOption","PSSessionOption","",""],
["InDisconnectedSession","sw","","Run then disconnect immediately (reconnect later)."],
["SessionName","string[]","",""],["EnableNetworkAccess","sw","","Allow second hop on loopback sessions."],
["RunAsAdministrator","sw","","Containers: run elevated."],["ContainerId","string[]","",""],["VMName / VMId","string[]","","PowerShell Direct to Hyper-V VMs."],["NoNewScope","sw","","Run locally in current scope."],
["JobName","string","",""],["RemoteDebug","sw","",""],["AllowRedirection","sw","",""]],
e:[["Invoke-Command -ComputerName SRV1,SRV2 -ScriptBlock { Get-Service Spooler }","Fan out to two servers in parallel."],
["$svc='W32Time'; Invoke-Command -ComputerName SRV1 { Restart-Service $using:svc }","Send a local variable with $using:."],
["Invoke-Command -HostName pi@raspberrypi -ScriptBlock { uname -a }","SSH remoting to Linux (PS7 on both ends)."],
["Invoke-Command -ComputerName (Get-Content servers.txt) -FilePath .\\audit.ps1 -AsJob","Run a local script across a server list as a job."],
["$s = New-PSSession SRV1; Invoke-Command $s { $x = 1 }; Invoke-Command $s { $x }","Persistent session keeps state between calls."]],
t:["Objects come back deserialized — methods are gone; do work remotely, return data.","Filter on the remote side: returning less data is the single biggest speedup."],
r:"New-PSSession Enter-PSSession Enable-PSRemoting about_Remote"});

c("Enter-PSSession","Core",3,"Starts an interactive session on a remote computer — your prompt runs there.",{
a:"etsn",
p:[["ComputerName","string","0N",""],["HostName","string","M","SSH target user@host."],["Session","PSSession","0V",""],["Id","int","",""],["Name","string","",""],
["Credential","PSCredential","N",""],["UserName","string","",""],["KeyFilePath","string","",""],["Port","int","",""],["UseSSL","sw","",""],
["ConfigurationName","string","",""],["SessionOption","PSSessionOption","",""],["Authentication","AuthenticationMechanism","",""],["EnableNetworkAccess","sw","",""],
["VMName","string","",""],["ContainerId","string","",""],["RunAsAdministrator","sw","",""],["Options","hashtable","",""],["SSHTransport","sw","",""],["Subsystem","string","",""]],
e:[["Enter-PSSession -ComputerName SRV1 -Credential (Get-Credential)","Prompt changes to [SRV1]: PS>"],
["Enter-PSSession -HostName admin@10.0.0.5","Interactive SSH remoting."],["Exit-PSSession","Leave."]],
r:"Exit-PSSession New-PSSession Invoke-Command"});

c("Exit-PSSession","Core",3,"Ends an interactive remote session started with Enter-PSSession.",{a:"exsn",e:[["Exit-PSSession","Or just type: exit"]],r:"Enter-PSSession"});

c("New-PSSession","Core",3,"Creates persistent connections (PSSessions) to local or remote computers for reuse.",{
a:"nsn",
p:[["ComputerName","string[]","0N",""],["HostName","string[]","M",""],["Session","PSSession[]","0V","Clone settings of existing sessions."],
["Credential","PSCredential","N",""],["Name","string[]","",""],["Port","int","",""],["UseSSL","sw","",""],["UserName","string","",""],["KeyFilePath","string","",""],
["ConfigurationName","string","",""],["SessionOption","PSSessionOption","",""],["ThrottleLimit","int","",""],["Authentication","AuthenticationMechanism","",""],
["ConnectionUri","Uri[]","",""],["EnableNetworkAccess","sw","",""],["SSHConnection","hashtable[]","",""],["VMName","string[]","",""],["ContainerId","string[]","",""],["UseWindowsPowerShell","sw","","Local 5.1 session (Windows)."]],
e:[["$s = New-PSSession -ComputerName SRV1,SRV2","Two reusable sessions."],
["Invoke-Command -Session $s { Get-HotFix | Select -Last 3 }","Use them."],
["Copy-Item .\\tool.zip -Destination C:\\Temp -ToSession $s[0]","Copy files over the session."],
["$s | Remove-PSSession","Close."]],
r:"Get-PSSession Remove-PSSession Invoke-Command Enter-PSSession"});

c("Get-PSSession","Core",3,"Gets PSSessions created in this session (or disconnected ones on a remote computer).",{
a:"gsn",
p:[["ComputerName","string[]","0N",""],["Id","int[]","0",""],["Name","string[]","N",""],["State","SessionFilterState","","All, Opened, Disconnected, Closed, Broken."],
["Credential","PSCredential","",""],["ConfigurationName","string","",""],["InstanceId","guid[]","",""],["ThrottleLimit","int","",""]],
e:[["Get-PSSession","Sessions in this console."],["Get-PSSession -ComputerName SRV1 -State Disconnected","Find sessions you disconnected earlier."]],r:"Connect-PSSession New-PSSession"});

c("Remove-PSSession","Core",3,"Closes PSSessions and frees their resources.",{
a:"rsn",p:[["Session","PSSession[]","0MV",""],["Id","int[]","0M",""],["Name","string[]","M",""],["ComputerName","string[]","M",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Get-PSSession | Remove-PSSession","Close all."]],r:"New-PSSession"});

c("Disconnect-PSSession","Core",4,"Disconnects from a PSSession without stopping commands running in it (WinRM).",{
a:"dnsn",p:[["Session","PSSession[]","0MV",""],["IdleTimeoutSec","int","",""],["OutputBufferingMode","OutputBufferingMode","","Block or Drop when output buffer fills."],["ThrottleLimit","int","",""]],
e:[["Invoke-Command -Session $s { .\\long.ps1 } -AsJob; Disconnect-PSSession $s","Go home; reconnect tomorrow."]],r:"Connect-PSSession Receive-PSSession"});

c("Connect-PSSession","Core",4,"Reconnects to disconnected PSSessions.",{
a:"cnsn",p:[["Session","PSSession[]","0MV",""],["ComputerName","string[]","M",""],["Name","string[]","",""],["Id","int[]","",""],["Credential","PSCredential","",""]],
e:[["Get-PSSession -ComputerName SRV1 | Connect-PSSession","Resume."]],r:"Disconnect-PSSession Receive-PSSession"});

c("Receive-PSSession","Core",4,"Reconnects to a disconnected session and gets the results of commands that ran while you were away.",{
a:"rcsn",p:[["Session","PSSession","0MV",""],["ComputerName","string","M",""],["Name","string","",""],["Id","int","",""],["OutTarget","OutTarget","","Host or Job."],["JobName","string","",""]],
e:[["Receive-PSSession -ComputerName SRV1 -Name Nightly","Grab output from the disconnected run."]],r:"Disconnect-PSSession"});

c("Enable-PSRemoting","Core",3,"Configures the computer to receive WinRM remote commands (Windows; run elevated).",{
d:"Starts WinRM, creates listeners, firewall exceptions and the PowerShell.7 session configuration endpoint. On Linux/macOS, use SSH remoting instead (add a 'Subsystem powershell' line to sshd_config).",
p:[["Force","sw","","No prompts."],["SkipNetworkProfileCheck","sw","","Allow on Public networks (restricted to local subnet)."],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Enable-PSRemoting -Force","Set up WinRM for PowerShell 7."],["Get-PSSessionConfiguration","See created endpoints (PowerShell.7, PowerShell.7.x)."]],
r:"Disable-PSRemoting Register-PSSessionConfiguration Test-WSMan"});

c("Disable-PSRemoting","Core",3,"Blocks remote access to all PowerShell session configurations (doesn't stop WinRM).",{
p:[["Force","sw","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Disable-PSRemoting -Force","Lock it down."]],r:"Enable-PSRemoting"});

c("New-PSSessionOption","Core",4,"Creates an object with advanced session settings (timeouts, proxy, culture, cert checks).",{
p:[["OpenTimeout","int","","ms to wait for connection."],["OperationTimeout","int","",""],["IdleTimeout","int","",""],["CancelTimeout","int","",""],
["NoCompression","sw","",""],["NoMachineProfile","sw","",""],["SkipCACheck","sw","",""],["SkipCNCheck","sw","",""],["SkipRevocationCheck","sw","",""],
["ProxyAccessType","ProxyAccessType","",""],["ProxyCredential","PSCredential","",""],["Culture","CultureInfo","",""],["UICulture","CultureInfo","",""],
["MaximumReceivedDataSizePerCommand","int","",""],["MaximumReceivedObjectSize","int","",""],["MaximumRedirection","int","",""],["OutputBufferingMode","OutputBufferingMode","",""],["IncludePortInSPN","sw","",""],["UseUTF16","sw","",""],["ApplicationArguments","PSPrimitiveDictionary","",""],["MaxConnectionRetryCount","int","",""],["NoEncryption","sw","",""]],
e:[["$o = New-PSSessionOption -SkipCACheck -SkipCNCheck -OperationTimeout 60000; New-PSSession -ComputerName lab -UseSSL -SessionOption $o","Lab HTTPS remoting with a self-signed cert."]],
r:"New-PSSession $PSSessionOption"});

c("New-PSTransportOption","Core",4,"Creates advanced WinRM transport settings for a session configuration (quotas, timeouts).",{
p:[["MaxSessions","int","",""],["MaxConcurrentUsers","int","",""],["IdleTimeoutSec","int","",""],["MaxMemoryPerShellMB","int","",""],["MaxProcessesPerShell","int","",""],["MaxShellsPerUser","int","",""],["OutputBufferingMode","OutputBufferingMode","",""],["MaxIdleTimeoutSec","int","",""],["ProcessIdleTimeoutSec","int","",""],["MaxConcurrentCommandsPerSession","int","",""],["MaxSessionsPerUser","int","",""]],
e:[["Set-PSSessionConfiguration PowerShell.7 -TransportOption (New-PSTransportOption -MaxMemoryPerShellMB 2048)","Raise memory quota."]],r:"Set-PSSessionConfiguration"});

c("Register-PSSessionConfiguration","Core",4,"Creates and registers a new session configuration (remoting endpoint), e.g. for JEA.",{
p:[["Name","string","0M","Endpoint name."],["Path","string","","A .pssc file from New-PSSessionConfigurationFile."],["RunAsCredential","PSCredential","",""],
["SecurityDescriptorSddl","string","",""],["ShowSecurityDescriptorUI","sw","",""],["StartupScript","string","",""],["MaximumReceivedDataSizePerCommandMB","double","",""],["MaximumReceivedObjectSizeMB","double","",""],
["SessionType","PSSessionType","",""],["TransportOption","PSTransportOption","",""],["AccessMode","PSSessionConfigurationAccessMode","","Disabled, Local, Remote."],["Force","sw","",""],["NoServiceRestart","sw","",""],["UseSharedProcess","sw","",""]],
e:[["Register-PSSessionConfiguration -Name HelpDesk -Path .\\HelpDesk.pssc -Force","Register a JEA endpoint."],["Enter-PSSession SRV1 -ConfigurationName HelpDesk","Connect to it."]],
r:"New-PSSessionConfigurationFile Unregister-PSSessionConfiguration"});

c("Unregister-PSSessionConfiguration","Core",4,"Deletes registered session configurations.",{p:[["Name","string","0MW",""],["Force","sw","",""],["NoServiceRestart","sw","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Unregister-PSSessionConfiguration HelpDesk","Remove endpoint."]],r:"Register-PSSessionConfiguration"});
c("Get-PSSessionConfiguration","Core",4,"Lists registered session configurations (endpoints) on this computer.",{p:[["Name","string[]","0W",""],["Force","sw","",""]],e:[["Get-PSSessionConfiguration | Select Name, Permission","Who can connect to what."]],r:"Register-PSSessionConfiguration"});
c("Set-PSSessionConfiguration","Core",4,"Changes properties of a registered session configuration.",{p:[["Name","string","0M",""],["SecurityDescriptorSddl","string","",""],["ShowSecurityDescriptorUI","sw","",""],["StartupScript","string","",""],["RunAsCredential","PSCredential","",""],["TransportOption","PSTransportOption","",""],["AccessMode","PSSessionConfigurationAccessMode","",""],["Force","sw","",""],["NoServiceRestart","sw","",""]],e:[["Set-PSSessionConfiguration PowerShell.7 -ShowSecurityDescriptorUI","Edit permissions in a dialog."]],r:"Get-PSSessionConfiguration"});
c("Enable-PSSessionConfiguration","Core",4,"Re-enables disabled session configurations.",{p:[["Name","string[]","0VW",""],["Force","sw","",""],["SecurityDescriptorSddl","string","",""],["SkipNetworkProfileCheck","sw","",""],["NoServiceRestart","sw","",""]],e:[["Enable-PSSessionConfiguration PowerShell.7","Allow connections again."]],r:"Disable-PSSessionConfiguration"});
c("Disable-PSSessionConfiguration","Core",4,"Denies all users access to the named session configurations.",{p:[["Name","string[]","0VW",""],["Force","sw","",""],["NoServiceRestart","sw","",""]],e:[["Disable-PSSessionConfiguration Microsoft.PowerShell","Turn off the 5.1 endpoint."]],r:"Enable-PSSessionConfiguration"});
c("New-PSSessionConfigurationFile","Core",4,"Creates a .pssc file defining a session configuration — the heart of Just Enough Administration (JEA).",{
p:[["Path","string","0M",""],["SessionType","SessionType","","Empty, RestrictedRemoteServer, Default."],["RunAsVirtualAccount","sw","","Run as a temporary admin virtual account."],["RoleDefinitions","IDictionary","","Map groups to role capabilities: @{'CONTOSO\\HelpDesk'=@{RoleCapabilities='Maintenance'}}."],
["TranscriptDirectory","string","","Record every session."],["LanguageMode","PSLanguageMode","","FullLanguage, ConstrainedLanguage, RestrictedLanguage, NoLanguage."],["ExecutionPolicy","ExecutionPolicy","",""],["ModulesToImport","object[]","",""],["VisibleCmdlets","object[]","",""],["VisibleFunctions","object[]","",""],["VisibleExternalCommands","string[]","",""],["GroupManagedServiceAccount","string","",""],["MountUserDrive","sw","",""],["Full","sw","","Write every possible key (commented)."]],
e:[["New-PSSessionConfigurationFile -Path .\\HelpDesk.pssc -SessionType RestrictedRemoteServer -RunAsVirtualAccount -TranscriptDirectory C:\\JEA\\Logs -RoleDefinitions @{'CORP\\HelpDesk'=@{RoleCapabilities='Maintenance'}}","Typical JEA endpoint file."]],
r:"New-PSRoleCapabilityFile Register-PSSessionConfiguration Test-PSSessionConfigurationFile"});
c("Test-PSSessionConfigurationFile","Core",4,"Validates a .pssc session configuration file.",{p:[["Path","string","0MVN",""]],e:[["Test-PSSessionConfigurationFile .\\HelpDesk.pssc -Verbose","True if valid; -Verbose explains errors."]],r:"New-PSSessionConfigurationFile"});
c("New-PSRoleCapabilityFile","Core",4,"Creates a .psrc file listing which commands a JEA role may run.",{p:[["Path","string","0M",""],["VisibleCmdlets","object[]","","Names or hashtables restricting parameters/values: @{Name='Restart-Service';Parameters=@{Name='Name';ValidateSet='Spooler'}}."],["VisibleFunctions","object[]","",""],["VisibleExternalCommands","string[]","",""],["VisibleProviders","string[]","",""],["ModulesToImport","object[]","",""],["FunctionDefinitions","IDictionary[]","",""],["Description","string","",""]],
e:[["New-PSRoleCapabilityFile -Path .\\RoleCapabilities\\Maintenance.psrc -VisibleCmdlets 'Get-Service', @{Name='Restart-Service';Parameters=@{Name='Name';ValidateSet='Spooler','W32Time'}}","Help desk can only restart two services."]],r:"New-PSSessionConfigurationFile"});
c("Get-PSSessionCapability","Core",4,"Shows the commands a specific user gets on a JEA endpoint.",{p:[["ConfigurationName","string","0M",""],["Username","string","1M",""],["Full","sw","","Return the full InitialSessionState."]],e:[["Get-PSSessionCapability -ConfigurationName HelpDesk -Username CORP\\alice","Audit what Alice can do."]],r:"New-PSRoleCapabilityFile"});

/* ================= HOST PROCESS & DEBUG ================= */
c("Enter-PSHostProcess","Core",4,"Connects to another local PowerShell process to debug its runspaces.",{p:[["Id","int","0M",""],["Name","string","M",""],["Process","Process","MV",""],["HostProcessInfo","PSHostProcessInfo","MV",""],["CustomPipeName","string","M",""],["AppDomainName","string","",""]],e:[["Enter-PSHostProcess -Id 4321; Get-Runspace; Debug-Runspace 1","Debug a hung script in another window."]],r:"Exit-PSHostProcess Get-PSHostProcessInfo Debug-Runspace"});
c("Exit-PSHostProcess","Core",4,"Leaves a process entered with Enter-PSHostProcess.",{e:[["Exit-PSHostProcess","Back to your own process."]],r:"Enter-PSHostProcess"});
c("Get-PSHostProcessInfo","Core",4,"Lists local processes hosting PowerShell that you can attach to.",{p:[["Name","string[]","0",""],["Id","int[]","",""],["Process","Process[]","V",""]],e:[["Get-PSHostProcessInfo","Every pwsh/VS Code/ISE host you can debug."]],r:"Enter-PSHostProcess"});
c("Set-PSDebug","Core",3,"Turns script tracing and strict variable checking on or off.",{
p:[["Trace","int","","0 = off, 1 = trace each line, 2 = also trace variable assignments, function calls and scripts."],["Step","sw","","Prompt before each line (Yes / Yes to All / No / Suspend)."],["Strict","sw","","Error on references to unassigned variables."],["Off","sw","","Turn all of it off."]],
e:[["Set-PSDebug -Trace 1; .\\script.ps1; Set-PSDebug -Off","Watch every line execute (DEBUG: lines)."],["Set-PSDebug -Step","Step through interactively."]],
t:["For modern strictness prefer Set-StrictMode -Version Latest."],r:"Set-StrictMode Set-PSBreakpoint Trace-Command"});
c("Set-StrictMode","Core",3,"Enforces coding rules in the current scope (uninitialized variables, bad property refs, wrong function call syntax).",{
p:[["Version","Version","0M","1.0: no uninitialized variables. 2.0: + no nonexistent properties, no method-style function calls f(1,2), no ${} without name. 3.0/Latest: + no out-of-bounds array indexes."],["Off","sw","M","Disable."]],
e:[["Set-StrictMode -Version Latest","Put at top of every script to catch typos like $fooo."],["Set-StrictMode -Off","Back to permissive."]],
t:["It's scoped: set inside a script/function, it only applies there and to child scopes."],r:"Set-PSDebug about_Scopes"});

/* ================= EXPERIMENTAL / SUBSYSTEMS / COMPLETERS ================= */
c("Get-ExperimentalFeature","Core",3,"Lists experimental features available in this version of PowerShell and whether they're enabled.",{p:[["Name","string[]","0VNW",""]],e:[["Get-ExperimentalFeature","Name, Enabled, Source, Description of each feature."]],r:"Enable-ExperimentalFeature"});
c("Enable-ExperimentalFeature","Core",3,"Turns on an experimental feature (takes effect in the next session).",{p:[["Name","string[]","0MVN",""],["Scope","ConfigScope","","CurrentUser (default) or AllUsers — written to powershell.config.json."],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Enable-ExperimentalFeature PSFeedbackProvider","Then restart pwsh."]],r:"Disable-ExperimentalFeature Get-ExperimentalFeature"});
c("Disable-ExperimentalFeature","Core",3,"Turns off an experimental feature (next session).",{p:[["Name","string[]","0MVN",""],["Scope","ConfigScope","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Disable-ExperimentalFeature PSFeedbackProvider","Then restart."]],r:"Enable-ExperimentalFeature"});
c("Get-PSSubsystem","Core",4,"Shows registered PowerShell subsystems (e.g. command predictors, feedback providers, DSC).",{v:"7.1",p:[["Kind","SubsystemKind","","CommandPredictor, CrossPlatformDsc, FeedbackProvider."],["SubsystemType","Type","",""]],e:[["Get-PSSubsystem -Kind CommandPredictor","See predictive IntelliSense plugins (e.g. Az.Tools.Predictor, CompletionPredictor)."]],r:"Set-PSReadLineOption"});
c("Register-ArgumentCompleter","Core",4,"Adds custom tab completion for a command's parameter or for a native executable.",{
p:[["CommandName","string[]","","Commands to attach to."],["ParameterName","string","M","Parameter to complete."],["ScriptBlock","scriptblock","M","param($commandName,$parameterName,$wordToComplete,$commandAst,$fakeBoundParameters) — return CompletionResult objects or strings."],["Native","sw","","Complete arguments for a native exe (block gets $wordToComplete,$commandAst,$cursorPosition)."]],
e:[["Register-ArgumentCompleter -CommandName Set-Location -ParameterName Path -ScriptBlock { param($c,$p,$w) Get-ChildItem C:\\Projects -Directory -Filter \"$w*\" | % FullName }","Tab through your projects folder."],
["Register-ArgumentCompleter -Native -CommandName winget -ScriptBlock { param($w,$ast,$pos) winget complete --word=\"$w\" --commandline \"$ast\" --position $pos }","Official winget completion snippet."]],
t:["Put completers in your $PROFILE so they're always available."],r:"TabExpansion2 about_Functions_Argument_Completion"});

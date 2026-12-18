/* PowerShell 7 Guide — Microsoft.PowerShell.Management + Host */

/* ================= LOCATION & NAVIGATION ================= */
c("Get-Location","Management",1,"Shows your current working location (directory, registry key, or other provider path).",{
a:"gl · pwd",
p:[["PSProvider","string[]","","Current location in the given provider (e.g. Registry)."],["PSDrive","string[]","","Current location on the given drive."],["Stack","sw","","Show the location stack built by Push-Location."],["StackName","string[]","","Show a named stack."]],
e:[["Get-Location","Same as $PWD."],["(Get-Location).Path","Just the string."],["Get-Location -Stack","Where Pop-Location will take you."]],
r:"Set-Location Push-Location $PWD"});

c("Set-Location","Management",1,"Changes the current location (cd).",{
d:"Works on any provider drive: C:\\, HKLM:\\, Env:\\, Cert:\\, Function:\\... In PowerShell 7 'cd -' goes to the previous location and 'cd +' goes forward again.",
a:"cd · chdir · sl",
p:[["Path","string","0VN","Destination. Wildcards allowed. Supports '-' (back) and '+' (forward) in 7.0+."],
["LiteralPath","string","N","Destination without wildcard interpretation (for paths with [ ] chars)."],
["PassThru","sw","","Output a PathInfo for the new location."],
["StackName","string","V","Make this named stack the current stack."]],
e:[["cd ~","Home directory."],["cd -","Back to where you were (PS 7)."],["Set-Location HKCU:\\Software","Browse the registry like a drive."],["cd Cert:\\CurrentUser\\My","Browse your certificate store."],["cd ..\\..","Up two levels."]],
r:"Get-Location Push-Location Pop-Location"});

c("Push-Location","Management",2,"Saves the current location on a stack, then optionally moves to a new one.",{
a:"pushd",p:[["Path","string","0VN",""],["LiteralPath","string","N",""],["PassThru","sw","",""],["StackName","string","N","Use a named stack."]],
e:[["Push-Location C:\\Build; ./build.ps1; Pop-Location","Go do something, come back to exactly where you were."],["pushd $PSScriptRoot","Make the script's folder current while it runs."]],
r:"Pop-Location Set-Location"});
c("Pop-Location","Management",2,"Returns to the location most recently pushed onto the stack.",{a:"popd",p:[["PassThru","sw","",""],["StackName","string","N",""]],e:[["popd","Back."]],r:"Push-Location"});

c("Resolve-Path","Management",2,"Resolves wildcards and relative paths into full paths.",{
a:"rvpa",
p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Relative","sw","","Return paths relative to the current location (or -RelativeBasePath)."],["RelativeBasePath","string","","7.4+: base for -Relative."],["Force","sw","","7.4+: include hidden items in wildcard results."],["Credential","PSCredential","N",""]],
e:[["Resolve-Path ..\\*.json","Full paths of matching files."],["Resolve-Path .\\src -Relative","Turn absolute into relative."]],
t:["Throws if the path doesn't exist — use [IO.Path]::GetFullPath() or $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath() for not-yet-existing files."],
r:"Convert-Path Join-Path Split-Path"});
c("Convert-Path","Management",2,"Converts a PowerShell path (like HKLM:\\ or ~) into a provider-native path.",{a:"cvpa",p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""]],e:[["Convert-Path ~","C:\\Users\\you (or /home/you)."],["Convert-Path HKLM:\\Software","HKEY_LOCAL_MACHINE\\Software"]],r:"Resolve-Path"});
c("Join-Path","Management",1,"Combines a parent path and one or more child paths with the right separator.",{
p:[["Path","string[]","0MVN","Parent path(s)."],["ChildPath","string","1N","Child segment."],["AdditionalChildPath","string[]","2","7.0+: any number of extra segments."],["Resolve","sw","","Resolve the result (must exist)."],["Credential","PSCredential","N",""]],
e:[["Join-Path $HOME Documents Projects app.ps1","Cross-platform path building (7.0+ multi-segment)."],["Join-Path C:\\, D:\\ Temp","Multiple parents → multiple results."]],
t:["Never build paths with string concatenation + '\\' — Join-Path works on Linux and macOS too."],
r:"Split-Path Resolve-Path"});
c("Split-Path","Management",1,"Returns part of a path: parent, leaf, leaf base, extension, qualifier.",{
p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Parent","sw","","Folder part (default)."],["Leaf","sw","","Last element (file name)."],["LeafBase","sw","","7.0+: file name without extension."],["Extension","sw","","7.0+: just the extension (.txt)."],["Qualifier","sw","","Drive (C:)."],["NoQualifier","sw","","Path without drive."],["IsAbsolute","sw","","True/false."],["Resolve","sw","",""],["Credential","PSCredential","",""]],
e:[["Split-Path C:\\logs\\app.log -Leaf","app.log"],["Split-Path C:\\logs\\app.log -LeafBase","app"],["Split-Path $PSCommandPath -Parent","Folder of the current script (same as $PSScriptRoot)."]],
r:"Join-Path"});
c("Test-Path","Management",1,"Checks whether a path (file, folder, registry key, variable, etc.) exists — returns True or False.",{
p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["PathType","TestPathType","","Any, Container (folder), Leaf (file)."],["IsValid","sw","","Only check that the syntax is valid — doesn't need to exist."],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["OlderThan","datetime","","File-system: older than date."],["NewerThan","datetime","",""],["Credential","PSCredential","N",""]],
e:[["if (-not (Test-Path .\\out -PathType Container)) { New-Item .\\out -ItemType Directory }","Create a folder only if missing."],["Test-Path Env:\\JAVA_HOME","Is an environment variable set?"],["Test-Path HKLM:\\SOFTWARE\\7-Zip","Is a registry key present?"],["Test-Path .\\a.log -OlderThan (Get-Date).AddDays(-30)","Older than 30 days?"]],
t:["Test-Path on an empty string throws in older versions; in 7.x returns $false with an error — guard with [string]::IsNullOrEmpty()."],
r:"Get-Item New-Item"});

/* ================= ITEMS ================= */
c("Get-ChildItem","Management",1,"Lists the items inside one or more locations — files and folders, registry keys, certificates, env vars...",{
d:"PowerShell's 'ls/dir'. Returns FileInfo / DirectoryInfo objects (on the FileSystem provider) with rich properties: Length, LastWriteTime, Extension, Mode, Attributes, etc. -Filter is handled by the provider and is far faster than -Include.",
a:"gci · ls · dir",
p:[["Path","string[]","0VNW","Location(s) to list. Default: current location."],
["LiteralPath","string[]","N","Path taken exactly (no wildcard chars)."],
["Filter","string","1","Provider-side filter, e.g. *.log. Fastest way to filter."],
["Include","string[]","W","Only items matching these patterns (applies to leaf; best with -Recurse or a path ending in \\*)."],
["Exclude","string[]","W","Skip items matching these patterns."],
["Recurse","sw","","Include all subfolders."],
["Depth","uint","","Limit recursion depth (implies -Recurse)."],
["File","sw","","Only files."],["Directory","sw","","Only folders."],
["Hidden","sw","","Only hidden items."],["System","sw","","Only system items."],["ReadOnly","sw","","Only read-only items."],
["Force","sw","","Include hidden and system items."],
["Name","sw","","Return names (strings) only."],
["Attributes","FlagsExpression","","Combine attributes: !Directory+Hidden, ReadOnly,Archive. Operators: ! (not), + (and), , (or)."],
["FollowSymlink","sw","","Traverse symlinked folders when recursing."],
["CodeSigningCert","sw","","Cert: drive — only code-signing certificates."],["DocumentEncryptionCert","sw","","Cert: drive."],["SSLServerAuthentication","sw","","Cert: drive."],["DnsName","string","","Cert: drive — match by DNS name."],["Eku","string[]","","Cert: drive — match EKU."],["ExpiringInDays","int","","Cert: drive — expiring soon."]],
e:[["Get-ChildItem -Path C:\\Logs -Filter *.log -Recurse","All .log files under C:\\Logs."],
["gci -File | Sort-Object Length -Descending | Select-Object -First 10 Name, @{n='MB';e={[math]::Round($_.Length/1MB,2)}}","Ten biggest files here, in MB."],
["Get-ChildItem -Recurse -File | Where-Object LastWriteTime -gt (Get-Date).AddDays(-1)","Files modified in the last 24 hours."],
["Get-ChildItem -Attributes Hidden+!Directory -Force","Hidden files only (not hidden folders)."],
["Get-ChildItem Env:","All environment variables."],
["Get-ChildItem Cert:\\LocalMachine\\My -ExpiringInDays 30","Certificates expiring in 30 days."],
["gci -Recurse -Depth 2 -Directory | Select FullName","Folders up to 2 levels deep."]],
t:["-Include without -Recurse only works if the path ends with \\* — a classic gotcha.","'dir /s' habit? Use gci -Recurse. 'dir /b'? Use gci -Name."],
r:"Get-Item Where-Object Sort-Object Select-Object"});

c("Get-Item","Management",1,"Gets the item at a location itself (not its children).",{
a:"gi",
p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Force","sw","","Get hidden items."],["Stream","string[]","","Windows NTFS: get alternate data streams (e.g. Zone.Identifier)."],["Credential","PSCredential","N",""]],
e:[["Get-Item .\\report.pdf | Select-Object *","Every property of one file."],["(Get-Item .\\big.iso).Length / 1GB","Size in GB."],["Get-Item .\\setup.exe -Stream *","See the 'downloaded from internet' Zone.Identifier stream."],["Get-Item HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion","A registry key object."]],
r:"Get-ChildItem Get-ItemProperty"});

c("New-Item","Management",1,"Creates a new file, folder, symlink, registry key, or other item.",{
a:"ni · (mkdir is a function wrapping New-Item -ItemType Directory)",
p:[["Path","string[]","0N","Path(s) of the item(s)."],["Name","string","N","Name of the item (combined with -Path)."],
["ItemType","string","N","File, Directory, SymbolicLink, Junction, HardLink (FileSystem); Key in registry."],
["Value","object","VN","Content for files, target for links, default value for registry keys."],
["Force","sw","","Create missing parent folders; overwrite existing files (files are emptied!)."],
["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["New-Item -Path .\\notes.txt -ItemType File -Value 'hello'","Create a file with content."],
["New-Item -ItemType Directory -Path .\\a\\b\\c -Force","Create nested folders in one go."],
["New-Item -ItemType SymbolicLink -Path .\\latest -Target .\\v2.1","Create a symlink (-Target is an alias of -Value)."],
["New-Item -Path HKCU:\\Software\\MyApp","Create a registry key."],
["ni $PROFILE -Force","Create your profile script if it doesn't exist."]],
t:["-Force on an existing FILE replaces it with an empty one — careful!"],
r:"Remove-Item Copy-Item Set-Content"});

c("Remove-Item","Management",1,"Deletes files, folders, registry keys, variables, functions, and other items.",{
a:"rm · del · erase · rd · rmdir · ri",
p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],
["Recurse","sw","","Delete folder contents too."],["Force","sw","","Delete hidden/read-only items."],["Stream","string[]","","Windows: delete alternate data streams."],
["Credential","PSCredential","N",""],["WhatIf","sw","","Show what would be deleted — always try this first."],["Confirm","sw","","Prompt for each item."]],
e:[["Remove-Item .\\temp -Recurse -Force -WhatIf","Dry-run deleting a folder tree."],
["Get-ChildItem *.tmp -Recurse | Remove-Item","Delete all .tmp files beneath here."],
["Remove-Item Env:\\MY_VAR","Delete an environment variable for this session."],
["Remove-Item .\\setup.exe -Stream Zone.Identifier","Like Unblock-File for a single file."]],
t:["There's no Recycle Bin — Remove-Item is permanent.","Use -WhatIf first, then up-arrow and delete -WhatIf."],
r:"Clear-RecycleBin Clear-Content New-Item"});

c("Copy-Item","Management",1,"Copies files, folders, registry keys, etc. — locally or across a PSSession.",{
a:"cp · copy · cpi",
p:[["Path","string[]","0MVN","Source(s)."],["LiteralPath","string[]","MN",""],["Destination","string","1N","Target path. If it's an existing folder, items go inside it."],
["Recurse","sw","","Copy folder contents."],["Container","sw","","Preserve folder structure (default true when recursing)."],["Force","sw","","Overwrite read-only items, create missing destination folders."],
["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["PassThru","sw","","Output copied items."],
["ToSession","PSSession","","Copy TO a remote session."],["FromSession","PSSession","","Copy FROM a remote session."],
["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Copy-Item .\\app.config -Destination .\\backup\\app.config.bak","Copy & rename."],
["Copy-Item C:\\src -Destination D:\\backup -Recurse","Copy a whole folder tree (creates D:\\backup\\src if D:\\backup exists)."],
["Copy-Item .\\*.ps1 -Destination \\\\server\\share\\scripts","Wildcard copy to a share."],
["Copy-Item C:\\logs\\*.log -Destination .\\ -FromSession $s","Pull files from a remote machine."]],
t:["For large/robust copies (retries, mirroring, multithreading) robocopy is still king on Windows."],
r:"Move-Item Remove-Item"});

c("Move-Item","Management",1,"Moves (or renames across folders) files, folders, and registry keys.",{
a:"mv · move · mi",
p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Destination","string","1N",""],["Force","sw","","Overwrite existing destination."],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["PassThru","sw","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Move-Item .\\*.jpg -Destination .\\Pictures","Move all JPGs."],["Get-ChildItem -File | Where Extension -eq '.log' | Move-Item -Destination .\\logs","Filtered move."]],
r:"Rename-Item Copy-Item"});

c("Rename-Item","Management",1,"Renames an item in place (doesn't move it).",{
a:"ren · rni",
p:[["Path","string","0MVN",""],["LiteralPath","string","MN",""],["NewName","string","1MN","New name only, or a script block when piping: -NewName { $_.Name -replace 'old','new' }."],["Force","sw","",""],["PassThru","sw","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Rename-Item .\\draft.txt final.txt","Simple rename."],
["Get-ChildItem *.jpeg | Rename-Item -NewName { $_.Name -replace '\\.jpeg$','.jpg' }","Bulk rename with a delay-bind script block."],
["Get-ChildItem *.png | Rename-Item -NewName { 'img_{0:000}.png' -f $script:i++ } -WhatIf","Sequential numbering (init $i = 1 first)."]],
r:"Move-Item"});

c("Set-Item","Management",3,"Changes the value of an item (variables, aliases, functions, env vars, registry default values).",{
a:"si",p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Value","object","1VN",""],["Force","sw","",""],["PassThru","sw","",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Set-Item Env:\\PATH -Value \"$env:PATH;C:\\Tools\"","Append to PATH for this session (same as $env:PATH += ';C:\\Tools')."],["Set-Item Function:\\prompt { 'PS> ' }","Redefine the prompt via the Function: drive."]],
r:"Get-Item Set-ItemProperty"});
c("Clear-Item","Management",3,"Clears an item's value without deleting the item.",{a:"cli",p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Force","sw","",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Clear-Item Variable:\\x","Set $x to $null."],["Clear-Item HKCU:\\Software\\MyApp\\* -WhatIf","Clear registry values."]],r:"Clear-Content Remove-Item"});
c("Invoke-Item","Management",1,"Opens an item with its default action — like double-clicking it.",{a:"ii",p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["ii .","Open current folder in Explorer/Finder."],["Invoke-Item .\\report.xlsx","Open in Excel."]],r:"Start-Process"});

/* ================= ITEM PROPERTIES (registry focus) ================= */
c("Get-ItemProperty","Management",2,"Gets properties of an item — most often registry values or file attributes.",{
a:"gp",p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Name","string[]","1","Property names (registry value names). Wildcards OK."],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""]],
e:[["Get-ItemProperty 'HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion' | Select ProductName, DisplayVersion, CurrentBuild","Windows version from the registry."],
["Get-ItemProperty HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\* | Select DisplayName, DisplayVersion | Sort DisplayName","List installed programs."]],
r:"Get-ItemPropertyValue Set-ItemProperty New-ItemProperty"});
c("Get-ItemPropertyValue","Management",2,"Gets just the value of a property (no wrapper object).",{a:"gpv",p:[["Path","string[]","0VN",""],["LiteralPath","string[]","N",""],["Name","string[]","1M",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""]],
e:[["Get-ItemPropertyValue 'HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion' -Name CurrentBuild","Just '26100'."],["Get-ItemPropertyValue .\\file.txt -Name LastWriteTime","A file property value."]],r:"Get-ItemProperty"});
c("Set-ItemProperty","Management",2,"Creates or changes the value of a property (registry value, file attribute).",{a:"sp",p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Name","string","1MN",""],["Value","object","2VN",""],["Type","RegistryValueKind","N","Registry: String, ExpandString, Binary, DWord, MultiString, QWord."],["InputObject","psobject","V",""],["Force","sw","",""],["PassThru","sw","",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Set-ItemProperty HKCU:\\Software\\MyApp -Name Theme -Value Dark","Set a registry value."],["Set-ItemProperty .\\file.txt -Name IsReadOnly -Value $true","Make a file read-only."],["Set-ItemProperty HKCU:\\Control Panel\\Desktop -Name MenuShowDelay -Value 100 -Type String","Typed registry write."]],
r:"New-ItemProperty Get-ItemProperty"});
c("New-ItemProperty","Management",2,"Creates a new property (registry value) on an item.",{p:[["Path","string[]","0MN",""],["LiteralPath","string[]","MN",""],["Name","string","1MN",""],["PropertyType","string","N","Registry: String, ExpandString, Binary, DWord, MultiString, QWord, Unknown."],["Value","object","N",""],["Force","sw","","Overwrite if exists."],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["New-ItemProperty HKCU:\\Software\\MyApp -Name Retries -PropertyType DWord -Value 3 -Force","Create (or overwrite) a DWORD."]],r:"Set-ItemProperty Remove-ItemProperty"});
c("Remove-ItemProperty","Management",2,"Deletes a property (registry value) from an item.",{a:"rp",p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Name","string[]","1MN",""],["Force","sw","",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Remove-ItemProperty HKCU:\\Software\\MyApp -Name Theme","Delete a value."]],r:"New-ItemProperty"});
c("Rename-ItemProperty","Management",3,"Renames a property (registry value).",{a:"rnp",p:[["Path","string","0MVN",""],["LiteralPath","string","MN",""],["Name","string","1MN",""],["NewName","string","2MN",""],["PassThru","sw","",""],["Force","sw","",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Rename-ItemProperty HKCU:\\Software\\MyApp -Name Theme -NewName ColorTheme","Rename a value."]],r:"Set-ItemProperty"});
c("Copy-ItemProperty","Management",3,"Copies a property and value from one item to another.",{a:"cpp",p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Name","string","2MN",""],["Destination","string","1MN",""],["PassThru","sw","",""],["Force","sw","",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Copy-ItemProperty HKCU:\\Software\\A -Destination HKCU:\\Software\\B -Name Setting1","Copy a value between keys."]],r:"Move-ItemProperty"});
c("Move-ItemProperty","Management",3,"Moves a property from one item to another.",{a:"mp",p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Name","string[]","2MN",""],["Destination","string","1MN",""],["PassThru","sw","",""],["Force","sw","",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Move-ItemProperty HKCU:\\Software\\Old -Destination HKCU:\\Software\\New -Name *","Move all values."]],r:"Copy-ItemProperty"});
c("Clear-ItemProperty","Management",3,"Clears the value of a property without deleting the property.",{a:"clp",p:[["Path","string[]","0MVN",""],["LiteralPath","string[]","MN",""],["Name","string","1MN",""],["PassThru","sw","",""],["Force","sw","",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Clear-ItemProperty HKCU:\\Software\\MyApp -Name LastFile","Blank a value."]],r:"Remove-ItemProperty"});

/* ================= CONTENT ================= */
c("Get-Content","Management",1,"Reads the content of a file (lines by default) or other item.",{
d:"Returns one string per line, streaming through the pipeline. Use -Raw for one big string (much faster for whole-file regex work). -Tail -Wait is PowerShell's 'tail -f'.",
a:"gc · cat · type",
p:[["Path","string[]","0MVN","File(s) to read. Wildcards allowed."],["LiteralPath","string[]","MN",""],
["TotalCount","long","","Read only the first N lines (aliases -First, -Head)."],
["Tail","int","","Read only the last N lines (alias -Last)."],
["Raw","sw","","Return the whole file as ONE string with newlines preserved."],
["Wait","sw","","Keep the file open and output new lines as they're appended (tail -f). Ctrl+C to stop."],
["ReadCount","long","","Lines per pipeline object (0 = all at once as an array; speeds up big files)."],
["Delimiter","string","","Split on this string instead of newlines."],
["Encoding","Encoding","","utf8 (default, no BOM), utf8BOM, utf8NoBOM, ascii, unicode (UTF-16LE), bigendianunicode, utf32, oem, ansi (7.4+), or a code page number."],
["AsByteStream","sw","","Read bytes instead of text (replaces 5.1's -Encoding Byte)."],
["Stream","string","","Windows NTFS: read an alternate data stream."],
["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Force","sw","",""],["Credential","PSCredential","N",""]],
e:[["Get-Content .\\app.log -Tail 50 -Wait","Live-tail the last 50 lines."],
["(Get-Content .\\list.txt).Count","How many lines."],
["Get-Content .\\data.json -Raw | ConvertFrom-Json","Load JSON (always use -Raw!)."],
["Get-Content .\\big.csv -TotalCount 5","Peek at the first 5 lines."],
["Get-Content .\\image.png -AsByteStream -TotalCount 8 | Format-Hex","Inspect a file's magic bytes."],
["${C:\\temp\\notes.txt}","Variable-syntax shortcut for reading a file."]],
t:["For multi-GB files use [System.IO.File]::ReadLines($path) for raw speed."],
r:"Set-Content Add-Content Select-String Out-File"});

c("Set-Content","Management",1,"Writes (replaces) the content of a file with new text.",{
a:"sc (removed as alias in 7 on non-Windows; use Set-Content)",
p:[["Path","string[]","0MN",""],["LiteralPath","string[]","MN",""],["Value","object[]","1MVN","Content to write (often piped in)."],
["Encoding","Encoding","","Default utf8NoBOM in PS7."],["NoNewline","sw","","Don't add newlines between/after values."],["AsByteStream","sw","","Write raw bytes."],
["Force","sw","","Write to read-only files."],["PassThru","sw","",""],["Stream","string","","NTFS alternate data stream."],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Set-Content .\\hello.txt 'Hello, world'","Create/overwrite a file."],
["(Get-Content .\\cfg.ini) -replace 'Debug=true','Debug=false' | Set-Content .\\cfg.ini","In-place find/replace — the parentheses read the whole file first, so it's safe."],
["$bytes | Set-Content .\\out.bin -AsByteStream","Write binary data."]],
t:["Set-Content writes strings via ToString(); Out-File writes the formatted display. For data, prefer Set-Content."],
r:"Add-Content Get-Content Out-File"});

c("Add-Content","Management",1,"Appends text to a file (creating it if needed).",{
a:"ac",
p:[["Path","string[]","0MN",""],["LiteralPath","string[]","MN",""],["Value","object[]","1MVN",""],["Encoding","Encoding","",""],["NoNewline","sw","",""],["AsByteStream","sw","",""],["Force","sw","",""],["PassThru","sw","",""],["Stream","string","",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Add-Content .\\run.log \"$(Get-Date -Format o) Started\"","Simple timestamped logging."],["Get-ChildItem *.txt | Add-Content -Value '-- reviewed --'","Append a line to many files."]],
r:"Set-Content Out-File -Append"});
c("Clear-Content","Management",2,"Empties a file's contents but keeps the file.",{a:"clc",p:[["Path","string[]","0MN",""],["LiteralPath","string[]","MN",""],["Force","sw","",""],["Stream","string","",""],["Filter","string","",""],["Include","string[]","",""],["Exclude","string[]","",""],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Clear-Content .\\app.log","Truncate a log file to 0 bytes."]],r:"Set-Content Remove-Item"});

/* ================= PROCESSES ================= */
c("Get-Process","Management",1,"Lists running processes with CPU, memory, handles, path, start time and more.",{
a:"gps · ps (Windows)",
p:[["Name","string[]","0NW","Process name(s), without .exe. Wildcards OK."],["Id","int[]","MN","Process ID(s) (alias PID)."],["InputObject","Process[]","MV",""],
["IncludeUserName","sw","","Add the owner user name (needs admin for other users' processes)."],
["Module","sw","","List loaded DLLs/modules of the process."],["FileVersionInfo","sw","","Version info of the executable."]],
e:[["Get-Process | Sort-Object CPU -Descending | Select-Object -First 5","Top 5 CPU hogs."],
["Get-Process | Sort-Object WS -Descending | Select -First 10 Name, Id, @{n='MemMB';e={[int]($_.WS/1MB)}}","Top memory users in MB."],
["Get-Process chrome | Measure-Object WorkingSet64 -Sum","Total RAM used by all Chrome processes."],
["Get-Process -Id $PID","Your own pwsh process."],
["Get-Process -IncludeUserName | Where UserName -like '*alice*'","Processes owned by a user (elevated)."],
["(Get-Process pwsh).Path","Which executable is it running from?"]],
t:["CPU is total processor seconds, not percent. For live % use Get-Counter '\\Process(*)\\% Processor Time' (Windows)."],
r:"Stop-Process Start-Process Wait-Process Get-Counter"});

c("Start-Process","Management",2,"Starts one or more processes — with arguments, as admin, hidden, waiting, with redirected output, etc.",{
a:"saps · start",
p:[["FilePath","string","0M","Program, script, or document to open."],["ArgumentList","string[]","1","Arguments for the program. Quote carefully — a single string is often easiest."],
["WorkingDirectory","string","",""],["Verb","string","","Windows: action like RunAs (elevate), Open, Print, Edit."],["Wait","sw","","Wait for the process (and its descendants) to exit."],
["PassThru","sw","","Output the Process object (to read ExitCode, Id)."],["NoNewWindow","sw","","Run in the current console window."],["WindowStyle","ProcessWindowStyle","","Normal, Hidden, Minimized, Maximized."],
["RedirectStandardOutput","string","","File to receive stdout."],["RedirectStandardError","string","","File to receive stderr."],["RedirectStandardInput","string","","File to feed stdin."],
["Credential","PSCredential","","Run as another user."],["LoadUserProfile","sw","",""],["UseNewEnvironment","sw","","Start with default environment variables, not inherited ones."],
["Environment","hashtable","","7.4+: add/override env vars for the child ($null value removes one)."]],
e:[["Start-Process pwsh -Verb RunAs","Open an elevated PowerShell window (Windows)."],
["$p = Start-Process msiexec -ArgumentList '/i app.msi /qn' -Wait -PassThru; $p.ExitCode","Silent install and check the exit code."],
["Start-Process notepad .\\readme.txt","Open a file in a specific program."],
["Start-Process https://learn.microsoft.com/powershell","Open a URL in the default browser."],
["Start-Process ping -ArgumentList 'github.com' -NoNewWindow -RedirectStandardOutput ping.txt -Wait","Capture a native tool's output to a file."]],
t:["To just run a console program and capture output, call it directly: $out = git status. Start-Process is for launching/elevation/detaching."],
r:"Get-Process Stop-Process Wait-Process Invoke-Item"});

c("Stop-Process","Management",1,"Stops (kills) running processes.",{
a:"kill · spps",
p:[["Id","int[]","0MN",""],["Name","string[]","MN","Process name (alias ProcessName)."],["InputObject","Process[]","0MV",""],["Force","sw","","Kill without prompting (needed for processes you don't own)."],["PassThru","sw","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Stop-Process -Name notepad","Kill all Notepads."],["Get-Process | Where-Object Responding -eq $false | Stop-Process -Force","Kill hung GUI apps."],["Stop-Process -Id 1234 -WhatIf","Dry run."]],
r:"Get-Process Wait-Process"});
c("Wait-Process","Management",2,"Waits for processes to exit.",{p:[["Name","string[]","0MN",""],["Id","int[]","MN",""],["InputObject","Process[]","MV",""],["Timeout","int","1","Seconds."],["Any","sw","","7.3+: return when any one exits."],["PassThru","sw","","7.3+: output the process objects."]],e:[["Start-Process setup.exe; Wait-Process setup -Timeout 600","Wait up to 10 minutes for an installer."]],r:"Start-Process"});
c("Debug-Process","Management",4,"Attaches the system's registered debugger to a running process (Windows).",{p:[["Name","string[]","0M",""],["Id","int[]","0M",""],["InputObject","Process[]","MV",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Debug-Process -Name myapp","Opens Visual Studio/WinDbg attached."]],r:"Get-Process"});

/* ================= SERVICES (Windows) ================= */
c("Get-Service","Management",1,"Lists Windows services with status, start type and dependencies (Windows only).",{
a:"gsv",
p:[["Name","string[]","0VNW","Service name(s) (alias ServiceName)."],["DisplayName","string[]","W","Friendly display name(s)."],["InputObject","ServiceController[]","V",""],
["Include","string[]","",""],["Exclude","string[]","",""],["DependentServices","sw","","Services that depend on this one."],["RequiredServices","sw","","Services this one depends on (alias ServicesDependedOn)."]],
e:[["Get-Service | Where-Object Status -eq Running","Running services."],
["Get-Service -DisplayName *SQL*","Find services by friendly name."],
["Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' }","Auto-start services that are stopped — a classic health check."],
["Get-Service WinRM -RequiredServices","What WinRM needs."],
["Get-Service Spooler | Select-Object *","PS7 adds BinaryPathName, UserName, Description, DelayedAutoStart."]],
r:"Start-Service Stop-Service Restart-Service Set-Service New-Service"});
c("Start-Service","Management",2,"Starts stopped services.",{a:"sasv",p:[["Name","string[]","0MVN",""],["DisplayName","string[]","M",""],["InputObject","ServiceController[]","0MV",""],["PassThru","sw","",""],["Include","string[]","",""],["Exclude","string[]","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Start-Service Spooler -PassThru","Start and show status."]],t:["Requires elevation for most services."],r:"Stop-Service Restart-Service"});
c("Stop-Service","Management",2,"Stops running services.",{a:"spsv",p:[["Name","string[]","0MVN",""],["DisplayName","string[]","M",""],["InputObject","ServiceController[]","0MV",""],["Force","sw","","Also stop dependent services."],["NoWait","sw","","Return immediately."],["PassThru","sw","",""],["Include","string[]","",""],["Exclude","string[]","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Stop-Service wuauserv -Force","Stop Windows Update and dependents."]],r:"Start-Service"});
c("Restart-Service","Management",2,"Stops and then starts services.",{p:[["Name","string[]","0MVN",""],["DisplayName","string[]","M",""],["InputObject","ServiceController[]","0MV",""],["Force","sw","",""],["PassThru","sw","",""],["Include","string[]","",""],["Exclude","string[]","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Restart-Service Spooler","Fix a stuck print queue."],["Get-Service *sql* | Restart-Service -WhatIf","Preview."]],r:"Start-Service Stop-Service"});
c("Suspend-Service","Management",3,"Pauses services that support pausing.",{p:[["Name","string[]","0MVN",""],["DisplayName","string[]","M",""],["InputObject","ServiceController[]","0MV",""],["PassThru","sw","",""],["Include","string[]","",""],["Exclude","string[]","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Get-Service | Where CanPauseAndContinue | Select Name","Which services can pause?"]],r:"Resume-Service"});
c("Resume-Service","Management",3,"Resumes paused services.",{p:[["Name","string[]","0MVN",""],["DisplayName","string[]","M",""],["InputObject","ServiceController[]","0MV",""],["PassThru","sw","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Resume-Service Netlogon","Continue."]],r:"Suspend-Service"});
c("Set-Service","Management",2,"Changes a service's start type, description, display name, credentials, or status.",{
p:[["Name","string","0MVN",""],["InputObject","ServiceController","0MV",""],["DisplayName","string","",""],["Description","string","",""],["StartupType","ServiceStartupType","","Automatic, AutomaticDelayedStart, Manual, Disabled, InvalidValue."],["Status","string","","Running, Stopped, Paused."],["SecurityDescriptorSddl","string","",""],["Credential","PSCredential","","Run-as account (7.0+)."],["Force","sw","",""],["PassThru","sw","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Set-Service -Name Fax -StartupType Disabled","Disable a service."],["Set-Service -Name MyApp -StartupType AutomaticDelayedStart -Status Running","Delayed start and start now."]],
r:"Get-Service New-Service"});
c("New-Service","Management",3,"Creates a new Windows service entry.",{p:[["Name","string","0M",""],["BinaryPathName","string","1M","Executable path plus arguments."],["DisplayName","string","",""],["Description","string","",""],["StartupType","ServiceStartupType","",""],["Credential","PSCredential","",""],["DependsOn","string[]","",""],["SecurityDescriptorSddl","string","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["New-Service -Name MyAgent -BinaryPathName 'C:\\Agent\\agent.exe --service' -StartupType Automatic -DisplayName 'My Agent'","Register an executable as a service."]],r:"Remove-Service Set-Service"});
c("Remove-Service","Management",3,"Deletes a Windows service (PS 6+).",{p:[["Name","string","0MVN",""],["InputObject","ServiceController","0MV",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Remove-Service MyAgent","Delete the service registration."]],r:"New-Service"});

/* ================= DRIVES & PROVIDERS ================= */
c("Get-PSDrive","Management",2,"Lists drives in the session: file system, registry, Env, Variable, Function, Alias, Cert, WSMan, Temp...",{
a:"gdr",p:[["Name","string[]","0VN",""],["LiteralName","string[]","N",""],["PSProvider","string[]","N",""],["Scope","string","",""]],
e:[["Get-PSDrive","Every drive with Used/Free space."],["Get-PSDrive -PSProvider FileSystem","Just disks."],["Get-PSDrive C | Select Used, Free","Disk space."]],
t:["PowerShell 7 adds the Temp: drive mapped to your temp folder."],r:"New-PSDrive Get-PSProvider"});
c("New-PSDrive","Management",2,"Creates a temporary or persistent drive mapped to a location (folder, share, registry key).",{
a:"ndr · mount",p:[["Name","string","0MN","Drive name without colon."],["PSProvider","string","1MN","FileSystem, Registry, Certificate..."],["Root","string","2MN","Location the drive maps to."],["Description","string","N",""],["Scope","string","N","Global/Local/Script."],["Persist","sw","N","Windows: create a real mapped network drive visible in Explorer."],["Credential","PSCredential","N",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["New-PSDrive -Name Proj -PSProvider FileSystem -Root C:\\Users\\me\\source\\repos; cd Proj:","A short drive for a long path."],["New-PSDrive -Name HKU -PSProvider Registry -Root HKEY_USERS","Expose HKEY_USERS."],["New-PSDrive -Name Z -PSProvider FileSystem -Root \\\\srv\\share -Persist -Credential (Get-Credential)","Map a network drive."]],
r:"Remove-PSDrive Get-PSDrive"});
c("Remove-PSDrive","Management",2,"Removes a PowerShell drive.",{a:"rdr",p:[["Name","string[]","0MN",""],["LiteralName","string[]","MN",""],["PSProvider","string[]","N",""],["Scope","string","",""],["Force","sw","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Remove-PSDrive Proj","Unmap."]],r:"New-PSDrive"});
c("Get-PSProvider","Management",3,"Lists PowerShell providers — the plug-ins that expose data stores as drives.",{p:[["PSProvider","string[]","0",""]],e:[["Get-PSProvider","FileSystem, Registry, Alias, Environment, Function, Variable, Certificate, WSMan..."],["Get-Help about_FileSystem_Provider","Provider-specific parameters and behaviour."]],r:"Get-PSDrive"});

/* ================= COMPUTER ================= */
c("Get-ComputerInfo","Management",2,"Returns a huge object of system and OS facts: OS version, BIOS, CPU, memory, domain, uptime... (Windows).",{
a:"gin",p:[["Property","string[]","0W","Only these properties (much faster)."]],
e:[["Get-ComputerInfo -Property OsName, OsVersion, CsTotalPhysicalMemory, OsLastBootUpTime","Quick system summary."],["Get-ComputerInfo -Property *Bios*","BIOS details."]],
r:"Get-CimInstance Get-Uptime"});
c("Get-HotFix","Management",2,"Lists installed Windows updates (QFE hotfixes).",{p:[["Id","string[]","0","KB number(s)."],["Description","string[]","W","Update, Security Update, Hotfix..."],["ComputerName","string[]","N",""],["Credential","PSCredential","",""]],
e:[["Get-HotFix | Sort-Object InstalledOn -Descending | Select -First 10","Most recent updates."],["Get-HotFix -Id KB5034441","Is this KB installed?"]],r:"Get-ComputerInfo"});
c("Restart-Computer","Management",2,"Restarts the local or remote computers.",{p:[["ComputerName","string[]","0VN",""],["Force","sw","","Close apps forcibly."],["Wait","sw","","Wait until restarted computers are back."],["For","WaitForServiceTypes","","With -Wait: PowerShell, WinRM, Wmi."],["Timeout","int","",""],["Delay","int16","","Polling interval seconds."],["Credential","PSCredential","",""],["WsmanAuthentication","string","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Restart-Computer -Force","Reboot now."],["Restart-Computer -ComputerName SRV1,SRV2 -Wait -For PowerShell -Timeout 600","Reboot servers and wait until remoting works again."]],r:"Stop-Computer"});
c("Stop-Computer","Management",2,"Shuts down local or remote computers.",{p:[["ComputerName","string[]","0VN",""],["Force","sw","",""],["Credential","PSCredential","",""],["WsmanAuthentication","string","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Stop-Computer -Force","Shut down now."]],r:"Restart-Computer"});
c("Rename-Computer","Management",3,"Renames a computer (takes effect after restart).",{p:[["NewName","string","0MN",""],["ComputerName","string","N",""],["DomainCredential","PSCredential","",""],["LocalCredential","PSCredential","",""],["Force","sw","",""],["PassThru","sw","",""],["Restart","sw","","Reboot afterwards."],["WsmanAuthentication","string","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Rename-Computer -NewName WS-042 -Restart","Rename and reboot."]],r:"Restart-Computer"});
c("Test-Connection","Management",1,"Sends ICMP pings (or tests TCP ports / traceroute / MTU) to remote hosts.",{
d:"Rewritten in PowerShell 7: cross-platform, with -TcpPort, -Traceroute, -MtuSize, -Repeat and -Quiet (boolean). Output objects are TestConnectionCommand+PingStatus with Latency, Status, Address.",
p:[["TargetName","string[]","0MVN","Host names or IPs (alias ComputerName)."],["Count","int","","Number of pings (default 4)."],["Repeat","sw","","Ping continuously (like ping -t)."],["Quiet","sw","","Return True/False only."],["TcpPort","int","M","Test a TCP port instead of ICMP."],["Traceroute","sw","M","Trace the route."],["MtuSize","sw","M","Discover path MTU."],["Ping","sw","",""],["Delay","int","","Seconds between pings."],["TimeoutSeconds","int","",""],["BufferSize","int","",""],["MaxHops","int","",""],["DontFragment","sw","",""],["IPv4","sw","",""],["IPv6","sw","",""],["ResolveDestination","sw","",""],["Source","string","",""]],
e:[["Test-Connection github.com -Count 2","Basic ping."],["if (Test-Connection 8.8.8.8 -Count 1 -Quiet) { 'online' }","Boolean check in scripts."],["Test-Connection db01 -TcpPort 1433","Is SQL Server's port open?"],["Test-Connection 1.1.1.1 -Traceroute","Traceroute."],["Test-Connection server -Repeat","Continuous ping, Ctrl+C to stop."]],
r:"Test-NetConnection Resolve-DnsName"});

/* ================= CLIPBOARD, TIME, RECYCLE ================= */
c("Get-Clipboard","Management",1,"Reads the clipboard's text.",{a:"gcb",p:[["Raw","sw","","Return as one string instead of lines."]],e:[["Get-Clipboard | ConvertFrom-Csv","Paste a spreadsheet selection as objects."],["(Get-Clipboard -Raw).Length","Character count of clipboard."]],t:["On Linux requires xclip or wl-clipboard."],r:"Set-Clipboard"});
c("Set-Clipboard","Management",1,"Puts text into the clipboard.",{a:"scb",p:[["Value","string[]","0MVN",""],["Append","sw","","Add to existing clipboard text."],["PassThru","sw","",""],["AsOSC52","sw","","7.4+: use the OSC 52 terminal escape (works over SSH)."],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Get-Process | Out-String | Set-Clipboard","Copy command output."],["(Get-Location).Path | scb","Copy current path."]],r:"Get-Clipboard"});
c("Get-TimeZone","Management",2,"Gets the current or available time zones.",{p:[["Name","string[]","0",""],["Id","string[]","",""],["ListAvailable","sw","",""]],e:[["Get-TimeZone","Your time zone."],["Get-TimeZone -ListAvailable | Where DisplayName -like '*Central*'","Find a zone Id."]],r:"Set-TimeZone Get-Date"});
c("Set-TimeZone","Management",3,"Sets the system time zone (Windows, admin).",{p:[["Name","string","0M",""],["Id","string","M","e.g. 'Central Standard Time'."],["InputObject","TimeZoneInfo","MV",""],["PassThru","sw","",""],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Set-TimeZone -Id 'Central Standard Time'","Change zone."]],r:"Get-TimeZone"});
c("Clear-RecycleBin","Management",2,"Empties the Recycle Bin (Windows).",{p:[["DriveLetter","string[]","0VN",""],["Force","sw","","Skip confirmation."],["WhatIf","sw","",""],["Confirm","sw","",""]],e:[["Clear-RecycleBin -Force","Empty all bins without prompting."],["Clear-RecycleBin -DriveLetter D","Just D:."]],r:"Remove-Item"});

/* ================= TRANSCRIPT (Host module) ================= */
c("Start-Transcript","Host",1,"Records everything in the session (commands and output) to a text file.",{
p:[["Path","string","0","Transcript file. Default: Documents\\PowerShell_transcript.<host>.<random>.<timestamp>.txt."],["LiteralPath","string","",""],["OutputDirectory","string","","Folder for auto-named transcripts."],["Append","sw","","Add to an existing file."],["Force","sw","","Overwrite read-only files."],["NoClobber","sw","","Fail rather than overwrite."],["IncludeInvocationHeader","sw","","Log a timestamp header before each command."],["UseMinimalHeader","sw","","Shorter header (7.2+)."],["WhatIf","sw","",""],["Confirm","sw","",""]],
e:[["Start-Transcript -Path C:\\Logs\\session.txt -Append","Record your work."],["Start-Transcript -OutputDirectory $HOME\\transcripts -IncludeInvocationHeader","Auto-named, with per-command timestamps (great in $PROFILE)."]],
r:"Stop-Transcript"});
c("Stop-Transcript","Host",1,"Stops the current transcript.",{e:[["Stop-Transcript","Prints the transcript path."]],r:"Start-Transcript"});

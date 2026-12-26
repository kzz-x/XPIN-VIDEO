[CmdletBinding()]
param([ValidateSet('video','cli','both')][string]$Scope='video')
$ErrorActionPreference = 'Stop'
$identity = [Security.Principal.WindowsIdentity]::GetCurrent()
$name = 'Chadian-Company-' + $identity.User.Value.Split('-')[-1] + '-Daily'
$root = (Get-Item -LiteralPath $PSScriptRoot).FullName
$client = Join-Path $root 'daily.cjs'
$node = (Get-Command node.exe -CommandType Application | Select-Object -First 1).Source
if ($root.StartsWith('\\') -or (Test-Path -LiteralPath (Join-Path $root '.git'))) { throw 'Use a local, reviewed copy outside a Git worktree.' }
if ([int](& $node -p "process.versions.node.split('.')[0]") -lt 24) { throw 'Node.js 24 or later required.' }
Get-Command git.exe -CommandType Application | Out-Null
if ($Scope -ne 'video') { Get-Command gh.exe -CommandType Application | Out-Null }
& $node $client $Scope status
if ($LASTEXITCODE -ne 0) { throw 'Local verification failed. Check the registered edition and files.' }
$action = New-ScheduledTaskAction -Execute $node -Argument ('"' + $client + '" ' + $Scope + ' update') -WorkingDirectory $root
$triggers = @((New-ScheduledTaskTrigger -Daily -At '10:30'),(New-ScheduledTaskTrigger -AtLogOn -User $identity.Name))
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 30)
$principal = New-ScheduledTaskPrincipal -UserId $identity.Name -LogonType Interactive -RunLevel Limited
$found = Get-ScheduledTask -TaskPath '\' -TaskName $name -ErrorAction SilentlyContinue
if ($found) {
  if ($found.Actions.Count -ne 1 -or $found.Actions[0].Execute -ne $node -or $found.Actions[0].Arguments -ne $action.Arguments -or $found.Actions[0].WorkingDirectory -ne $root) { throw 'Task name already in use. Inspect existing settings first.' }
  Write-Output "Already registered $name"
} else {
  Register-ScheduledTask -TaskPath '\' -TaskName $name -Description 'Check and update selected Chadian packages for this account at sign-in and daily at 10:30.' -Trigger $triggers -Action $action -Settings $settings -Principal $principal | Select-Object TaskName,State
}

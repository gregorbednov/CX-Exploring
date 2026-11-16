param([string]$Directory)
$ErrorActionPreference='Stop'
if([IntPtr]::Size -ne 4){throw 'x86 PowerShell required'}
$com=New-Object -ComObject 'Omron.CXP.KBase.KBaseComp2'
try {
 [IO.File]::WriteAllText((Join-Path $Directory 'ready.txt'),[string]$PID)
 $deadline=[DateTime]::UtcNow.AddSeconds(90)
 while(-not (Test-Path -LiteralPath (Join-Path $Directory 'continue.txt'))){if([DateTime]::UtcNow -gt $deadline){throw 'Observer rendezvous timeout'};Start-Sleep -Milliseconds 100}
 foreach($cpu in @(@('CJ1M','CPU21'),@('CJ1H-H','CPU65'))){
  $init=$com.Initialise($cpu[0],$cpu[1])
  [ordered]@{kind='init';device=$cpu[0];cpu=$cpu[1];result=$init} | ConvertTo-Json -Compress
  foreach($instruction in @('LD','LD(000)','OUT','MOV(021)')){
   foreach($operand in @('W0.00','W0.15','W1.00','CIO0.00','H0.00','INVALID')){
    try{$value=$com.ValidateInstructionOperand($instruction,$operand,0,0);[ordered]@{kind='result';instruction=$instruction;operand=$operand;result=$value} | ConvertTo-Json -Compress}
    catch{[ordered]@{kind='error';instruction=$instruction;operand=$operand;message=$_.Exception.Message} | ConvertTo-Json -Compress}
   }
  }
 }
}finally{[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($com)}

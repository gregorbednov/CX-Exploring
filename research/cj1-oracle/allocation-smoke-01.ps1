$ErrorActionPreference='Stop'
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;
using TYPEATTR = System.Runtime.InteropServices.ComTypes.TYPEATTR;
public static class AllocationEvents {
 [DllImport("oleaut32.dll",CharSet=CharSet.Unicode,PreserveSig=false)]
 static extern void LoadTypeLibEx(string file,int kind,out ITypeLib library);
 static Guid iid;
 static Func<int,int> boolSize,wordSize;
 public static List<int> Bases=new List<int>();
 public static void Attach(object document) {
  ITypeLib library;LoadTypeLibEx(@"C:\Program Files (x86)\OMRON\CX-One\CX-Programmer\PHeadDoc.dll",2,out library);
  for(int i=0;i<library.GetTypeInfoCount();i++) {
   ITypeInfo info;library.GetTypeInfo(i,out info);string name,doc,help;int context;info.GetDocumentation(-1,out name,out doc,out context,out help);
   if(name=="_ICXP_POUHeadDocEvents2") {IntPtr pointer;info.GetTypeAttr(out pointer);try{iid=((TYPEATTR)Marshal.PtrToStructure(pointer,typeof(TYPEATTR))).guid;}finally{info.ReleaseTypeAttr(pointer);}}
   Marshal.ReleaseComObject(info);
  }
  Marshal.ReleaseComObject(library);
  if(iid==Guid.Empty)throw new Exception("Missing source interface");
  boolSize=b=>{Bases.Add(b);return 0;};wordSize=b=>{Bases.Add(b);return 0;};
  ComEventsHelper.Combine(document,iid,10,boolSize);ComEventsHelper.Combine(document,iid,11,wordSize);
 }
 public static void Detach(object document){ComEventsHelper.Remove(document,iid,10,boolSize);ComEventsHelper.Remove(document,iid,11,wordSize);}
}
'@
$doc=$null
try {
 if([IntPtr]::Size -ne 4){throw 'x86 required'}
 $doc=New-Object -ComObject Omron.CXP.POUHeadDoc.Doc2
 [AllocationEvents]::Attach($doc)
 'CREATED'
 'COUNT='+$doc.GetItemCount()
 foreach($base in 0..4){$bits=0;$words=0;$doc.GetUsedBOOLAndWORDSize($base,[ref]$bits,[ref]$words);"USED $base bits=$bits words=$words"}
 foreach($base in 0..4){'EARLYSIZE '+$base+'='+$doc.GetMemorySize($base)}
 foreach($name in @('EN','ENO')) {
  $variable=[string]$name;$offset=[string]''
  $result=$doc.GetAddressOffset([ref]$variable,[ref]$offset)
  "BEFORE $name result=$result name=$variable offset=$offset"
 }
 foreach($declaration in @(@(0,'TIMER_1',13),@(0,'TIMER_2',13),@(0,'ON',0),@(1,'PV',1),@(1,'PN',1),@(1,'IN',0),@(2,'OUT',0))) {
  $doc.AddVariable([int]$declaration[0],[string]$declaration[1],[int]$declaration[2],0,'','','',0,0)
  'ADDED '+$declaration[1]
 }
 'COUNT='+$doc.GetItemCount()
 foreach($base in 0..4){$bits=0;$words=0;$doc.GetUsedBOOLAndWORDSize($base,[ref]$bits,[ref]$words);"USED $base bits=$bits words=$words"}
 foreach($base in 0..4){'EARLYSIZE '+$base+'='+$doc.GetMemorySize($base)}
 $dispatch=[Runtime.InteropServices.Marshal]::GetIDispatchForObject($doc)
 try {$table=[Runtime.InteropServices.Marshal]::ReadIntPtr($dispatch);$module=Get-Process -Id $PID|ForEach-Object {$_.Modules}|Where-Object ModuleName -eq 'PHeadDoc.dll';foreach($slot in @(56,60,388)){$pointer=[Runtime.InteropServices.Marshal]::ReadIntPtr($table,$slot);'API '+$slot+' RVA='+([long]$pointer.ToInt64()-[long]$module.BaseAddress.ToInt64()).ToString('x')}}finally{[void][Runtime.InteropServices.Marshal]::Release($dispatch)}
 foreach($name in @('EN','ENO','TIMER_1','TIMER_2','ON','PV','PN','IN','OUT')) {
  $variable=[string]$name;$offset=[string]''
  $result=$doc.GetAddressOffset([ref]$variable,[ref]$offset)
  "AFTER $name result=$result name=$variable offset=$offset"
 }
 foreach($base in 0..4){'SIZE '+$base+'='+$doc.GetMemorySize($base)}
 'DONE'
 'EVENTBASES='+([AllocationEvents]::Bases -join ',')
} catch {$_|Out-String|Write-Output;exit 1} finally {if($doc){[AllocationEvents]::Detach($doc);[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($doc)}}

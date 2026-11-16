const request = {"binary":"C:\\Program Files (x86)\\OMRON\\CX-One\\CX-Programmer\\CX-Pdata.dll","compilerSHA256":"a32ada50d87bc39697ca7c57337b8e64b14e59bca54d54791929cbe7db678141","requestSHA256":"aca3b39ed9ceab945400a984d88d106ab383f52b891d0b663a7ec46700033fb9","timerCounterMode":"bcd","profiles":[{"device":"CJ1M","cpu":"CPU21"},{"device":"CJ1H-H","cpu":"CPU65"}],"cases":[{"id":"program-0","instructions":[{"operands":["T3072","BR0"],"mnemonic":"~MOVRW(561)"},{"operands":["C3072","BR1"],"mnemonic":"~MOVRW(561)"},{"operands":["#9FFF","BR2"],"mnemonic":"~MOVL(498)"},{"operands":["H512","BR3"],"mnemonic":"~MOVR(560)"},{"operands":["H1408","BR4"],"mnemonic":"~MOVR(560)"},{"operands":["FI0"],"mnemonic":"LD"},{"operands":["FI0"],"mnemonic":"RSET"},{"operands":["1,BR3"],"mnemonic":"#SET"},{"operands":[",-IR62","2,BR3"],"mnemonic":"~BMOV(559)"},{"operands":[",-IR63","2,BR3"],"mnemonic":"~MOV(021)"},{"operands":[",-IR63","1,BR3"],"mnemonic":"~MOV(021)"},{"operands":[",-IR62",",BR3"],"mnemonic":"~BMOV(559)"},{"operands":["&1024"],"mnemonic":"FBBCALL"},{"operands":["1,BR3",",IR62+"],"mnemonic":"~BMOV(559)"},{"operands":["3,BR3",",IR62+"],"mnemonic":"~BMOV(559)"},{"operands":[],"mnemonic":"FBIRET"}],"instanceNumber":0,"bases":[{"address":"T3072","size":2},{"address":"C3072","size":0},{"address":"#00009FFF","size":0},{"address":"H512","size":3},{"address":"H1408","size":0}],"operands":[],"bodyNumber":1024,"mnemonic":"BLINK"},{"id":"program-1","instructions":[{"operands":["T3074","BR0"],"mnemonic":"~MOVRW(561)"},{"operands":["C3072","BR1"],"mnemonic":"~MOVRW(561)"},{"operands":["#9FFF","BR2"],"mnemonic":"~MOVL(498)"},{"operands":["H515","BR3"],"mnemonic":"~MOVR(560)"},{"operands":["H1408","BR4"],"mnemonic":"~MOVR(560)"},{"operands":["FI3"],"mnemonic":"LD"},{"operands":["FI3"],"mnemonic":"RSET"},{"operands":["1,BR3"],"mnemonic":"#SET"},{"operands":[",-IR62","2,BR3"],"mnemonic":"~BMOV(559)"},{"operands":[",-IR63","2,BR3"],"mnemonic":"~MOV(021)"},{"operands":[",-IR63","1,BR3"],"mnemonic":"~MOV(021)"},{"operands":[",-IR62",",BR3"],"mnemonic":"~BMOV(559)"},{"operands":["&1024"],"mnemonic":"FBBCALL"},{"operands":["1,BR3",",IR62+"],"mnemonic":"~BMOV(559)"},{"operands":["3,BR3",",IR62+"],"mnemonic":"~BMOV(559)"},{"operands":[],"mnemonic":"FBIRET"}],"instanceNumber":3,"bases":[{"address":"T3074","size":2},{"address":"C3072","size":0},{"address":"#00009FFF","size":0},{"address":"H515","size":3},{"address":"H1408","size":0}],"operands":[],"bodyNumber":1024,"mnemonic":"BLINK"}],"probe":"fb-instance-program-v1","programType":16};
'use strict';
// Real program-object compilation of explicit mnemonic lists, not a PLC image.
let sequence=0;
function emit(kind,fields){console.log('CJ1_INSTRUCTION '+JSON.stringify(Object.assign({schemaVersion:1,kind,sequence:sequence++},fields)));}
function text(pointer){let result='';for(let i=0;i<1024;i++){const c=pointer.add(i).readU8();if(!c)return result;result+=String.fromCharCode(c);}throw new Error('string too long');}
setImmediate(()=>{
 try{
  if(Process.arch!=='ia32' || request.probe!=='fb-instance-program-v1' || request.programType!==16 || request.timerCounterMode!=='bcd')throw new Error('invalid program probe');
  const library=Module.load(request.binary);library.ensureInitialized();
  const native=(rva,result,args,abi='thiscall')=>new NativeFunction(library.base.add(rva),result,args,abi);
  const stringCtor=native(0x24e2de,'pointer',['pointer','pointer']),stringDtor=native(0x24e2a2,'void',['pointer']);
  const kbaseCtor=native(0x1b96e5,'pointer',['pointer']),kbaseDtor=native(0x1b9cf0,'void',['pointer']);
  const setPLC=native(0x1ba36d,'int',['pointer','pointer','pointer']),setBCD=native(0x1cf6b3,'void',['pointer']);
  const setUseFB=native(0x1cf742,'void',['pointer','int']),getUseFB=native(0x1cf79a,'int',['pointer']);
  const setBase=native(0x1ce5b2,'int',['pointer','int','pointer','int']);
  const programCtor=native(0x1d5677,'pointer',['pointer']),programDtor=native(0x1d5c77,'void',['pointer']);
  const compile=native(0x1e3eef,'int',['pointer','pointer','int']),deleteProgram=native(0x1d60fa,'void',['pointer']);
  const setType=native(0x1d6216,'void',['pointer','int']),setNumber=native(0x12e60,'void',['pointer','int']),setBody=native(0x21eb8f,'void',['pointer','int']);
  const setSize=native(0x1d6276,'int',['pointer','int','int']);
  const generate=native(0x1e3bde,'pointer',['pointer','pointer','pointer']),add=native(0x1d62a8,'void',['pointer','pointer']);
  const getBinary=native(0x1d68cf,'pointer',['pointer','pointer']);
  const getProc=new NativeFunction(Process.getModuleByName('kernel32.dll').getExportByName('GetProcAddress'),'pointer',['pointer','pointer'],'stdcall');
  const mfc=Process.enumerateModules().find(x=>x.name.toLowerCase()==='mfc42.dll');if(!mfc)throw new Error('missing MFC');
  const ordinal=(id,result,args)=>new NativeFunction(getProc(mfc.base,ptr(id)),result,args,'thiscall');
  const arrayCtor=ordinal(541,'pointer',['pointer']),arrayDtor=ordinal(801,'void',['pointer']),arraySet=ordinal(5861,'void',['pointer','int','pointer']);
  const retained=[],owned=[];
  function string(value){const object=Memory.alloc(4),chars=Memory.allocUtf8String(value);retained.push(object,chars);stringCtor(object,chars);owned.push(object);return object;}
  function list(program){const result=[],header=program.add(0x210),expected=header.add(12).readU32();if(expected>128)throw new Error('list bound');let node=header.add(4).readPointer();while(!node.isNull()){if(result.length>=expected)throw new Error('list cycle');const child=node.add(8).readPointer(),count=child.add(0x34).readU8(),buffer=child.add(0xc).readPointer(),words=[];if(count>128)throw new Error('instruction bound');for(let i=0;i<count;i++)words.push(buffer.add(i*4).readU32());result.push({mnemonic:text(child.add(0x38).readPointer()),flags:child.add(0x30).readU32(),words});node=node.readPointer();}if(result.length!==expected)throw new Error('list count');return result;}
  native(0x1ba0e1,'void',[],'mscdecl')();
  const size=library.base.add(0x2726bc).readU32();if(size!==752)throw new Error('program size');
  const kbase=Memory.alloc(0x4000);retained.push(kbase);kbaseCtor(kbase);
  emit('begin',{probe:request.probe,compilerSHA256:request.compilerSHA256,requestSHA256:request.requestSHA256,architecture:Process.arch,programType:16,unitVersion:null,timerCounterMode:'bcd',fullProgramCompiled:false,objectSize:size});
  let count=0;
  try{
   for(const cpu of request.profiles){
    if(setPLC(kbase,string(cpu.device),string(cpu.cpu))!==1)throw new Error('SetPLC failed');setBCD(kbase);setUseFB(kbase,1);
    if(getUseFB(kbase)!==1)throw new Error('FB mode');
    const descriptor=kbase.add(0x2d50).readPointer();emit('profile',{device:cpu.device,cpu:cpu.cpu,selector:descriptor.add(0x44).readU32(),familyMaskLow:descriptor.add(0x68).readU32(),familyMaskHigh:descriptor.add(0x6c).readU32(),timerModeBcd:1,timerModeBinary:0,useFunctionBlocks:1});
    for(const test of request.cases){
     if(!Array.isArray(test.instructions)||test.instructions.length>64||!Array.isArray(test.bases)||test.bases.length!==5)throw new Error('invalid program input');
     const program=Memory.alloc(size);retained.push(program);programCtor(program);
     try{
      const bootstrapResult=compile(program,kbase,0);deleteProgram(program);
      setType(program,16);setNumber(program,test.instanceNumber);setBody(program,test.bodyNumber);
      for(let i=0;i<5;i++){if(setBase(kbase,i,string(test.bases[i].address),test.bases[i].size)!==1 || setSize(program,i,test.bases[i].size)!==1)throw new Error('base setup failed');}
      for(const instruction of test.instructions){
       const array=Memory.alloc(20);retained.push(array);arrayCtor(array);
       try{instruction.operands.forEach((operand,i)=>{const value=Memory.allocUtf8String(operand);retained.push(value);arraySet(array,i,value);});const name=Memory.allocUtf8String(instruction.mnemonic);retained.push(name);const child=generate(program,name,array);if(child.isNull())throw new Error('GenerateInst failed');add(program,child);}finally{arrayDtor(array);}
      }
      const before=list(program),compileResult=compile(program,kbase,0),after=list(program),length=Memory.alloc(4);retained.push(length);
      const buffer=getBinary(program,length),words=[],n=length.readS32();if(n<0||n>256||(n&&buffer.isNull()))throw new Error('binary bound');for(let i=0;i<n;i++)words.push(buffer.add(i*4).readU32());
      emit('case',{id:test.id,device:cpu.device,cpu:cpu.cpu,mnemonic:test.mnemonic,operands:test.operands,bootstrapResult,compileResult,before,after,words,accepted:compileResult===1&&words.length>0});count++;
     }finally{programDtor(program);}
    }
   }
  }finally{for(const object of owned.reverse())stringDtor(object);kbaseDtor(kbase);}
  emit('done',{caseCount:count});
 }catch(error){emit('error',{message:String(error),stack:error.stack});}
});

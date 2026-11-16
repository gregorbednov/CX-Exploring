'use strict';
let sequence=0;
function emit(kind,fields){console.log('CJ1_NATIVE '+JSON.stringify(Object.assign({kind,sequence:sequence++},fields)));}
function ctext(address){let value='';for(let i=0;i<256;i++){const n=address.add(i).readU8();if(!n)return value;value+=String.fromCharCode(n);}return value;}
setImmediate(()=>{
try{
 emit('stage',{name:'load'});
 const library=Module.load('C:\\Program Files (x86)\\OMRON\\CX-One\\CX-Programmer\\CX-Pdata.dll');
 library.ensureInitialized();
 const native=(rva,returns,args,abi='thiscall')=>new NativeFunction(library.base.add(rva),returns,args,abi);
 const stringCtor=native(0x24e2de,'pointer',['pointer','pointer']);
 const keep=[];
 function string(value){const object=Memory.alloc(4);const chars=Memory.allocUtf8String(value);keep.push(object,chars);stringCtor(object,chars);return object;}
 const initLanguage=native(0x1ba0e1,'void',[],'mscdecl');
 const kbaseCtor=native(0x1b96e5,'pointer',['pointer']);
 const setPLC=native(0x1ba36d,'int',['pointer','pointer','pointer']);
 const instructionCtor=native(0x16a25a,'pointer',['pointer']);
 const initialise=native(0x16a9e0,'int',['pointer','pointer','pointer','int']);
 const operandEncode=native(0x32d70,'uint32',['pointer','pointer','pointer','pointer','int','int']);
 const encode=native(0x16d735,'int',['pointer','pointer']);
 emit('stage',{name:'language'});initLanguage();
 const kbase=Memory.alloc(0x4000);keep.push(kbase);
 emit('stage',{name:'kbase-constructor'});kbaseCtor(kbase);
 for(const cpu of [['CJ1M','CPU21'],['CJ1H-H','CPU65']]){
  emit('stage',{name:'set-plc',device:cpu[0],cpu:cpu[1]});
  const selected=setPLC(kbase,string(cpu[0]),string(cpu[1]));
  const descriptor=kbase.add(0x2d50).readPointer();
  emit('profile',{device:cpu[0],cpu:cpu[1],selected,selector:descriptor.add(0x44).readU32(),low:descriptor.add(0x68).readU32(),high:descriptor.add(0x6c).readU32()});
  for(const test of [['LD','W0.00'],['LD','W0.15'],['LD','W1.00'],['LD','CIO0.00'],['LD','H0.00'],['OUT','W0.01'],['END',null],['LD','W0.16'],['LD','INVALID']]){
   const instance=Memory.alloc(0x100);keep.push(instance);instructionCtor(instance);
   const initialized=initialise(instance,kbase,string(test[0]),0);
   emit('initialized',{mnemonic:test[0],operand:test[1],initialized,definition:instance.add(0x2c).readPointer().toString()});
   if(!initialized)continue;
   const definition=instance.add(0x2c).readPointer();
   const validation=test[1]===null?0:operandEncode(definition,kbase,instance,string(test[1]),0,0);
   if(validation!==0){emit('rejected',{mnemonic:test[0],operand:test[1],validation});continue;}
   const normalized=test[1]===null?null:instance.add(0x10).readPointer().add(4).readU32();
   emit('stage',{name:'encode',mnemonic:test[0],operand:test[1]});
   const result=encode(instance,kbase);
   const count=instance.add(0x34).readU8();const buffer=instance.add(0x0c).readPointer();
   const words=[];for(let i=0;i<count;i++)words.push(buffer.add(i*4).readU32());
   emit('encoded',{device:cpu[0],cpu:cpu[1],mnemonic:test[0],operand:test[1],result,normalized,count,words});
  }
 }
 emit('done',{});
}catch(error){emit('error',{message:String(error),stack:error.stack});}
});

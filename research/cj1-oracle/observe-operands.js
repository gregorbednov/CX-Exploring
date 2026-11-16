'use strict';
let serial = 0;
function emit(kind, fields) { console.log('CJ1_OPERANDS ' + JSON.stringify(Object.assign({ kind, serial: serial++, pid: Process.id }, fields))); }
function text(pointer) { let result=''; for(let i=0;i<256;i++){const c=pointer.add(i).readU8();if(!c)return result;result+=String.fromCharCode(c);}return result; }
function reportError(error) { emit('observer-error',{message:String(error)}); }
Process.attachModuleObserver({onAdded(module){
 if(module.name.toLowerCase()!=='cx-pdata.dll')return;
 if(Process.arch!=='ia32')throw new Error('x86 required');
 Interceptor.attach(module.base.add(0x1ba4b2),{
  onEnter(){this.kbase=this.context.ecx;},
  onLeave(result){if(result.toInt32()!==1)return;try{const descriptor=this.kbase.add(0x2d50).readPointer();emit('profile',{kbase:this.kbase.toString(),selector:descriptor.add(0x44).readU32(),low:descriptor.add(0x68).readU32(),high:descriptor.add(0x6c).readU32()});}catch(error){reportError(error);}}
 });
 Interceptor.attach(module.base.add(0x32d70),{
  onEnter(args){this.instruction=this.context.ecx;this.instance=args[1];this.index=args[3].toInt32();try{this.operand=text(args[2].readPointer());this.mnemonic=text(this.instruction.add(12).readPointer());}catch(error){reportError(error);}},
  onLeave(result){try{const operands=this.instance.add(0x10).readPointer();emit('operand',{mnemonic:this.mnemonic,operand:this.operand,index:this.index,result:result.toUInt32(),value:operands.isNull()?null:operands.add(this.index*0x30+4).readU32(),flags:operands.isNull()?null:operands.add(this.index*0x30+8).readU32()});}catch(error){reportError(error);}}
 });
 emit('ready',{module:module.name,base:module.base.toString()});
}});
emit('attached',{});

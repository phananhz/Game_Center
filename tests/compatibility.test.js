const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(require.resolve('../public/compatibility.js'),'utf8');
test('IE and Windows Phone receive compatibility layout while modern phones keep their normal layout',()=>{
 for(const [ua,mode,expected] of [['IEMobile/11.0',undefined,true],['Windows Phone 10.0',undefined,true],['Mozilla',11,true],['Android Chrome',undefined,false]]){
  const document={documentMode:mode,documentElement:{className:'existing'}},window={};
  vm.runInNewContext(source,{window,document,navigator:{userAgent:ua}});
  assert.equal(window.LegacyMobile,expected);assert.equal(document.documentElement.className.includes('legacy-mobile'),expected);
  assert.ok(document.documentElement.className.startsWith('existing'));
 }
});

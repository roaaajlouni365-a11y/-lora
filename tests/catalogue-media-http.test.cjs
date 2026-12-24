const {test}=require('node:test');
const assert=require('node:assert/strict');
const base=process.env.ELORA_TEST_URL||'http://localhost:5050';

test('compact catalogue preserves product data and serves identical image bytes with ETag validation',async()=>{
  const raw=await fetch(base+'/Customer/api/state');assert.equal(raw.status,200);
  const original=await raw.json();
  const compact=await fetch(base+'/Customer/api/state?compactMedia=true');assert.equal(compact.status,200);
  assert.match(compact.headers.get('cache-control'),/no-store/);
  const smaller=await compact.json();
  const before=original.keys.shopProducts,after=smaller.keys.shopProducts;
  assert.equal(after.length,before.length);
  let checked=0;
  for(let i=0;i<before.length;i++){
    const a=before[i],b=after[i];
    assert.deepEqual({...b,image:a.image},a);
    if(!/^data:image\//i.test(a.image||'')){assert.equal(b.image,a.image);continue;}
    assert.ok(/^\/Customer\/api\/catalogue-images\//.test(b.image),'Compact response must use the image endpoint');
    if(checked++)continue;
    const image=await fetch(base+b.image);assert.equal(image.status,200);
    assert.deepEqual(Buffer.from(await image.arrayBuffer()),Buffer.from(a.image.split(',')[1],'base64'));
    assert.equal(image.headers.get('x-content-type-options'),'nosniff');
    const cached=await fetch(base+b.image,{headers:{'If-None-Match':image.headers.get('etag')}});
    assert.equal(cached.status,304);
  }
  assert(checked>0,'Requires an existing public product image');
  assert(JSON.stringify(smaller).length<JSON.stringify(original).length);
  assert.equal((await fetch(base+'/Customer/api/catalogue-images/prd_missing_fixture')).status,404);
});

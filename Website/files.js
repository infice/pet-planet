// Where every file of the site comes from. The 3D files stay in their scene folders, so a change to a model shows up here by itself.
const p=require('path'),at=(d,...n)=>n.map(f=>[f,p.join(__dirname,d,f)]);
module.exports=Object.fromEntries([
 ...at('src','index.html','about.html','about.js','robots.txt','sitemap.xml','googled1e3be186f8fdb06.html','style.css','app.js','world.js','friends.js','halo.js',...['window','sea','blanket','meadow'].flatMap(k=>[`friend_${k}_night.webp`,`friend_${k}_day.webp`]),'coat.js','sound.js','music.js','store.js','card.js','hand.js','cue.js','memorial.js','online.js','hand.webp','logo.svg','logo_white.svg','logo_glass.svg','icon.svg','icon.png','icon_home.png','share.jpg',...['candle_jar','candle_star','candle_ribbed','daisy_white','daisy_blush','daisy_lavender','bouquet_white','bouquet_peach','bouquet_lavender','card'].map(k=>`gift_${k}.webp`),...['daisy','daisy1','bunch','sprig','lilac'].map(k=>`orn_${k}.webp`)),
 ...at('src','account.js','account.css','privacy.html'),
 ...at('../Cat_1_v5/web','cat.js','catfur.js','stage.js','touch.js','cat_1_anim.glb','coats.js','coatguess.js','coatguess.json',...['patch','pink','pads','light','marks','mackerel','classic','spots','rosette','rosfill','tick','tortie','cal_k','cal_o','points','van','locket','mitts','tux','lids','thumbs'].map(k=>`coats/${k}.webp`),...['ort.wasm.min.mjs','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm','vision_model_quantized.onnx','LICENSE.txt'].map(k=>'ai/'+k)),
 ...at('../Scene_1/web','hug.js','alive.js','scene_1.glb','scene_1_night_shell.webp','scene_1_night_props.webp'),
 ...at('../Scene_2/web','scene_2.glb','path.json'),
 ...at('../Offerings/web','offerings.js','offerings.glb','book.js','book_pages.js'),
 ...at('../Scene_3/web_wide','island.js','islands.json','base.glb','base_night.webp','moss_night.webp','sky_night.webp','view_night.webp',...['meadow','window','sea','blanket'].flatMap(k=>[k+'.glb',k+'_night.webp']))]);

# ส่งน้องส่องดาว

เว็บ 3D ภาษาไทย สำหรับเจ้าของที่อยากลูบหัว กอด และส่งน้องกลับดาวของเขา

A quiet 3D website for saying goodbye to a pet. Plain ES modules with three.js, no framework.

## Run it

```
node Website/serve.js    # http://localhost:8130
node Website/build.js    # Website/dist holds the whole site as plain files
```

## Where things are

- `Website/src` the pages, the 3D world and the sounds
- `Website/src/about.html` and `about.js` the page search engines and AI assistants can read: what the site is, and pet loss, beside the memorial corner. The sky follows the clock and the number is made of stars (`?n=` tries a number, `?t=` an hour, `?try` shows buttons for both). `robots.txt` and `sitemap.xml` are beside it
- `vercel.json` keeps memorial links (`?p=`) out of search results and names the one address of the first page
- `Website/files.js` lists every file of the site and the folder it comes from
- `Website/supabase/setup.sql` the database for memorial pages that owners open to visitors. Run it once in the project's SQL editor. `stars.sql` is the part that counts pets sent to their star, for a database made before it
- `Cat_1_v5/web`, `Scene_*/`, `Offerings/web` the cat, the scenes and the flowers and candles, as the site loads them

What an owner writes stays in their browser. A memorial page goes online only when they open it to visitors, and only with the memories they chose to show. An owner can also keep a pet with a LINE or Google account, to open it on any device: then all of it is kept online, for that owner only.

## Signing in

`Website/src/account.js` holds all of it, and `Website/supabase/account.sql` is its database side (run once, after `setup.sql`). A way to sign in shows only when `READY` in `account.js` says so; `?login` in the address shows it anyway. Before turning one on: set it up in Supabase (`google`, `custom:line`), put the contact into `privacy.html`, and change the last part of `about.html`, which says that everything stays on the device.

## Made with

- Fur shader adapted from `fur.js` in [maew-yipeng](https://github.com/phoneBooth-project/maew-yipeng) (MIT, notice in `Cat_1_v5/web/catfur.js`)
- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) (MIT) and the TinyCLIP image encoder (MIT), which guess the coat on the visitor's own device

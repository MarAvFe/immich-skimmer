// Self-tests. Development only: never part of the page users get (deploy/nginx.conf doesn't serve dev/).
// dev/test.mjs adds this file to the open page, so it can use the functions and variables of index.html.
const check = (ok, what) => { if (!ok) throw new Error(what); };
const openDir = d => open(folderSource(d));

// Folder: needs the page served over http (private storage is blocked on file://).
// Runs in the browser's private storage, never on your files.
async function selftest() {
  const root = await navigator.storage.getDirectory();
  const d = await root.getDirectoryHandle('skimmer-selftest-' + Date.now(), { create: true });
  const put = async (dd, name) => { const w = await (await dd.getFileHandle(name, { create: true })).createWritable(); await w.write(name); await w.close(); };
  try {
    for (const name of ['b10.JPG', 'b9.jpg', 'a.png', 'c.gif', 'notes.txt']) await put(d, name);
    await openDir(d);
    check(files.map(h => h.name).join() === 'a.png,b9.jpg,b10.JPG,c.gif', 'scan+sort');
    step(-1); check(files[i].name === 'c.gif', 'back wraps');
    await swipe('keep', 1);
    const keep = await d.getDirectoryHandle('keep');
    check(await exists(keep, 'c.gif') && !await exists(d, 'c.gif') && files[i].name === 'a.png', 'keep last wraps');
    await swipe('delete', -1);
    check(await exists(await d.getDirectoryHandle('delete'), 'a.png') && files[i].name === 'b9.jpg', 'delete');
    check(await undo() && await exists(d, 'a.png') && files[i].name === 'a.png' && files.length === 3, 'undo');
    await put(keep, 'a.png');
    let refused = false;
    try { await swipe('keep', 1); } catch { refused = true; }
    check(refused && await exists(d, 'a.png') && files.length === 3, 'clash refused');
    check(await undo() && await exists(d, 'c.gif') && !await undo(), 'undo to empty');
    await keep.removeEntry('a.png');
    await openDir(d);
    await put(await d.getDirectoryHandle('delete'), 'old.png'); // not marked this session: must survive
    for (const tag of ['keep', 'delete', 'delete', 'keep']) await swipe(tag, 1);
    const r = await cleanup();
    check(r.deleted === 2 && r.kept === 2 && await exists(d, 'a.png') && await exists(d, 'c.gif') &&
      !await exists(d, 'b9.jpg') && !await exists(d, 'b10.JPG'), 'cleanup');
    check(await exists(await d.getDirectoryHandle('delete'), 'old.png') &&
      !await d.getDirectoryHandle('keep').then(() => true, () => false), 'cleanup spares other files');
    return 'SELFTEST PASS';
  } catch (e) {
    return 'SELFTEST FAIL: ' + e.message;
  } finally {
    await root.removeEntry(d.name, { recursive: true });
    src = null; files = []; total = 0; history = [];
  }
}

// Immich: needs a login to a DEV Immich. It uploads its own 3 test
// pictures and 1 video and uses its own "Skimmer selftest" albums, then permanently deletes all of those.
// It never touches other photos or the real Skimmer albums, but it does briefly add them to the library.
async function selftestImmich() {
  check(immich?.id, 'not logged in to Immich');
  const stamp = Date.now(), uploaded = [], made = [];
  const albums = { keep: `Skimmer selftest keep ${stamp}`, delete: `Skimmer selftest delete ${stamp}` };
  const canvas = () => Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
  const picture = color => new Promise(r => {
    const c = canvas(), g = c.getContext('2d');
    g.fillStyle = color; g.fillRect(0, 0, 64, 64); g.fillStyle = '#000'; g.fillText(String(stamp), 4, 32);
    c.toBlob(r, 'image/png');
  });
  const video = () => new Promise((r, fail) => { // ~1 s of changing colours, recorded right here
    const c = canvas(), g = c.getContext('2d'), rec = new MediaRecorder(c.captureStream(10), { mimeType: 'video/webm' }), parts = [];
    let f = 0; const t = setInterval(() => { g.fillStyle = `hsl(${f++ * 36} 80% 50%)`; g.fillRect(0, 0, 64, 64); }, 100);
    rec.ondataavailable = e => parts.push(e.data);
    rec.onstop = () => { clearInterval(t); r(new Blob(parts, { type: 'video/webm' })); };
    rec.onerror = fail;
    rec.start(); setTimeout(() => rec.stop(), 1200);
  });
  const upload = async (blob, name, n) => {
    const f = new FormData(), when = new Date(stamp + n * 1000).toISOString(); // distinct times: newest-first order is checked
    f.append('assetData', blob, name);
    f.append('fileCreatedAt', when); f.append('fileModifiedAt', when);
    f.append('deviceAssetId', `skimmer-selftest-${stamp}-${n}`); f.append('deviceId', 'skimmer-selftest');
    const r = await fetch('/api/assets', { method: 'POST', body: f });
    check(r.ok, `upload ${name}: ${r.status}`);
    const { id } = await r.json();
    uploaded.push(id);
    return id;
  };
  const inAlbum = async name => {
    const a = (await api('/albums')).find(x => x.albumName === name);
    return a ? (await searchAll({ albumIds: [a.id] })).map(x => x.id).sort().join() : '';
  };
  try {
    const p1 = await upload(await picture('#f00'), `skimmer-selftest-${stamp}-1.png`, 1);
    const p2 = await upload(await picture('#0f0'), `skimmer-selftest-${stamp}-2.png`, 2);
    const p3 = await upload(await picture('#00f'), `skimmer-selftest-${stamp}-3.png`, 3);
    const v4 = await upload(await video(), `skimmer-selftest-${stamp}-4.webm`, 4);
    const album = await api('/albums', { method: 'POST', body: { albumName: `Skimmer selftest source ${stamp}`, assetIds: uploaded } });
    made.push(album.id);
    const s = () => immichSource({ albumId: album.id, albumName: album.albumName, albums });

    await open(s());
    check(files.map(a => a.id).join() === [v4, p3, p2, p1].join(), `list: photos and videos, newest first (got ${files.length})`);
    const play = await fetch(src.video(files[0]), { headers: { range: 'bytes=0-1023' } });
    check(play.ok && src.video(files[1]) === null, `video plays by login cookie (${play.status})`);
    let preview = null; // previews are made by a background job, so give it a moment
    for (let t = 0; t < 30 && !preview; t++) preview = await src.blob(files[1]).catch(() => new Promise(r => setTimeout(r, 1000, null)));
    check(preview?.size > 0 && preview.type.startsWith('image/'), 'preview by login cookie');

    await swipe('keep', 1);                       // v4 -> keep
    await swipe('keep', 1);                       // p3 -> keep
    await swipe('delete', -1);                    // p2 -> delete
    check(await inAlbum(albums.keep) === [v4, p3].sort().join() && await inAlbum(albums.delete) === p2, 'albums after swipes');
    await src.move({ id: p3, originalFileName: 'x' }, 'keep'); // already there: must not throw
    check(await undo() && await inAlbum(albums.delete) === '' && files[i].id === p2 && files.length === 2, 'undo');
    await swipe('delete', -1);
    await open(s());
    const names = { [p1]: 'p1', [p2]: 'p2', [p3]: 'p3', [v4]: 'v4' };
    check(files.length === 1 && files[0].id === p1, `sorted ones skipped next time (left: ${files.map(a => names[a.id] ?? a.id)}; ` +
      `keep album: ${(await inAlbum(albums.keep)).split(',').map(id => names[id] ?? id)}; delete album: ${(await inAlbum(albums.delete)).split(',').map(id => names[id] ?? id)})`);

    await open(s());
    await swipe('delete', -1);                    // p1 -> delete, this session
    const r = await cleanup();
    const trashed = async id => (await api(`/assets/${id}`)).isTrashed;
    check(r.deleted === 1 && await trashed(p1) && !await trashed(p2) && !await trashed(p3) && !await trashed(v4),
      'finish trashes only this session\'s deletes');
    return 'SELFTEST IMMICH PASS';
  } catch (e) {
    return 'SELFTEST IMMICH FAIL: ' + e.message;
  } finally {
    if (uploaded.length) await api('/assets', { method: 'DELETE', body: { ids: uploaded, force: true } }).catch(() => {});
    for (const a of await api('/albums').catch(() => []))
      if (made.includes(a.id) || Object.values(albums).includes(a.albumName)) await api(`/albums/${a.id}`, { method: 'DELETE' }).catch(() => {});
    src = null; files = []; total = 0; history = [];
  }
}

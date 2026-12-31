// ---------- The websites people make (saved in this browser for now) ----------
// The list is in localStorage "sites", each website in "site-<id>", its photos and videos in IndexedDB
const SITES = {
  list() { try { return JSON.parse(localStorage.getItem("sites")) || []; } catch { return []; } },
  write(list) { localStorage.setItem("sites", JSON.stringify(list)); },
  // design: a name of blanks.js. profile: who it belongs to
  create(name, design, profile) {
    let n = Date.now(); while (this.list().some((s) => s.id === n.toString(36))) n++; // never the same twice
    const id = n.toString(36);
    this.write([{ id, name, design, profile }, ...this.list()]);
    return id;
  },
  read(id) { try { return JSON.parse(localStorage.getItem(`site-${id}`)); } catch { return null; } },
  save(site) {
    localStorage.setItem(`site-${site.id}`, JSON.stringify(site));
    const list = this.list(); if (list.some((s) => s.id === site.id && s.name !== site.name)) this.write(list.map((s) => (s.id === site.id ? { ...s, name: site.name } : s)));
  },
  remove(id) {
    this.write(this.list().filter((s) => s.id !== id));
    localStorage.removeItem(`site-${id}`); localStorage.removeItem(`view-${id}`); for (const k of ["orders", "count", "visits", "live", "stock", "goods", "seo", "net"]) localStorage.removeItem(`${k}-${id}`);
    this.files("readwrite").then((f) => { f.delete(IDBKeyRange.bound(`${id}/`, `${id}/~`)); this.dropShown(f, id); }).catch(() => {});
  },
  files(mode) {
    this.base ??= new Promise((done, no) => {
      const open = indexedDB.open("webforge", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("files");
      open.onsuccess = () => done(open.result);
      open.onerror = () => no(open.error);
    });
    return this.base.then((b) => b.transaction("files", mode).objectStore("files"));
  },
  async putFile(key, file) {
    const f = await this.files("readwrite");
    return new Promise((done, no) => { const r = f.put(file, key); r.onsuccess = done; r.onerror = () => no(r.error); });
  },
  // The files of a website
  async keys(id) {
    const f = await this.files("readonly");
    return new Promise((done, no) => { const r = f.getAllKeys(IDBKeyRange.bound(`${id}/`, `${id}/~`)); r.onsuccess = () => done(r.result); r.onerror = () => no(r.error); });
  },
  async getFile(key) {
    const f = await this.files("readonly");
    return new Promise((done, no) => { const r = f.get(key); r.onsuccess = () => done(r.result); r.onerror = () => no(r.error); });
  },
};
// ---------- The photos of a camera are far bigger than any screen: they made the pages slow to draw and long to save ----------
// small(): the same photo, never wider or higher than "max". shown(): the copy that fits this screen, made once and kept in this browser; the photo itself is not changed
{
  const read = SITES.getFile.bind(SITES), write = SITES.putFile.bind(SITES), SIDES = [1600, 2560], side = typeof screen !== "undefined" && Math.min(screen.width, screen.height) < 700 ? 1600 : 2560, line = []; let working = false;
  SITES.small = async (f, max = 2560) => {
    if (!(f instanceof Blob) || !/^image\/(jpeg|png|webp|avif)$/.test(f.type) || f.size < 400000) return f;
    const url = URL.createObjectURL(f);
    try {
      if (/ANIM|acTL/.test(await f.slice(0, 300).text())) return f; // it moves
      const e = new Image(); e.src = url; await e.decode(); const k = Math.min(1, max / Math.max(e.naturalWidth, e.naturalHeight)); if (k === 1 && (f.type === "image/webp" || f.size < 1500000)) return f;
      const c = document.createElement("canvas"); c.width = Math.round(e.naturalWidth * k); c.height = Math.round(e.naturalHeight * k); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(e, 0, 0, c.width, c.height);
      const as = (type) => new Promise((ok) => c.toBlob(ok, type, 0.93)); let b = await as("image/webp"); if (b?.type !== "image/webp") b = f.type === "image/jpeg" ? await as("image/jpeg") : null; c.width = c.height = 0;
      return b && b.size < f.size * 0.9 ? b : f;
    } catch { return f; } finally { URL.revokeObjectURL(url); }
  };
  const idle = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 5000 }) : setTimeout(ok, 300)));
  async function work() { if (working) return; working = true; while (line.length) { const { key, f, then } = line.shift(); await idle(); const b = await SITES.small(f, side); try { await write(`~show/${side}/${key}`, { of: f.size, b: b === f ? null : b }); } catch {} if (b !== f) then(b); } working = false; }
  SITES.shown = async (key, f, later) => {
    if (!(f instanceof Blob) || !/^image\//.test(f.type) || f.size < 400000) return f;
    const had = await read(`~show/${side}/${key}`).catch(() => null); if (had?.of === f.size) return had.b || f;
    line.push({ key, f, then: later }); work(); return f;
  };
  SITES.dropShown = (store, id) => { for (const s of SIDES) store.delete(IDBKeyRange.bound(`~show/${s}/${id}/`, `~show/${s}/${id}/~`)); };
}

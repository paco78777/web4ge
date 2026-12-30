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
    this.write(this.list().map((s) => (s.id === site.id ? { ...s, name: site.name } : s)));
  },
  remove(id) {
    this.write(this.list().filter((s) => s.id !== id));
    localStorage.removeItem(`site-${id}`); localStorage.removeItem(`view-${id}`); for (const k of ["orders", "count", "visits", "live", "stock", "goods", "seo"]) localStorage.removeItem(`${k}-${id}`);
    this.files("readwrite").then((f) => f.delete(IDBKeyRange.bound(`${id}/`, `${id}/~`))).catch(() => {});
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

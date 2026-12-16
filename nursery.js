// Only generated floral surfaces are cached. Bump the key when their drawing changes.
const revision = "botany-1";
function database() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("rnc-floral-art", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("art");
    request.onsuccess = () => resolve(request.result);
    request.onerror = request.onblocked = reject;
  });
}
function read(db) {
  return new Promise((resolve, reject) => {
    const req = db.transaction("art").objectStore("art").get(revision);
    req.onsuccess = () => resolve(req.result);
    req.onerror = reject;
  });
}
function send({ kind, data }) {
  postMessage({ kind, data }, [data.data.buffer]);
}
async function build() {
  const db = await database().catch(() => null);
  const cached = db && (await read(db).catch(() => null));
  if (
    cached?.length === 4 &&
    [1, 2, 3, 4].every((k) =>
      cached.some((v) => v.kind === k && v.data instanceof ImageData),
    )
  ) {
    db.close();
    cached.forEach(send);
    return;
  }
  const { grow } = await import("./botany.js");
  const art = [];
  await grow((kind, canvas) => {
    const data = canvas
      .getContext("2d")
      .getImageData(0, 0, canvas.width, canvas.height);
    art.push({ kind, data });
  });
  let committed;
  if (db) {
    try {
      const tx = db.transaction("art", "readwrite");
      const store = tx.objectStore("art");
      store.clear();
      store.put(art, revision);
      committed = new Promise((done) => {
        tx.oncomplete = tx.onabort = done;
      });
    } catch {
      /* Storage may be restricted. The current drawings still work. */
    }
    db.close();
  }
  art.forEach(send);
  await committed;
}
build()
  .catch(() => postMessage({ fallback: true }))
  .finally(() => self.close());

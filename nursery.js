// Build once outside the UI thread. Transfer buffers, not data URLs.
import { grow } from "./botany.js";
grow((kind, canvas) => {
  const { width, height } = canvas;
  const data = canvas.getContext("2d").getImageData(0, 0, width, height);
  postMessage({ kind, data }, [data.data.buffer]);
})
  .catch(() => postMessage({ fallback: true }))
  .finally(() => self.close());

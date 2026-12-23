// Runs the DS conversion (nds_pack.js) off the page's main thread.
import { ndsPack } from './nds_pack.js';
self.onmessage = async (e) => {
  try {
    const { pack, report } = await ndsPack(e.data.pack, e.data, (...progress) => self.postMessage({ progress }));
    self.postMessage({ pack, report }, [pack.buffer]);
  } catch (err) { self.postMessage({ err: String(err && err.message || err) }); }
};

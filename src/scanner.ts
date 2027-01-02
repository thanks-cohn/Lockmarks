import { collector } from "./metadata.ts";
const parse = collector();
self.onmessage = (e) => self.postMessage(parse(e.data));

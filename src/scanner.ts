import { collector } from "./metadata.ts";
let parse: ReturnType<typeof collector> | undefined;
self.onmessage = (e) => {
  parse ??= collector(e.data.lookBeyondHead);
  self.postMessage(parse(e.data.text));
};

import { Tokenizer, TokenizerMode } from "parse5";
export type Candidate = { raw: string; icon: boolean };
export function collector() {
  const pictures: Candidate[] = [],
    icons: Candidate[] = [];
  let head = false,
    article = false,
    json: string | undefined;
  function add(value: unknown, icon = false) {
    const list = icon ? icons : pictures;
    if (
      typeof value === "string" &&
      value.trim() &&
      value.length <= 2048 &&
      list.length < (icon ? 2 : 6) &&
      !list.some((x) => x.raw === value)
    )
      list.push({ raw: value, icon });
  }
  function chars({ chars }: { chars: string }) {
    if (json !== undefined)
      json = json.length + chars.length <= 65536 ? json + chars : undefined;
  }
  const tokens = new Tokenizer(
    {},
    {
      onComment() {},
      onDoctype() {},
      onEof() {},
      onNullCharacter() {},
      onCharacter: chars,
      onWhitespaceCharacter: chars,
      onStartTag({ tagName: t, attrs }) {
        const attr = (n: string) =>
          attrs.find((a) => a.name === n)?.value || "";
        if (t === "body") head = true;
        if (t === "article") article = true;
        if (t === "script") {
          tokens.state = TokenizerMode.SCRIPT_DATA;
          if (attr("type").toLowerCase() === "application/ld+json") json = "";
        }
        if (["title", "textarea", "style", "iframe", "noscript"].includes(t))
          tokens.state = TokenizerMode.RAWTEXT;
        if (
          t === "meta" &&
          /^(og:image(:url|:secure_url)?|twitter:image(:src)?)$/i.test(
            attr("property") || attr("name"),
          )
        )
          add(attr("content"));
        if (t === "link") {
          const rel = attr("rel").toLowerCase().split(/\s+/);
          if (rel.includes("image_src")) add(attr("href"));
          if (rel.includes("icon") || rel.includes("apple-touch-icon"))
            add(attr("href"), true);
        }
        if (
          article &&
          t === "img" &&
          /\bhero\b/i.test(attr("class") + " " + attr("id"))
        )
          add(attr("src"));
      },
      onEndTag({ tagName: t }) {
        if (t === "article") article = false;
        if (t === "head") head = true;
        if (t === "script" && json !== undefined) {
          try {
            for (const obj of [JSON.parse(json)].flat().slice(0, 12))
              for (const item of [obj?.image].flat().slice(0, 6))
                add(item?.url ?? item?.contentUrl ?? item);
          } catch {
            /* Ignore malformed structured data. */
          }
          json = undefined;
        }
      },
    },
  );
  return (text: string) => {
    tokens.write(text, false);
    return {
      candidates: [...pictures, ...icons],
      stop: (head && pictures.length > 0) || pictures.length >= 6,
    };
  };
}

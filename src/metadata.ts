import { Tokenizer, TokenizerMode } from "parse5";
export type Candidate = { raw: string; icon: boolean; body?: true };
export function collector(lookBeyondHead = false) {
  const pictures: Candidate[] = [],
    icons: Candidate[] = [];
  const bodyPictures: Candidate[] = [];
  let head = false,
    article = false,
    main = false,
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
        if (t === "main") main = true;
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
        if (t === "img" && bodyPictures.length < 4) {
          const classes = attr("class") + " " + attr("id");
          const raw = attr("data-src") || attr("src");
          const width = Number(attr("width")),
            height = Number(attr("height"));
          const editorial = /\b(hero|featured|lead|article-image)\b/i.test(
            classes,
          );
          const size = width >= 320 && height >= 180;
          if (
            (article || main) &&
            (editorial || size) &&
            raw &&
            raw.length <= 2048 &&
            (!width || width >= 240) &&
            (!height || height >= 120) &&
            !/\b(ad|ads|advert|advertisement|sponsor|sponsored|tracking|pixel|beacon|avatar|logo|icon|banner)\b/i.test(
              classes + " " + raw + " " + attr("alt"),
            ) &&
            !pictures.some((item) => item.raw === raw) &&
            !bodyPictures.some((item) => item.raw === raw)
          )
            bodyPictures.push({ raw, icon: false, body: true });
        }
      },
      onEndTag({ tagName: t }) {
        if (t === "article") article = false;
        if (t === "main") main = false;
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
      candidates: [...pictures, ...bodyPictures, ...icons],
      stop:
        (!lookBeyondHead && head && pictures.length > 0) ||
        bodyPictures.length >= 4,
    };
  };
}

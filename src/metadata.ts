import { Tokenizer, TokenizerMode } from "parse5";
export type Candidate = { raw: string; icon: boolean; body?: true };
export function collector(lookBeyondHead = false) {
  const social: Candidate[] = [];
  const pictures: Candidate[] = [],
    icons: Candidate[] = [];
  const bodyPictures: Candidate[] = [];
  const scores = new Map<string, number>();
  let picture = false;
  let head = false,
    article = false,
    main = false,
    json: string | undefined;
  function add(value: unknown, icon = false, preferred = false) {
    const list = icon ? icons : preferred ? social : pictures;
    if (
      typeof value === "string" &&
      value.trim() &&
      value.length <= 4096 &&
      list.length < (icon ? 2 : 6) &&
      !list.some((x) => x.raw === value)
    )
      list.push({ raw: value, icon });
  }
  function structured(data: unknown) {
    const queue: unknown[] = Array.isArray(data) ? data.slice(0, 12) : [data];
    for (let i = 0; i < queue.length && i < 16; i++) {
      const value = queue[i];
      if (!value || typeof value !== "object") continue;
      const item = value as Record<string, unknown>;
      const raw = Array.isArray(item.image)
        ? item.image.slice(0, 6)
        : [item.image];
      for (const image of raw) {
        if (image && typeof image === "object") {
          const source = image as Record<string, unknown>;
          add(source.contentUrl ?? source.url);
        } else add(image);
      }
      for (const value of [
        item.primaryImageOfPage,
        item.thumbnailUrl,
        item.thumbnail,
      ]) {
        if (typeof value === "string") add(value);
        else if (value && typeof value === "object") queue.push(value);
      }
      if (item["@type"] === "ImageObject") add(item.contentUrl ?? item.url);
      if (Array.isArray(item["@graph"]))
        queue.push(...item["@graph"].slice(0, 8));
      if (item.mainEntity) queue.push(item.mainEntity);
    }
  }
  function responsive(value: string) {
    if (!value || value.length > 8192 || /data:/i.test(value)) return;
    return (
      value
        .split(",")
        .slice(0, 12)
        .map((entry) => entry.trim().match(/^(\S+)\s+(\d{2,4})w$/))
        .filter(
          (entry) =>
            entry && Number(entry[2]) >= 320 && Number(entry[2]) <= 1600,
        )
        .sort(
          (a, b) =>
            Math.abs(Number(a![2]) - 640) - Math.abs(Number(b![2]) - 640),
        )[0]?.[1] ??
      value
        .split(",")
        .slice(0, 12)
        .map((x) => x.trim().match(/^(\S+)\s+[12]x$/)?.[1])
        .find(Boolean)
    );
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
        if (t === "picture") picture = true;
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
          (/^(og:image(:url|:secure_url)?|twitter:image(:src)?)$/i.test(
            attr("property") || attr("name"),
          ) ||
            attr("itemprop").toLowerCase() === "image")
        )
          add(
            attr("content"),
            false,
            /^(og:|twitter:)/i.test(attr("property") || attr("name")),
          );
        if (t === "link") {
          const rel = attr("rel").toLowerCase().split(/\s+/);
          if (
            rel.includes("image_src") ||
            attr("itemprop").toLowerCase() === "image"
          )
            add(attr("href"));
          if (rel.includes("icon") || rel.includes("apple-touch-icon"))
            add(attr("href"), true);
        }
        if (t === "img" || t === "video" || (picture && t === "source")) {
          const classes = attr("class") + " " + attr("id");
          const variant = responsive(attr("data-srcset") || attr("srcset"));
          const sources =
            t === "video"
              ? [attr("poster")]
              : t === "source"
                ? [variant]
                : [
                    variant,
                    attr("data-src"),
                    attr("data-original"),
                    attr("data-lazy-src"),
                    attr("data-actualsrc"),
                    attr("src"),
                  ];
          const width = Number(attr("width")),
            height = Number(attr("height"));
          const editorial =
            /\b(hero|featured|lead|article-image|product|cover|poster|gallery|wp-post-image)\b/i.test(
              classes,
            );
          const size = variant || (width >= 320 && height >= 180);
          if (
            (article ||
              main ||
              editorial ||
              picture ||
              size ||
              t === "video" ||
              attr("itemprop") === "image") &&
            (!width || width >= 240) &&
            (!height || height >= 120)
          )
            for (const raw of sources) {
              if (!raw || raw.length > 4096 || /^(data:|blob:|#)/i.test(raw))
                continue;
              if (
                /\b(ad|ads|advert|advertisement|sponsor|sponsored|tracking|pixel|beacon|avatar|logo|icon|banner)\b/i.test(
                  classes + " " + raw + " " + attr("alt"),
                ) ||
                pictures.some((item) => item.raw === raw) ||
                bodyPictures.some((item) => item.raw === raw)
              )
                continue;
              const score =
                (editorial ? 8 : 0) +
                (article ? 4 : 0) +
                (main ? 2 : 0) +
                (size ? 3 : 0) +
                (picture ? 3 : 0) +
                (t === "video" ? 5 : 0) +
                (variant === raw ? 1 : 0);
              if (
                bodyPictures.length >= 6 &&
                score <= scores.get(bodyPictures[5].raw)!
              )
                continue;
              scores.set(raw, score);
              bodyPictures.push({ raw, icon: false, body: true });
              bodyPictures.sort(
                (a, b) => scores.get(b.raw)! - scores.get(a.raw)!,
              );
              if (bodyPictures.length > 6)
                scores.delete(bodyPictures.pop()!.raw);
            }
        }
      },
      onEndTag({ tagName: t }) {
        if (t === "picture") picture = false;
        if (t === "article") article = false;
        if (t === "main") main = false;
        if (t === "head") head = true;
        if (t === "script" && json !== undefined) {
          try {
            structured(JSON.parse(json));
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
      candidates: [...social, ...pictures, ...bodyPictures, ...icons],
      stop:
        (!lookBeyondHead && head && social.length + pictures.length > 0) ||
        (bodyPictures.length >= 6 && scores.get(bodyPictures[5].raw)! >= 6),
    };
  };
}

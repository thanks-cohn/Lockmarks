import { revoke } from "./cache.ts";
chrome.permissions.onRemoved.addListener(({ origins }) => {
  if (origins?.length) void revoke(origins).catch(() => {});
});
chrome.runtime.onInstalled.addListener(() =>
  chrome.contextMenus.create({
    id: "save",
    title: "Save to LockMarks!",
    contexts: ["page", "link"],
  }),
);
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "save") return;
  const key = crypto.randomUUID();
  await chrome.storage.session.set({
    [key]: {
      title: info.linkUrl || tab?.title,
      url: info.linkUrl || info.pageUrl,
    },
  });
  await chrome.windows.create({
    url: chrome.runtime.getURL("popup.html#" + key),
    type: "popup",
    width: 454,
    height: 615,
  });
});

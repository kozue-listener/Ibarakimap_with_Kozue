// 4つのSNSリンクを一元管理（必要に応じてURLを差し替え）
export const SNS_LINKS = {
  tiktok: "https://www.tiktok.com/",
  youtube: "https://www.youtube.com/",
  instagram: "https://www.instagram.com/",
  map: "https://maps.google.com/"
};

export function renderSnsStrip(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;
  const items = [
    { label: "TikTok", href: SNS_LINKS.tiktok, icon: "./assets/icons/sns-tiktok.svg" },
    { label: "YouTube", href: SNS_LINKS.youtube, icon: "./assets/icons/sns-youtube.svg" },
    { label: "Instagram", href: SNS_LINKS.instagram, icon: "./assets/icons/sns-instagram.svg" },
    { label: "マップ", href: SNS_LINKS.map, icon: "./assets/icons/sns-map.svg" }
  ];
  el.innerHTML = items.map((item) => `
    <a class="sns-btn" href="${item.href}" target="_blank" rel="noopener noreferrer">
      <img src="${item.icon}" alt="${item.label}" />
      <span>${item.label}</span>
    </a>
  `).join("");
}

export function renderBottomNav(activeKey) {
  const nav = document.getElementById("bottom-nav");
  if (!nav) return;
  const tabs = [
    { key: "home", label: "ホーム", href: "./index.html", icon: "♥" },
    { key: "map", label: "マップ", href: "./map.html", icon: "📍" },
    { key: "legends", label: "都市伝説", href: "./urban-legends.html", icon: "👁" },
    { key: "dance", label: "踊ってみた", href: "./dance.html", icon: "♪" },
    { key: "events", label: "レビュー", href: "./events.html", icon: "★" }
  ];
  nav.innerHTML = tabs.map((t) => `
    <a class="${t.key === activeKey ? "is-active" : ""}" href="${t.href}">
      <span aria-hidden="true">${t.icon}</span>
      <span>${t.label}</span>
    </a>
  `).join("");
}

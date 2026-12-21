
function switchPage(pageName) {
  document.querySelectorAll(".page-section").forEach(sec => sec.classList.remove("active"));
  const target = document.getElementById("page-" + pageName);
  if (target) target.classList.add("active");

  // すべてのナビボタンから is-active を外す
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.remove("is-active");
  });

  // 選択されたページのナビボタンに is-active を付ける
  const activeNav = document.getElementById("nav-" + pageName);
  if (activeNav) {
    activeNav.classList.add("is-active");
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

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

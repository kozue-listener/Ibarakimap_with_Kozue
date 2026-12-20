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


export function renderFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  footer.innerHTML = `
    <p>本サイトは「梢＠こずえって読みます」さんの非公式ファンサイトです。</p>
    <p>掲載内容の転載・修正依頼等は各SNSのDMまでお知らせください。</p>
  `;
}

// =========================================
// 設定エリア
// =========================================
const CONFIG = {
  APP_VERSION: '1.1.1',
  GEOJSON_PATH: 'assets/ibaraki.geojson', // assets直下のGeoJSON
  CSV_URL: 'https://docs.google.com/spreadsheets/d/e/XXXXXXX/pub?output=csv', // 公開したCSV URL
  PROP_NAME: 'N03_004', // GeoJSON内の「市区町村名」が入っているプロパティ名
  LABEL_SHOW_ZOOM: 10,  // このズームレベル以上で市町村名を表示
};

document.getElementById('app-version').textContent = CONFIG.APP_VERSION;

// 地図の初期化（白地図）
const map = L.map('map', {
  center: [36.34, 140.44],
  zoom: 9,
  minZoom: 8,
  maxZoom: 13,
  zoomControl: true,
});

// 市町村名ごとの動画リスト
let videoDataByCity = {};

// ズームレベルによる市町村ラベルの表示切替
function updateLabelVisibility() {
  const mapEl = document.getElementById('map');
  if (map.getZoom() >= CONFIG.LABEL_SHOW_ZOOM) {
    mapEl.classList.remove('hide-labels');
  } else {
    mapEl.classList.add('hide-labels');
  }
}
map.on('zoomend', updateLabelVisibility);
updateLabelVisibility();

// =========================================
// 【修正ポイント】ポップアップの中身を作る関数
// 後からアイコン画像に差し替えたりレイアウトを変えたりする場合はここだけ編集してください
// =========================================
function buildPopupHtml(cityName, videos) {
  if (!videos || videos.length === 0) {
    return `
      <div class="popup-container">
        <div class="popup-city-name">${escapeHtml(cityName)}</div>
        <p class="popup-empty">現在、登録されている動画はありません。</p>
      </div>
    `;
  }

  const itemsHtml = videos.map((video) => {
    const links = [];

    if (video.tiktok) {
      links.push(`<a href="${escapeHtml(video.tiktok)}" target="_blank" rel="noopener noreferrer" class="sns-btn tiktok">TikTok</a>`);
    }
    if (video.youtube) {
      links.push(`<a href="${escapeHtml(video.youtube)}" target="_blank" rel="noopener noreferrer" class="sns-btn youtube">YouTube</a>`);
    }
    if (video.instagram) {
      links.push(`<a href="${escapeHtml(video.instagram)}" target="_blank" rel="noopener noreferrer" class="sns-btn instagram">Instagram</a>`);
    }

    const linksHtml = links.length > 0
      ? `<div class="popup-sns-links">${links.join('')}</div>`
      : '';

    return `
      <li class="popup-video-item">
        <div class="popup-video-title">${escapeHtml(video.title)}</div>
        ${linksHtml}
      </li>
    `;
  }).join('');

  return `
    <div class="popup-container">
      <div class="popup-city-name">${escapeHtml(cityName)}</div>
      <ul class="popup-video-list">
        ${itemsHtml}
      </ul>
    </div>
  `;
}

// XSS対策エスケープ関数
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 1. スプレッドシート(CSV)を読み込む（A〜E列の順番で取得）
function loadSpreadsheetData() {
  return new Promise((resolve) => {
    Papa.parse(CONFIG.CSV_URL, {
      download: true,
      header: false,
      skipEmptyLines: true,
      complete: function (results) {
        const grouped = {};
        // 1行目（インデックス0）はヘッダー行としてスキップ
        results.data.slice(1).forEach((row) => {
          const city = (row[0] || '').trim();      // A列: 市町村名
          if (!city) return;

          if (!grouped[city]) {
            grouped[city] = [];
          }
          grouped[city].push({
            title: (row[1] || '無題の動画').trim(), // B列: 動画タイトル
            tiktok: (row[2] || '').trim(),         // C列: TikTokリンク
            youtube: (row[3] || '').trim(),        // D列: YouTubeリンク
            instagram: (row[4] || '').trim(),      // E列: Instagramリンク
          });
        });
        videoDataByCity = grouped;
        resolve();
      },
      error: function (err) {
        console.error('CSV読み込みエラー:', err);
        resolve();
      },
    });
  });
}

// 2. GeoJSONを読み込んで白地図を描画する
function loadGeoJsonMap() {
  fetch(CONFIG.GEOJSON_PATH)
    .then((res) => res.json())
    .then((geojson) => {
      const layer = L.geoJSON(geojson, {
        style: function (feature) {
          const cityName = feature.properties[CONFIG.PROP_NAME];
          const hasVideos = Boolean(videoDataByCity[cityName]?.length);
          return {
            color: '#666666',
            weight: 1.2,
            fillColor: hasVideos ? '#ffcdd2' : '#ffffff',
            fillOpacity: 1,
          };
        },
        onEachFeature: function (feature, featureLayer) {
          const cityName = feature.properties[CONFIG.PROP_NAME] || '不明';

          featureLayer.bindTooltip(cityName, {
            permanent: true,
            direction: 'center',
            className: 'city-label',
          });

          featureLayer.bindPopup(() => {
            const videos = videoDataByCity[cityName] || [];
            return buildPopupHtml(cityName, videos);
          });

          featureLayer.on({
            mouseover: function (e) {
              e.target.setStyle({
                weight: 2.5,
                color: '#d32f2f',
              });
            },
            mouseout: function (e) {
              layer.resetStyle(e.target);
            },
          });
        },
      }).addTo(map);

      map.fitBounds(layer.getBounds());
      updateLabelVisibility();
    })
    .catch((err) => {
      console.error('GeoJSON読み込みエラー:', err);
    });
}

loadSpreadsheetData().then(() => {
  loadGeoJsonMap();
});

const labeledCodes = new Set();

function addMunicipalityLabel(layer, props) {
  const code = props.N03_007 || props.N03_004;
  const name = props.N03_004;
  if (!code || !name || labeledCodes.has(code)) return;

  // 分割片の重心付近に1つだけ配置（必要に応じて代表座標へ差し替え）
  const center = layer.getBounds().getCenter();
  labeledCodes.add(code);

  L.marker(center, {
    interactive: false,
    icon: L.divIcon({
      className: 'muni-label',
      html: `<span>${name}</span>`,
      iconSize: null
    })
  }).addTo(map);
}

map.createPane('neighborPane');
map.getPane('neighborPane').style.zIndex = 350;

map.createPane('ibarakiPane');
map.getPane('ibarakiPane').style.zIndex = 400;

// 1. 県外（海岸線・県境のみ）
fetch('./data/neighbors_boundary.geojson')
  .then(r => r.json())
  .then(geojson => {
    L.geoJSON(geojson, {
      pane: 'neighborPane',
      style: {
        color: '#6b7280',
        weight: 1.2,
        opacity: 0.75,
        fill: false
      }
    }).addTo(map);
  });

// 2. 茨城県（本体＋重複排除ラベル）
fetch('./data/ibaraki.geojson')
  .then(r => r.json())
  .then(geojson => {
    L.geoJSON(geojson, {
      pane: 'ibarakiPane',
      style: {
        color: '#b91c1c',
        weight: 1.5,
        fillColor: '#fca5a5',
        fillOpacity: 0.15
      },
      onEachFeature: (feature, layer) => {
        addMunicipalityLabel(layer, feature.properties || {});
      }
    }).addTo(map);
  });

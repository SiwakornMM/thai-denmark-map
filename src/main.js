import { createClient } from '@supabase/supabase-js';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet.markercluster';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const STATUS_COLOR = {
  available: '#16a34a',
  out_of_stock: '#eab308',
  not_sold: '#dc2626',
  unknown: '#9ca3af',
};

const STATUS_LABEL = {
  available: '🟢 มีจำหน่าย',
  out_of_stock: '🟡 สินค้าหมด/ขาดสต็อก',
  not_sold: '🔴 ยังไม่นำเข้า/ไม่ขาย',
  unknown: '⚪ ยังไม่เคยสำรวจ',
};

const STORE_TYPE_LABEL = {
  minimark: '🏪 มินิมาร์ท / ร้านสะดวกซื้อ',
  grocery: '🛒 ร้านโชห่วย',
  mall: '🏬 ห้าง / ซูเปอร์ฯ',
};

const PRESET_AGENTS = [
  'หจก. ต่อยอดทรัพย์',
  'หจก. พรทิพย์ จันแก้ว',
  'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  'บ. พี.เอ็น. (1994) จำกัด',
  'หจก. เจ เอ็ม เค กรุ๊ป',
  'หจก. ธีกุล เอ็นเตอร์ไพรส์',
  'บริษัท ยกดาวร จำกัด',
  'พื้นที่ว่าง สก.บน.',
  'พื้นที่ว่าง สกก.',
];

const PROVINCE_AGENT_MAP = {
  เชียงราย: 'หจก. ต่อยอดทรัพย์',
  น่าน: 'หจก. พรทิพย์ จันแก้ว',

  ลำพูน: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  ลำปาง: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  แพร่: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  อุตรดิตถ์: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  สุโขทัย: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  ตาก: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  กำแพงเพชร: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  พิษณุโลก: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  พิจิตร: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  เพชรบูรณ์: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  นครสวรรค์: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  อุทัยธานี: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',
  สิงห์บุรี: 'บ. ปุ๋ยสัมพันธ์มิตรค้า',

  เลย: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  หนองคาย: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  บึงกาฬ: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  หนองบัวลำภู: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  อุดรธานี: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  สกลนคร: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  นครพนม: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  ขอนแก่น: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  กาฬสินธุ์: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  มหาสารคาม: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  ร้อยเอ็ด: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  มุกดาหาร: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  ยโสธร: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  อำนาจเจริญ: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  กาญจนบุรี: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  ราชบุรี: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  นครปฐม: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  สมุทรสาคร: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  สมุทรสงคราม: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  เพชรบุรี: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  ประจวบคีรีขันธ์: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  ปราจีนบุรี: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  สระแก้ว: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  ชลบุรี: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  ระยอง: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  จันทบุรี: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',
  ตราด: 'บ. มารวย โกลบอล เทรดดิ้ง จำกัด',

  ชัยภูมิ: 'บ. พี.เอ็น. (1994) จำกัด',
  นครราชสีมา: 'บ. พี.เอ็น. (1994) จำกัด',
  บุรีรัมย์: 'บ. พี.เอ็น. (1994) จำกัด',
  สุรินทร์: 'บ. พี.เอ็น. (1994) จำกัด',
  ศรีสะเกษ: 'บ. พี.เอ็น. (1994) จำกัด',
  อุบลราชธานี: 'บ. พี.เอ็น. (1994) จำกัด',

  ลพบุรี: 'หจก. เจ เอ็ม เค กรุ๊ป',
  สระบุรี: 'หจก. เจ เอ็ม เค กรุ๊ป',
  อยุธยา: 'หจก. เจ เอ็ม เค กรุ๊ป',
  นครนายก: 'หจก. เจ เอ็ม เค กรุ๊ป',
  ปทุมธานี: 'หจก. เจ เอ็ม เค กรุ๊ป',
  นนทบุรี: 'หจก. เจ เอ็ม เค กรุ๊ป',
  กรุงเทพ: 'หจก. เจ เอ็ม เค กรุ๊ป',
  สมุทรปราการ: 'หจก. เจ เอ็ม เค กรุ๊ป',
  ฉะเชิงเทรา: 'หจก. เจ เอ็ม เค กรุ๊ป',

  ชุมพร: 'หจก. ธีกุล เอ็นเตอร์ไพรส์',
  ระนอง: 'หจก. ธีกุล เอ็นเตอร์ไพรส์',

  สุราษฎร์ธานี: 'บริษัท ยกดาวร จำกัด',
  พังงา: 'บริษัท ยกดาวร จำกัด',
  กระบี่: 'บริษัท ยกดาวร จำกัด',
  นครศรีธรรมราช: 'บริษัท ยกดาวร จำกัด',
  ตรัง: 'บริษัท ยกดาวร จำกัด',
  พัทลุง: 'บริษัท ยกดาวร จำกัด',
  สงขลา: 'บริษัท ยกดาวร จำกัด',
  สตูล: 'บริษัท ยกดาวร จำกัด',
  ปัตตานี: 'บริษัท ยกดาวร จำกัด',
  ยะลา: 'บริษัท ยกดาวร จำกัด',
  นราธิวาส: 'บริษัท ยกดาวร จำกัด',

  แม่ฮ่องสอน: 'พื้นที่ว่าง สก.บน.',
  เชียงใหม่: 'พื้นที่ว่าง สก.บน.',
  พะเยา: 'พื้นที่ว่าง สก.บน.',

  สุพรรณบุรี: 'พื้นที่ว่าง สกก.',
  ชัยนาท: 'พื้นที่ว่าง สกก.',
  อ่างทอง: 'พื้นที่ว่าง สกก.',
};

const PROVINCE_CENTROIDS = [
  ['เชียงราย', 19.91, 99.83],
  ['แม่ฮ่องสอน', 19.30, 97.97],
  ['เชียงใหม่', 18.79, 98.98],
  ['พะเยา', 19.17, 99.90],
  ['น่าน', 18.78, 100.77],
  ['ลำพูน', 18.58, 99.01],
  ['ลำปาง', 18.29, 99.49],
  ['แพร่', 18.14, 100.14],
  ['อุตรดิตถ์', 17.62, 100.10],
  ['สุโขทัย', 17.01, 99.82],
  ['ตาก', 16.88, 99.13],
  ['กำแพงเพชร', 16.48, 99.52],
  ['พิษณุโลก', 16.82, 100.26],
  ['พิจิตร', 16.44, 100.35],
  ['เพชรบูรณ์', 16.42, 101.16],
  ['นครสวรรค์', 15.70, 100.14],
  ['อุทัยธานี', 15.38, 100.03],
  ['ชัยนาท', 15.19, 100.13],
  ['สิงห์บุรี', 14.89, 100.40],
  ['อ่างทอง', 14.59, 100.45],
  ['สุพรรณบุรี', 14.47, 100.11],
  ['ลพบุรี', 14.80, 100.65],
  ['สระบุรี', 14.53, 100.91],
  ['อยุธยา', 14.35, 100.58],
  ['นครนายก', 14.21, 101.21],
  ['ปทุมธานี', 14.02, 100.53],
  ['นนทบุรี', 13.86, 100.51],
  ['กรุงเทพ', 13.76, 100.50],
  ['สมุทรปราการ', 13.60, 100.60],
  ['ฉะเชิงเทรา', 13.69, 101.07],
  ['ปราจีนบุรี', 14.06, 101.37],
  ['สระแก้ว', 13.82, 102.06],
  ['ชลบุรี', 13.36, 100.98],
  ['ระยอง', 12.68, 101.28],
  ['จันทบุรี', 12.61, 102.10],
  ['ตราด', 12.24, 102.52],
  ['กาญจนบุรี', 14.00, 99.53],
  ['ราชบุรี', 13.53, 99.82],
  ['นครปฐม', 13.82, 100.06],
  ['สมุทรสาคร', 13.55, 100.27],
  ['สมุทรสงคราม', 13.41, 100.00],
  ['เพชรบุรี', 13.11, 99.94],
  ['ประจวบคีรีขันธ์', 11.80, 99.80],
  ['นครราชสีมา', 14.98, 102.10],
  ['ชัยภูมิ', 15.81, 102.03],
  ['บุรีรัมย์', 15.00, 103.10],
  ['สุรินทร์', 14.88, 103.49],
  ['ศรีสะเกษ', 15.12, 104.33],
  ['อุบลราชธานี', 15.23, 104.85],
  ['ยโสธร', 15.79, 104.15],
  ['อำนาจเจริญ', 15.86, 104.63],
  ['มุกดาหาร', 16.54, 104.72],
  ['ร้อยเอ็ด', 16.05, 103.65],
  ['กาฬสินธุ์', 16.43, 103.51],
  ['มหาสารคาม', 16.18, 103.30],
  ['ขอนแก่น', 16.44, 102.84],
  ['อุดรธานี', 17.42, 102.79],
  ['หนองบัวลำภู', 17.20, 102.44],
  ['หนองคาย', 17.88, 102.75],
  ['บึงกาฬ', 18.36, 103.65],
  ['สกลนคร', 17.15, 104.15],
  ['นครพนม', 17.39, 104.77],
  ['เลย', 17.49, 101.72],
  ['ชุมพร', 10.49, 99.18],
  ['ระนอง', 9.95, 98.63],
  ['สุราษฎร์ธานี', 9.14, 99.33],
  ['พังงา', 8.45, 98.53],
  ['ภูเก็ต', 7.88, 98.39],
  ['กระบี่', 8.09, 98.91],
  ['นครศรีธรรมราช', 8.43, 99.96],
  ['ตรัง', 7.56, 99.61],
  ['พัทลุง', 7.62, 100.07],
  ['สงขลา', 7.19, 100.60],
  ['สตูล', 6.62, 100.07],
  ['ปัตตานี', 6.87, 101.25],
  ['ยะลา', 6.54, 101.28],
  ['นราธิวาส', 6.43, 101.82],
];

const THAILAND_BOUNDS = L.latLngBounds([5.5, 97.3], [20.6, 105.8]);

const map = L.map('map', {
  preferCanvas: true,
  maxBounds: THAILAND_BOUNDS,
  maxBoundsViscosity: 1.0,
  minZoom: 6,
  maxZoom: 19,
}).setView([14.529, 100.91], 11);

const esriLayer = L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
  { maxZoom: 19, attribution: 'Tiles © Esri' }
);
const osmFallback = L.tileLayer(
  'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  { maxZoom: 19, attribution: '© OpenStreetMap' }
);
esriLayer.addTo(map);
esriLayer.on('tileerror', () => {
  if (!map.hasLayer(osmFallback)) osmFallback.addTo(map);
});

const cluster = L.markerClusterGroup({
  maxClusterRadius: 60,
  disableClusteringAtZoom: 18,
});
map.addLayer(cluster);
const markers = new Map();

let currentUser = null;
let addMode = false;
let draftCoords = null;
let editingId = null;
let activeOutlet = null;
let draggableMarker = null;
let isPanelCompact = false;

let activeStatusFilter = 'all';
let activeProductFilter = 'all';
let activeStoreTypeFilter = 'all';
let activeProvinceFilter = 'all';
let activeAgentFilter = 'all';
let searchQuery = '';

const panel = document.getElementById('panel');
const viewCard = document.getElementById('view-card');
const editForm = document.getElementById('edit-form');
const btnAdd = document.getElementById('btn-add');
const btnLogin = document.getElementById('btn-login');
const btnSave = document.getElementById('btn-save');
const btnDelete = document.getElementById('btn-delete');
const btnUseGps = document.getElementById('btn-use-gps');
const btnPanelToggle = document.getElementById('btn-panel-toggle');
const btnViewToggle = document.getElementById('btn-view-toggle');
const btnApplyProvinceAgent = document.getElementById('btn-apply-province-agent');
const provinceAgentHint = document.getElementById('province-agent-hint');
const userLabel = document.getElementById('user-label');

const inpName = document.getElementById('inp-name');
const inpNotes = document.getElementById('inp-notes');
const inpLat = document.getElementById('inp-lat');
const inpLng = document.getElementById('inp-lng');
const selStoreType = document.getElementById('sel-store-type');
const selProvince = document.getElementById('sel-province');
const selAgent = document.getElementById('sel-agent');
const inpAgentCustom = document.getElementById('inp-agent-custom');
const agentSuggestions = document.getElementById('agent-suggestions');

const selFilterStatus = document.getElementById('sel-filter-status');
const selFilterProduct = document.getElementById('sel-filter-product');
const selFilterType = document.getElementById('sel-filter-type');
const selFilterProvince = document.getElementById('sel-filter-province');
const selFilterAgent = document.getElementById('sel-filter-agent');
const inpSearch = document.getElementById('inp-search');
const btnResetFilter = document.getElementById('btn-reset-filter');

function setupManualAgentInput() {
  if (selAgent) {
    selAgent.style.display = 'none';
    selAgent.value = '__custom__';
  }
  if (inpAgentCustom) {
    inpAgentCustom.style.display = 'block';
    inpAgentCustom.placeholder = 'พิมพ์ชื่อเอเย่นต์บริษัทที่ดูแล (ปล่อยว่างได้สำหรับร้านรายใหญ่/ห้าง)...';
  }
}
setupManualAgentInput();

function setPanelCompact(compact) {
  isPanelCompact = Boolean(compact);
  panel.classList.toggle('is-compact', isPanelCompact);
  const label = isPanelCompact ? 'ขยาย' : 'ย่อหน้าต่าง';
  if (btnPanelToggle) btnPanelToggle.textContent = label;
  if (btnViewToggle) btnViewToggle.textContent = isPanelCompact ? 'ขยาย' : 'ย่อ';
}

function panMapAbovePanel(latlng) {
  if (!latlng || !map) return;
  const targetPoint = map.latLngToContainerPoint(latlng);
  const panelHeight = panel.offsetHeight || Math.round(window.innerHeight * 0.45);
  const desiredY = Math.max(120, (window.innerHeight - panelHeight) * 0.45);
  const offsetY = targetPoint.y - desiredY;
  if (Math.abs(offsetY) > 24) {
    map.panBy([0, offsetY], { animate: true, duration: 0.25 });
  }
}

if (btnPanelToggle) btnPanelToggle.onclick = () => setPanelCompact(!isPanelCompact);
if (btnViewToggle) btnViewToggle.onclick = () => setPanelCompact(!isPanelCompact);

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeId(id) {
  const num = Number(id);
  return Number.isFinite(num) ? num : id;
}

function canonicalAgentKey(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/^(บริษัท|บจก\.?|หจก\.?|บ\.|ร้าน|agent|เอเย่นต์|เอเจนต์|เอเจน|ag)\s*[-_:#.]*\s*/gi, (m) => {
      if (/^(agent|เอเย่นต์|เอเจนต์|เอเจน|ag)/i.test(m)) return 'agent';
      return '';
    })
    .replace(/\s*(จำกัด|มหาชน|co\.?,?\s*ltd\.?|ltd\.?)\s*$/gi, '')
    .replace(/[\s\-_.,/()]+/g, '')
    .replace(/(\d+)/g, (n) => String(Number(n)))
    .trim();
}

function normalizeAgent(outlet) {
  return String(outlet?.agent ?? '').trim().replace(/\s+/g, ' ');
}

function parseEwkbPointHex(hex) {
  const clean = hex.trim().replace(/^0x/i, '');
  if (!/^[0-9a-fA-F]+$/.test(clean) || clean.length < 42) return null;

  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  const view = new DataView(bytes.buffer);
  const littleEndian = bytes[0] === 1;
  const typeWithFlags = view.getUint32(1, littleEndian);
  const hasSrid = (typeWithFlags & 0x20000000) !== 0;
  const geomType = typeWithFlags & 0x0fffffff;
  if (geomType !== 1) return null;

  const offset = hasSrid ? 9 : 5;
  if (bytes.length < offset + 16) return null;

  const lng = view.getFloat64(offset, littleEndian);
  const lat = view.getFloat64(offset + 8, littleEndian);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

function extractCoords(outlet) {
  if (Number.isFinite(Number(outlet?.lat)) && Number.isFinite(Number(outlet?.lng))) {
    return { lat: Number(outlet.lat), lng: Number(outlet.lng) };
  }
  if (Number.isFinite(Number(outlet?.latitude)) && Number.isFinite(Number(outlet?.longitude))) {
    return { lat: Number(outlet.latitude), lng: Number(outlet.longitude) };
  }

  const geom = outlet?.geom;
  if (geom && typeof geom === 'object' && Array.isArray(geom.coordinates)) {
    const [lng, lat] = geom.coordinates;
    if (Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))) {
      return { lat: Number(lat), lng: Number(lng) };
    }
  }
  if (typeof geom === 'string') {
    const match = geom.match(/POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/i);
    if (match) return { lng: Number(match[1]), lat: Number(match[2]) };
    const ewkb = parseEwkbPointHex(geom);
    if (ewkb) return ewkb;
  }
  return null;
}

function detectStoreTypeFromText(outlet) {
  const text = `${outlet?.name || ''} ${outlet?.notes || ''}`.toLowerCase();

  if (
    /7-?eleven|เซเว่น|lawson|familymart|convenience|มินิมาร์ท|mini\s*mart|lotus.?s?\s*go|โก\s*เฟรช|go\s*fresh|โลตัส\s*โก|cj|มินิ\s*บิ๊ก\s*ซี|mini\s*big\s*c|3c\s*happy|cp\s*mini|ซีพี\s*มินิ|\bcp\b|ซีพี\s*เฟรช|cp\s*fresh/i.test(
      text
    )
  ) {
    return 'minimark';
  }

  if (
    /ห้าง|โลตัส|lotus|บิ๊ก\s*ซี|big\s*c|แม็คโคร|makro|เซ็นทรัล|โรบินสัน|ซุปเปอร์|supermarket|เฟรซ\s*มาร์เก็ต/i.test(
      text
    )
  ) {
    return 'mall';
  }

  if (/โชห่วย|grocery|kiosk|ร้านค้า|ขายของชำ/i.test(text)) return 'grocery';
  return null;
}

function normalizeStoreType(outlet) {
  const raw = String(outlet?.store_type ?? outlet?.type ?? outlet?.category ?? '')
    .trim()
    .toLowerCase();

  if (raw === 'convenience') return 'minimark';
  if (Object.prototype.hasOwnProperty.call(STORE_TYPE_LABEL, raw)) return raw;
  return detectStoreTypeFromText(outlet) || 'grocery';
}

function isModernTradeOrChain(outlet) {
  const storeType = normalizeStoreType(outlet);
  if (storeType === 'mall') return true;

  const text = `${outlet?.name || ''} ${outlet?.notes || ''}`.toLowerCase();
  return /7-?eleven|เซเว่น|lawson|familymart|lotus|โลตัส|big\s*c|บิ๊ก\s*ซี|makro|แม็คโคร|tops|ท็อปส์|เซ็นทรัล|โรบินสัน|cj|มินิ\s*บิ๊ก\s*ซี|mini\s*big\s*c|โก\s*เฟรช|go\s*fresh|ห้าง|ซุปเปอร์|supermarket|hypermarket/i.test(
    text
  );
}

function detectProvince(outlet) {
  if (outlet?.province && PROVINCE_AGENT_MAP[outlet.province]) return outlet.province;

  const text = `${outlet?.name || ''} ${outlet?.notes || ''}`;
  if (text.includes('พระนครศรีอยุธยา')) return 'อยุธยา';
  if (text.includes('กรุงเทพมหานคร') || text.includes('กทม')) return 'กรุงเทพ';
  for (const prov of Object.keys(PROVINCE_AGENT_MAP)) {
    if (text.includes(prov)) return prov;
  }

  const coords = extractCoords(outlet);
  if (!coords) return '';

  let bestProv = '';
  let bestDist = Infinity;
  for (const [prov, lat, lng] of PROVINCE_CENTROIDS) {
    const d = (coords.lat - lat) ** 2 + (coords.lng - lng) ** 2;
    if (d < bestDist) {
      bestDist = d;
      bestProv = prov;
    }
  }
  return bestProv;
}

function getEffectiveAgent(outlet) {
  const explicit = normalizeAgent(outlet);
  if (explicit) return { label: explicit, isFallback: false, isModernTrade: false };

  // ร้านรายใหญ่/ห้าง/เชน มีช่องทางเอเย่นต์แยกต่างหาก ไม่ใช้เอเย่นต์รายจังหวัด TT
  if (isModernTradeOrChain(outlet)) {
    return { label: '', isFallback: false, isModernTrade: true };
  }

  const prov = detectProvince(outlet);
  const mapped = prov ? PROVINCE_AGENT_MAP[prov] || '' : '';
  return { label: mapped, isFallback: Boolean(mapped), isModernTrade: false };
}

function getDraftOutletForCheck() {
  const coords = readCoordsFromInputs();
  return {
    name: inpName?.value || '',
    notes: inpNotes?.value || '',
    store_type: selStoreType?.value || 'grocery',
    province: selProvince?.value || '',
    lat: coords && !coords.invalid ? coords.lat : draftCoords?.lat,
    lng: coords && !coords.invalid ? coords.lng : draftCoords?.lng,
  };
}

function populateProvinceSelects() {
  const provinces = Object.keys(PROVINCE_AGENT_MAP).sort((a, b) => a.localeCompare(b, 'th'));
  if (selProvince) {
    selProvince.innerHTML =
      `<option value="">— เลือกหรือตรวจจับจังหวัด —</option>` +
      provinces.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('');
  }
  if (selFilterProvince) {
    const cur = activeProvinceFilter;
    selFilterProvince.innerHTML =
      `<option value="all">ทุกจังหวัด</option>` +
      provinces.map((p) => `<option value="${escapeHtml(p)}">📍 ${escapeHtml(p)}</option>`).join('');
    selFilterProvince.value = provinces.includes(cur) ? cur : 'all';
  }
}

function updateProvinceHint() {
  if (!provinceAgentHint || !selProvince) return;
  const prov = selProvince.value;
  const isMT = isModernTradeOrChain(getDraftOutletForCheck());

  if (isMT) {
    if (btnApplyProvinceAgent) btnApplyProvinceAgent.disabled = true;
    provinceAgentHint.textContent =
      'ร้านรายใหญ่ / โมเดิร์นเทรด (ไม่ผูกเอเย่นต์รายจังหวัด TT — ปล่อยว่างได้)';
    return;
  }

  if (btnApplyProvinceAgent) btnApplyProvinceAgent.disabled = !prov;
  const mappedAgent = prov ? PROVINCE_AGENT_MAP[prov] : '';
  provinceAgentHint.textContent = mappedAgent
    ? `เอเย่นต์ประจำพื้นที่ (${prov}): ${mappedAgent}`
    : 'ไม่พบข้อมูลเอเย่นต์ประจำจังหวัดนี้';
}

if (selProvince) selProvince.addEventListener('change', updateProvinceHint);
if (selStoreType) selStoreType.addEventListener('change', updateProvinceHint);
if (inpName) inpName.addEventListener('input', updateProvinceHint);
if (inpNotes) inpNotes.addEventListener('input', updateProvinceHint);

if (btnApplyProvinceAgent) {
  btnApplyProvinceAgent.addEventListener('click', () => {
    if (isModernTradeOrChain(getDraftOutletForCheck())) {
      return alert('ร้านรายใหญ่/โมเดิร์นเทรดไม่ผูกเอเย่นต์รายจังหวัด TT');
    }
    const prov = selProvince?.value || '';
    const mappedAgent = PROVINCE_AGENT_MAP[prov];
    if (!mappedAgent) return alert('กรุณาเลือกจังหวัดที่มีข้อมูลเอเย่นต์ก่อน');
    setAgentFormValue(mappedAgent);
    updateProvinceHint();
  });
}
if (selFilterProvince) {
  selFilterProvince.addEventListener('change', () => {
    activeProvinceFilter = selFilterProvince.value || 'all';
    applyFiltersToCluster();
  });
}
populateProvinceSelects();

function findExistingAgentLabel(rawInput) {
  const clean = String(rawInput ?? '').trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  const targetKey = canonicalAgentKey(clean);

  const freq = new Map();
  markers.forEach((m) => {
    const label = normalizeAgent(m.data);
    if (!label) return;
    if (canonicalAgentKey(label) === targetKey) {
      freq.set(label, (freq.get(label) || 0) + 1);
    }
  });

  if (freq.size > 0) {
    return Array.from(freq.entries()).sort((a, b) => b[1] - a[1])[0][0];
  }

  const presetMatch = PRESET_AGENTS.find((label) => canonicalAgentKey(label) === targetKey);
  return presetMatch || clean;
}

function normalizeProducts(products) {
  if (Array.isArray(products)) return products.map((p) => String(p).trim());
  if (typeof products === 'string') {
    try {
      const parsed = JSON.parse(products);
      if (Array.isArray(parsed)) return parsed.map((p) => String(p).trim());
    } catch {
      return products
        .replace(/^\{|\}$/g, '')
        .split(',')
        .map((p) => p.replace(/^"|"$/g, '').trim())
        .filter(Boolean);
    }
  }
  return [];
}

function syncAgentOptions() {
  const grouped = new Map();

  PRESET_AGENTS.forEach((label) => {
    const key = canonicalAgentKey(label);
    if (!grouped.has(key)) grouped.set(key, { label, count: 0 });
  });

  markers.forEach((m) => {
    const label = normalizeAgent(m.data);
    if (!label) return;
    const key = canonicalAgentKey(label);
    const prev = grouped.get(key);
    if (!prev) {
      grouped.set(key, { label, count: 1 });
    } else {
      prev.count += 1;
      if (prev.count === 1 && label.length < prev.label.length) prev.label = label;
    }
  });

  const sortedAll = Array.from(grouped.values()).sort((a, b) =>
    a.label.localeCompare(b.label, 'th')
  );
  const sortedActive = sortedAll.filter((item) => item.count > 0);

  if (agentSuggestions) {
    agentSuggestions.innerHTML = sortedAll
      .map((item) => `<option value="${escapeHtml(item.label)}"></option>`)
      .join('');
  }

  if (selFilterAgent) {
    const current = activeAgentFilter;
    const currentKey =
      current === 'all' || current === 'none' ? current : canonicalAgentKey(current);

    selFilterAgent.innerHTML =
      `<option value="all">ทุกเอเย่นต์</option>` +
      sortedActive
        .map(
          (item) =>
            `<option value="${escapeHtml(item.label)}">👤 ${escapeHtml(item.label)} (${item.count})</option>`
        )
        .join('') +
      `<option value="none">⚪ ยังไม่ระบุเอเย่นต์</option>`;

    const matched = sortedActive.find((item) => canonicalAgentKey(item.label) === currentKey);
    if (current === 'all' || current === 'none') {
      selFilterAgent.value = current;
    } else if (matched) {
      selFilterAgent.value = matched.label;
    } else {
      selFilterAgent.value = 'all';
    }
    activeAgentFilter = selFilterAgent.value;
  }
}

function getSelectedAgentValue() {
  const raw = String(inpAgentCustom?.value ?? '').trim().replace(/\s+/g, ' ');
  if (!raw) return '';
  return findExistingAgentLabel(raw);
}

function setAgentFormValue(agentVal) {
  setupManualAgentInput();
  if (inpAgentCustom) {
    inpAgentCustom.value = String(agentVal || '').trim();
  }
}

function buildTooltipHtml(outlet) {
  const status = outlet?.status || 'unknown';
  const color = STATUS_COLOR[status] || STATUS_COLOR.unknown;
  const name = escapeHtml(outlet?.name || 'จุดจำหน่ายไม่ระบุชื่อ');
  const statusLabel = escapeHtml(STATUS_LABEL[status] || STATUS_LABEL.unknown);
  const typeLabel = escapeHtml(
    STORE_TYPE_LABEL[normalizeStoreType(outlet)] || STORE_TYPE_LABEL.grocery
  );
  const province = detectProvince(outlet);
  const provinceBadgeHtml = province
    ? `<span class="tt-badge tt-badge--province">📍 ${escapeHtml(province)}</span>`
    : '';

  const effectiveAgent = getEffectiveAgent(outlet);
  let agentBadgeHtml = '';
  if (effectiveAgent.label) {
    agentBadgeHtml = `<span class="tt-badge tt-badge--agent">👤 ${escapeHtml(effectiveAgent.label)}${effectiveAgent.isFallback ? ' (ตามพื้นที่)' : ''}</span>`;
  } else if (effectiveAgent.isModernTrade) {
    agentBadgeHtml = `<span class="tt-badge tt-badge--mt">🏬 รายใหญ่ / ไม่ผูกเอเย่นต์ TT</span>`;
  }

  const prods = normalizeProducts(outlet?.products);
  const prodHtml =
    prods.length > 0
      ? prods.map((p) => `<span class="tt-chip">${escapeHtml(p)}</span>`).join('')
      : `<span class="tt-chip tt-chip--muted">ยังไม่ระบุสินค้า</span>`;

  const noteHtml = outlet?.notes?.trim()
    ? `<div class="tt-note">${escapeHtml(outlet.notes.trim())}</div>`
    : '';

  return `
    <div class="tt-head">
      <span class="tt-title">${name}</span>
      <span class="tt-dot" style="background:${color}"></span>
    </div>
    <div class="tt-body">
      <div class="tt-meta">
        <span class="tt-badge">${typeLabel}</span>
        <span class="tt-badge tt-badge--status">${statusLabel}</span>
        ${provinceBadgeHtml}
        ${agentBadgeHtml}
      </div>
      <div class="tt-prods">${prodHtml}</div>
      ${noteHtml}
    </div>
  `;
}

function bindHoverTooltip(marker, outlet) {
  const html = buildTooltipHtml(outlet);
  if (marker.getTooltip()) {
    marker.setTooltipContent(html);
  } else {
    marker.bindTooltip(html, {
      direction: 'top',
      offset: [0, -8],
      sticky: true,
      opacity: 0.98,
      className: 'outlet-tooltip',
    });
  }
}

function setCoordInputs(coords) {
  if (!inpLat || !inpLng) return;
  if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
    inpLat.value = Number(coords.lat).toFixed(6);
    inpLng.value = Number(coords.lng).toFixed(6);
  } else {
    inpLat.value = '';
    inpLng.value = '';
  }
}

function readCoordsFromInputs() {
  if (!inpLat || !inpLng) return null;
  const rawLat = inpLat.value.trim();
  const rawLng = inpLng.value.trim();
  if (rawLat === '' && rawLng === '') return null;

  const lat = Number(rawLat);
  const lng = Number(rawLng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return { invalid: true };
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return { invalid: true };
  return { lat, lng };
}

function syncCoordsFromInputs({ panMap = false } = {}) {
  const parsed = readCoordsFromInputs();
  if (!parsed || parsed.invalid) return;
  draftCoords = { lat: parsed.lat, lng: parsed.lng };

  if (draggableMarker) {
    draggableMarker.setLatLng([draftCoords.lat, draftCoords.lng]);
  }

  const gmaps = document.getElementById('btn-gmaps');
  if (gmaps) {
    gmaps.href = `https://www.google.com/maps/dir/?api=1&destination=${draftCoords.lat},${draftCoords.lng}`;
    gmaps.style.display = 'inline-flex';
  }
  if (panMap && THAILAND_BOUNDS.contains([draftCoords.lat, draftCoords.lng])) {
    map.panTo([draftCoords.lat, draftCoords.lng]);
  }
  updateProvinceHint();
}

function handleMarkerDragStart() {
  document.body.classList.add('is-dragging-pin');
  if (!isPanelCompact) setPanelCompact(true);
}

function stopDraggingActiveMarker() {
  document.body.classList.remove('is-dragging-pin');
  if (!draggableMarker) return;
  if (draggableMarker.dragging) draggableMarker.dragging.disable();
  draggableMarker.off('dragstart', handleMarkerDragStart);
  draggableMarker.off('dragend', handleMarkerDragEnd);
  draggableMarker.setOpacity(1);
  draggableMarker = null;
}

function handleMarkerDragEnd(e) {
  document.body.classList.remove('is-dragging-pin');
  const pos = e.target.getLatLng();
  if (!THAILAND_BOUNDS.contains(pos)) {
    alert('กรุณาลากหมุดให้อยู่ภายในขอบเขตประเทศไทย');
    if (draftCoords) e.target.setLatLng([draftCoords.lat, draftCoords.lng]);
    return;
  }
  draftCoords = { lat: pos.lat, lng: pos.lng };
  setCoordInputs(draftCoords);

  const gmaps = document.getElementById('btn-gmaps');
  if (gmaps) {
    gmaps.href = `https://www.google.com/maps/dir/?api=1&destination=${draftCoords.lat},${draftCoords.lng}`;
    gmaps.style.display = 'inline-flex';
  }
  updateProvinceHint();
}

function enableDraggingForEditing() {
  stopDraggingActiveMarker();
  if (!currentUser || editingId === null) return;

  const key = normalizeId(editingId);
  const m = markers.get(key);
  if (!m) return;

  draggableMarker = m;
  if (draggableMarker.dragging) draggableMarker.dragging.enable();
  draggableMarker.on('dragstart', handleMarkerDragStart);
  draggableMarker.on('dragend', handleMarkerDragEnd);
  draggableMarker.setOpacity(0.85);
}

if (inpLat) inpLat.addEventListener('change', () => syncCoordsFromInputs({ panMap: true }));
if (inpLng) inpLng.addEventListener('change', () => syncCoordsFromInputs({ panMap: true }));

if (btnUseGps) {
  btnUseGps.addEventListener('click', () => {
    if (!navigator.geolocation) {
      return alert('เบราว์เซอร์นี้ไม่รองรับการดึงพิกัด GPS');
    }
    btnUseGps.disabled = true;
    btnUseGps.textContent = 'กำลังดึงพิกัด...';

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        btnUseGps.disabled = false;
        btnUseGps.textContent = '📍 ใช้พิกัดปัจจุบัน';

        if (!THAILAND_BOUNDS.contains([lat, lng])) {
          return alert('ตำแหน่งปัจจุบันอยู่นอกขอบเขตประเทศไทย');
        }

        draftCoords = { lat, lng };
        setCoordInputs(draftCoords);
        if (draggableMarker) draggableMarker.setLatLng([lat, lng]);
        map.panTo([lat, lng]);

        const gmaps = document.getElementById('btn-gmaps');
        if (gmaps) {
          gmaps.href = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
          gmaps.style.display = 'inline-flex';
        }
        updateProvinceHint();
      },
      (err) => {
        btnUseGps.disabled = false;
        btnUseGps.textContent = '📍 ใช้พิกัดปัจจุบัน';
        alert('ไม่สามารถดึงพิกัดได้: ' + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

function matchesFilter(outlet) {
  if (!outlet) return false;

  if (activeStatusFilter === 'assigned_agent') {
    if (!normalizeAgent(outlet)) return false;
  } else if (activeStatusFilter !== 'all' && (outlet.status || 'unknown') !== activeStatusFilter) {
    return false;
  }

  if (activeProductFilter !== 'all') {
    const prods = normalizeProducts(outlet.products);
    if (!prods.includes(activeProductFilter)) return false;
  }

  if (activeStoreTypeFilter !== 'all') {
    const storeType = normalizeStoreType(outlet);
    if (storeType !== activeStoreTypeFilter) return false;
  }

  if (activeProvinceFilter !== 'all') {
    if (detectProvince(outlet) !== activeProvinceFilter) return false;
  }

  if (activeAgentFilter !== 'all') {
    const agent = normalizeAgent(outlet);
    if (activeAgentFilter === 'none') {
      if (agent !== '') return false;
    } else if (canonicalAgentKey(agent) !== canonicalAgentKey(activeAgentFilter)) {
      return false;
    }
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    const qCompact = canonicalAgentKey(q);
    const prov = detectProvince(outlet).toLowerCase();

    const name = (outlet.name || '').toLowerCase();
    const nameCompact = canonicalAgentKey(outlet.name || '');

    const notes = (outlet.notes || '').toLowerCase();
    const notesCompact = canonicalAgentKey(outlet.notes || '');

    const typeLabel = (STORE_TYPE_LABEL[normalizeStoreType(outlet)] || '').toLowerCase();
    const agentCompact = canonicalAgentKey(getEffectiveAgent(outlet).label);

    if (
      !name.includes(q) &&
      !nameCompact.includes(qCompact) &&
      !prov.includes(q) &&
      !notes.includes(q) &&
      !notesCompact.includes(qCompact) &&
      !typeLabel.includes(q) &&
      !agentCompact.includes(qCompact)
    ) {
      return false;
    }
  }

  return true;
}

function applyFiltersToCluster() {
  const visible = [];
  const hidden = [];

  markers.forEach((m) => {
    if (matchesFilter(m.data)) visible.push(m);
    else hidden.push(m);
  });

  if (hidden.length > 0) cluster.removeLayers(hidden);
  if (visible.length > 0) cluster.addLayers(visible);
  cluster.refreshClusters();
}

function updateLegendCounts() {
  const counts = { available: 0, out_of_stock: 0, not_sold: 0, unknown: 0 };
  let assignedAgentCount = 0;

  markers.forEach((m) => {
    const st = m?.data?.status;
    if (Object.prototype.hasOwnProperty.call(counts, st)) counts[st] += 1;
    else counts.unknown += 1;
    if (normalizeAgent(m?.data)) assignedAgentCount += 1;
  });

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val.toLocaleString('th-TH');
  };

  setText('count-available', counts.available);
  setText('count-out_of_stock', counts.out_of_stock);
  setText('count-not_sold', counts.not_sold);
  setText('count-unknown', counts.unknown);
  setText('count-assigned_agent', assignedAgentCount);
  setText('count-total', markers.size);
}

function syncFilterUi() {
  if (selFilterStatus) selFilterStatus.value = activeStatusFilter;
  if (selFilterProduct) selFilterProduct.value = activeProductFilter;
  if (selFilterType) selFilterType.value = activeStoreTypeFilter;
  if (selFilterProvince) selFilterProvince.value = activeProvinceFilter;
  if (selFilterAgent) selFilterAgent.value = activeAgentFilter;
  if (inpSearch && inpSearch.value !== searchQuery) inpSearch.value = searchQuery;

  document.querySelectorAll('.legend .legend-item').forEach((el) => {
    const st = el.getAttribute('data-status');
    el.classList.toggle('is-active', activeStatusFilter !== 'all' && activeStatusFilter === st);
  });
}

function bindLegendFilters() {
  const targets = document.querySelectorAll('.legend .legend-item, .legend .legend-total');
  targets.forEach((target) => {
    target.style.cursor = 'pointer';
    target.onclick = () => {
      const statusKey = target.getAttribute('data-status') || 'all';
      activeStatusFilter =
        statusKey === 'all' || activeStatusFilter === statusKey ? 'all' : statusKey;
      syncFilterUi();
      applyFiltersToCluster();
    };
  });
}

if (selFilterStatus) {
  selFilterStatus.addEventListener('change', () => {
    activeStatusFilter = selFilterStatus.value || 'all';
    syncFilterUi();
    applyFiltersToCluster();
  });
}
if (selFilterProduct) {
  selFilterProduct.addEventListener('change', () => {
    activeProductFilter = selFilterProduct.value || 'all';
    applyFiltersToCluster();
  });
}
if (selFilterType) {
  selFilterType.addEventListener('change', () => {
    activeStoreTypeFilter = selFilterType.value || 'all';
    applyFiltersToCluster();
  });
}
if (selFilterAgent) {
  selFilterAgent.addEventListener('change', () => {
    activeAgentFilter = selFilterAgent.value || 'all';
    applyFiltersToCluster();
  });
}
if (inpSearch) {
  inpSearch.addEventListener('input', () => {
    searchQuery = inpSearch.value.trim();
    applyFiltersToCluster();
  });
}
if (btnResetFilter) {
  btnResetFilter.addEventListener('click', () => {
    activeStatusFilter = 'all';
    activeProductFilter = 'all';
    activeStoreTypeFilter = 'all';
    activeProvinceFilter = 'all';
    activeAgentFilter = 'all';
    searchQuery = '';
    syncFilterUi();
    applyFiltersToCluster();
  });
}

function makeIcon(status) {
  const color = STATUS_COLOR[status] || STATUS_COLOR.unknown;
  return L.divIcon({
    className: '',
    iconSize: [16, 16],
    html: `<div style="width:16px;height:16px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>`,
  });
}

function buildMarker(outlet, coords) {
  const id = normalizeId(outlet.id);
  const storeType = normalizeStoreType(outlet);
  const agent = normalizeAgent(outlet);
  const normalized = { ...outlet, id, store_type: storeType, agent, lat: coords.lat, lng: coords.lng };
  const icon = makeIcon(normalized.status);
  const m = L.marker([coords.lat, coords.lng], { icon });
  m.data = normalized;
  bindHoverTooltip(m, normalized);
  m.on('click', (e) => {
    L.DomEvent.stopPropagation(e);
    openPanel(m.data);
  });
  return { id, normalized, icon, marker: m };
}

function removeMarker(id) {
  const key = normalizeId(id);
  if (!markers.has(key)) return;
  const m = markers.get(key);
  if (draggableMarker === m) stopDraggingActiveMarker();
  cluster.removeLayer(m);
  markers.delete(key);
  updateLegendCounts();
  syncAgentOptions();
}

function upsertMarker(outlet, { updateLegend = true } = {}) {
  const coords = extractCoords(outlet);
  if (!coords) return;

  const id = normalizeId(outlet.id);
  const storeType = normalizeStoreType(outlet);
  const agent = normalizeAgent(outlet);
  const normalized = { ...outlet, id, store_type: storeType, agent, lat: coords.lat, lng: coords.lng };
  const icon = makeIcon(normalized.status);

  let marker;
  if (markers.has(id)) {
    marker = markers.get(id);
    marker.setLatLng([coords.lat, coords.lng]);
    marker.setIcon(icon);
    marker.data = normalized;
    bindHoverTooltip(marker, normalized);
  } else {
    ({ marker } = buildMarker(outlet, coords));
    markers.set(id, marker);
  }

  if (matchesFilter(normalized)) cluster.addLayer(marker);
  else cluster.removeLayer(marker);

  if (updateLegend) {
    updateLegendCounts();
    syncAgentOptions();
  }
}

function renderViewCard(outlet, coords) {
  const status = outlet?.status || 'unknown';
  const storeType = normalizeStoreType(outlet);
  document.getElementById('view-title').textContent = outlet?.name || 'จุดจำหน่ายไม่ระบุชื่อ';
  document.getElementById('view-status').textContent = STATUS_LABEL[status] || STATUS_LABEL.unknown;

  const updatedText = outlet?.updated_at
    ? `อัปเดตล่าสุด: ${new Date(outlet.updated_at).toLocaleString('th-TH')}`
    : 'โหมดดูอย่างเดียว (ล็อกอิน Google เพื่อแก้ไขข้อมูล)';
  document.getElementById('view-updated').textContent =
    `${STORE_TYPE_LABEL[storeType] || STORE_TYPE_LABEL.grocery} • ${updatedText}`;

  const viewProvEl = document.getElementById('view-province');
  const prov = detectProvince(outlet);
  if (viewProvEl) {
    if (prov) {
      viewProvEl.textContent = `📍 จังหวัด: ${prov}`;
      viewProvEl.style.display = 'inline-flex';
    } else {
      viewProvEl.style.display = 'none';
    }
  }

  const viewAgentEl = document.getElementById('view-agent');
  if (viewAgentEl) {
    const effective = getEffectiveAgent(outlet);
    if (effective.label) {
      viewAgentEl.textContent = `👤 ดูแลโดย: ${effective.label}${effective.isFallback ? ' (ตามพื้นที่ปี 2570)' : ''}`;
      viewAgentEl.style.display = 'inline-flex';
    } else if (effective.isModernTrade) {
      viewAgentEl.textContent = '🏬 ร้านรายใหญ่ / ไม่ผูกเอเย่นต์ TT';
      viewAgentEl.style.display = 'inline-flex';
    } else {
      viewAgentEl.style.display = 'none';
    }
  }

  const prodWrap = document.getElementById('view-products');
  prodWrap.innerHTML = '';
  const products = normalizeProducts(outlet?.products);
  if (products.length > 0) {
    products.forEach((p) => {
      const chip = document.createElement('span');
      chip.className = 'view-chip';
      chip.textContent = p;
      prodWrap.appendChild(chip);
    });
  } else {
    const chip = document.createElement('span');
    chip.className = 'view-chip';
    chip.textContent = 'ยังไม่ระบุกลุ่มสินค้า';
    prodWrap.appendChild(chip);
  }

  document.getElementById('view-notes').textContent =
    outlet?.notes?.trim() ? outlet.notes : 'ไม่มีหมายเหตุเพิ่มเติม';

  const gmaps = document.getElementById('btn-view-gmaps');
  if (coords) {
    gmaps.href = `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`;
    gmaps.style.display = 'inline-flex';
  } else {
    gmaps.style.display = 'none';
  }
}

function syncPanelButtons() {
  const isEditingMode = Boolean(currentUser);
  if (viewCard) viewCard.style.display = isEditingMode ? 'none' : 'block';
  if (editForm) editForm.style.display = isEditingMode ? 'block' : 'none';
  if (btnSave) btnSave.style.display = isEditingMode ? 'inline-block' : 'none';
  if (btnDelete) btnDelete.style.display = editingId && isEditingMode ? 'inline-block' : 'none';
  if (!isEditingMode && activeOutlet) {
    renderViewCard(activeOutlet, draftCoords);
  }
}

function openPanel(outlet, coords = null) {
  activeOutlet = outlet || null;
  editingId = outlet?.id || null;
  draftCoords = coords || extractCoords(outlet);

  renderViewCard(outlet, draftCoords);

  document.getElementById('panel-title').textContent = editingId ? 'อัปเดตสถานะร้าน' : 'เพิ่มร้านค้าใหม่';
  inpName.value = outlet?.name || '';
  if (selStoreType) selStoreType.value = normalizeStoreType(outlet);

  const checkObj = { ...(outlet || {}), lat: draftCoords?.lat, lng: draftCoords?.lng };
  const detectedProv = detectProvince(checkObj);
  if (selProvince) selProvince.value = detectedProv;

  const existingAgent = normalizeAgent(outlet);
  const shouldFallbackAgent = !existingAgent && !isModernTradeOrChain(checkObj);
  setAgentFormValue(
    existingAgent || (shouldFallbackAgent && detectedProv ? PROVINCE_AGENT_MAP[detectedProv] || '' : '')
  );

  setCoordInputs(draftCoords);
  document.getElementById('sel-status').value = outlet?.status || 'unknown';
  inpNotes.value = outlet?.notes || '';

  updateProvinceHint();

  const selected = new Set(normalizeProducts(outlet?.products));
  document.querySelectorAll('.prod').forEach((cb) => {
    cb.checked = selected.has(cb.value);
  });

  const gmaps = document.getElementById('btn-gmaps');
  if (draftCoords) {
    gmaps.href = `https://www.google.com/maps/dir/?api=1&destination=${draftCoords.lat},${draftCoords.lng}`;
    gmaps.style.display = 'inline-flex';
  } else {
    gmaps.style.display = 'none';
  }

  syncPanelButtons();
  setPanelCompact(false);
  enableDraggingForEditing();
  panel.style.display = 'block';

  if (draftCoords && THAILAND_BOUNDS.contains([draftCoords.lat, draftCoords.lng])) {
    requestAnimationFrame(() => panMapAbovePanel([draftCoords.lat, draftCoords.lng]));
  }
}

function closePanel() {
  stopDraggingActiveMarker();
  setPanelCompact(false);
  activeOutlet = null;
  editingId = null;
  panel.style.display = 'none';
  applyFiltersToCluster();
}

document.getElementById('btn-close').onclick = closePanel;
document.getElementById('btn-view-close').onclick = closePanel;

document.getElementById('btn-locate').onclick = () => {
  map.locate({ setView: false, maxZoom: 16, enableHighAccuracy: true });
};

map.on('locationfound', (e) => {
  if (THAILAND_BOUNDS.contains(e.latlng)) map.setView(e.latlng, 16);
  else alert('ตำแหน่งปัจจุบันอยู่นอกขอบเขตประเทศไทย');
});

btnAdd.onclick = () => {
  addMode = !addMode;
  btnAdd.textContent = addMode ? 'แตะบนแผนที่เพื่อปักหมุด...' : '+ เพิ่มร้าน';
};

map.on('click', (e) => {
  if (!addMode || !currentUser) return;
  if (!THAILAND_BOUNDS.contains(e.latlng)) {
    return alert('กรุณาปักหมุดภายในขอบเขตประเทศไทย');
  }
  addMode = false;
  btnAdd.textContent = '+ เพิ่มร้าน';
  openPanel(null, { lat: e.latlng.lat, lng: e.latlng.lng });
});

btnLogin.onclick = async () => {
  if (currentUser) await supabase.auth.signOut();
  else {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
  }
};

async function saveNow() {
  if (!currentUser) return alert('กรุณาล็อกอินก่อน');

  const inputCoords = readCoordsFromInputs();
  if (inputCoords?.invalid) {
    return alert('กรุณากรอก Latitude (-90 ถึง 90) และ Longitude (-180 ถึง 180) ให้ถูกต้อง');
  }

  const coords = inputCoords || draftCoords || map.getCenter();
  if (!THAILAND_BOUNDS.contains(coords)) return alert('ตำแหน่งอยู่นอกขอบเขตประเทศไทย');

  const name = inpName.value.trim();
  if (!name) return alert('กรุณากรอกชื่อร้าน');

  const storeType = selStoreType?.value || 'grocery';
  const rawAgentInput = String(inpAgentCustom?.value ?? '').trim().replace(/\s+/g, ' ');
  let agent = getSelectedAgentValue();
  if (rawAgentInput && agent && rawAgentInput !== agent) {
    const useExisting = confirm(
      `พบชื่อเอเย่นต์ที่สะกดคล้ายกันอยู่แล้วคือ "${agent}"\nต้องการรวมเป็น "${agent}" เพื่อไม่ให้แยกกลุ่มไหม?\n(กดยกเลิกเพื่อใช้ "${rawAgentInput}" ตามที่พิมพ์)`
    );
    if (!useExisting) agent = rawAgentInput;
  }
  const status = document.getElementById('sel-status').value || 'unknown';
  const notes = inpNotes.value.trim();
  const products = Array.from(document.querySelectorAll('.prod:checked')).map((el) => el.value);

  if (editingId) {
    let { data, error } = await supabase
      .from('outlets')
      .update({
        name,
        store_type: storeType,
        agent,
        status,
        products,
        notes,
        geom: `POINT(${coords.lng} ${coords.lat})`,
        updated_by: currentUser.email,
        updated_at: new Date().toISOString(),
      })
      .eq('id', editingId)
      .select()
      .single();

    if (error && /store_type|agent/i.test(error.message)) {
      ({ data, error } = await supabase
        .from('outlets')
        .update({
          name,
          status,
          products,
          notes,
          geom: `POINT(${coords.lng} ${coords.lat})`,
          updated_by: currentUser.email,
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingId)
        .select()
        .single());
    }
    if (error) return alert('บันทึกไม่สำเร็จ: ' + error.message);

    upsertMarker({ ...data, store_type: data.store_type || storeType, agent: data.agent ?? agent });
    const { error: logError } = await supabase.from('outlet_logs').insert({
      outlet_id: data.id,
      agent,
      status,
      products,
      notes,
      editor_email: currentUser.email,
    });
    if (logError) console.error('บันทึกประวัติไม่สำเร็จ:', logError);
  } else {
    let { data, error } = await supabase
      .from('outlets')
      .insert({
        name,
        store_type: storeType,
        agent,
        status,
        products,
        notes,
        geom: `POINT(${coords.lng} ${coords.lat})`,
        updated_by: currentUser.email,
      })
      .select()
      .single();

    if (error && /store_type|agent/i.test(error.message)) {
      ({ data, error } = await supabase
        .from('outlets')
        .insert({
          name,
          status,
          products,
          notes,
          geom: `POINT(${coords.lng} ${coords.lat})`,
          updated_by: currentUser.email,
        })
        .select()
        .single());
    }
    if (error) return alert('เพิ่มร้านไม่สำเร็จ: ' + error.message);

    upsertMarker({ ...data, store_type: data.store_type || storeType, agent: data.agent ?? agent });
    const { error: logError } = await supabase.from('outlet_logs').insert({
      outlet_id: data.id,
      agent,
      status,
      products,
      notes,
      editor_email: currentUser.email,
    });
    if (logError) console.error('บันทึกประวัติไม่สำเร็จ:', logError);
  }

  draftCoords = null;
  closePanel();
}

if (btnSave) btnSave.onclick = saveNow;

if (btnDelete) {
  btnDelete.onclick = async () => {
    if (!currentUser || !editingId) return alert('กรุณาล็อกอินก่อน');
    const targetId = editingId;
    const name = inpName.value.trim() || 'ร้านนี้';
    const agent = getSelectedAgentValue();
    const products = Array.from(document.querySelectorAll('.prod:checked')).map((el) => el.value);
    const notes = inpNotes.value.trim();
    if (!confirm(`ยืนยันลบหมุด "${name}" ถาวรใช่หรือไม่?`)) return;

    const { data: deletedRows, error } = await supabase
      .from('outlets')
      .delete()
      .eq('id', targetId)
      .select('id');

    if (error) return alert('ลบไม่สำเร็จ: ' + error.message);
    if (!deletedRows || deletedRows.length === 0) {
      return alert('ไม่ได้ลบแถวใดในฐานข้อมูล (ตรวจ RLS Policy ของ DELETE บนตาราง outlets)');
    }

    const { error: logError } = await supabase.from('outlet_logs').insert({
      outlet_id: null,
      agent,
      status: 'deleted',
      products,
      notes: notes ? `ลบหมุด (${name}): ${notes}` : `ลบหมุด (${name})`,
      editor_email: currentUser.email,
    });
    if (logError) console.error('บันทึกประวัติการลบไม่สำเร็จ:', logError);

    removeMarker(targetId);
    closePanel();
  };
}

async function loadAllOutlets() {
  const pageSize = 1000;
  let from = 0;
  let skippedNoCoords = 0;
  const allRows = [];

  while (true) {
    const { data, error } = await supabase
      .from('outlets')
      .select('*')
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      console.error('loadAllOutlets error:', error);
      return;
    }

    const batch = data || [];
    allRows.push(...batch);
    if (batch.length < pageSize) break;
    from += pageSize;
  }

  const seenIds = new Set();

  allRows.forEach((outlet) => {
    const coords = extractCoords(outlet);
    if (!coords) {
      skippedNoCoords += 1;
      return;
    }

    const id = normalizeId(outlet.id);
    seenIds.add(id);

    const storeType = normalizeStoreType(outlet);
    const agent = normalizeAgent(outlet);
    const normalized = { ...outlet, id, store_type: storeType, agent, lat: coords.lat, lng: coords.lng };
    const icon = makeIcon(normalized.status);

    if (markers.has(id)) {
      const m = markers.get(id);
      m.setLatLng([coords.lat, coords.lng]);
      m.setIcon(icon);
      m.data = normalized;
      bindHoverTooltip(m, normalized);
    } else {
      const { marker } = buildMarker(outlet, coords);
      markers.set(id, marker);
    }
  });

  const staleIds = [];
  markers.forEach((_m, id) => {
    if (seenIds.has(id)) return;
    if (editingId !== null && normalizeId(editingId) === id) return;
    if (activeOutlet && normalizeId(activeOutlet.id) === id && panel.style.display === 'block') return;
    staleIds.push(id);
  });
  staleIds.forEach((id) => removeMarker(id));

  syncAgentOptions();
  applyFiltersToCluster();
  updateLegendCounts();

  console.log('[loadAllOutlets]', {
    totalFetched: allRows.length,
    markersInMemory: markers.size,
    skippedNoCoords,
  });
}

function syncChromeMetrics() {
  const topbarEl = document.getElementById('topbar');
  const filterBarEl = document.getElementById('filter-bar');
  const root = document.documentElement;

  if (topbarEl) {
    root.style.setProperty('--topbar-h', `${Math.ceil(topbarEl.getBoundingClientRect().height)}px`);
  }
  if (filterBarEl) {
    root.style.setProperty('--filter-h', `${Math.ceil(filterBarEl.getBoundingClientRect().height)}px`);
  }
  if (map && typeof map.invalidateSize === 'function') map.invalidateSize();
}

if (typeof ResizeObserver !== 'undefined') {
  const ro = new ResizeObserver(() => syncChromeMetrics());
  const topbarEl = document.getElementById('topbar');
  const filterBarEl = document.getElementById('filter-bar');
  if (topbarEl) ro.observe(topbarEl);
  if (filterBarEl) ro.observe(filterBarEl);
}
window.addEventListener('resize', () => syncChromeMetrics(), { passive: true });
window.addEventListener('orientationchange', () => setTimeout(syncChromeMetrics, 150), { passive: true });

supabase.auth.onAuthStateChange((_event, session) => {
  currentUser = session?.user || null;
  if (currentUser) {
    userLabel.textContent = currentUser.email;
    userLabel.title = currentUser.email;
    userLabel.dataset.loggedIn = 'true';
    btnLogin.textContent = 'ออกจากระบบ';
    btnAdd.disabled = false;
  } else {
    userLabel.textContent = 'โหมดดูอย่างเดียว';
    userLabel.title = '';
    userLabel.dataset.loggedIn = 'false';
    btnLogin.textContent = 'ล็อกอิน Google';
    btnAdd.disabled = true;
  }
  syncPanelButtons();
  enableDraggingForEditing();
  requestAnimationFrame(syncChromeMetrics);
});

supabase
  .channel('outlets-realtime')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'outlets' }, (payload) => {
    if (payload.eventType === 'DELETE') {
      const deletedId = payload.old?.id;
      if (deletedId != null) removeMarker(deletedId);
      return;
    }
    if (payload.new) upsertMarker(payload.new);
  })
  .subscribe();

syncAgentOptions();
syncFilterUi();
bindLegendFilters();
loadAllOutlets();
syncChromeMetrics();
setTimeout(syncChromeMetrics, 200);

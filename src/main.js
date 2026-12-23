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

const map = L.map('map', { preferCanvas: true }).setView([14.529, 100.91], 11);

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

const cluster = L.markerClusterGroup({ chunkedLoading: true, maxClusterRadius: 50 });
map.addLayer(cluster);
const markers = new Map();

let currentUser = null;
let addMode = false;
let draftCoords = null;
let editingId = null;

const panel = document.getElementById('panel');
const btnAdd = document.getElementById('btn-add');
const btnTopSave = document.getElementById('btn-top-save');
const btnLogin = document.getElementById('btn-login');
const btnSave = document.getElementById('btn-save');
const btnDelete = document.getElementById('btn-delete');
const userLabel = document.getElementById('user-label');

function makeIcon(status) {
  const color = STATUS_COLOR[status] || STATUS_COLOR.unknown;
  return L.divIcon({
    className: '',
    iconSize: [16, 16],
    html: `<div style="width:16px;height:16px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>`,
  });
}

function removeMarker(id) {
  const numId = Number(id);
  const key = markers.has(numId) ? numId : id;
  if (!markers.has(key)) return;
  const m = markers.get(key);
  cluster.removeLayer(m);
  markers.delete(key);
}

function upsertMarker(outlet) {
  const icon = makeIcon(outlet.status);
  if (markers.has(outlet.id)) {
    const m = markers.get(outlet.id);
    m.setLatLng([outlet.lat, outlet.lng]);
    m.setIcon(icon);
    m.data = outlet;
  } else {
    const m = L.marker([outlet.lat, outlet.lng], { icon });
    m.data = outlet;
    m.on('click', (e) => {
      L.DomEvent.stopPropagation(e);
      openPanel(m.data);
    });
    markers.set(outlet.id, m);
    cluster.addLayer(m);
  }
}

function syncPanelButtons() {
  if (btnSave) {
    btnSave.style.display = currentUser ? 'inline-block' : 'none';
    btnSave.textContent = editingId ? 'บันทึกการแก้ไข' : 'บันทึกร้านใหม่';
  }
  if (btnDelete) {
    btnDelete.style.display = editingId && currentUser ? 'inline-block' : 'none';
  }
}

function openPanel(outlet, coords = null) {
  editingId = outlet?.id || null;
  draftCoords = coords || (outlet ? { lat: outlet.lat, lng: outlet.lng } : null);

  document.getElementById('panel-title').textContent = editingId ? 'อัปเดตสถานะร้าน' : 'เพิ่มร้านค้าใหม่';
  document.getElementById('inp-name').value = outlet?.name || '';
  document.getElementById('sel-status').value = outlet?.status || 'unknown';
  document.getElementById('inp-notes').value = outlet?.notes || '';

  const selected = new Set(outlet?.products || []);
  document.querySelectorAll('.prod').forEach((cb) => {
    cb.checked = selected.has(cb.value);
  });

  const gmaps = document.getElementById('btn-gmaps');
  if (draftCoords) {
    gmaps.href = `https://www.google.com/maps/dir/?api=1&destination=${draftCoords.lat},${draftCoords.lng}`;
    gmaps.style.display = 'inline';
  } else {
    gmaps.style.display = 'none';
  }

  syncPanelButtons();
  panel.style.display = 'block';
}

document.getElementById('btn-close').onclick = () => {
  panel.style.display = 'none';
};

document.getElementById('btn-locate').onclick = () => {
  map.locate({ setView: true, maxZoom: 16, enableHighAccuracy: true });
};

btnAdd.onclick = () => {
  addMode = !addMode;
  btnAdd.textContent = addMode ? 'แตะบนแผนที่เพื่อปักหมุด...' : '+ เพิ่มร้าน';
};

map.on('click', (e) => {
  if (!addMode || !currentUser) return;
  addMode = false;
  btnAdd.textContent = '+ เพิ่มร้าน';
  openPanel(null, { lat: e.latlng.lat, lng: e.latlng.lng });
});

btnLogin.onclick = async () => {
  if (currentUser) {
    await supabase.auth.signOut();
  } else {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
  }
};

function readFormValues(fallbackName = '') {
  const rawName = document.getElementById('inp-name').value.trim();
  const name = rawName || fallbackName;
  const status = document.getElementById('sel-status').value || 'unknown';
  const notes = document.getElementById('inp-notes').value.trim();
  const products = Array.from(document.querySelectorAll('.prod:checked')).map((el) => el.value);
  return { name, status, notes, products };
}

async function saveExistingOutlet() {
  if (!currentUser || !editingId) return alert('กรุณาเลือกหมุดร้านก่อน');
  const { name, status, notes, products } = readFormValues('ร้านค้าไม่ระบุชื่อ');

  const { data, error } = await supabase
    .from('outlets')
    .update({
      name,
      status,
      products,
      notes,
      updated_by: currentUser.email,
      updated_at: new Date().toISOString(),
    })
    .eq('id', editingId)
    .select()
    .single();

  if (error) return alert('บันทึกการแก้ไขไม่สำเร็จ: ' + error.message);

  await supabase.from('outlet_logs').insert({
    outlet_id: data.id,
    status,
    products,
    notes,
    editor_email: currentUser.email,
  });

  panel.style.display = 'none';
}

async function saveNewOutlet(coords = null) {
  if (!currentUser) return alert('กรุณาล็อกอินก่อน');
  const targetCoords = coords || draftCoords;
  if (!targetCoords) return alert('กรุณาแตะเลือกตำแหน่งบนแผนที่ก่อน');

  const defaultName = `จุดสำรวจ (${targetCoords.lat.toFixed(4)}, ${targetCoords.lng.toFixed(4)})`;
  const { name, status, notes, products } = readFormValues(defaultName);

  const { data, error } = await supabase
    .from('outlets')
    .insert({
      name,
      status,
      products,
      notes,
      geom: `POINT(${targetCoords.lng} ${targetCoords.lat})`,
      updated_by: currentUser.email,
    })
    .select()
    .single();

  if (error) return alert('บันทึกร้านใหม่ไม่สำเร็จ: ' + error.message);

  await supabase.from('outlet_logs').insert({
    outlet_id: data.id,
    status,
    products,
    notes,
    editor_email: currentUser.email,
  });

  draftCoords = null;
  panel.style.display = 'none';
}

btnSave.onclick = async () => {
  if (!currentUser) return alert('กรุณาล็อกอินก่อน');
  const rawName = document.getElementById('inp-name').value.trim();
  if (!editingId && !rawName) return alert('กรุณากรอกชื่อร้าน');

  if (editingId) {
    await saveExistingOutlet();
  } else {
    await saveNewOutlet();
  }
};

// ปุ่มบันทึกด้านบน: บันทึกเฉพาะกรณีที่เปิดแผงอยู่แล้ว ไม่แอบสร้างหมุดใหม่เอง
if (btnTopSave) {
  btnTopSave.onclick = async () => {
    if (!currentUser) return alert('กรุณาล็อกอินก่อน');
    const panelVisible = panel && panel.style.display !== 'none';

    if (editingId) {
      await saveExistingOutlet();
    } else if (panelVisible && draftCoords) {
      await saveNewOutlet(draftCoords);
    } else {
      alert('ยังไม่ได้เลือกร้านที่จะบันทึก (กดที่หมุดเพื่อแก้ไข หรือกด + เพิ่มร้านก่อน)');
    }
  };
}

if (btnDelete) {
  btnDelete.onclick = async () => {
    if (!currentUser || !editingId) return alert('กรุณาล็อกอินก่อน');
    const targetId = editingId;
    const name = document.getElementById('inp-name').value.trim() || 'ร้านนี้';
    if (!confirm(`ยืนยันลบหมุด "${name}" ถาวรใช่หรือไม่?`)) return;

    const { error } = await supabase
      .from('outlets')
      .delete()
      .eq('id', targetId);

    if (error) {
      return alert('ลบไม่สำเร็จ (ตรวจสิทธิ์บัญชีใน allowed_editors): ' + error.message);
    }

    removeMarker(targetId);
    editingId = null;
    panel.style.display = 'none';
  };
}

async function loadInitialOutlets() {
  const { data, error } = await supabase.from('outlets').select('*').limit(5000);
  if (error) return console.error(error);
  data.forEach(upsertMarker);
}

supabase.auth.onAuthStateChange((_event, session) => {
  currentUser = session?.user || null;
  if (currentUser) {
    userLabel.textContent = currentUser.email;
    btnLogin.textContent = 'ออกจากระบบ';
    btnAdd.disabled = false;
    if (btnTopSave) btnTopSave.disabled = false;
  } else {
    userLabel.textContent = 'โหมดดูอย่างเดียว';
    btnLogin.textContent = 'ล็อกอิน Google';
    btnAdd.disabled = true;
    if (btnTopSave) btnTopSave.disabled = true;
  }
  syncPanelButtons();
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

loadInitialOutlets();

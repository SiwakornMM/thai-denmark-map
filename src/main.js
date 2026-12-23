const panel = document.getElementById('panel');
const btnAdd = document.getElementById('btn-add');
const btnLogin = document.getElementById('btn-login');
const btnSave = document.getElementById('btn-save');
const btnDelete = document.getElementById('btn-delete');
const userLabel = document.getElementById('user-label');

function syncPanelButtons() {
  if (btnSave) btnSave.style.display = currentUser ? 'inline-block' : 'none';
  if (btnDelete) btnDelete.style.display = editingId && currentUser ? 'inline-block' : 'none';
}

if (btnDelete) {
  btnDelete.onclick = async () => {
    if (!currentUser || !editingId) return alert('กรุณาล็อกอินก่อน');
    const targetId = editingId;
    const name = document.getElementById('inp-name').value.trim() || 'ร้านนี้';
    const products = Array.from(document.querySelectorAll('.prod:checked')).map((el) => el.value);
    const notes = document.getElementById('inp-notes').value.trim();
    if (!confirm(`ยืนยันลบหมุด "${name}" ถาวรใช่หรือไม่?`)) return;

    const { data: deletedRows, error } = await supabase
      .from('outlets')
      .delete()
      .eq('id', targetId)
      .select('id');

    if (error) {
      return alert('ลบไม่สำเร็จ (ตรวจสิทธิ์บัญชีใน allowed_editors): ' + error.message);
    }

    if (!deletedRows || deletedRows.length === 0) {
      return alert('ไม่ได้ลบแถวใดในฐานข้อมูล (ตรวจ RLS Policy ของ DELETE บนตาราง outlets)');
    }

    const { error: logError } = await supabase.from('outlet_logs').insert({
      outlet_id: null,
      status: 'deleted',
      products,
      notes: notes ? `ลบหมุด (${name}): ${notes}` : `ลบหมุด (${name})`,
      editor_email: currentUser.email,
    });
    if (logError) {
      console.error('บันทึกประวัติการลบไม่สำเร็จ:', logError);
    }

    removeMarker(targetId);
    editingId = null;
    panel.style.display = 'none';
  };
}

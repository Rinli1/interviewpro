import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { supabase } from '../../lib/supabase'

export default function AdminLessons() {
  const [branches, setBranches] = useState([])
  const [lessons, setLessons] = useState([])
  const [selectedBranch, setSelectedBranch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title:'', description:'', youtube_url:'', duration:'', branch_id:'' })
  const [msg, setMsg] = useState('')

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: b } = await supabase.from('branches').select('*')
    setBranches(b || [])
    if (b?.length) { setSelectedBranch(b[0].id); await loadLessons(b[0].id) }
  }

  async function loadLessons(branchId) {
    const { data } = await supabase.from('lessons').select('*, homework(count)').eq('branch_id', branchId).order('order_num')
    setLessons(data || [])
  }

  async function addLesson() {
    if (!form.title || !form.branch_id) return
    await supabase.from('lessons').insert({ ...form, order_num: lessons.length + 1 })
    setForm({ title:'', description:'', youtube_url:'', duration:'', branch_id: selectedBranch })
    setShowForm(false)
    setMsg('เพิ่มบทเรียนเรียบร้อยแล้ว')
    setTimeout(() => setMsg(''), 3000)
    await loadLessons(selectedBranch)
  }

  async function deleteLesson(id) {
    if (!confirm('ลบบทเรียนนี้?')) return
    await supabase.from('lessons').delete().eq('id', id)
    await loadLessons(selectedBranch)
  }

  const onBranchChange = async (id) => { setSelectedBranch(id); await loadLessons(id) }

  return (
    <Layout requireRole="admin">
      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20 }}>
        <h2 style={{ fontWeight:500 }}>จัดการบทเรียน</h2>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setForm({...form, branch_id: selectedBranch}) }}>
          + เพิ่มบทเรียน
        </button>
      </div>

      {/* Branch selector */}
      <div style={{ display:'flex',gap:8,marginBottom:20,flexWrap:'wrap' }}>
        {branches.map(b => (
          <button key={b.id} className="btn" style={{ background: selectedBranch===b.id ? '#534AB7' : '#fff', color: selectedBranch===b.id ? '#fff' : '#1d1d1f', borderColor: selectedBranch===b.id ? '#534AB7' : '#e5e5e7' }}
            onClick={() => onBranchChange(b.id)}>
            {b.icon} {b.name}
          </button>
        ))}
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom:20,background:'#EEEDFE' }}>
          <div style={{ fontWeight:500,marginBottom:14,color:'#534AB7' }}>เพิ่มบทเรียนใหม่</div>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12 }}>
            <div className="form-group">
              <label>ชื่อบทเรียน *</label>
              <input type="text" value={form.title} onChange={e => setForm({...form,title:e.target.value})} placeholder="เช่น Tell me about yourself" />
            </div>
            <div className="form-group">
              <label>ความยาว</label>
              <input type="text" value={form.duration} onChange={e => setForm({...form,duration:e.target.value})} placeholder="เช่น 15 นาที" />
            </div>
          </div>
          <div className="form-group">
            <label>คำอธิบาย</label>
            <input type="text" value={form.description} onChange={e => setForm({...form,description:e.target.value})} placeholder="รายละเอียดบทเรียน" />
          </div>
          <div className="form-group">
            <label>YouTube Embed URL</label>
            <input type="text" value={form.youtube_url} onChange={e => setForm({...form,youtube_url:e.target.value})} placeholder="https://youtube.com/embed/xxxxxxxx" />
          </div>
          <div className="alert alert-info" style={{ fontSize:12 }}>แนะนำตั้ง YouTube เป็น Unlisted เพื่อความปลอดภัย</div>
          <div style={{ display:'flex',gap:10,marginTop:8 }}>
            <button className="btn btn-primary" onClick={addLesson}>บันทึก</button>
            <button className="btn" onClick={() => setShowForm(false)}>ยกเลิก</button>
          </div>
        </div>
      )}

      <div style={{ display:'flex',flexDirection:'column',gap:10 }}>
        {lessons.map((l, i) => (
          <div key={l.id} className="card">
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center' }}>
              <div style={{ display:'flex',gap:14,alignItems:'center' }}>
                <div style={{ width:44,height:44,background:'#EEEDFE',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,flexShrink:0 }}>▶</div>
                <div>
                  <div style={{ fontWeight:500 }}>{l.title}</div>
                  <div style={{ fontSize:12,color:'#6e6e73',marginTop:2 }}>{l.description} {l.duration && `· ${l.duration}`}</div>
                  {l.youtube_url && <div style={{ fontSize:11,color:'#534AB7',marginTop:2 }}>🔗 มี YouTube URL</div>}
                </div>
              </div>
              <button className="btn btn-sm btn-danger" onClick={() => deleteLesson(l.id)}>ลบ</button>
            </div>
          </div>
        ))}
        {lessons.length === 0 && (
          <div style={{ textAlign:'center',padding:40,color:'#6e6e73',fontSize:13 }}>ยังไม่มีบทเรียนในสาขานี้</div>
        )}
      </div>
    </Layout>
  )
}

import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { supabase } from '../../lib/supabase'

export default function AdminHomework() {
  const [subs, setSubs] = useState([])
  const [filter, setFilter] = useState('pending')
  const [grading, setGrading] = useState(null)
  const [grade, setGrade] = useState('')
  const [comment, setComment] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => { loadSubs() }, [filter])

  async function loadSubs() {
    let q = supabase.from('submissions')
      .select('*, profiles(name), homework(title, lessons(title, branches(name,icon)))')
      .order('submitted_at', { ascending: false })
    if (filter === 'pending') q = q.is('grade', null)
    else if (filter === 'graded') q = q.not('grade', 'is', null)
    const { data } = await q
    setSubs(data || [])
  }

  async function saveGrade(id) {
    if (!grade) return
    await supabase.from('submissions').update({ grade, comment }).eq('id', id)
    setGrading(null); setGrade(''); setComment('')
    setMsg('บันทึกผลเรียบร้อยแล้ว')
    setTimeout(() => setMsg(''), 3000)
    await loadSubs()
  }

  return (
    <Layout requireRole="admin">
      <h2 style={{ fontWeight:500,marginBottom:20 }}>ตรวจการบ้าน</h2>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div style={{ display:'flex',gap:4,marginBottom:20,borderBottom:'0.5px solid #e5e5e7' }}>
        {[['pending','รอตรวจ'],['graded','ตรวจแล้ว'],['all','ทั้งหมด']].map(([v,l]) => (
          <div key={v} onClick={() => setFilter(v)}
            style={{ padding:'8px 16px',fontSize:13,cursor:'pointer',borderBottom: filter===v ? '2px solid #534AB7' : '2px solid transparent',color: filter===v ? '#534AB7' : '#6e6e73',fontWeight: filter===v ? 500 : 400, marginBottom:-1 }}>
            {l}
          </div>
        ))}
      </div>

      <div style={{ display:'flex',flexDirection:'column',gap:12 }}>
        {subs.map(s => (
          <div key={s.id} className="card">
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10 }}>
              <div>
                <div style={{ fontWeight:500,marginBottom:4 }}>{s.homework?.title}</div>
                <div style={{ fontSize:12,color:'#6e6e73',display:'flex',gap:8,alignItems:'center' }}>
                  <span>👤 {s.profiles?.name}</span>
                  <span>{s.homework?.lessons?.branches?.icon} {s.homework?.lessons?.branches?.name}</span>
                  <span>{new Date(s.submitted_at).toLocaleDateString('th-TH')}</span>
                </div>
              </div>
              <span className={`status ${s.grade ? 'status-done' : 'status-pending'}`}>{s.grade ? `✓ ${s.grade}` : 'รอตรวจ'}</span>
            </div>

            <div style={{ background:'#f5f5f7',borderRadius:8,padding:'10px 12px',fontSize:13,marginBottom:10 }}>
              {s.answer_text || '-'}
            </div>

            {s.file_path && (
              <div style={{ fontSize:12,color:'#534AB7',marginBottom:10 }}>📎 {s.file_path}</div>
            )}

            {s.comment && (
              <div style={{ background:'#EAF3DE',borderRadius:8,padding:'8px 12px',fontSize:13,color:'#27500A',marginBottom:10 }}>
                💬 {s.comment}
              </div>
            )}

            {grading === s.id ? (
              <div style={{ borderTop:'0.5px solid #e5e5e7',paddingTop:12 }}>
                <div style={{ display:'flex',gap:12,marginBottom:10 }}>
                  <div className="form-group" style={{ flex:1,margin:0 }}>
                    <label>ระดับคะแนน</label>
                    <select value={grade} onChange={e => setGrade(e.target.value)}>
                      <option value="">-- เลือก --</option>
                      {['ดีมาก','ดี','พอใช้','ต้องปรับปรุง'].map(g => <option key={g}>{g}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ flex:2,margin:0 }}>
                    <label>ความเห็น / Feedback</label>
                    <input type="text" value={comment} onChange={e => setComment(e.target.value)} placeholder="ให้คำแนะนำแก่นักเรียน..." />
                  </div>
                </div>
                <div style={{ display:'flex',gap:8 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => saveGrade(s.id)}>บันทึกผล</button>
                  <button className="btn btn-sm" onClick={() => setGrading(null)}>ยกเลิก</button>
                </div>
              </div>
            ) : (
              !s.grade && <button className="btn btn-sm btn-primary" onClick={() => setGrading(s.id)}>✏️ ให้คะแนน</button>
            )}
          </div>
        ))}
        {subs.length === 0 && (
          <div style={{ textAlign:'center',padding:40,color:'#6e6e73',fontSize:13 }}>ไม่มีรายการ</div>
        )}
      </div>
    </Layout>
  )
}

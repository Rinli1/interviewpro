import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { supabase } from '../../lib/supabase'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ students:0, branches:0, lessons:0, pending:0 })
  const [recentSubs, setRecentSubs] = useState([])
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    setProfile(prof)

    const [{ count: students }, { count: branches }, { count: lessons }, { count: pending }] = await Promise.all([
      supabase.from('profiles').select('*', { count:'exact', head:true }).eq('role','student'),
      supabase.from('branches').select('*', { count:'exact', head:true }),
      supabase.from('lessons').select('*', { count:'exact', head:true }),
      supabase.from('submissions').select('*', { count:'exact', head:true }).is('grade', null),
    ])
    setStats({ students, branches, lessons, pending })

    const { data: subs } = await supabase.from('submissions')
      .select('*, profiles(name), homework(title, lessons(title, branches(name)))')
      .is('grade', null).order('submitted_at', { ascending:false }).limit(5)
    setRecentSubs(subs || [])
  }

  return (
    <Layout requireRole="admin">
      <h2 style={{ fontWeight:500,marginBottom:20 }}>ภาพรวมระบบ</h2>

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:12,marginBottom:24 }}>
        {[
          { label:'นักเรียนทั้งหมด', val:stats.students, color:'#534AB7' },
          { label:'สาขาอาชีพ', val:stats.branches, color:'#1D9E75' },
          { label:'บทเรียน', val:stats.lessons, color:'#BA7517' },
          { label:'รอตรวจการบ้าน', val:stats.pending, color:'#E24B4A' },
        ].map(s => (
          <div key={s.label} style={{ background:'#fff',border:'0.5px solid #e5e5e7',borderRadius:12,padding:'16px',borderTop:`3px solid ${s.color}` }}>
            <div style={{ fontSize:12,color:'#6e6e73',marginBottom:6 }}>{s.label}</div>
            <div style={{ fontSize:28,fontWeight:500,color:s.color }}>{s.val ?? 0}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div style={{ fontWeight:500,marginBottom:16,display:'flex',alignItems:'center',gap:8 }}>
          <span style={{ color:'#534AB7' }}>⏳</span> การบ้านรอตรวจ
        </div>
        {recentSubs.length === 0 ? (
          <p style={{ color:'#6e6e73',fontSize:13 }}>ไม่มีการบ้านรอตรวจ ✓</p>
        ) : (
          <table>
            <thead><tr><th>นักเรียน</th><th>การบ้าน</th><th>สาขา</th><th>ส่งเมื่อ</th></tr></thead>
            <tbody>
              {recentSubs.map(s => (
                <tr key={s.id}>
                  <td>{s.profiles?.name}</td>
                  <td style={{ maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{s.homework?.title}</td>
                  <td><span className="badge badge-subadmin">{s.homework?.lessons?.branches?.name}</span></td>
                  <td style={{ color:'#6e6e73',fontSize:12 }}>{new Date(s.submitted_at).toLocaleDateString('th-TH')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  )
}

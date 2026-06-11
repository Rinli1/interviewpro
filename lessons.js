import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'
import Link from 'next/link'

export default function Layout({ children, requireRole }) {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { router.push('/'); return }
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (!data) { router.push('/'); return }
      if (requireRole === 'admin' && data.role === 'student') { router.push('/dashboard'); return }
      if (requireRole === 'super_admin' && data.role !== 'super_admin') { router.push('/admin'); return }
      setProfile(data)
      setLoading(false)
    })
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) return (
    <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'#888' }}>
      กำลังโหลด...
    </div>
  )

  const isAdmin = profile?.role === 'super_admin' || profile?.role === 'sub_admin'

  return (
    <div>
      {/* Topbar */}
      <div style={{ background:'#fff',borderBottom:'0.5px solid #e5e5e7',padding:'12px 24px',display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,zIndex:100 }}>
        <div style={{ display:'flex',alignItems:'center',gap:20 }}>
          <span style={{ fontWeight:500,fontSize:15 }}>Interview <span style={{ color:'#534AB7' }}>Pro</span></span>
          {isAdmin ? (
            <div style={{ display:'flex',gap:4 }}>
              {[
                ['/admin','ภาพรวม'],
                ['/admin/users','นักเรียน'],
                ['/admin/branches','สาขาอาชีพ'],
                ['/admin/lessons','บทเรียน'],
                ['/admin/homework','การบ้าน'],
                ...(profile?.role === 'super_admin' ? [['/admin/admins','Admin รอง']] : [])
              ].map(([href, label]) => (
                <Link key={href} href={href} style={{ padding:'6px 12px',borderRadius:6,fontSize:13,color: router.pathname === href ? '#534AB7' : '#6e6e73',background: router.pathname === href ? '#EEEDFE' : 'transparent',fontWeight: router.pathname === href ? 500 : 400 }}>{label}</Link>
              ))}
            </div>
          ) : (
            <div style={{ display:'flex',gap:4 }}>
              {[['/dashboard','หน้าหลัก'],['/lessons','บทเรียน'],['/homework','การบ้าน']].map(([href, label]) => (
                <Link key={href} href={href} style={{ padding:'6px 12px',borderRadius:6,fontSize:13,color: router.pathname === href ? '#534AB7' : '#6e6e73',background: router.pathname === href ? '#EEEDFE' : 'transparent',fontWeight: router.pathname === href ? 500 : 400 }}>{label}</Link>
              ))}
            </div>
          )}
        </div>
        <div style={{ display:'flex',alignItems:'center',gap:12 }}>
          <span style={{ fontSize:13,color:'#6e6e73' }}>{profile?.name}</span>
          <span className={`badge badge-${profile?.role === 'super_admin' ? 'superadmin' : profile?.role === 'sub_admin' ? 'subadmin' : 'student'}`}>
            {profile?.role === 'super_admin' ? 'Super Admin' : profile?.role === 'sub_admin' ? 'Admin รอง' : 'นักเรียน'}
          </span>
          <button className="btn btn-sm" onClick={handleLogout}>ออกจากระบบ</button>
        </div>
      </div>
      <div style={{ padding:'24px',maxWidth:1100,margin:'0 auto' }}>
        {children}
      </div>
    </div>
  )
}

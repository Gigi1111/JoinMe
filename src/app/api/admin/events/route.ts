import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
  // Check admin cookie
  if (req.cookies.get('admin_session')?.value !== '1') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const adminUserId = process.env.ADMIN_USER_ID

  if (!serviceRoleKey || !supabaseUrl || !adminUserId) {
    return NextResponse.json({ error: 'Admin not fully configured — set SUPABASE_SERVICE_ROLE_KEY and ADMIN_USER_ID' }, { status: 500 })
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey)
  const body = await req.json()

  const { data, error } = await supabase
    .from('events')
    .insert({ ...body, creator_id: adminUserId })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ data })
}

import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-request';
import { isPageSlug } from '@/lib/pages-config';
import { parseSitePage, saveSitePage } from '@/lib/pages';

export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!await isAdminRequest(request)) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  const { slug } = await params;
  if (!isPageSlug(slug)) return NextResponse.json({ message: 'Unknown page.' }, { status: 404 });
  let page;
  try { page = parseSitePage(slug, await request.json()); }
  catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : 'Invalid page.' }, { status: 400 }); }
  try {
    await saveSitePage(slug, page);
    return NextResponse.json({ page, message: 'Page saved.' });
  } catch {
    return NextResponse.json({ message: 'Page was not saved. Please check the database connection.' }, { status: 503 });
  }
}

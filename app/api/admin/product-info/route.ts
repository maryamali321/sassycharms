import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-request';
import { parseProductInfo, saveProductInfo } from '@/lib/product-info';

export async function PUT(request: Request) {
  if (!await isAdminRequest(request)) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  let sections;
  try { sections = parseProductInfo(await request.json()); }
  catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : 'Invalid details.' }, { status: 400 }); }
  try {
    await saveProductInfo(sections);
    return NextResponse.json({ sections, message: 'Product page details saved.' });
  } catch {
    return NextResponse.json({ message: 'Details were not saved. Please check the database connection.' }, { status: 503 });
  }
}

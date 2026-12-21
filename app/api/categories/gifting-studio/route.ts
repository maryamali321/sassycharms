import { NextResponse } from 'next/server';
import { getGiftingStudio } from '@/lib/gifting';
export const dynamic='force-dynamic';
export async function GET(){const {settings}=await getGiftingStudio();return NextResponse.json({settings},{headers:{'Cache-Control':'no-store'}});}

import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { slugify } from '@/lib/slugify';
import { parseProductVariants } from '@/lib/product-variants';
import { isAdminRequest } from '@/lib/admin-request';
import { CATEGORIES } from '@/lib/categories';

export async function GET(request:Request) {
  if(!await isAdminRequest(request))return NextResponse.json({message:'Not authenticated.'},{status:401});
  const db = await getDb();
  const products = await db.collection('products').find({}).sort({ _id: -1 }).toArray();
  return NextResponse.json({
    products: products.map((p) => ({ ...p, _id: p._id.toString() })),
  });
}

export async function POST(request: Request) {
  if(!await isAdminRequest(request))return NextResponse.json({message:'Not authenticated.'},{status:401});
  const body = await request.json().catch(() => null);
  let variants;
  try { variants=parseProductVariants(body?.variants || []); } catch(error) { return NextResponse.json({message:(error as Error).message},{status:400}); }

  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const category = typeof body?.category === 'string' ? body.category : '';
  const price = Number(body?.price);
  const stockQuantity = Number(body?.stockQuantity);
  const imageUrl = typeof body?.imageUrl === 'string' ? body.imageUrl : '';

  if (!name || !category || !imageUrl || !Number.isFinite(price) || !Number.isFinite(stockQuantity)) {
    return NextResponse.json({ message: 'Missing required fields.' }, { status: 400 });
  }
  if(name.length>150 || price<0 || !Number.isInteger(stockQuantity) || stockQuantity<0 || !CATEGORIES.some(item=>item.value===category))return NextResponse.json({message:'Use a valid category, non-negative price and whole stock quantity.'},{status:400});
  if(body.oldPrice!==undefined && body.oldPrice!=='' && body.oldPrice!==null && (!Number.isFinite(Number(body.oldPrice)) || Number(body.oldPrice)<0))return NextResponse.json({message:'Compare-at price must be a non-negative number.'},{status:400});
  if(body.oldPrice!=null&&body.oldPrice!==''&&Number(body.oldPrice)<=price)return NextResponse.json({message:'Original price must be higher than the selling price. Clear it to turn the sale off.'},{status:400});
  if(body.couponEligible!==undefined&&typeof body.couponEligible!=='boolean')return NextResponse.json({message:'Choose whether coupons are allowed on this product.'},{status:400});

  const slug = slugify(typeof body?.slug === 'string' && body.slug ? body.slug : name);
  if (!slug) {
    return NextResponse.json({ message: 'Could not generate a valid slug from that name.' }, { status: 400 });
  }

  const db = await getDb();
  const existing = await db.collection('products').findOne({ slug });
  if (existing) {
    return NextResponse.json({ message: `A product with slug "${slug}" already exists.` }, { status: 409 });
  }

  const doc = {
    name,
    slug,
    category,
    price,
    couponEligible:body.couponEligible!==false,
    oldPrice: body?.oldPrice!=null && body.oldPrice!=='' && Number.isFinite(Number(body.oldPrice)) ? Number(body.oldPrice) : undefined,
    badge: typeof body?.badge === 'string' && body.badge ? body.badge : undefined,
    rating: Number.isFinite(Number(body?.rating)) ? Number(body.rating) : 5,
    reviews: Number.isFinite(Number(body?.reviews)) ? Number(body.reviews) : 0,
    imageUrl,
    gallery: Array.isArray(body?.gallery) ? body.gallery.filter((url: unknown) => typeof url === 'string') : [],
    description: typeof body?.description === 'string' ? body.description : undefined,
    featured: Boolean(body?.featured),
    stockQuantity: variants.length ? variants.reduce((sum,v)=>sum+v.stockQuantity,0) : stockQuantity,
    variants,
  };

  const result = await db.collection('products').insertOne(doc);
  return NextResponse.json({ _id: result.insertedId.toString(), ...doc }, { status: 201 });
}

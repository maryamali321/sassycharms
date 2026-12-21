import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import { slugify } from '@/lib/slugify';
import { parseProductVariants } from '@/lib/product-variants';
import { isAdminRequest } from '@/lib/admin-request';
import { CATEGORIES } from '@/lib/categories';

type Params = Promise<{ id: string }>;

export async function GET(_request: Request, { params }: { params: Params }) {
  if(!await isAdminRequest(_request))return NextResponse.json({message:'Not authenticated.'},{status:401});
  const { id } = await params;
  if(!/^[a-f\d]{24}$/i.test(id))return NextResponse.json({message:'Product not found.'},{status:404});
  const db = await getDb();
  const product = await db.collection('products').findOne({ _id: new ObjectId(id) });
  if (!product) return NextResponse.json({ message: 'Product not found.' }, { status: 404 });
  return NextResponse.json({ ...product, _id: product._id.toString() });
}

export async function PATCH(request: Request, { params }: { params: Params }) {
  if(!await isAdminRequest(request))return NextResponse.json({message:'Not authenticated.'},{status:401});
  const { id } = await params;
  if(!/^[a-f\d]{24}$/i.test(id))return NextResponse.json({message:'Product not found.'},{status:404});
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ message: 'Invalid request body.' }, { status: 400 });
  const db=await getDb();const existingProduct=await db.collection('products').findOne({_id:new ObjectId(id)});
  if(!existingProduct)return NextResponse.json({message:'Product not found.'},{status:404});
  if((body.price!==undefined && (!Number.isFinite(Number(body.price)) || Number(body.price)<0)) || (body.stockQuantity!==undefined && (!Number.isInteger(Number(body.stockQuantity)) || Number(body.stockQuantity)<0)))return NextResponse.json({message:'Use a non-negative price and whole stock quantity.'},{status:400});
  if(body.category!==undefined && !CATEGORIES.some(item=>item.value===body.category))return NextResponse.json({message:'Choose a valid category.'},{status:400});
  if(body.oldPrice!==undefined && body.oldPrice!=='' && body.oldPrice!==null && (!Number.isFinite(Number(body.oldPrice)) || Number(body.oldPrice)<0))return NextResponse.json({message:'Compare-at price must be a non-negative number.'},{status:400});
  const original=body.oldPrice===undefined?existingProduct.oldPrice:body.oldPrice;
  if(original!=null&&original!==''&&Number(original)<=Number(body.price??existingProduct.price))return NextResponse.json({message:'Original price must be higher than the selling price. Clear it to turn the sale off.'},{status:400});
  if(body.couponEligible!==undefined&&typeof body.couponEligible!=='boolean')return NextResponse.json({message:'Choose whether coupons are allowed on this product.'},{status:400});

  const update: Record<string, unknown> = {};
  if(body.variants!==undefined) {
    try { const variants=parseProductVariants(body.variants); update.variants=variants; if(variants.length) update.stockQuantity=variants.reduce((sum,v)=>sum+v.stockQuantity,0); } catch(error) {return NextResponse.json({message:(error as Error).message},{status:400});}
  }
  if (typeof body.name === 'string' && body.name.trim()) update.name = body.name.trim();
  if (typeof body.category === 'string' && body.category) update.category = body.category;
  if (body.price !== undefined && Number.isFinite(Number(body.price))) update.price = Number(body.price);
  if (update.stockQuantity === undefined && body.stockQuantity !== undefined && Number.isFinite(Number(body.stockQuantity))) {
    update.stockQuantity = Number(body.stockQuantity);
  }
  if (body.oldPrice !== undefined) {
    if(body.oldPrice!==''&&body.oldPrice!==null)update.oldPrice=Number(body.oldPrice);
  }
  if(body.couponEligible!==undefined)update.couponEligible=body.couponEligible;
  if (body.badge !== undefined) update.badge = body.badge || undefined;
  if (body.rating !== undefined && Number.isFinite(Number(body.rating))) update.rating = Number(body.rating);
  if (body.reviews !== undefined && Number.isFinite(Number(body.reviews))) update.reviews = Number(body.reviews);
  if (typeof body.imageUrl === 'string' && body.imageUrl) update.imageUrl = body.imageUrl;
  if (Array.isArray(body.gallery)) {
    update.gallery = body.gallery.filter((url: unknown) => typeof url === 'string');
  }
  if (body.description !== undefined) update.description = body.description || undefined;
  if (body.featured !== undefined) update.featured = Boolean(body.featured);

  if (typeof body.slug === 'string' && body.slug.trim()) {
    const slug = slugify(body.slug);
    if (!slug) return NextResponse.json({ message: 'Invalid slug.' }, { status: 400 });

    const db = await getDb();
    const existing = await db.collection('products').findOne({ slug, _id: { $ne: new ObjectId(id) } });
    if (existing) {
      return NextResponse.json({ message: `A product with slug "${slug}" already exists.` }, { status: 409 });
    }
    update.slug = slug;
  }

  const result = await db
    .collection('products')
    .findOneAndUpdate({ _id: new ObjectId(id) }, { $set: update,...(body.oldPrice===null||body.oldPrice===''?{$unset:{oldPrice:''}}:{}) }, { returnDocument: 'after' });

  if (!result) return NextResponse.json({ message: 'Product not found.' }, { status: 404 });
  return NextResponse.json({ ...result, _id: result._id.toString() });
}

export async function DELETE(_request: Request, { params }: { params: Params }) {
  if(!await isAdminRequest(_request))return NextResponse.json({message:'Not authenticated.'},{status:401});
  const { id } = await params;
  if(!/^[a-f\d]{24}$/i.test(id))return NextResponse.json({message:'Product not found.'},{status:404});
  const db = await getDb();
  const result = await db.collection('products').deleteOne({ _id: new ObjectId(id) });
  if (result.deletedCount === 0) return NextResponse.json({ message: 'Product not found.' }, { status: 404 });
  return NextResponse.json({ ok: true });
}

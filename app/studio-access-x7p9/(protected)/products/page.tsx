import Link from 'next/link';
import type { Metadata } from 'next';
import type { ObjectId,Filter } from 'mongodb';
import { getDb, isMongoConfigured } from '@/lib/mongodb';
import DeleteButton from '@/components/admin/DeleteButton';
import AdminBadge from '@/components/admin/AdminBadge';
import { IconPencil, IconPlus } from '@/components/admin/icons';
import type { Product } from '@/lib/types';
import { CATEGORIES } from '@/lib/categories';

export const metadata: Metadata = { title: 'Products' };

type ProductDoc = Omit<Product, '_id'> & { _id: ObjectId };

const PRODUCT_CATEGORIES = CATEGORIES.filter(category => category.value !== 'all');
const SORTS: Record<string, { label: string; by: Record<string, 1 | -1> }> = {
  newest: { label: 'Newest first', by: { _id: -1 } },
  'price-low': { label: 'Price: low to high', by: { price: 1, _id: -1 } },
  'price-high': { label: 'Price: high to low', by: { price: -1, _id: -1 } },
  'stock-low': { label: 'Stock: lowest first', by: { stockQuantity: 1, _id: -1 } },
  name: { label: 'Name: A to Z', by: { name: 1, _id: -1 } },
};

export default async function AdminProductsPage({searchParams}:{searchParams:Promise<{q?:string;stock?:string;category?:string;featured?:string;sort?:string}>}) {
  const params=await searchParams;
  const query=typeof params.q==='string'?params.q.trim().slice(0,80):'';
  const stock=typeof params.stock==='string'?params.stock:'';
  const category=PRODUCT_CATEGORIES.find(option=>option.value===params.category)?.value ?? '';
  const featured=params.featured==='yes'||params.featured==='no'?params.featured:'';
  const sort=typeof params.sort==='string'&&Object.hasOwn(SORTS,params.sort)?params.sort:'newest';
  const filtered=Boolean(query||stock||category||featured||sort!=='newest');
  const filter:Filter<ProductDoc>={};
  if(category)filter.category=category;
  if(featured)filter.featured=featured==='yes'?true:{$ne:true};
  if(query)filter.name={$regex:query.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),$options:'i'};
  if(stock==='low')filter.stockQuantity={$gte:0,$lte:5};
  else if(stock==='out')filter.stockQuantity={$lte:0};
  else if(stock==='in')filter.stockQuantity={$gt:0};
  const products = isMongoConfigured
    ? (await (await getDb()).collection<ProductDoc>('products').find(filter).sort(SORTS[sort].by).limit(100).toArray()).map((p) => ({
        ...p,
        _id: p._id.toString(),
      }))
    : [];

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Products</h1>
        <Link href="/studio-access-x7p9/products/new" className="admin-btn-primary">
          <IconPlus size={15} /> Add Product
        </Link>
      </div>

      {!isMongoConfigured ? <p className="admin-warning">MONGODB_URI isn&apos;t set — no products to manage.</p> : null}
      {/* key resets the fields when the URL changes, e.g. after Reset */}
      <form className="admin-toolbar" action="/studio-access-x7p9/products" method="get" key={[query,category,stock,featured,sort].join('|')}>
        <label>Search products<input type="search" name="q" defaultValue={query} placeholder="Product name" /></label>
        <label>Category<select name="category" defaultValue={category}><option value="">All categories</option>{PRODUCT_CATEGORIES.map(option=><option value={option.value} key={option.value}>{option.label}</option>)}</select></label>
        <label>Inventory<select name="stock" defaultValue={stock}><option value="">All stock</option><option value="in">In stock</option><option value="low">Low stock (0–5)</option><option value="out">Out of stock</option></select></label>
        <label>Featured<select name="featured" defaultValue={featured}><option value="">All</option><option value="yes">Featured</option><option value="no">Not featured</option></select></label>
        <label>Sort by<select name="sort" defaultValue={sort}>{Object.entries(SORTS).map(([value,option])=><option value={value} key={value}>{option.label}</option>)}</select></label>
        <button className="admin-btn-secondary" type="submit">Filter</button>
        {filtered&&<Link href="/studio-access-x7p9/products">Reset</Link>}
      </form>
      <p className="admin-hint">{products.length} {products.length===1?'product':'products'} shown</p>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th></th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Featured</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id}>
                <td>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={product.imageUrl} alt="" className="admin-table-thumb" />
                </td>
                <td>{product.name}</td>
                <td>{CATEGORIES.find(option=>option.value===product.category)?.label ?? product.category}</td>
                <td>Rs. {Number(product.price).toLocaleString()}</td>
                <td>{product.stockQuantity}</td>
                <td>
                  {product.featured ? (
                    <AdminBadge tone="yes">Yes</AdminBadge>
                  ) : (
                    <AdminBadge tone="no">No</AdminBadge>
                  )}
                </td>
                <td className="admin-table-actions">
                  <Link href={`/studio-access-x7p9/products/${product._id}/edit`}>
                    <IconPencil size={13} /> Edit
                  </Link>
                  <DeleteButton
                    url={`/api/admin/products/${product._id}`}
                    confirmText={`Delete "${product.name}"?`}
                  />
                </td>
              </tr>
            ))}
            {products.length === 0 ? (
              <tr>
                <td colSpan={7} className="admin-empty">
                  {filtered?'No products match these filters.':'No products yet.'}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {products.length===100&&<p className="admin-hint">Showing the first 100 matches. Narrow the filters to find a specific product.</p>}
    </div>
  );
}

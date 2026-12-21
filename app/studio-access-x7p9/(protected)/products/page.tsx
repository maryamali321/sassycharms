import Link from 'next/link';
import type { Metadata } from 'next';
import type { ObjectId,Filter } from 'mongodb';
import { getDb, isMongoConfigured } from '@/lib/mongodb';
import DeleteButton from '@/components/admin/DeleteButton';
import AdminBadge from '@/components/admin/AdminBadge';
import { IconPencil, IconPlus } from '@/components/admin/icons';
import type { Product } from '@/lib/types';

export const metadata: Metadata = { title: 'Products' };

type ProductDoc = Omit<Product, '_id'> & { _id: ObjectId };

export default async function AdminProductsPage({searchParams}:{searchParams:Promise<{q?:string;stock?:string}>}) {
  const params=await searchParams;
  const query=typeof params.q==='string'?params.q.trim().slice(0,80):'';
  const stock=typeof params.stock==='string'?params.stock:'';
  const filter:Filter<ProductDoc>={};
  if(query)filter.name={$regex:query.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),$options:'i'};
  if(stock==='low')filter.stockQuantity={$gte:0,$lte:5};
  else if(stock==='out')filter.stockQuantity={$lte:0};
  const products = isMongoConfigured
    ? (await (await getDb()).collection<ProductDoc>('products').find(filter).sort({ _id: -1 }).limit(100).toArray()).map((p) => ({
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
      <form className="admin-toolbar" action="/studio-access-x7p9/products" method="get"><label>Search products<input type="search" name="q" defaultValue={query} placeholder="Product name" /></label><label>Inventory<select name="stock" defaultValue={stock}><option value="">All stock</option><option value="low">Low stock (0–5)</option><option value="out">Out of stock</option></select></label><button className="admin-btn-secondary" type="submit">Filter</button>{(query || stock)&&<Link href="/studio-access-x7p9/products">Reset</Link>}</form>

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
                <td style={{ textTransform: 'capitalize' }}>{product.category}</td>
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
                  {query || stock?'No products match these filters.':'No products yet.'}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {products.length===100&&<p className="admin-hint">Showing the latest 100 matches. Search to find a specific product.</p>}
    </div>
  );
}

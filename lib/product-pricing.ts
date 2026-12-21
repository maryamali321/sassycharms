export function isProductOnSale(product:{price:number;oldPrice?:number|null},price=product.price):boolean{
 return Number.isFinite(product.oldPrice)&&Number.isFinite(price)&&price>=0&&Number(product.oldPrice)>price;
}
export function productSalePercent(product:{price:number;oldPrice?:number|null},price=product.price):number{
 return isProductOnSale(product,price)?Math.round((1-price/Number(product.oldPrice))*100):0;
}

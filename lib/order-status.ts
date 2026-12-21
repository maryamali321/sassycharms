export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
export const PAYMENT_STATUSES = ['unpaid', 'paid', 'refunded'] as const;
export const ORDER_TRANSITIONS:Record<string,readonly string[]>={pending:['confirmed','delivered','cancelled'],confirmed:['processing','shipped','delivered','cancelled'],processing:['shipped','delivered','cancelled'],shipped:['delivered'],delivered:[],cancelled:[]};

export const ORDER_STATUS_LABELS:Record<string,string>={pending:'Pending',confirmed:'Confirmed',processing:'Preparing',shipped:'On its way',delivered:'Delivered',cancelled:'Cancelled'};

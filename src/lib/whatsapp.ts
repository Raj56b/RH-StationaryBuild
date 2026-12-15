import { siteConfig } from '../config/siteConfig';
import { money } from './format';
import { STATUS_LABEL } from './status';
import type { Order } from './types';

/** 0771234567 → 94771234567; +94 77 123 4567 → 94771234567. */
export function toWhatsAppNumber(phone: string) {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = siteConfig.defaultCountryCode + digits.slice(1);
  else if (digits.length <= 9) digits = siteConfig.defaultCountryCode + digits;
  return digits;
}

export function waLink(number: string, text?: string) {
  const base = `https://wa.me/${toWhatsAppNumber(number)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function businessWaLink(text?: string) {
  return waLink(siteConfig.whatsappNumber, text ?? `Hi ${siteConfig.businessName}, I have a question about school book covering.`);
}

export function customerOrderMessage(orderCode: string, name: string) {
  return `Hi ${siteConfig.businessName}, this is ${name}. I'm messaging about my order ${orderCode}.`;
}

/** Polite pre-written status update the admin sends from their own WhatsApp. */
export function adminStatusMessage(order: Order, childNames: string, trackUrl: string) {
  const first = order.delivery_details.full_name?.split(' ')[0] || 'there';
  const sign = `\n\nTrack anytime: ${trackUrl}\n— ${siteConfig.businessName}`;
  switch (order.status) {
    case 'order_received':
      return `Hi ${first}, thank you for your order ${order.order_code} for ${childNames}. We've received your book list and will send your quote shortly.${sign}`;
    case 'quote_sent': {
      const lines = [
        `Books & stationery: ${money(order.quote_items_cost)}`,
        `Covering & labelling: ${money(order.quote_covering_cost)}`,
        `Delivery: ${money(order.quote_delivery_cost)}`,
        `Total: ${money(order.quote_total)}`,
      ].join('\n');
      const notes = order.quote_notes ? `\n\nNote: ${order.quote_notes}` : '';
      return `Hi ${first}, your quote for order ${order.order_code} (${childNames}) is ready:\n\n${lines}${notes}\n\nPlease open the link below and tap "Approve quote" so we can start.${sign}`;
    }
    case 'delivered':
      return `Hi ${first}, order ${order.order_code} has been delivered. We hope ${childNames} has a wonderful school year! Thank you for choosing us.${sign}`;
    case 'out_for_delivery':
      return `Hi ${first}, good news! Order ${order.order_code} is out for delivery and will reach you soon.${sign}`;
    case 'cancelled':
      return `Hi ${first}, order ${order.order_code} has been cancelled. Reply here if you have any questions.${sign}`;
    default:
      return `Hi ${first}, a quick update on order ${order.order_code} for ${childNames}: it's now at "${STATUS_LABEL[order.status]}".${sign}`;
  }
}

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const STORE_INFO = {
  name: 'Bharatnatyam Jewellers',
  owner: 'Maulik Mehta',
  tagline: 'Crafting Timeless Legacies Since 1948',
  whatsapp: '919998598127',
  phone: '+91 99985 98127',
  phoneHref: '+919998598127',
  email: 'bharat.natyamjewelleries@gmail.com',
  address: '63 & 64, Alpha Bazaar, C/o Venus Atlantis, Near Shell Petrol Pump, Prahlad Nagar, Ahmedabad, Gujarat',
  hours: 'Mon – Sun: 10:30 AM – 8:30 PM',
  youtubeUrl: 'https://www.youtube.com/@bharatnatyamjewellers3131',
  googleMapsUrl: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x395e9b29b2dfcb5d:0xcd848cc000dfd9da?source=g.page.default',
};

export function getWhatsAppLink(message) {
  return `https://wa.me/${STORE_INFO.whatsapp}?text=${encodeURIComponent(message)}`;
}

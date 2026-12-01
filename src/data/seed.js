export const seedCategories = [
  { id: 'cat-math', name: 'Mathematics', slug: 'mathematics', description: 'Desain bertema matematika.' },
  { id: 'cat-gamma', name: 'GAMMA FEST', slug: 'gamma-fest', description: 'Koleksi edisi GAMMA FEST.' },
  { id: 'cat-calcu', name: 'Calcu-Life', slug: 'calcu-life', description: 'Karakter dan ilustrasi Calcu-Life.' },
]

export const seedProducts = [
  {
    id: 'sticker-pack',
    name: 'Sticker Pack',
    slug: 'sticker-pack',
    price: 35000,
    shortDescription: 'Satu paket stiker kreatif dengan beragam desain matematika dan karakter.',
    description: 'Koleksi stiker untuk menemani aktivitas sehari-hari. Memadukan ilustrasi matematika, karakter, dan desain eksklusif yang cocok digunakan untuk menghias notebook, laptop, tumbler, maupun barang personal lainnya.',
    contents: 'Satu paket berisi beberapa lembar stiker dengan desain pilihan dari koleksi Warung HIMATIKA.',
    categoryIds: ['cat-math', 'cat-gamma', 'cat-calcu'],
    status: 'published',
    featured: true,
    stockStatus: 'available',
    images: [],
    createdAt: new Date().toISOString(),
  },
]

export const seedSettings = {
  storeName: 'Warung HIMATIKA',
  tagline: 'Temukan merchandise dan karya kreatif HIMATIKA.',
  whatsapp: '6281348478962',
  instagram: '',
  pickupInfo: 'Informasi pengambilan akan diumumkan melalui WhatsApp.',
  about: 'Warung HIMATIKA merupakan katalog merchandise dan produk kreatif dari HIMATIKA.',
}

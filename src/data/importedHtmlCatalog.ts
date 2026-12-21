// Bu dosya public/assets/aistudio/F_H_Store_Katalog_02366d91.html dosyasından otomatik çıkarılmıştır.
export interface ImportedCatalogProduct {
  id: string;
  sourceId: string;
  name: string;
  description: string;
  sourceCategory: string;
  categoryId: string;
  categoryName: string;
  price: number;
  salePrice: number;
  stock: number;
  imageUrl: string;
  extraImageCount: number;
  variants: string[];
  active: boolean;
  featured: boolean;
}

export interface ImportedCatalogCategory {
  id: string;
  name: string;
  iconKey: string;
  sortOrder: number;
  active: boolean;
}

export interface ImportedCatalogBundle {
  sourceName: string;
  whatsappNumber: string;
  social: {
    instagramHandle: string;
    facebookUrl: string;
    tiktokUrl: string;
    pinterestUrl: string;
    websiteUrl: string;
  };
  categories: ImportedCatalogCategory[];
  products: ImportedCatalogProduct[];
}

export const HTML_IMPORTED_CATALOG: ImportedCatalogBundle = {
  "sourceName": "F&H Store",
  "whatsappNumber": "905535857020",
  "social": {
    "instagramHandle": "https://www.instagram.com/fhstore03?dmpr=MWVjaWMyeWY5eJRkZw==",
    "facebookUrl": "https://www.facebook.com/profile.php?id=61584971931453",
    "tiktokUrl": "https://www.tiktok.com/@fh_store03?is_from_webapp=1&sender_device=pc",
    "pinterestUrl": "https://pin.it/5Hgggqxzl",
    "websiteUrl": "https://fhstore03.netlify.app/"
  },
  "categories": [
    {
      "id": "cat_bicak",
      "name": "Bıçaklar",
      "iconKey": "utensils",
      "sortOrder": 1,
      "active": true
    },
    {
      "id": "cat_mutfak",
      "name": "Mutfak & Bıçak",
      "iconKey": "utensils",
      "sortOrder": 2,
      "active": true
    },
    {
      "id": "cat_tekstil",
      "name": "Ev Tekstili",
      "iconKey": "shirt",
      "sortOrder": 3,
      "active": true
    },
    {
      "id": "cat_oyuncak",
      "name": "Oyuncak",
      "iconKey": "gamepad",
      "sortOrder": 4,
      "active": true
    },
    {
      "id": "cat_zuccaciye",
      "name": "Züccaciye",
      "iconKey": "sparkles",
      "sortOrder": 5,
      "active": true
    },
    {
      "id": "cat_giyim",
      "name": "Giyim & Aksesuar",
      "iconKey": "shirt",
      "sortOrder": 6,
      "active": true
    },
    {
      "id": "cat_genel",
      "name": "Genel Ürünler",
      "iconKey": "tag",
      "sortOrder": 7,
      "active": true
    }
  ],
  "products": [
    {
      "id": "cat_mwetrnl80",
      "sourceId": "mwetrnl80",
      "name": "Clever Meyve Bıçağı Mermer Desenli",
      "description": "SOLINGEN MEYVE BIÇAKLARI\n🔪 Solingen Alman Çeliği Meyve Bıçakları (Mermer desenli ve parlak simli modelleri var)\nSolingen’in ünlü keskinliği şimdi günlük kullanım için tasarlanmış meyve bıçaklarında!\nHafif, dayanıklı ve el dostu yapısıyla mutfakta tam bir kurtarıcı.\n✨ Öne Çıkan Özellikler\n✔ Alman çeliği ultra keskin bıçak\n✔ Pürüzsüz ve hızlı kesim\n✔ Ergonomik kaymaz sap\n✔ Meyve, sebze, ekmek arası hazırlıkları için ideal\n✔ Uzun ömürlü – bileme gerektirmez\n✔ Renkli ve sade sap seçenekleri\n\nRenk seçenekleri: Siyah, Mor, Turuncu, Gri, Sarı\nÜrün kodu: CMD",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 400,
      "salePrice": 380,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl80_18cdae4b4d.jpg",
      "extraImageCount": 2,
      "variants": [
        "Siyah",
        "Mor",
        "Turuncu",
        "Gri",
        "Sarı"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl81",
      "sourceId": "mwetrnl81",
      "name": "Ebruli model Meyve Bıçağı",
      "description": "SOLINGEN MEYVE BIÇAKLARI\n🔪 Solingen Alman Çeliği Meyve Bıçakları\nSolingen’in ünlü keskinliği şimdi günlük kullanım için tasarlanmış meyve bıçaklarında!\nHafif, dayanıklı ve el dostu yapısıyla mutfakta tam bir kurtarıcı.\n✨ Öne Çıkan Özellikler\n✔ Alman çeliği ultra keskin bıçak\n✔ Pürüzsüz ve hızlı kesim\n✔ Ergonomik kaymaz sap\n✔ Meyve, sebze, ekmek arası hazırlıkları için ideal\n✔ Uzun ömürlü – bileme gerektirmez\n✔ Renkli ve sade sap seçenekleri\n\nRenk seçenekleri: Yeşil, Mor, Gri, Sarı, Turuncu\nÜrün kodu: EMB",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 375,
      "salePrice": 345,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl81_0c550759d5.jpg",
      "extraImageCount": 9,
      "variants": [
        "Yeşil",
        "Mor",
        "Gri",
        "Sarı",
        "Turuncu"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl82",
      "sourceId": "mwetrnl82",
      "name": "Simli Meyve Bıçağı",
      "description": "SOLINGEN MEYVE BIÇAKLARI\n🔪 Solingen Alman Çeliği Meyve Bıçakları\nSolingen’in ünlü keskinliği şimdi günlük kullanım için tasarlanmış meyve bıçaklarında!\nHafif, dayanıklı ve el dostu yapısıyla mutfakta tam bir kurtarıcı.\n✨ Öne Çıkan Özellikler\n✔ Alman çeliği ultra keskin bıçak\n✔ Pürüzsüz ve hızlı kesim\n✔ Ergonomik kaymaz sap\n✔ Meyve, sebze, ekmek arası hazırlıkları için ideal\n✔ Uzun ömürlü – bileme gerektirmez\n✔ Renkli ve sade sap seçenekleri\nÜrün kodu: SMB",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 280,
      "salePrice": 260,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl82_3940e368a5.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl83",
      "sourceId": "mwetrnl83",
      "name": "Sedefli Meyve Bıçağı",
      "description": "SOLINGEN MEYVE BIÇAKLARI\n🔪 Solingen Alman Çeliği Meyve Bıçakları\nSolingen’in ünlü keskinliği şimdi günlük kullanım için tasarlanmış meyve bıçaklarında!\nHafif, dayanıklı ve el dostu yapısıyla mutfakta tam bir kurtarıcı.\n✨ Öne Çıkan Özellikler\n✔ Alman çeliği ultra keskin bıçak\n✔ Pürüzsüz ve hızlı kesim\n✔ Ergonomik kaymaz sap\n✔ Meyve, sebze, ekmek arası hazırlıkları için ideal\n✔ Uzun ömürlü – bileme gerektirmez\n✔ Renkli ve sade sap seçenekleri\n\nRenk seçenekleri: Mavi, Gri, Mor, Kırmızı, Beyaz, Altın, Pembe\nÜrün kodu: SDMB",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 299,
      "salePrice": 260,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl83_7ab18d7c53.jpg",
      "extraImageCount": 7,
      "variants": [
        "Mavi",
        "Gri",
        "Mor",
        "Kırmızı",
        "Beyaz",
        "Altın",
        "Pembe"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl84",
      "sourceId": "mwetrnl84",
      "name": "Günlük kullanım 13cm",
      "description": "Siyah, Kırmızı, Yeşil, Lacivert",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 500,
      "salePrice": 450,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl84_4cc0963830.jpg",
      "extraImageCount": 10,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl85",
      "sourceId": "mwetrnl85",
      "name": "Günlük kullanım 15cm",
      "description": "Renk seçenekleri: Siyah, Kırmızı, Gri, Yeşil, Mavi\nÜrün kodu: 302s",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 450,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl85_eca7ba8110.jpg",
      "extraImageCount": 3,
      "variants": [
        "Siyah",
        "Kırmızı",
        "Gri",
        "Yeşil",
        "Mavi"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl86",
      "sourceId": "mwetrnl86",
      "name": "Micro siyah premium",
      "description": "Mutfakta güçlü, pratik ve kaliteli bir bıçak arıyorsan Solingen çok amaçlı bıçak tam sana göre!\nSebze doğrama, ekmek kesme, et parçalama… hepsini tek bıçakla kolayca yapabilirsin.\n🔪 Alman çeliği\n💪 Uzun ömürlü\n⚡ Takılmadan, ezmeden kesim\n🧼 Temizlemesi kolay\nÜrün kodu: 150s",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 200,
      "salePrice": 180,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl86_9982f5a136.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl87",
      "sourceId": "mwetrnl87",
      "name": "Micro avva turkuaz",
      "description": "Mutfakta güçlü, pratik ve kaliteli bir bıçak arıyorsan Solingen çok amaçlı bıçak tam sana göre!\nSebze doğrama, ekmek kesme, et parçalama… hepsini tek bıçakla kolayca yapabilirsin.\n🔪 Alman çeliği\n💪 Uzun ömürlü\n⚡ Takılmadan, ezmeden kesim\n🧼 Temizlemesi kolay\nÜrün kodu: 151s\n\nRenk seçenekleri: Turkuaz, Pembe, Siyah, Turuncu, Yeşil",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 150,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl87_60996955e4.jpg",
      "extraImageCount": 6,
      "variants": [
        "Turkuaz",
        "Pembe",
        "Siyah",
        "Turuncu",
        "Yeşil"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl88",
      "sourceId": "mwetrnl88",
      "name": "Soyacak",
      "description": "Mutfakta hem pratik hem estetik bir ürün arayanlar için Solingen soyacak şimdi stokta!\nAlman çeliğinin keskinliği ile sebze/meyve soyma artık saniyeler sürüyor.\nUzun ömürlü, dayanıklı ve günlük kullanıma tam uygun ✔\n\n📌 Fiyat Tekli: 150 TL İkili: 250 TL\nRenk seçenekleri mevcut.\n\nRenk seçenekleri: Kırmızı, Siyah, Altın, Mavi, Beyaz\nÜrün kodu: 120s",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 175,
      "salePrice": 150,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl88_f1ce341ebe.jpg",
      "extraImageCount": 7,
      "variants": [
        "Kırmızı",
        "Siyah",
        "Altın",
        "Mavi",
        "Beyaz"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl89",
      "sourceId": "mwetrnl89",
      "name": "Oyacak",
      "description": "Ürün kodu: 121s",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 100,
      "salePrice": 95,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl89_a656be88cc.jpg",
      "extraImageCount": 4,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl810",
      "sourceId": "mwetrnl810",
      "name": "Kasap seti 6lı",
      "description": "Ürün kodu: 600s",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 8490,
      "salePrice": 6990,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl810_65858616eb.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl811",
      "sourceId": "mwetrnl811",
      "name": "Kahve köpürtücü",
      "description": "Ürün kodu: 1a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 100,
      "salePrice": 90,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl811_1dd93f6995.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl812",
      "sourceId": "mwetrnl812",
      "name": "Sallamalı bitki süzgeci",
      "description": "Ürün kodu: 2a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 50,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl812_711605c31c.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl813",
      "sourceId": "mwetrnl813",
      "name": "Muffin kek kalıbı",
      "description": "Ürün kodu: 3a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 250,
      "salePrice": 225,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl813_a9a4d06060.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl814",
      "sourceId": "mwetrnl814",
      "name": "Muffin kek kalıbı kağıt",
      "description": "Ürün kodu: 4a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 60,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl815",
      "sourceId": "mwetrnl815",
      "name": "Et dövec tokmak",
      "description": "",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 100,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_mwetrnl816",
      "sourceId": "mwetrnl816",
      "name": "Silikon Silpat",
      "description": "Ürün kodu: 6a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 150,
      "salePrice": 120,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl816_d2eabc5f3d.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl817",
      "sourceId": "mwetrnl817",
      "name": "Silikon çikolata kalıbı",
      "description": "Renk seçenekleri: Kahverengi\nÜrün kodu: 7a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 75,
      "salePrice": 60,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl817_8107a6632b.jpg",
      "extraImageCount": 0,
      "variants": [
        "Kahverengi"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl818",
      "sourceId": "mwetrnl818",
      "name": "Bambu nihale",
      "description": "Renk seçenekleri: Ahşap\nÜrün kodu: 8a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 100,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl818_563fc82c0c.jpg",
      "extraImageCount": 0,
      "variants": [
        "Ahşap"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl819",
      "sourceId": "mwetrnl819",
      "name": "Silikon nihale",
      "description": "Renk seçenekleri: Siyah, Pembe, Kırmızı, Gri\nÜrün kodu: 9a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 75,
      "salePrice": 60,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl819_d65b289cf8.jpg",
      "extraImageCount": 0,
      "variants": [
        "Siyah",
        "Pembe",
        "Kırmızı",
        "Gri"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl820",
      "sourceId": "mwetrnl820",
      "name": "Yumurta dereceliği",
      "description": "Renk seçenekleri: Kırmızı, Beyaz\nÜrün kodu: 10a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 50,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl820_20836d681a.jpg",
      "extraImageCount": 0,
      "variants": [
        "Kırmızı",
        "Beyaz"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl821",
      "sourceId": "mwetrnl821",
      "name": "Silikon fırın eldiveni",
      "description": "Renk seçenekleri: Kırmızı, Beyaz\nÜrün kodu: 11a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 75,
      "salePrice": 60,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl821_a6d68205a4.jpg",
      "extraImageCount": 1,
      "variants": [
        "Kırmızı",
        "Beyaz"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl822",
      "sourceId": "mwetrnl822",
      "name": "Tabak bone",
      "description": "Renk seçenekleri: Beyaz\nÜrün kodu: 12a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 70,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl822_c67dab800f.jpg",
      "extraImageCount": 0,
      "variants": [
        "Beyaz"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl823",
      "sourceId": "mwetrnl823",
      "name": "Silikon spatula set 5li",
      "description": "Renk seçenekleri: Siyah, Kırmızı\nÜrün kodu: 13a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 300,
      "salePrice": 255,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl823_1f3b63399d.jpg",
      "extraImageCount": 0,
      "variants": [
        "Siyah",
        "Kırmızı"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl824",
      "sourceId": "mwetrnl824",
      "name": "Ahşap hamur rulosu",
      "description": "",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 100,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "/assets/catalog/mwetrnl824_1280ef9655.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_mwetrnl825",
      "sourceId": "mwetrnl825",
      "name": "Süt taşı",
      "description": "",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 50,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_mwetrnl826",
      "sourceId": "mwetrnl826",
      "name": "Solingen Sarımsak ezici",
      "description": "Solingen paslanmaz çelik\nRenk seçenekleri: Gümüş",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 300,
      "salePrice": 250,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl826_7b11869c58.jpg",
      "extraImageCount": 0,
      "variants": [
        "Gümüş"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl827",
      "sourceId": "mwetrnl827",
      "name": "Çerezlik",
      "description": "Renk seçenekleri: Kahverengi\nÜrün kodu: 17a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 150,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "/assets/catalog/mwetrnl827_9ac5f30d65.jpg",
      "extraImageCount": 0,
      "variants": [
        "Kahverengi"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_mwetrnl828",
      "sourceId": "mwetrnl828",
      "name": "Hava nemlendirici",
      "description": "Renk seçenekleri: Beyaz, Gri\nÜrün kodu: 18a",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 250,
      "salePrice": 225,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl828_ba6524c010.jpg",
      "extraImageCount": 0,
      "variants": [
        "Beyaz",
        "Gri"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl829",
      "sourceId": "mwetrnl829",
      "name": "Yazı tableti",
      "description": "Renk seçenekleri: Siyah\nÜrün kodu: 19a",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 150,
      "salePrice": 100,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl829_2745f3da2d.jpg",
      "extraImageCount": 3,
      "variants": [
        "Siyah"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_mwetrnl830",
      "sourceId": "mwetrnl830",
      "name": "tırnak makası",
      "description": "",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 50,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl831",
      "sourceId": "mwetrnl831",
      "name": "Cep ıslak mendil",
      "description": "Renk seçenekleri: Yeşil, Mavi, Pembe, Turuncu\nÜrün kodu: 21a",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 80,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl831_1bd04ffa32.jpg",
      "extraImageCount": 0,
      "variants": [
        "Yeşil",
        "Mavi",
        "Pembe",
        "Turuncu"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl832",
      "sourceId": "mwetrnl832",
      "name": "oto. şişe açar",
      "description": "",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 100,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_mwetrnl833",
      "sourceId": "mwetrnl833",
      "name": "Sihirli sabun",
      "description": "Renk seçenekleri: Mor, Pembe, Sarı, Yeşil, Mavi\nÜrün kodu: 23a",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 30,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl833_734d3692ba.jpg",
      "extraImageCount": 1,
      "variants": [
        "Mor",
        "Pembe",
        "Sarı",
        "Yeşil",
        "Mavi"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl834",
      "sourceId": "mwetrnl834",
      "name": "derz fırçası 2li",
      "description": "",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 50,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl834_395a4e732a.jpg",
      "extraImageCount": 2,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl835",
      "sourceId": "mwetrnl835",
      "name": "Şeffaf askı",
      "description": "Renk seçenekleri: Şeffaf\nÜrün kodu: 25a",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 50,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl835_8ed8874d89.jpg",
      "extraImageCount": 1,
      "variants": [
        "Şeffaf"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_mwetrnl836",
      "sourceId": "mwetrnl836",
      "name": "Rondo",
      "description": "Renk seçenekleri: Kırmızı, Siyah, Mor\nÜrün kodu: 26a",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 400,
      "salePrice": 360,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl836_3f8f1e3aa4.jpg",
      "extraImageCount": 2,
      "variants": [
        "Kırmızı",
        "Siyah",
        "Mor"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_shcps",
      "sourceId": "shcps",
      "name": "Clever Meyve Bıçağı Parlak Simli",
      "description": "SOLINGEN MEYVE BIÇAKLARI\n🔪 Solingen Alman Çeliği Meyve Bıçakları (Mermer desenli ve parlak simli modelleri var)\nSolingen’in ünlü keskinliği şimdi günlük kullanım için tasarlanmış meyve bıçaklarında!\nHafif, dayanıklı ve el dostu yapısıyla mutfakta tam bir kurtarıcı.\n✨ Öne Çıkan Özellikler\n✔ Alman çeliği ultra keskin bıçak\n✔ Pürüzsüz ve hızlı kesim\n✔ Ergonomik kaymaz sap\n✔ Meyve, sebze, ekmek arası hazırlıkları için ideal\n✔ Uzun ömürlü – bileme gerektirmez\n✔ Renkli ve sade sap seçenekleri\n\nRenk seçenekleri: Sarı, Turuncu, Kırmızı, Altın, Siyah\nÜrün kodu: CPS",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 400,
      "salePrice": 380,
      "stock": 10,
      "imageUrl": "/assets/catalog/shcps_0b2a7ddb3f.jpg",
      "extraImageCount": 5,
      "variants": [
        "Sarı",
        "Turuncu",
        "Kırmızı",
        "Altın",
        "Siyah"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_shemb1",
      "sourceId": "shemb1",
      "name": "Ebruli model Meyve Bıçağı (EMB1)",
      "description": "SOLINGEN MEYVE BIÇAKLARI\n🔪 Solingen Alman Çeliği Meyve Bıçakları\nSolingen’in ünlü keskinliği şimdi günlük kullanım için tasarlanmış meyve bıçaklarında!\nHafif, dayanıklı ve el dostu yapısıyla mutfakta tam bir kurtarıcı.\n✨ Öne Çıkan Özellikler\n✔ Alman çeliği ultra keskin bıçak\n✔ Pürüzsüz ve hızlı kesim\n✔ Ergonomik kaymaz sap\n✔ Meyve, sebze, ekmek arası hazırlıkları için ideal\n✔ Uzun ömürlü – bileme gerektirmez\n✔ Renkli ve sade sap seçenekleri\nÜrün kodu: EMB1",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 375,
      "salePrice": 345,
      "stock": 10,
      "imageUrl": "/assets/catalog/shemb1_ad1ed32261.jpg",
      "extraImageCount": 3,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_sh601s",
      "sourceId": "sh601s",
      "name": "Kasap seti tekli",
      "description": "Solingen kasap bıçak modelleri ince, uzun, doğrama, sıyırma modelleri var isteğinize göre belirtmeniz yeterli\n\nRenk seçenekleri: Siyah, Kırmızı, Mavi, Sarı\nÜrün kodu: 601s",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 1000,
      "salePrice": 900,
      "stock": 10,
      "imageUrl": "/assets/catalog/sh601s_d94143ff51.jpg",
      "extraImageCount": 4,
      "variants": [
        "Siyah",
        "Kırmızı",
        "Mavi",
        "Sarı"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_sh250s",
      "sourceId": "sh250s",
      "name": "Ritter Et bıçağı",
      "description": "Rıtter Et bıçağı, Kalın tırtıklı yapısıyla donuk etleri kolaylıkla doğrayabilirsiniz, paslanmaz çelik kalitesiyle doğrama kesme işlemlerini uzun yıllar yapabilirsiniz. Renk seçenekleri için mesaj atabilirsiniz.\n\nRenk seçenekleri: Beyaz, Siyah, Yeşil\nÜrün kodu: 250s",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 275,
      "salePrice": 250,
      "stock": 10,
      "imageUrl": "/assets/catalog/sh250s_d3eb41b18a.jpg",
      "extraImageCount": 1,
      "variants": [
        "Beyaz",
        "Siyah",
        "Yeşil"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_sh120sy",
      "sourceId": "sh120sy",
      "name": "Soyacak Yan model",
      "description": "Mutfakta hem pratik hem estetik bir ürün arayanlar için Solingen soyacak şimdi stokta!\nAlman çeliğinin keskinliği ile sebze/meyve soyma artık saniyeler sürüyor.\nUzun ömürlü, dayanıklı ve günlük kullanıma tam uygun ✔\n\n📌 Fiyat Tekli: 150 TL İkili: 250 TL\nRenk seçenekleri mevcut.\n\nRenk seçenekleri: Siyah-beyaz ebruli, Kırmızı, Beyaz, Gri, Siyah, Gold, Mor, Mavi, Yeşil\nÜrün kodu: 120sy",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 175,
      "salePrice": 150,
      "stock": 10,
      "imageUrl": "/assets/catalog/sh120sy_a7c2182cb5.jpg",
      "extraImageCount": 4,
      "variants": [
        "Siyah-beyaz ebruli",
        "Kırmızı",
        "Beyaz",
        "Gri",
        "Siyah",
        "Gold",
        "Mor",
        "Mavi",
        "Yeşil"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_sh24a",
      "sourceId": "sh24a",
      "name": "Derz fırçası adet",
      "description": "Renk seçenekleri: Gri, Siyah\nÜrün kodu: 24a",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 30,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/mwetrnl834_395a4e732a.jpg",
      "extraImageCount": 2,
      "variants": [
        "Gri",
        "Siyah"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_sh27a",
      "sourceId": "sh27a",
      "name": "Stitch",
      "description": "Renk seçenekleri: Pembe, Mavi, Sarı\nÜrün kodu: 27a",
      "sourceCategory": "OYUNCAK",
      "categoryId": "cat_oyuncak",
      "categoryName": "Oyuncak",
      "price": 400,
      "salePrice": 350,
      "stock": 10,
      "imageUrl": "",
      "extraImageCount": 0,
      "variants": [
        "Pembe",
        "Mavi",
        "Sarı"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_shsofra170",
      "sourceId": "shsofra170",
      "name": "Sofra bezi saçaklı 170*170",
      "description": "170*170 cm Kareli saçaklı Sofra bezi\n\nRenk seçenekleri: Siyah, Kırmızı, Mavi, Yeşil",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 100,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/shsofra170_0b8e3774ee.jpg",
      "extraImageCount": 2,
      "variants": [
        "Siyah",
        "Kırmızı",
        "Mavi",
        "Yeşil"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shsofra140",
      "sourceId": "shsofra140",
      "name": "Sofra bezi saçaklı 140*140",
      "description": "140*140 cm",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 75,
      "salePrice": 60,
      "stock": 10,
      "imageUrl": "",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_shsofra200",
      "sourceId": "shsofra200",
      "name": "Sofra bezi saçaklı 200*200",
      "description": "200*200 cm",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 150,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shmasaortusu",
      "sourceId": "shmasaortusu",
      "name": "Dertsiz Masa Örtüsü 150*215cm",
      "description": "150*215 cm Leke kir tutmaz yıkanabilir\n\nRenk seçenekleri: Sarı, Mavi, Gri",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 150,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/shmasaortusu_2228dc8d23.jpg",
      "extraImageCount": 2,
      "variants": [
        "Sarı",
        "Mavi",
        "Gri"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shsofrabiyeli",
      "sourceId": "shsofrabiyeli",
      "name": "Sofra Bezi Biyeli Desenli 150*150cm",
      "description": "150*150 cm Biyeli Desenli Sofra bezi\n\nRenk seçenekleri: Karışık, Sarı, Mavi",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 100,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/shsofrabiyeli_a560575c96.jpg",
      "extraImageCount": 0,
      "variants": [
        "Karışık",
        "Sarı",
        "Mavi"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shmutfakhavlusu",
      "sourceId": "shmutfakhavlusu",
      "name": "Mutfak havlusu tane 30 iki tane 50tl",
      "description": "30*50 cm mutfak havlusu renkleri var\n\nRenk seçenekleri: Sarı, Mavi, Pembe, Turuncu, Yeşil",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 30,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/shmutfakhavlusu_4f94bf5aad.jpg",
      "extraImageCount": 6,
      "variants": [
        "Sarı",
        "Mavi",
        "Pembe",
        "Turuncu",
        "Yeşil"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shkurulamabezi",
      "sourceId": "shkurulamabezi",
      "name": "Kurulama Bezi / Alma Peçete 50*70cm",
      "description": "50*70cm Kurulama bezi\n\nRenk seçenekleri: Mavi, Pembe, Sarı, Yeşil, Kahverengi, Mor, Turuncu",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 30,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/shkurulamabezi_281f2a296a.jpg",
      "extraImageCount": 2,
      "variants": [
        "Mavi",
        "Pembe",
        "Sarı",
        "Yeşil",
        "Kahverengi",
        "Mor",
        "Turuncu"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shsoyacakikili",
      "sourceId": "shsoyacakikili",
      "name": "Soyacak ikili takım",
      "description": "Düz ve yan model soyacak ikili takım.\n\nRenk seçenekleri: Kırmızı, Siyah, Beyaz, Gold, Lacivert, Turuncu",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 250,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/shsoyacakikili_70f55588ea.jpg",
      "extraImageCount": 8,
      "variants": [
        "Kırmızı",
        "Siyah",
        "Beyaz",
        "Gold",
        "Lacivert",
        "Turuncu"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shjulyen",
      "sourceId": "shjulyen",
      "name": "Jülyen çelik soyacak",
      "description": "",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 175,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/shjulyen_5bebd136ad.jpg",
      "extraImageCount": 4,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shbileyici",
      "sourceId": "shbileyici",
      "name": "Solingen bıçak bileyici",
      "description": "Solingen bıçak bileyicisi Almanya’da üretilmiştir.\nBirinci kalite malzeme kullanılarak üretilmiştir.\nMutfakta her zaman el altında kullanabileceğiniz pratik bir yapıya sahiptir.\nKörelen bıçaklarınızı hızlı bir şekilde bilemenizi ve ilk günkü keskinliğine ulaşmasını sağlar.\nBıçağınızı bileyicinin arasına sokup çekerek bileyebilirsiniz.\n\nÜrün boyutu 15 cm, bileyici kısmı 5 cm’dir.\nStok durumuna göre renk gönderimi yapılmaktadır.\n1 adet fiyatıdır.",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 350,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/shbileyici_b70be88c0d.jpg",
      "extraImageCount": 2,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shoyacakplastik",
      "sourceId": "shoyacakplastik",
      "name": "Oyacak plastik saplı",
      "description": "",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 100,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/shoyacakplastik_e1a08150b5.jpg",
      "extraImageCount": 4,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shrittersef",
      "sourceId": "shrittersef",
      "name": "Ritter şef bıçağı",
      "description": "İkili set.\n\nRenk seçenekleri: Kırmızı, Mor, Siyah, Yeşil",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 0,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "/assets/catalog/shrittersef_bf800ff4f7.jpg",
      "extraImageCount": 11,
      "variants": [
        "Kırmızı",
        "Mor",
        "Siyah",
        "Yeşil"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_shkemikyatagan",
      "sourceId": "shkemikyatagan",
      "name": "Kemik sap el yapımı yatağan",
      "description": "",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 300,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/shkemikyatagan_5cb1cf78e9.jpg",
      "extraImageCount": 2,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shsatirplastik",
      "sourceId": "shsatirplastik",
      "name": "Satır plastik sap",
      "description": "",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 1000,
      "salePrice": 900,
      "stock": 10,
      "imageUrl": "/assets/catalog/shsatirplastik_7d588a7d2c.jpg",
      "extraImageCount": 2,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_shceliksatir",
      "sourceId": "shceliksatir",
      "name": "Çelik satır el dövmesi",
      "description": "",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 1850,
      "salePrice": 1500,
      "stock": 10,
      "imageUrl": "/assets/catalog/shceliksatir_d9ef0047a1.jpg",
      "extraImageCount": 2,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_shsebzeahsap",
      "sourceId": "shsebzeahsap",
      "name": "Sebze bıçağı ahşap sap",
      "description": "",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 275,
      "salePrice": 250,
      "stock": 10,
      "imageUrl": "/assets/catalog/shsebzeahsap_7e51f83894.jpg",
      "extraImageCount": 1,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_shsebzeplastik",
      "sourceId": "shsebzeplastik",
      "name": "Sebze bıçağı plastik sap",
      "description": "",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 200,
      "salePrice": 0,
      "stock": 10,
      "imageUrl": "/assets/catalog/shsebzeplastik_f493383df9.jpg",
      "extraImageCount": 2,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": false
    },
    {
      "id": "cat_shcinarsiyirma",
      "sourceId": "shcinarsiyirma",
      "name": "Çınar sıyırma bıçağı",
      "description": "Renk seçenekleri: Kırmızı, Siyah",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 1200,
      "salePrice": 900,
      "stock": 10,
      "imageUrl": "/assets/catalog/shcinarsiyirma_a59c1f3c5f.jpg",
      "extraImageCount": 1,
      "variants": [
        "Kırmızı",
        "Siyah"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_shgider",
      "sourceId": "shgider",
      "name": "Gider süzgeci 10'lu",
      "description": "",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 0,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "/assets/catalog/shgider_fc26238549.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_shunokart",
      "sourceId": "shunokart",
      "name": "Uno kart oyunu",
      "description": "",
      "sourceCategory": "OYUNCAK",
      "categoryId": "cat_oyuncak",
      "categoryName": "Oyuncak",
      "price": 0,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "/assets/catalog/shunokart_d9a409c70b.jpg",
      "extraImageCount": 5,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_shsutabancasi",
      "sourceId": "shsutabancasi",
      "name": "Su tabancası",
      "description": "",
      "sourceCategory": "OYUNCAK",
      "categoryId": "cat_oyuncak",
      "categoryName": "Oyuncak",
      "price": 0,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "/assets/catalog/shsutabancasi_f5c2bc7559.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_shminifan",
      "sourceId": "shminifan",
      "name": "Mini fan",
      "description": "",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 0,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "/assets/catalog/shminifan_1310444387.jpg",
      "extraImageCount": 4,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_shbileyiciuclu",
      "sourceId": "shbileyiciuclu",
      "name": "Bıçak bileyici üçlü",
      "description": "",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 225,
      "salePrice": 150,
      "stock": 10,
      "imageUrl": "/assets/catalog/shbileyiciuclu_079914ea1c.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_shbileyicitekli",
      "sourceId": "shbileyicitekli",
      "name": "Bıçak bileyici",
      "description": "",
      "sourceCategory": "BIÇAKLAR",
      "categoryId": "cat_bicak",
      "categoryName": "Bıçaklar",
      "price": 150,
      "salePrice": 100,
      "stock": 10,
      "imageUrl": "/assets/catalog/shbileyicitekli_4468ed7ada.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": true,
      "featured": true
    },
    {
      "id": "cat_shcakmakgazi",
      "sourceId": "shcakmakgazi",
      "name": "Çakmak gazı",
      "description": "",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 0,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "/assets/catalog/shcakmakgazi_91a5001adf.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_shovmatelli",
      "sourceId": "shovmatelli",
      "name": "Ovma telli bez",
      "description": "",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 0,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "/assets/catalog/shovmatelli_c3aafcb2cb.jpg",
      "extraImageCount": 4,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_shpufbez",
      "sourceId": "shpufbez",
      "name": "Puf pofuduk bez çok amaçlı",
      "description": "",
      "sourceCategory": "MUTFAK ÜRÜNLERİ",
      "categoryId": "cat_mutfak",
      "categoryName": "Mutfak & Bıçak",
      "price": 0,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "/assets/catalog/shpufbez_10d82c3e44.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    },
    {
      "id": "cat_shsacbonesi",
      "sourceId": "shsacbonesi",
      "name": "Saç bonesi havlu bone",
      "description": "",
      "sourceCategory": "GENEL ÜRÜNLER",
      "categoryId": "cat_genel",
      "categoryName": "Genel Ürünler",
      "price": 0,
      "salePrice": 0,
      "stock": 0,
      "imageUrl": "/assets/catalog/shsacbonesi_681c7d69c4.jpg",
      "extraImageCount": 0,
      "variants": [
        "Standart"
      ],
      "active": false,
      "featured": false
    }
  ]
};

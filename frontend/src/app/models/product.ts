export interface Product {

    id: number;

    name: string;

    slug: string;

    shortDescription: string;

    description: string;

    price: number;

    salePrice: number | null;

    category: string;

    gender: 'men' | 'women' | 'unisex';

    images: ProductImage[];

    variants: ProductVariant[];

    featured: boolean;

    active: boolean;
}

export interface ProductImage {
    id: number;

    url: string;

    alt: string;

    primary: boolean;
}

export interface ProductVariant {

    id: number;
    
    sku: string;

    size: string;

    color: string;

    colorCode: string;

    stock: number;
    
}
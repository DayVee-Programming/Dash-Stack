import black from "@/assets/images/products/black.webp";
import pink from "@/assets/images/products/pink.webp";
import white from "@/assets/images/products/white.webp";

import sneaker from "@/assets/images/products/sneaker.webp";
import chair from "@/assets/images/products/chair.webp";
import watch from "@/assets/images/products/watch.webp";
import mouse from "@/assets/images/products/mouse.webp";
import tripod from "@/assets/images/products/tripod.webp";
import headset from "@/assets/images/products/headset.webp";
import dress from "@/assets/images/products/dress.webp";
import phone from "@/assets/images/products/phone.webp";
import camera from "@/assets/images/products/camera.webp";
import gray from "@/features/commerce/assets/black-gray-red.svg";
import yellow from "@/features/commerce/assets/black-red-blue-yellow.svg";
import wine from "@/features/commerce/assets/wine-blue.svg";
import blue from "@/features/commerce/assets/blue-black.svg";

export const productImages = {
  black, pink, white, sneaker, chair, watch, mouse, tripod, headset, dress, phone, camera,
};

export const palettes = { gray, yellow, wine, blue };
export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  colors: keyof typeof palettes;
  images: (keyof typeof productImages)[];
  favorite: boolean;
  rating: number;
  reviews: number;
};

const appleWatch: Product = {
  id: "watch-black",
  name: "Apple Watch Series 4",
  category: "Digital Product",
  price: 120,
  stock: 63,
  colors: "gray",
  images: ["black", "pink", "white"],
  favorite: true,
  rating: 4,
  reviews: 131,
};

export const initialProducts: Product[] = [
  appleWatch,
  {
    id: "headset", name: "Microsoft Headsquare", category: "Digital Product",
    price: 190, stock: 13, colors: "yellow", images: ["headset"],
    favorite: false, rating: 4, reviews: 87,
  },
  {
    id: "dress", name: "Women’s Dress", category: "Fashion",
    price: 640, stock: 635, colors: "wine", images: ["dress"],
    favorite: false, rating: 5, reviews: 39,
  },
  {
    id: "phone", name: "Samsung A50", category: "Mobile",
    price: 400, stock: 67, colors: "blue", images: ["phone"],
    favorite: false, rating: 4, reviews: 217,
  },
  {
    id: "camera", name: "Camera", category: "Electronic",
    price: 420, stock: 52, colors: "blue", images: ["camera"],
    favorite: false, rating: 5, reviews: 43,
  },
  {
    id: "sneaker", name: "Air-Max-270", category: "Fashion",
    price: 60, stock: 41, colors: "yellow", images: ["sneaker"],
    favorite: true, rating: 4, reviews: 64,
  },
  {
    id: "chair", name: "Minimal Chair Tool", category: "Furniture",
    price: 24.59, stock: 26, colors: "wine", images: ["chair"],
    favorite: true, rating: 5, reviews: 63,
  },
  {
    id: "watch", name: "Amazfit Vip", category: "Digital Product",
    price: 78.35, stock: 89, colors: "blue", images: ["watch"],
    favorite: true, rating: 5, reviews: 154,
  },
  {
    id: "mouse", name: "Gumbo Mouse", category: "Digital Product",
    price: 32.42, stock: 74, colors: "gray", images: ["mouse"],
    favorite: true, rating: 4, reviews: 35,
  },
  {
    id: "tripod", name: "Camera Tripod", category: "Electronic",
    price: 50, stock: 22, colors: "blue", images: ["tripod"],
    favorite: true, rating: 4, reviews: 535,
  },
  { ...appleWatch, id: "watch-pink", favorite: false, images: ["pink", "white", "black"] },
  { ...appleWatch, id: "watch-white", favorite: false, images: ["white", "black", "pink"] },
];

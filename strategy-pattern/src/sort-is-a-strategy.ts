// You have used the Strategy pattern since week one of JavaScript.
// sort() is the context. The comparator is the strategy.

interface Product {
  name: string;
  price: number; // cents
  rating: number;
}

const products: Product[] = [
  { name: "Mug", price: 1200, rating: 4.1 },
  { name: "Lamp", price: 3900, rating: 4.8 },
  { name: "Pen", price: 300, rating: 3.9 },
];

const byPrice = (a: Product, b: Product) => a.price - b.price;
const byRating = (a: Product, b: Product) => b.rating - a.rating;

products.sort(byPrice); // Pen, Mug, Lamp
console.log(products.map((p) => p.name));
products.sort(byRating); // Lamp, Mug, Pen
console.log(products.map((p) => p.name));

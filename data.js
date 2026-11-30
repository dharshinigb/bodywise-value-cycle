/*
  Bodywise Value Cycle — product configuration.
  Planning-period assumptions used for this project: hair serum 90 days, underarm roll-on 120 days, body lotion 60 days, and body wash 180 days. Confirm company-approved guidance before any real-world launch.
  Customers cannot edit usage frequency, quantity per application, bottle duration,
  or recommended planning period in the interface.
*/
const PRODUCTS = [
  { id:"hair-serum", image:"assets/products/hair-growth-serum.png", name:"Advanced Hair Growth Serum Roll On", price:569, pack2:1099, pack3:1599, packSizeMl:60, applicationsPerDay:2, mlPerApplication:1, recommendedPeriodDays:90, color:"#7b9be8", category:"Hair care" },
  { id:"underarm-rollon", image:"assets/products/underarm-roll-on.png", name:"4% AHA/BHA Underarm Roll On", price:399, pack2:759, pack3:1099, packSizeMl:50, applicationsPerDay:1, mlPerApplication:1, recommendedPeriodDays:120, color:"#a7c8e8", category:"Body care" },
  { id:"body-lotion", image:"assets/products/niacinamide-body-lotion.png", name:"10% Niacinamide Body Lotion", price:499, pack2:949, pack3:1399, packSizeMl:200, applicationsPerDay:1, mlPerApplication:2, recommendedPeriodDays:60, color:"#b9a8d9", category:"Body care" },
  { id:"body-wash", image:"assets/products/body-wash.png", name:"5% AHA BHA Exfoliating Body Wash", price:399, pack2:758, pack3:1099, packSizeMl:250, applicationsPerDay:1, mlPerApplication:5, recommendedPeriodDays:180, color:"#a9c5d7", category:"Body care" }
];
PRODUCTS.forEach(p=>{ p.dailyUsageMl=p.applicationsPerDay*p.mlPerApplication; p.daysPerBottle=Math.max(1,Math.floor(p.packSizeMl/p.dailyUsageMl)); });

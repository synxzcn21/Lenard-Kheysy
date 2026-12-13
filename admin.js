const DEMO_EMAIL="admin@thread.com", DEMO_PASSWORD="thread123";
const seedProducts=[
{id:1,name:"Classic Chino Shorts",category:"Men",price:34,stock:18,sku:"THR-001",image:""},
{id:2,name:"Everyday Cotton Tee",category:"Women",price:28,stock:42,sku:"THR-002",image:""},
{id:3,name:"Hooded Sweatshirt",category:"Men",price:58,stock:7,sku:"THR-003",image:""},
{id:4,name:"Relaxed Linen Shirt",category:"Women",price:46,stock:3,sku:"THR-004",image:""},
{id:5,name:"Canvas Tote",category:"Accessories",price:22,stock:25,sku:"THR-005",image:""}
];
const seedOrders=[
{id:"#TH-1048",customer:"Olivia Martin",date:"2026-12-12",items:2,total:92,status:"Processing"},
{id:"#TH-1047",customer:"Noah Williams",date:"2026-12-11",items:1,total:58,status:"Pending"},
{id:"#TH-1046",customer:"Ava Johnson",date:"2026-12-10",items:3,total:124,status:"Shipped"},
{id:"#TH-1045",customer:"Ethan Brown",date:"2026-12-09",items:1,total:34,status:"Delivered"},
{id:"#TH-1044",customer:"Mia Davis",date:"2026-12-08",items:2,total:74,status:"Delivered"},
{id:"#TH-1043",customer:"Lucas Wilson",date:"2026-12-07",items:1,total:46,status:"Cancelled"}
];
const seedCustomers=[
{name:"Olivia Martin",email:"olivia@example.com",orders:3,spent:184},
{name:"Noah Williams",email:"noah@example.com",orders:1,spent:58},
{name:"Ava Johnson",email:"ava@example.com",orders:5,spent:326},
{name:"Ethan Brown",email:"ethan@example.com",orders:2,spent:91},
{name:"Mia Davis",email:"mia@example.com",orders:4,spent:242},
{name:"Lucas Wilson",email:"lucas@example.com",orders:1,spent:46}
];
const $=s=>document.querySelector(s);
const money=n=>"$"+Number(n).toFixed(2);
const load=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let products=load("thread_admin_products",seedProducts),orders=load("thread_admin_orders",seedOrders),customers=load("thread_admin_customers",seedCustomers);
const save=()=>{localStorage.setItem("thread_admin_products",JSON.stringify(products));localStorage.setItem("thread_admin_orders",JSON.stringify(orders));localStorage.setItem("thread_admin_customers",JSON.stringify(customers))};
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function statusPill(status){let cls=status==="Delivered"||status==="Shipped"?"green":status==="Pending"?"orange":status==="Cancelled"?"red":"";return `<span class="pill ${cls}">${status}</span>`}
function showPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll(".nav-link[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===name));$("#top-title").textContent=name[0].toUpperCase()+name.slice(1);$("#sidebar").classList.remove("open");}
function stat(label,value,note){return `<div class="stat-card"><span class="stat-label">${label}</span><strong>${value}</strong><small>${note}</small></div>`}
function renderOverview(){
 const revenue=orders.filter(o=>o.status!=="Cancelled").reduce((s,o)=>s+o.total,0);
 $("#stats-grid").innerHTML=stat("Gross sales",money(revenue),"From demo orders")+stat("Orders",orders.length,"All recorded orders")+stat("Products",products.length,"In your catalog")+stat("Low stock",products.filter(p=>p.stock<8).length,"Products with fewer than 8 units");
 $("#recent-orders").innerHTML=orders.slice(0,5).map(o=>`<tr><td><strong>${o.id}</strong></td><td>${o.customer}</td><td>${o.date}</td><td>${money(o.total)}</td><td>${statusPill(o.status)}</td></tr>`).join("")||emptyRow(5,"No orders yet.");
}
function emptyRow(cols,msg){return `<tr><td colspan="${cols}" class="muted">${msg}</td></tr>`}
function renderProducts(){
 const q=$("#product-search").value.toLowerCase(),cat=$("#product-filter").value;
 const list=products.filter(p=>(p.name+" "+p.sku).toLowerCase().includes(q)&&(cat==="all"||p.category===cat));
 $("#products-table").innerHTML=list.map(p=>`<tr><td><div class="product-cell"><img class="thumb" src="${safeImage(p.image)}" alt=""><div><strong>${escapeHTML(p.name)}</strong><small>${escapeHTML(p.sku)}</small></div></div></td><td>${p.category}</td><td>${money(p.price)}</td><td>${p.stock}</td><td>${p.stock===0?'<span class="pill red">Out of stock</span>':p.stock<8?'<span class="pill orange">Low stock</span>':'<span class="pill green">In stock</span>'}</td><td><div class="table-actions"><button class="mini-btn" data-edit="${p.id}">Edit</button><button class="mini-btn" data-delete="${p.id}">Delete</button></div></td></tr>`).join("")||emptyRow(6,"No matching products.");
}
function renderOrders(){
 const q=$("#order-search").value.toLowerCase(),f=$("#order-filter").value;
 const list=orders.filter(o=>(o.id+" "+o.customer).toLowerCase().includes(q)&&(f==="all"||o.status===f));
 $("#orders-table").innerHTML=list.map(o=>`<tr><td><strong>${o.id}</strong></td><td>${escapeHTML(o.customer)}</td><td>${o.date}</td><td>${o.items}</td><td>${money(o.total)}</td><td><select class="status-select" data-order="${o.id}" aria-label="Status for ${o.id}">${["Pending","Processing","Shipped","Delivered","Cancelled"].map(s=>`<option ${s===o.status?"selected":""}>${s}</option>`).join("")}</select></td></tr>`).join("")||emptyRow(6,"No matching orders.");
}
function renderCustomers(){
 const q=$("#customer-search").value.toLowerCase(),list=customers.filter(c=>(c.name+" "+c.email).toLowerCase().includes(q));
 $("#customers-table").innerHTML=list.map(c=>`<tr><td><strong>${escapeHTML(c.name)}</strong></td><td>${escapeHTML(c.email)}</td><td>${c.orders}</td><td>${money(c.spent)}</td></tr>`).join("")||emptyRow(4,"No matching customers.");
}
function renderInventory(){
 const low=products.filter(p=>p.stock<8).length,total=products.reduce((s,p)=>s+p.stock,0);
 $("#inventory-stats").innerHTML=stat("Total units",total,"Across all products")+stat("Low stock",low,"Below 8 units")+stat("Out of stock",products.filter(p=>p.stock===0).length,"Needs replenishment")+stat("SKUs",products.length,"Active catalog items");
 $("#inventory-table").innerHTML=products.map(p=>`<tr><td><strong>${escapeHTML(p.name)}</strong></td><td>${escapeHTML(p.sku)}</td><td>${p.stock}</td><td><span class="pill ${p.stock===0?"red":p.stock<8?"orange":"green"}">${p.stock===0?"Out of stock":p.stock<8?"Low":"Healthy"}</span></td><td><div class="table-actions"><button class="mini-btn" data-stock="${p.id}" data-change="-1">−</button><button class="mini-btn" data-stock="${p.id}" data-change="1">+</button></div></td></tr>`).join("")||emptyRow(5,"No products in inventory.");
}
function renderAll(){renderOverview();renderProducts();renderOrders();renderCustomers();renderInventory()}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function safeImage(url){try{const u=new URL(url);return ["http:","https:"].includes(u.protocol)?escapeHTML(url):"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='90'%3E%3Crect width='100%25' height='100%25' fill='%23e9e2d8'/%3E%3C/svg%3E"}catch{return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='90'%3E%3Crect width='100%25' height='100%25' fill='%23e9e2d8'/%3E%3C/svg%3E"}}
function openProductModal(product=null){
 $("#product-form").reset();$("#product-error").textContent="";$("#edit-product-id").value=product?.id??"";
 $("#product-modal-title").textContent=product?"Edit product":"Add product";
 if(product){$("#p-name").value=product.name;$("#p-category").value=product.category;$("#p-price").value=product.price;$("#p-stock").value=product.stock;$("#p-sku").value=product.sku;$("#p-image").value=product.image||""}
 $("#product-modal").classList.remove("hidden");$("#p-name").focus();
}
function closeProductModal(){$("#product-modal").classList.add("hidden")}
$("#login-form").addEventListener("submit",e=>{e.preventDefault();const email=$("#login-email").value.trim(),pass=$("#login-password").value;if(email===DEMO_EMAIL&&pass===DEMO_PASSWORD){sessionStorage.setItem("thread_admin_logged_in","yes");$("#login-error").textContent="";$("#login-screen").classList.add("hidden");$("#app").classList.remove("hidden");renderAll()}else $("#login-error").textContent="Incorrect email or password. Try the demo credentials below."});
$("#logout-btn").addEventListener("click",()=>{sessionStorage.removeItem("thread_admin_logged_in");$("#app").classList.add("hidden");$("#login-screen").classList.remove("hidden");$("#login-password").value=""});
if(sessionStorage.getItem("thread_admin_logged_in")==="yes"){$("#login-screen").classList.add("hidden");$("#app").classList.remove("hidden");renderAll()}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.addEventListener("click",e=>{const go=e.target.closest("[data-goto]");if(go)showPage(go.dataset.goto)});
$("#mobile-menu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#add-product").addEventListener("click",()=>openProductModal());
$("#close-product-modal").addEventListener("click",closeProductModal);$("#cancel-product").addEventListener("click",closeProductModal);
$("#product-form").addEventListener("submit",e=>{e.preventDefault();const id=$("#edit-product-id").value,name=$("#p-name").value.trim(),sku=$("#p-sku").value.trim();const price=Number($("#p-price").value),stock=Number($("#p-stock").value);if(!name||!sku||!Number.isFinite(price)||price<0||!Number.isInteger(stock)||stock<0){$("#product-error").textContent="Enter a valid name, SKU, price, and whole-number stock quantity.";return}if(products.some(p=>p.sku.toLowerCase()===sku.toLowerCase()&&String(p.id)!==id)){$("#product-error").textContent="That SKU is already in use.";return}const data={name,category:$("#p-category").value,price,stock,sku,image:$("#p-image").value.trim()};if(id){products=products.map(p=>p.id===Number(id)?{...p,...data}:p);toast("Product updated")}else{products.push({id:Date.now(),...data});toast("Product added")}save();renderAll();closeProductModal()});
$("#products-table").addEventListener("click",e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit){const p=products.find(x=>x.id===Number(edit.dataset.edit));if(p)openProductModal(p)}if(del){const p=products.find(x=>x.id===Number(del.dataset.delete));if(p&&confirm(`Delete "${p.name}" from the demo catalog?`)){products=products.filter(x=>x.id!==p.id);save();renderAll();toast("Product deleted")}}});
$("#orders-table").addEventListener("change",e=>{if(e.target.matches("[data-order]")){const o=orders.find(x=>x.id===e.target.dataset.order);if(o){o.status=e.target.value;save();renderAll();toast("Order status updated")}}});
$("#inventory-table").addEventListener("click",e=>{const b=e.target.closest("[data-stock]");if(!b)return;const p=products.find(x=>x.id===Number(b.dataset.stock));if(p){p.stock=Math.max(0,p.stock+Number(b.dataset.change));save();renderAll();toast("Inventory updated")}});
["product-search","product-filter"].forEach(id=>$("#"+id).addEventListener("input",renderProducts));
["order-search","order-filter"].forEach(id=>$("#"+id).addEventListener("input",renderOrders));
$("#customer-search").addEventListener("input",renderCustomers);
$("#reset-demo").addEventListener("click",()=>{if(confirm("Reset all demo products and orders to their original sample data?")){products=structuredClone(seedProducts);orders=structuredClone(seedOrders);customers=structuredClone(seedCustomers);save();renderAll();toast("Demo data reset")}});
$("#year").textContent=new Date().getFullYear();

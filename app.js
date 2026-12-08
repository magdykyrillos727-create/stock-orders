var $=function(i){return document.getElementById(i)},LS=localStorage,tab="sell",basket=[],last=null,editing=null;
function load(k,d){try{var v=JSON.parse(LS.getItem(k));return v==null?d:v}catch(e){return d}}
function save(k,v){LS.setItem(k,JSON.stringify(v))}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function money(n){return(Math.round(n*100)/100).toLocaleString("ar-EG")+" ج.م"}
function prods(){var p=load("st_prods",null);if(!p){p=[{id:1,name:"أرز 1 كجم",price:32,min:10,stock:40},{id:2,name:"سكر 1 كجم",price:28,min:10,stock:12},{id:3,name:"زيت 1 لتر",price:75,min:6,stock:8},{id:4,name:"مكرونة",price:12,min:15,stock:60},{id:5,name:"شاي 100 جم",price:35,min:8,stock:20}];save("st_prods",p)}return p}
function sales(){return load("st_sales",[])}
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function lowList(){return prods().filter(function(p){return p.stock<=p.min})}
function render(){
 [].forEach.call(document.querySelectorAll("#tabs button"),function(b){b.className=b.getAttribute("data-t")==tab?"on":""});
 var low=lowList(),h=low.length?'<div class="warn" id="lowbox">⚠️ تنبيه نقص مخزون: '+low.map(function(p){return esc(p.name)+' (متبقي '+p.stock+')'}).join("، ")+'</div>':'';
 $("m").innerHTML=h+({sell:vSell,prod:vProd,rep:vRep,hist:vHist}[tab])()}
function vSell(){
 var ps=prods(),t=basket.reduce(function(a,i){return a+i.price*i.qty},0);
 var h='<div class="panel"><div class="g2"><div><label for="sp">المنتج</label><select id="sp">'+ps.map(function(p){return '<option value="'+p.id+'">'+esc(p.name)+' — '+p.price+' ج.م (متاح '+p.stock+')</option>'}).join("")+'</select></div><div><label for="sq">الكمية</label><input id="sq" type="number" min="1" value="1" inputmode="numeric"></div></div><div class="err" id="se"></div><button class="btn alt" onclick="addB()">إضافة للفاتورة</button></div>';
 h+='<div class="panel"><b>الفاتورة الحالية</b>'+(basket.length?'<div class="scroll"><table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th></th></tr>'+basket.map(function(i,ix){return '<tr><td>'+esc(i.name)+'</td><td>'+i.qty+'</td><td>'+i.price+'</td><td>'+i.price*i.qty+'</td><td><button class="btn alt sm" onclick="rmB('+ix+')">حذف</button></td></tr>'}).join("")+'</table></div><p class="tot">الإجمالي: <span id="bt">'+money(t)+'</span></p><button class="btn" id="done" onclick="sell()">إتمام البيع</button>':'<p class="muted">لا توجد أصناف بعد.</p>')+'</div>';
 if(last)h+='<div class="panel" id="lastbox">آخر فاتورة رقم <b>'+last.no+'</b> بإجمالي '+money(last.total)+' <button class="btn sm" onclick="printInv()">طباعة الفاتورة</button></div>';
 return h}
function addB(){
 var id=+$("sp").value,q=+$("sq").value,p=prods().find(function(x){return x.id==id}),e=$("se");
 if(!(q>=1)||Math.floor(q)!=q){e.textContent="اكتب كمية صحيحة";return}
 var inB=basket.filter(function(i){return i.id==id}).reduce(function(a,i){return a+i.qty},0);
 if(inB+q>p.stock){e.textContent="المتاح من "+p.name+" هو "+p.stock+" فقط";return}
 var x=basket.find(function(i){return i.id==id});if(x)x.qty+=q;else basket.push({id:id,name:p.name,price:p.price,qty:q});render()}
function rmB(i){basket.splice(i,1);render()}
function sell(){
 var ps=prods(),i;for(i=0;i<basket.length;i++){var p=ps.find(function(x){return x.id==basket[i].id});if(!p||p.stock<basket[i].qty){alert("المخزون لا يكفي: "+basket[i].name);return}}
 basket.forEach(function(b){ps.find(function(x){return x.id==b.id}).stock-=b.qty});
 var s=sales(),total=basket.reduce(function(a,i){return a+i.price*i.qty},0);
 var o={no:s.length+1,date:today(),time:new Date().toTimeString().slice(0,5),items:basket.slice(),total:total};
 s.push(o);save("st_sales",s);save("st_prods",ps);last=o;basket=[];render()}
function vProd(){
 var e=editing?prods().find(function(p){return p.id==editing}):{name:"",price:"",stock:"",min:5};
 var h='<div class="panel"><b>'+(editing?'تعديل منتج':'إضافة منتج')+'</b><div class="g2"><div><label for="pn">الاسم</label><input id="pn" value="'+esc(e.name)+'"></div><div><label for="pp">سعر البيع</label><input id="pp" type="number" min="0" step="0.01" value="'+e.price+'"></div><div><label for="ps">الكمية بالمخزون</label><input id="ps" type="number" min="0" value="'+e.stock+'"></div><div><label for="pm">حد التنبيه</label><input id="pm" type="number" min="0" value="'+e.min+'"></div></div><div class="err" id="pe"></div><button class="btn" onclick="saveP()">حفظ</button> '+(editing?'<button class="btn alt" onclick="editing=null;render()">إلغاء</button>':'')+'</div>';
 h+='<div class="panel"><b>المخزون</b><div class="scroll"><table><tr><th>المنتج</th><th>السعر</th><th>المخزون</th><th>الحد</th><th></th></tr>'+prods().map(function(p){return '<tr><td>'+esc(p.name)+'</td><td>'+p.price+'</td><td class="'+(p.stock<=p.min?'low':'')+'">'+p.stock+(p.stock<=p.min?' ⚠️':'')+'</td><td>'+p.min+'</td><td><button class="btn alt sm" onclick="editing='+p.id+';render();scrollTo(0,0)">تعديل</button> <button class="btn alt sm" onclick="delP('+p.id+')">حذف</button></td></tr>'}).join("")+'</table></div><br><button class="btn alt" onclick="exportStock()">تصدير المخزون CSV</button></div>';
 return h}
function saveP(){
 var n=$("pn").value.trim(),pr=+$("pp").value,st=$("ps").value,mn=$("pm").value,e=$("pe");
 if(!n){e.textContent="اكتب اسم المنتج";return}if(!(pr>0)){e.textContent="اكتب سعراً صحيحاً";return}
 if(st===""||+st<0||Math.floor(+st)!=+st){e.textContent="الكمية رقم صحيح";return}if(mn===""||+mn<0){e.textContent="حد التنبيه غير صحيح";return}
 var ps=prods();if(editing){var p=ps.find(function(x){return x.id==editing});p.name=n;p.price=pr;p.stock=+st;p.min=+mn}
 else ps.push({id:ps.reduce(function(a,p){return Math.max(a,p.id)},0)+1,name:n,price:pr,stock:+st,min:+mn});
 save("st_prods",ps);editing=null;render()}
function delP(id){if(confirm("حذف المنتج؟")){save("st_prods",prods().filter(function(p){return p.id!=id}));render()}}
function vRep(){
 var s=sales().filter(function(o){return o.date==today()}),tot=s.reduce(function(a,o){return a+o.total},0),units=0,by={};
 s.forEach(function(o){o.items.forEach(function(i){units+=i.qty;by[i.name]=by[i.name]||{q:0,t:0};by[i.name].q+=i.qty;by[i.name].t+=i.qty*i.price})});
 var h='<div class="k"><div><small>إيراد اليوم</small><span class="big" id="rt">'+money(tot)+'</span></div><div><small>عدد الفواتير</small><span class="big" id="rc">'+s.length+'</span></div><div><small>وحدات مباعة</small><span class="big" id="ru">'+units+'</span></div></div><div class="panel" style="margin-top:12px"><b>مبيعات اليوم حسب الصنف ('+today()+')</b>';
 var ks=Object.keys(by);h+=ks.length?'<div class="scroll"><table><tr><th>الصنف</th><th>الكمية</th><th>الإيراد</th></tr>'+ks.map(function(k){return '<tr><td>'+esc(k)+'</td><td>'+by[k].q+'</td><td>'+by[k].t+'</td></tr>'}).join("")+'</table></div>':'<p class="muted">لا مبيعات اليوم.</p>';
 return h+'<br><button class="btn alt" onclick="exportSales(true)">تصدير تقرير اليوم CSV</button></div>'}
function vHist(){
 var s=sales().slice().reverse();
 return '<div class="panel"><b>كل الفواتير</b>'+(s.length?'<div class="scroll"><table><tr><th>رقم</th><th>التاريخ</th><th>الإجمالي</th><th></th></tr>'+s.map(function(o){return '<tr><td>'+o.no+'</td><td>'+o.date+' '+o.time+'</td><td>'+o.total+'</td><td><button class="btn alt sm" onclick="last=sales()['+(o.no-1)+'];printInv()">طباعة</button></td></tr>'}).join("")+'</table></div><br><button class="btn alt" onclick="exportSales(false)">تصدير كل المبيعات CSV</button>':'<p class="muted">لا توجد فواتير.</p>')+'</div>'}
function printInv(){
 var o=last;if(!o)return;
 $("inv").innerHTML='<h2>فاتورة رقم '+o.no+'</h2><p>التاريخ: '+o.date+' '+o.time+'</p><table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>'+o.items.map(function(i){return '<tr><td>'+esc(i.name)+'</td><td>'+i.qty+'</td><td>'+i.price+'</td><td>'+i.price*i.qty+'</td></tr>'}).join("")+'</table><h3>الإجمالي: '+money(o.total)+'</h3><p>شكراً لتعاملكم معنا</p>';
 window.print()}
function csv(rows){return "\ufeff"+rows.map(function(r){return r.map(function(c){c=String(c);return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(",")}).join("\r\n")}
function dl(name,text){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/csv;charset=utf-8"}));a.download=name;document.body.appendChild(a);a.click();a.remove()}
function salesRows(only){var r=[["رقم الفاتورة","التاريخ","الوقت","الصنف","الكمية","السعر","الإجمالي"]];sales().forEach(function(o){if(only&&o.date!=today())return;o.items.forEach(function(i){r.push([o.no,o.date,o.time,i.name,i.qty,i.price,i.qty*i.price])})});return r}
function exportSales(only){dl(only?"daily-"+today()+".csv":"sales.csv",csv(salesRows(only)))}
function exportStock(){dl("stock.csv",csv([["المنتج","السعر","المخزون","حد التنبيه"]].concat(prods().map(function(p){return[p.name,p.price,p.stock,p.min]}))))}
$("tabs").onclick=function(e){var t=e.target.getAttribute("data-t");if(t){tab=t;render()}};
render();

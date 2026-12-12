/* Amino service worker: nhận push (FCM) và hiện thông báo kể cả khi tắt màn hình hoặc đóng app */
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",()=>{}); /* không cache gì: chat và Firebase luôn lấy bản mới nhất */

self.addEventListener("push",e=>{
let p={};
try{p=e.data?e.data.json():{};}catch(_){p={};}
const d=p.data||p.notification||p||{};
const title=String(d.title||"Amino").slice(0,60);
const tag="amino-chat";
const opts={
body:String(d.body||"Có tin nhắn mới").slice(0,160),
icon:"icon-192.png",badge:"icon-192.png",
tag,renotify:true,
data:{url:String(d.url||"./")}
};
e.waitUntil((async()=>{
const wins=await self.clients.matchAll({type:"window",includeUncontrolled:true});
const visible=wins.some(w=>w.visibilityState==="visible");
await self.registration.showNotification(title,opts);
/* Đang mở app thì thông báo chỉ nháy qua (iPhone bắt buộc phải hiện thông báo cho mỗi push) */
if(visible){
await new Promise(r=>setTimeout(r,1200));
const list=await self.registration.getNotifications({tag});
list.forEach(n=>n.close());
}
})());
});

self.addEventListener("notificationclick",e=>{
e.notification.close();
const url=(e.notification.data&&e.notification.data.url)||"./";
e.waitUntil((async()=>{
const wins=await self.clients.matchAll({type:"window",includeUncontrolled:true});
for(const w of wins){if("focus" in w){await w.focus();return;}}
await self.clients.openWindow(url);
})());
});

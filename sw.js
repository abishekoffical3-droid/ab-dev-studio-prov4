self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
self.addEventListener("push",event=>{
 let data={title:"AB DEV STUDIO",body:"You have a new update.",url:"/"};
 try{if(event.data)data={...data,...event.data.json()};}catch(_){}
 event.waitUntil(self.registration.showNotification(data.title,{body:data.body,icon:"/favicon.ico",badge:"/favicon.ico",image:data.image||undefined,data:{url:data.url||"/"},tag:"ab-dev-studio-update"}));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();
 const target=new URL(event.notification.data?.url||"/",self.location.origin);
 if(target.origin!==self.location.origin)return;
 event.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(clients=>{
  const existing=clients.find(c=>new URL(c.url).origin===self.location.origin);
  return existing?existing.navigate(target.href).then(()=>existing.focus()):self.clients.openWindow(target.href);
 }));
});
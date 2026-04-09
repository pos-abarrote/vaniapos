const CACHE = 'vaniapos-v1';
const ARCHIVOS = ['/'];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return c.addAll(ARCHIVOS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(
        keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);})
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(e){
  // Solo interceptar GET
  if(e.request.method !== 'GET') return;
  
  e.respondWith(
    fetch(e.request)
      .then(function(res){
        // Guardar en cache si es exitoso
        if(res && res.status === 200){
          var clone = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, clone); });
        }
        return res;
      })
      .catch(function(){
        // Sin internet — servir desde cache
        return caches.match(e.request).then(function(cached){
          return cached || caches.match('/');
        });
      })
  );
});
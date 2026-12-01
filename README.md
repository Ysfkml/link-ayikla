# Link Ayıkla

Link Ayıkla, paylaşılacak bağlantılardan `utm_*`, `fbclid` ve `gclid` gibi yaygın takip parametrelerini kaldıran bir komut satırı aracıdır. Diğer sorgu parametrelerinin sırasını ve yazılışını korur. Her işlemi yerelde yapar ve ağ isteği göndermez.

Araç, tanıdığı erişim belirteçlerini, URL içindeki kullanıcı bilgilerini veya imza parametrelerini gördüğünde bağlantıyı atlar. Örneğin `mcp_token`, `access_token` ve `X-Amz-Signature` içeren bağlantılar çıktıya yazılmaz. Denetim bilinen parametre adlarıyla sınırlıdır. URL yoluna gömülen veya alışılmadık adlar kullanan gizli değerleri gözden geçirmek gerekir.

## Kullanım

Node.js 18 veya sonrası yeterlidir. ZIP'ten çıkardığın proje klasöründe komutu çalıştır. Paket kurulumu gerekmez.

```powershell
node bin/link-ayikla.mjs 'https://example.org/rehber?konu=git&utm_source=chat&fbclid=ornek#kurulum'
```

```text
https://example.org/rehber?konu=git#kurulum
```

Kopyaladığın bağlantıları Windows panosundan okumak için şu komutu kullan. Birden fazla bağlantı varsa her birini ayrı satıra koy.

```powershell
Get-Clipboard | node bin/link-ayikla.mjs
```

Temiz bağlantılar standart çıktıya, atlanan satırların numaraları ve gerekçeleri hata çıktısına yazılır. Çıkış kodu tüm bağlantılar işlendiğinde `0`, girdi yoksa veya okunamadıysa `1`, en az bir bağlantı atlandıysa `2` olur.

## Testler

```powershell
node --test
```

Testler, kodlanmış parametre adlarını, imzalı bağlantıların atlanmasını ve Windows satır sonlarıyla standart girdiden okumayı kapsar.

Link Ayıkla [MIT lisansı](LICENSE) ile dağıtılır.

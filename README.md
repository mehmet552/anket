# Yemek sipariş uygulamaları anketi

PDF'deki soruların web anketi uyarlaması. Site GitHub Pages'te yayınlanır; kalıcı veri ve güvenli yönetici girişi Supabase üzerinden çalışır.

## Kurulum

1. Bir Supabase projesi oluşturun. **SQL Editor** bölümünde `supabase/schema.sql` içeriğini çalıştırın.
2. Supabase **Project Settings → API** sayfasından Project URL ve `anon`/publishable key değerini alın. `config.js` içindeki `supabaseUrl` ve `supabaseAnonKey` alanlarına ekleyin. Bu anahtar tarayıcıda herkese açıktır; yanıtların gizliliği RLS politikalarıyla sağlanır. `service_role` anahtarını hiçbir zaman siteye koymayın.
3. Supabase **Authentication → Providers → Email** altında e-posta/şifre girişini açık bırakın. **Authentication → Users** bölümünden kendiniz için kullanıcı oluşturun.
4. SQL Editor'de aşağıdaki komutta kendi e-posta adresinizi kullanıp çalıştırarak hesabınıza yönetici rolü verin:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'SIZIN-EPOSTANIZ';
   ```

   Ardından yönetici sayfasında oturumu kapatıp yeniden açın veya tekrar giriş yapın. `app_metadata` kullanıcı tarafından değiştirilemez; yönetici rolü veritabanı RLS kurallarınca doğrulanır.
5. Bu klasörü GitHub deposuna gönderin ve deponun **Settings → Pages → Build and deployment** bölümünde **GitHub Actions** kaynağını seçin. `main` dalına gönderilen değişiklikler otomatik yayınlanır. Depodaki `config.js` dosyasını projenize ait Supabase URL ve public anon anahtarıyla güncelleyip gönderin.

Yayınlanan adreste anket ana sayfadır; `/admin.html` yönetici sayfasıdır. Katılımcı yanıtları yönetici ekranında listelenir, CSV olarak indirilebilir (Excel ve Google Sheets ile uyumlu) ve tek tek düzenlenebilir. Yönetici erişimini geri almak için ilgili kullanıcıdan `app_metadata.role` değerini kaldırın.

Yönetim ekranındaki **Hesapla ve dosyaları hazırla** düğmesi tamamlanan yanıt sayısını gösterir, grup AHP kriter ağırlıklarını (ikili karşılaştırmaların geometrik ortalaması ve geometrik satır ortalaması), AHP tutarlılık oranını ve ortalama TOPSIS karar matrisi üzerinden uygulama sıralamasını üretir. Excel dosyası ham yanıtlar, AHP ve TOPSIS sayfalarıyla indirilir. PDF raporu yazdırma penceresinde açılır; hedef olarak **PDF olarak kaydet** seçin. Excel kütüphanesi yüklenemezse Excel uyumlu `.xls` çıktısı kullanılır.

## Güvenlik notu

Anon anahtarın tarayıcıda bulunması normaldir. Veritabanı RLS kuralları herkese yalnızca yanıt ekleme izni verir; listeleme ve düzenleme sadece yönetici rolü taşıyan kimlik doğrulanmış kullanıcıya açıktır. Supabase Auth ve tablo izinlerini kapatmayın. Anket yanıtları yaş ve cinsiyet alanlarını içerebilir; araştırma sahibinin veri saklama ve bilgilendirme yükümlülükleri vardır.

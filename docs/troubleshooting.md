# Sorun giderme

[Dokümantasyon dizini](README.md)

## `No module named 'mcp.server.fastmcp'`

MCP sunucusu `mcp` 1.x API'sini kullanır, ortamınızda ise 2.x kuruludur. Sürümü sınırlayın:

```bash
pip install "mcp<2"
```

`uv tool` ile kurduysanız:

```bash
uv tool install --force yargitay-karar-scraper --with "mcp<2"
```

CLI ve Python SDK bu hatadan etkilenmez.

## `Expecting value: line 1 column 1 (char 0)`

Portal JSON yerine HTML döndürmüştür. En sık nedeni, portalın güvenlik duvarının isteği engellemesidir. Yanıtın durumunu kontrol edin:

```bash
curl -sS -o /dev/null -w "%{http_code}\n" "https://karararama.yargitay.gov.tr/getDokuman?id=120109100"
```

`403` görüyorsanız istek ağınızdan engelleniyordur:

1. [Portalı tarayıcıda açın](https://karararama.yargitay.gov.tr) ve erişilebildiğini doğrulayın.
2. Kısa sürede çok sayıda istek gönderdiyseniz bekleyin ve istek sıklığını düşürün.
3. Tarayıcıdan da açılmıyorsa sorun paketten değil ağdan veya portaldan kaynaklanır.

Portal tarayıcıda çalışıyor, paket hata vermeyi sürdürüyorsa [hata bildirimi açın](https://github.com/AtaCanYmc/yargitay-karar-scraper/issues/new/choose).

## TLS sertifika hatası

Kurumsal ağlarda araya giren bir vekil sunucu kendi sertifikasını kullanabilir. Doğrulamayı kapatmak yerine kurumunuzun kök sertifikasını tanıtın:

```python
import ssl

from yargitay_karar_scraper import YargitayClient

context = ssl.create_default_context(cafile="/yol/kurum-ca.pem")
client = YargitayClient(verify=context)
```

## Claude Desktop sunucuyu bulamıyor

Masaüstü uygulamaları kabuğunuzun `PATH` değerini görmeyebilir. Komutun mutlak yolunu bulun:

```bash
which uvx
```

Çıkan yolu yapılandırmadaki `command` alanına yazın ve Claude Desktop'ı yeniden başlatın.

## CLI hata verdiği hâlde çıkış kodu 0

CLI, portal hatalarını standart çıktıya yazar ve `0` koduyla biter. Betiklerde çıkış koduna güvenmeyin, Python SDK'daki `error` alanını kullanın.

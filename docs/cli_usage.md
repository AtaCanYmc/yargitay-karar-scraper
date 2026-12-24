# CLI kılavuzu

[Dokümantasyon dizini](README.md)

`yargitay-karar-cli`, Yargıtay Karar Arama portalını terminalden sorgular.

```bash
uv tool install yargitay-karar-scraper --with "mcp<2"
yargitay-karar-cli --help
```

| Komut | İşlev |
| --- | --- |
| [`search`](#search) | Kelimeyle arama |
| [`detailed-search`](#detailed-search) | Daire, tarih ve yıla göre arama |
| [`detail`](#detail) | Karar metnini gösterme |

## search

```bash
yargitay-karar-cli search --kelime "hırsızlık" --page-size 10 --page-number 1
```

| Seçenek | Zorunlu | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `--kelime` | Evet | | Aranacak kelime veya kelime öbeği. |
| `--page-size` | Hayır | `10` | Sayfa başına karar sayısı. |
| `--page-number` | Hayır | `1` | Getirilecek sayfa. |

## detailed-search

```bash
yargitay-karar-cli detailed-search \
  --kelime "dolandırıcılık" \
  --daire "11. Ceza Dairesi" \
  --karar-yil 2021 \
  --siralama-direction desc
```

Seçeneklerin hiçbiri zorunlu değildir.

| Seçenek | Varsayılan | Açıklama |
| --- | --- | --- |
| `--kelime` | boş | Aranacak kelime. |
| `--daire` | boş | Daire adı, ör. `4. Hukuk Dairesi`. |
| `--baslangic-tarihi` | boş | Karar tarihi alt sınırı, `GG.AA.YYYY`. |
| `--bitis-tarihi` | boş | Karar tarihi üst sınırı, `GG.AA.YYYY`. |
| `--esas-yil` | boş | Esas yılı. |
| `--karar-yil` | boş | Karar yılı. |
| `--siralama` | `3` | Portalın sıralama kodu (`3`: karar tarihi). |
| `--siralama-direction` | `asc` | `asc` veya `desc`. |
| `--page-size` | `10` | Sayfa başına karar sayısı. |
| `--page-number` | `1` | Getirilecek sayfa. |

Esas ve karar sıra numarası aralıkları CLI'da bulunmaz. Bunlar için [Python SDK](python_sdk.md) veya [MCP sunucusunu](mcp_usage.md) kullanın.

## detail

Arama tablosundaki `ID` değeriyle kararın tam metnini gösterir. Metin HTML etiketlerinden arındırılır.

```bash
yargitay-karar-cli detail --id 120109100
```

| Seçenek | Zorunlu | Açıklama |
| --- | --- | --- |
| `--id` | Evet | Kararın portaldaki doküman ID'si. |

## Çıktı ve hatalar

- Arama sonuçları tablo, karar metni panel olarak yazdırılır. JSON çıktısı yoktur.
- Tablodaki "Özet" sütunu portalın döndürdüğü arama kelimesini gösterir, kararın özetini değil.
- Hatalar standart çıktıya yazılır ve komut `0` koduyla biter. Betiklerde Python SDK'yı tercih edin.

Hata iletileri için [sorun giderme](troubleshooting.md) sayfasına bakın.

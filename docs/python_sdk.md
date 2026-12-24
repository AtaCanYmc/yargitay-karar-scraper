# Python SDK başvurusu

[Dokümantasyon dizini](README.md)

Paketin tüm genel sınıfları `yargitay_karar_scraper` modülünden içe aktarılır.

```python
from yargitay_karar_scraper import (
    CaseDetail,
    CaseResult,
    DetailedSearchCriteria,
    SearchCriteria,
    SearchResponse,
    YargitayClient,
)
```

## YargitayClient

```python
client = YargitayClient(timeout=30, verify=True)
```

| Parametre | Tip | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `timeout` | `int` | `30` | Saniye cinsinden istek zaman aşımı. |
| `verify` | `bool`, `str` veya `ssl.SSLContext` | `True` | TLS doğrulaması. Kurumsal bir sertifika zinciri için `ssl.SSLContext` verin. |

Metotların tamamı asenkrondur. İstemci her çağrıda yeni bir HTTP bağlantısı açıp kapatır, bu yüzden `async with` veya `close()` gerekmez.

| Metot | Girdi | Dönüş |
| --- | --- | --- |
| `search(criteria)` | `SearchCriteria` | `SearchResponse` |
| `detailed_search(criteria)` | `DetailedSearchCriteria` | `SearchResponse` |
| `get_document(document_id)` | `str` | `CaseDetail` |

## Hata denetimi

Metotlar ağ ve ayrıştırma hatalarında istisna fırlatmaz. Her yanıtın `error` alanını kontrol edin:

```python
response = await client.search(SearchCriteria(kelime="tapu iptali"))
if response.error:
    raise RuntimeError(response.error)
```

Boş `results` listesi tek başına "sonuç yok" anlamına gelmez. Önce `error` alanına bakın.

## Arama ölçütleri

`SearchCriteria`:

| Alan | Tip | Varsayılan |
| --- | --- | --- |
| `kelime` | `str` veya `None` | `None` |
| `page_size` | `int` | `10` |
| `page_number` | `int` | `1` |

`DetailedSearchCriteria` yukarıdaki alanlara şunları ekler. Yıl ve sıra numaraları metin olarak verilir.

| Alan | Varsayılan | Açıklama |
| --- | --- | --- |
| `daire` | `""` | Daire adı, ör. `11. Ceza Dairesi`. |
| `baslangic_tarihi`, `bitis_tarihi` | `""` | Tarih aralığı, `GG.AA.YYYY`. |
| `esas_yil` | `""` | Esas yılı. |
| `esas_ilk_sira_no`, `esas_son_sira_no` | `""` | Esas sıra numarası aralığı. |
| `karar_yil` | `""` | Karar yılı. |
| `karar_ilk_sira_no`, `karar_son_sira_no` | `""` | Karar sıra numarası aralığı. |
| `siralama` | `"3"` | Portalın sıralama kodu. |
| `siralama_direction` | `"asc"` | `asc` veya `desc`. |

## Yanıt modelleri

`SearchResponse`:

| Alan | Tip | Açıklama |
| --- | --- | --- |
| `results` | `list[CaseResult]` | Geçerli sayfadaki kararlar. |
| `total_count` | `int` | Portalın bildirdiği toplam kayıt sayısı. |
| `error` | `str` veya `None` | Hata iletisi. |

`CaseResult`:

| Alan | Açıklama |
| --- | --- |
| `id` | `get_document` ile kullanılacak doküman ID'si. |
| `kurum` | Her zaman `Yargıtay`. |
| `daire` | Kararı veren daire. |
| `esas_no`, `karar_no` | Esas ve karar numaraları, ör. `2012/778`. |
| `tarih` | Karar tarihi, `GG.AA.YYYY`. |
| `ozet` | Portalın döndürdüğü `arananKelime` değeri. Karar özeti değildir. |

`CaseDetail`:

| Alan | Açıklama |
| --- | --- |
| `id` | İstenen doküman ID'si. |
| `icerik` | HTML etiketleri temizlenmiş düz metin. Satır sonları tek boşluğa indirgenir. |
| `raw` | Portalın döndürdüğü özgün HTML. Paragraf yapısı gerekiyorsa bunu kullanın. |
| `error` | Hata iletisi veya `None`. |

## Sayfalama

Sayfalar arasında bekleme koyarak portala yük bindirmekten kaçının:

```python
import asyncio

from yargitay_karar_scraper import SearchCriteria, YargitayClient


async def collect(kelime: str, pages: int):
    client = YargitayClient()
    cases = []
    for page in range(1, pages + 1):
        response = await client.search(
            SearchCriteria(kelime=kelime, page_size=10, page_number=page)
        )
        if response.error:
            raise RuntimeError(f"Sayfa {page}: {response.error}")
        if not response.results:
            break
        cases.extend(response.results)
        await asyncio.sleep(1)
    return cases


cases = asyncio.run(collect("manevi tazminat", pages=3))
print(len(cases))
```

Diğer çalıştırılabilir betikler [examples/](../examples/) dizinindedir.

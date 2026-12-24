<div align="center">
  <a href="https://atacanymc.com.tr/yargitay-karar-scraper/">
    <img src="https://raw.githubusercontent.com/AtaCanYmc/yargitay-karar-scraper/main/assets/images/logo.svg" alt="Yargıtay Karar Scraper logosu" width="128" height="128" />
  </a>

  <h1>Yargıtay Karar Scraper</h1>

  <p>
    <b>Yargıtay kararlarını terminalden, Python'dan veya yapay zekâ istemcinizden arayın.</b>
  </p>

  <p>
    <a href="https://pypi.org/project/yargitay-karar-scraper/"><img src="https://img.shields.io/pypi/v/yargitay-karar-scraper.svg?color=1d4596&logo=pypi&logoColor=white" alt="PyPI sürümü"></a>
    <a href="https://pypi.org/project/yargitay-karar-scraper/"><img src="https://img.shields.io/badge/python-3.10%2B-1d4596.svg?logo=python&logoColor=white" alt="Python 3.10 ve üzeri"></a>
    <a href="https://github.com/AtaCanYmc/yargitay-karar-scraper/actions/workflows/ci.yml"><img src="https://github.com/AtaCanYmc/yargitay-karar-scraper/actions/workflows/ci.yml/badge.svg" alt="CI durumu"></a>
    <a href="https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-Apache%202.0-1d4596.svg" alt="Apache 2.0 lisansı"></a>
  </p>

  <p>
    <a href="https://atacanymc.com.tr/yargitay-karar-scraper/">Web sitesi ve komut oluşturucu</a> |
    <a href="https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/docs/README.md">Dokümantasyon</a> |
    <a href="https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/CHANGELOG.md">Sürüm notları</a>
  </p>
</div>

<div align="center">
  <img src="https://raw.githubusercontent.com/AtaCanYmc/yargitay-karar-scraper/main/assets/images/cli_search_example.png" alt="Terminalde hırsızlık araması: ID, daire, esas ve karar numarası, tarih sütunlarını içeren sonuç tablosu" width="760" />
</div>

`yargitay-karar-scraper`, [Yargıtay Karar Arama](https://karararama.yargitay.gov.tr) portalında arama yapar ve karar metinlerini HTML'den arındırılmış olarak getirir. Aynı istemciyi üç arayüzle sunar:

| Arayüz | Giriş noktası | Kullanım |
| --- | --- | --- |
| Komut satırı | `yargitay-karar-cli` | Sonuçları terminalde tablo olarak görmek |
| MCP sunucusu | `yargitay-karar-mcp` | Claude Desktop, Cursor gibi istemcilerin karar araması |
| Python SDK | `YargitayClient` | Kendi uygulamanızdan asenkron sorgu |

> [!NOTE]
> Bu bağımsız bir açık kaynak projedir. Yargıtay ile resmî bir bağı yoktur ve hukuki danışmanlık sunmaz. Kararları kullanmadan önce resmî portaldan doğrulayın.

**In English:** an unofficial async Python SDK, CLI and MCP server for searching decisions of the Turkish Court of Cassation (Yargıtay). Install with `pip install yargitay-karar-scraper`. The documentation is in Turkish.

## İçindekiler

- [Kurulum](#kurulum)
- [Hızlı başlangıç](#hızlı-başlangıç)
- [MCP sunucusu](#mcp-sunucusu)
- [Python SDK](#python-sdk)
- [Mimari](#mimari)
- [Sınırlar](#sınırlar)
- [Dokümantasyon](#dokümantasyon)
- [Katkı ve güvenlik](#katkı-ve-güvenlik)
- [Lisans](#lisans)

## Kurulum

Python 3.10 veya üzeri gerekir. Komutları yalıtılmış bir ortama kurmak için [uv](https://docs.astral.sh/uv/) kullanın:

```bash
uv tool install yargitay-karar-scraper --with "mcp<2"
```

Projenize kütüphane olarak eklemek için:

```bash
pip install yargitay-karar-scraper "mcp<2"
```

macOS ve Linux'ta Homebrew ile:

```bash
brew install atacanymc/tap/yargitay-karar-scraper
```

> [!IMPORTANT]
> `mcp<2` sınırı MCP sunucusu için gereklidir. Sunucu `mcp` 1.x API'sini kullanır ve 2.x ile `No module named 'mcp.server.fastmcp'` hatası verir. CLI ve SDK bundan etkilenmez.

## Hızlı başlangıç

Kelimeyle arayın:

```bash
yargitay-karar-cli search --kelime "hırsızlık"
```

Daire ve yıla göre daraltın:

```bash
yargitay-karar-cli detailed-search --kelime "dolandırıcılık" --daire "11. Ceza Dairesi" --karar-yil 2021
```

Tablodaki `ID` değeriyle kararın tam metnini okuyun:

```bash
yargitay-karar-cli detail --id 120109100
```

Tüm seçenekler [CLI kılavuzunda](https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/docs/cli_usage.md) yer alır.

<details>
  <summary>Komut yardımını gösteren terminal kaydı</summary>
  <br>
  <img src="https://raw.githubusercontent.com/AtaCanYmc/yargitay-karar-scraper/main/assets/demo.gif" alt="CLI yardım ekranlarını gösteren terminal kaydı" width="100%" />
</details>

<details>
  <summary>Detaylı arama ve karar metni ekran görüntüleri</summary>
  <br>
  <img src="https://raw.githubusercontent.com/AtaCanYmc/yargitay-karar-scraper/main/assets/images/cli_detailed_search_example.png" alt="detailed-search komutunun sonuç tablosu" width="100%" />
  <br>
  <img src="https://raw.githubusercontent.com/AtaCanYmc/yargitay-karar-scraper/main/assets/images/cli_karar_detail_example.png" alt="detail komutunun gösterdiği karar metni" width="100%" />
</details>

## MCP sunucusu

Claude Desktop yapılandırmanıza (`claude_desktop_config.json`) ekleyin. `uvx` paketi ilk çalıştırmada indirir, ayrıca kurulum gerekmez:

```json
{
  "mcpServers": {
    "yargitay": {
      "command": "uvx",
      "args": [
        "--from", "yargitay-karar-scraper",
        "--with", "mcp<2",
        "yargitay-karar-mcp"
      ]
    }
  }
}
```

Sunucu iki araç sunar:

| Araç | İşlev |
| --- | --- |
| `search_cases` | Kelime, daire, tarih, esas ve karar numarasına göre arar |
| `get_case_detail` | `document_id` ile kararın tam metnini getirir |

Örnek istem: *"Yargıtay 4. Hukuk Dairesinin 2022 yılındaki manevi tazminat kararlarından 5 tanesini listele."* Yapılandırma dosyasının konumu ve tüm parametreler [MCP kılavuzunda](https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/docs/mcp_usage.md) yer alır.

## Python SDK

```python
import asyncio

from yargitay_karar_scraper import DetailedSearchCriteria, YargitayClient


async def main():
    client = YargitayClient(timeout=30)
    response = await client.detailed_search(
        DetailedSearchCriteria(
            kelime="dolandırıcılık",
            daire="11. Ceza Dairesi",
            karar_yil="2021",
            page_size=5,
        )
    )

    if response.error:
        raise SystemExit(response.error)

    print(f"Toplam kayıt: {response.total_count}")
    for case in response.results:
        print(case.id, case.daire, case.esas_no, case.karar_no, case.tarih)


asyncio.run(main())
```

İstemci ağ hatalarında istisna fırlatmaz, hatayı `response.error` alanında döndürür. Modeller ve metotlar [Python SDK başvurusunda](https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/docs/python_sdk.md), çalıştırılabilir betikler [examples/](https://github.com/AtaCanYmc/yargitay-karar-scraper/tree/main/examples) dizinindedir.

## Mimari

CLI ve MCP sunucusu aynı `YargitayClient` sınıfını kullanır. İstemci portala `httpx` ile bağlanır, yanıtları Pydantic modellerine dönüştürür ve TLS sertifikasını varsayılan olarak doğrular.

<div align="center">
  <img src="https://raw.githubusercontent.com/AtaCanYmc/yargitay-karar-scraper/main/assets/images/architecture.svg" alt="CLI, MCP sunucusu ve Python kütüphanesinin YargitayClient üzerinden Yargıtay portalına bağlandığını gösteren şema" width="100%" />
</div>

## Sınırlar

- Portal bazı ağlardan gelen isteklere JSON yerine engelleme sayfası döndürür. Belirtiler ve kontroller için [sorun giderme](https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/docs/troubleshooting.md) sayfasına bakın.
- `ozet` alanı kararın özeti değildir. Portalın döndürdüğü `arananKelime` değerini taşır.
- CLI yalnızca tablo ve panel çıktısı üretir. Yapılandırılmış veri için Python SDK'yı kullanın.
- Paket istek hızını sınırlamaz. Toplu sorgularda istekler arasına bekleme koyun.

## Dokümantasyon

| Belge | İçerik |
| --- | --- |
| [CLI kılavuzu](https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/docs/cli_usage.md) | Komutlar, seçenekler, hata davranışı |
| [MCP kılavuzu](https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/docs/mcp_usage.md) | İstemci yapılandırması, araç parametreleri |
| [Python SDK başvurusu](https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/docs/python_sdk.md) | Metotlar, modeller, sayfalama |
| [Sorun giderme](https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/docs/troubleshooting.md) | Sık karşılaşılan hatalar ve çözümleri |

## Katkı ve güvenlik

Geliştirme ortamı, test komutları ve commit kuralları [CONTRIBUTING.md](https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/CONTRIBUTING.md) dosyasındadır. Güvenlik açıklarını herkese açık issue yerine [SECURITY.md](https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/SECURITY.md) dosyasındaki özel kanallardan bildirin.

## Lisans

[Apache-2.0](https://github.com/AtaCanYmc/yargitay-karar-scraper/blob/main/LICENSE)

# MCP kılavuzu

[Dokümantasyon dizini](README.md)

`yargitay-karar-mcp`, [Model Context Protocol](https://modelcontextprotocol.io) destekleyen istemcilere karar arama ve okuma araçları sunar. Sunucu yerel makinenizde çalışır ve istemciyle stdio üzerinden haberleşir.

## Claude Desktop

Yapılandırma dosyasını açın:

- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

[uv](https://docs.astral.sh/uv/) kuruluysa paketi ayrıca kurmanız gerekmez:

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

Paketi Homebrew veya pip ile kurduysanız komutu doğrudan verin. Sanal ortam kullanıyorsanız mutlak yolu yazın, ör. `/Users/kullanici/proje/.venv/bin/yargitay-karar-mcp`.

```json
{
  "mcpServers": {
    "yargitay": {
      "command": "yargitay-karar-mcp",
      "args": []
    }
  }
}
```

Dosyayı kaydettikten sonra Claude Desktop'ı yeniden başlatın.

> [!IMPORTANT]
> pip ile kurarken `pip install yargitay-karar-scraper "mcp<2"` kullanın. Sunucu `mcp` 2.x ile başlamaz.

## Cursor

Aynı `mcpServers` bloğunu projenizdeki `.cursor/mcp.json` veya kullanıcı dizininizdeki `~/.cursor/mcp.json` dosyasına ekleyin.

## Claude Code

```bash
claude mcp add yargitay -- uvx --from yargitay-karar-scraper --with "mcp<2" yargitay-karar-mcp
```

## Araçlar

### search_cases

Ölçütlere uyan kararları listeler. Her kayıt `ID`, `Daire`, `Esas/Karar`, `Tarih` ve `Özet` satırlarını içerir. Parametrelerin hiçbiri zorunlu değildir.

| Parametre | Tip | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `kelime` | `string` | `""` | Aranacak kelime veya kelime öbeği. |
| `daire` | `string` | `""` | Daire adı, ör. `1. Ceza Dairesi`. |
| `baslangic_tarihi` | `string` | `""` | Başlangıç tarihi, `GG.AA.YYYY`. |
| `bitis_tarihi` | `string` | `""` | Bitiş tarihi, `GG.AA.YYYY`. |
| `esas_yil` | `string` | `""` | Esas yılı. |
| `esas_ilk_sira_no` | `string` | `""` | Esas sıra numarası alt sınırı. |
| `esas_son_sira_no` | `string` | `""` | Esas sıra numarası üst sınırı. |
| `karar_yil` | `string` | `""` | Karar yılı. |
| `karar_ilk_sira_no` | `string` | `""` | Karar sıra numarası alt sınırı. |
| `karar_son_sira_no` | `string` | `""` | Karar sıra numarası üst sınırı. |
| `siralama` | `string` | `"3"` | Portalın sıralama kodu. |
| `siralama_direction` | `string` | `"asc"` | `asc` veya `desc`. |
| `page_size` | `integer` | `10` | Sayfa başına kayıt sayısı. |
| `page_number` | `integer` | `1` | Sayfa numarası. |

### get_case_detail

Kararın HTML etiketlerinden arındırılmış tam metnini döndürür.

| Parametre | Tip | Zorunlu | Açıklama |
| --- | --- | --- | --- |
| `document_id` | `string` | Evet | `search_cases` sonucundaki `ID` değeri. |

## Örnek istemler

> Yargıtay 4. Hukuk Dairesinin 2022 yılındaki manevi tazminat kararlarından 5 tanesini listele.

İstemci `search_cases` aracını `daire="4. Hukuk Dairesi"`, `karar_yil="2022"`, `kelime="manevi tazminat"`, `page_size=5` ile çağırır.

> 264811900 ID'li kararın tam metnini getir ve bozma gerekçesini açıkla.

İstemci `get_case_detail` aracını `document_id="264811900"` ile çağırır.

Dil modelleri karar numarası ve gerekçe uydurabilir. Atıf yapmadan önce kararı portaldan doğrulayın.

Sunucu başlamıyorsa [sorun giderme](troubleshooting.md) sayfasına bakın.

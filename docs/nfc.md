# Zelo — NFC e QR Code

O Zelo oferece duas formas de acessar a página de emergência a partir da mochila:

1. **Tag NFC** — aproximar o celular da tag grava na mochila
2. **QR Code** — escanear o código impresso na mochila (plano B)

Ambos apontam para a mesma URL: `https://<dominio>/emergencia.html?id=<uuid>`

---

## 1. Tag NFC

### Como funciona
A tag NFC contém um registro NDEF do tipo **text/uri** com a URL da página de emergência. Quando alguém aproxima o celular, o navegador abre a URL automaticamente.

### Gravação da tag
A gravação é feita com um app externo (ex: **NFC Tools** no Android/iPhone), não pelo navegador:

1. Abrir o NFC Tools → Gravar → Adicionar registro → URL/URI
2. Colar o link gerado no configurador/painel: `.../emergencia.html?id=<uuid>`
3. Aproximar a tag do celular até confirmar o sucesso

### Leitura via navegador (Web NFC API)
O Android com Chrome/Edge suporta a Web NFC API (`NDEFReader`). Exemplo de código para leitura:

```javascript
async function lerNFC() {
  try {
    const ndef = new NDEFReader();
    await ndef.scan();
    ndef.onreading = (event) => {
      const record = event.message.records[0];
      if (record.recordType === 'url') {
        const url = new TextDecoder().decode(record.data);
        location.href = url;
      }
    };
  } catch (e) {
    console.error('NFC não suportado:', e);
  }
}
```

> **Atenção:** a Web NFC API exige HTTPS e interação do usuário. Não é suportada no iOS (Safari) até a versão 17.

### Limitações
| Plataforma | Web NFC | Observação |
|------------|---------|------------|
| Android (Chrome) | ✅ | Funciona nativamente |
| iOS (Safari) | ❌ | Usar QR Code como fallback |
| Desktop | ❌ | NFC só em mobile |

---

## 2. QR Code (plano B)

### Geração
O QR Code é gerado no `painel.html` e no `configurador.html` usando a biblioteca `qrcode` via CDN:

```javascript
import QRCode from 'qrcode';
const dataUrl = await QRCode.toDataURL(url, {
  width: 800,
  margin: 2,
  errorCorrectionLevel: 'M'
});
```

### Uso
- Baixar PNG e imprimir
- Colar na mochila (bolso externo, alça ou pingente)
- Qualquer câmera de celular consegue abrir o link

---

## 3. Recomendação de deploy físico

| Item | Recomendação |
|------|--------------|
| Tag NFC | NTAG213 ou compatível, adesiva |
| Local na mochila | Bolso externo, zíper ou alça (visível e acessível) |
| Proteção | Evitar adesivos metálicos sobre a antena |
| Teste | Ler com o celular de outra pessoa antes de usar |
| QR Code | Imprimir em tamanho mínimo 3×3 cm, boa resolução |
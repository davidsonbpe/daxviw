<img src="./assets/daxviw-icon.png" min-width="150px" max-width="150px" width="150px" align="right" alt="">

# DAXVIW

UM VISUALIZADOR DE SITES LEVE E SEM DISTRAÇÕES PARA ANDROID.

PROJETADO PARA SITES QUE FUNCIONAM MELHOR SEM AS BARRAS DE FERRAMENTAS, MENUS,
ABAS E OUTRAS DISTRAÇÕES DE UM NAVEGADOR. VOCÊ COLA O ENDEREÇO, SALVA ATALHOS
DOS SEUS SITES FAVORITOS E NAVEGA EM TELA CHEIA — SÓ O CONTEÚDO.

----

### Baixar o APK.

| Sistema | Versão | Build | Baixar |
| --- | --- | --- | --- |
| ANDROID | v1.3.1 | Daxviw.apk | [`Download`](https://github.com/davidsonbpe/daxviw/releases/tag/build-v1.3.1) |

----

### O App foi Analizado no VirusTotal.

[`Daxviw.apk`](https://www.virustotal.com/gui/file/645ed871e991da9888bf89fe62a79243db19c70a8da1a2c0be964a667851ab55)

----


## Como instalar o APK

1. Copie o arquivo `Daxviw.apk` para o celular (download, cabo USB, e-mail ou mensagens).
2. Abra o arquivo no celular. O Android pedirá autorização para instalar apps
   de "fontes desconhecidas" — autorize o gerenciador de arquivos que você usou.
3. Toque em **Instalar**. O app aparecerá na tela inicial com o ícone do
   daxviw (o “D” com globo e órbita).

----

> O APK é assinado com uma chave de teste (assinatura "debug"). Serve perfeitamente
> para uso pessoal. Para publicar na Play Store, gere sua própria chave e re-assine
> (veja "Assinatura" [PRO](https://github.com/davserv/daxviw)).

----

## ScreenShot
![screenshot](./assets/daxviw-screenshot.png)

----

## O que o app faz

- **Tela inicial**: campo para digitar/colar o endereço + lista de atalhos salvos.

- **Atalhos**: toque para abrir; toque longo para as opções. Salvo em
  SharedPreferences (sem banco de dados).

- **Atalhos com ícone**: cada atalho da lista mostra o ícone do site — o
  favicon sobre um fundo colorido, ou a inicial do nome quando não há
  favicon. O ícone é salvo em arquivos internos e usado também no atalho
  da tela inicial.

- **Editar atalho**: toque longo no atalho abre as opções **Editar**
  (nome e endereço, com ícone recriado), **Criar atalho na tela inicial**
  e **Remover**.

- **Atalho como app na tela inicial**: cada site pode virar um ícone na tela
  inicial do Android, com nome e ícone personalizados.

  No Android 8+ o sistema pede uma confirmação antes de fixar o atalho;
  no Android 5–7 o launcher cria o atalho direto.

- **Visualizador sem distrações**: WebView em tela cheia, sem barra de
  ferramentas, sem abas, sem menus.
  Apenas uma barra de progresso fina no topo.
- **Puxar para recarregar**: arraste para baixo quando a página estiver no topo
  (implementado à mão, sem bibliotecas).

- **Botão Voltar**: volta uma página do site antes de sair do app.

- **Tema claro/escuro**: segue automaticamente a configuração do sistema.

- **Links externos**: esquemas como `mailto:`, `tel:`, `whatsapp:` etc. são
  abertos nos apps correspondentes do aparelho. Links de download são
  entregues ao navegador padrão.

- **Recebe links de outros apps**: aparece na folha de compartilhamento
  ("Compartilhar" → "daxviw") e abre direto no visualizador.

- **Sobre**: botão na tela inicial mostra a versão do app, o desenvolvedor
  (davidsonbpe) e abre o GitHub (github.com/davidsonbpe).

- **Compatibilidade**: Android 5.0 (API 21) ou superior; tamanho do APK: ~55 KB.

----

<details>
<summary>PARA DESENVOLVEDOR</summary>

## A Estrutura e os projetos PRO.

Esta ativa em https://github.com/davserv/daxviw

</details>

----

### DOAR COM

[![DOAR COM](https://img.shields.io/badge/DOAR%20COM-PagBank-295.svg?logo=pagseguro&style=for-the-badge&logoColor=f5f5f5)](https://pag.ae/7Y3uUnhg8)

--------

### CONECTE-SE COM NÓS:

[<img height="30" src="https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="davidsonbpe | YouTube" />][youtube]
[<img height="30" src="https://img.shields.io/badge/DAV7.STORE-555?style=for-the-badge&logo=cloudways&logoColor=white" alt="DAV7.STORE" />][dav7]
[<img height="30" src="https://img.shields.io/badge/davidsonbpe-666?style=for-the-badge&logo=dash&logoColor=fff" alt="davidsonbpe" />][davidsonbpe]
[<img height="30" src="https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="davidsonbpe | Instagram" />][instagram]
[<img height="30" src="https://img.shields.io/badge/CodePen-003333?style=for-the-badge&logo=c&logoColor=white" alt="davidsonbpe | CodePen" />][CodePen]
[<img height="30" src="https://img.shields.io/badge/Facebook-1877F2?style=for-the-badge&logo=facebook&logoColor=white" alt="davidsonbpe | Facebook" />][facebook]
[<img height="30" src="https://img.shields.io/badge/GitHub-003333?style=for-the-badge&logo=github&logoColor=white" alt="davidsonbpe | GitHub" />][github]
[<img height="30" src="https://img.shields.io/badge/huggingface-6C55C1?style=for-the-badge&logo=huggingface&logoColor=75CB22" alt="Kexel | HuggingFace" />][huggingface]
[<img height="30" src="https://img.shields.io/badge/stackblitz-A89BDA?style=for-the-badge&logo=stackblitz&logoColor=fff" alt="StackBlitz" />][stackblitz]
[<img height="30" src="https://img.shields.io/badge/Pinterest-C2464B?style=for-the-badge&logo=Pinterest&logoColor=white" alt="Pinterest" />][pinterest]
[<img height="30" src="https://img.shields.io/badge/Twitter-222?style=for-the-badge&logo=x&logoColor=white" alt="davidsonbpe | Twitter" />][twitter]
<a href="mailto:dev7.capital366@passinbox.com" alt="Email">
<img height="30" src="https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=Minutemailer&logoColor=white" /></a>

<br />

<a href="https://dav7.pages.dev/" align="right" alt="Visitor count">
<img height="30" src="https://raw.githubusercontent.com/davserv/d-framework/refs/heads/img-iso/count.svg" /></a>

<br />

[dav7]: https://dav7.pages.dev/
[davidsonbpe]: https://davidsonbpe.blogspot.com/
[youtube]: https://www.youtube.com/channel/UCHqvw9v2Fp6o006lUskoigg/
[instagram]: https://www.instagram.com/davidsonbpe/
[facebook]: https://www.facebook.com/decomrradio/
[CodePen]: https://codepen.io/davidsonbpe/
[github]: https://github.com/davidsonbpe/
[huggingface]: https://huggingface.co/kexel
[stackblitz]: https://stackblitz.com/@redek-dp
[pinterest]: https://br.pinterest.com/davidsonbpe/
[twitter]: https://twitter.com/davidsonbpe

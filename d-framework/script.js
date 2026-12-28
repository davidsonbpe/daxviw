
    const DEFAULT_SHORTCUTS = [
      {
        id: `sc-1`,
        name: `Receitas da Casa`,
        url: `receitas.example.com`,
        colorVar: `var(--avatar-orange)`,
        hasFavicon: true,
        pinned: true,
        pageTag: `Culinária sem distrações`,
        pageTitle: `Pão de fermentação natural em 4 etapas`,
        pageBody: `Leia receitas passo a passo na cozinha sem banners flutuantes, abas abertas ou barras de navegador reduzindo a tela.`,
        subTitle: `Tabela de hidratação e tempos`,
        subBody: `Você avançou para uma subpágina interna. Pressione o botão Voltar do Android abaixo para retornar à receita antes de sair do visualizador.`
      },
      {
        id: `sc-2`,
        name: `Diário Técnico`,
        url: `notas.example.com`,
        colorVar: `var(--avatar-blue)`,
        hasFavicon: true,
        pinned: false,
        pageTag: `Leitura focada`,
        pageTitle: `Notas de arquitetura Android minimalista`,
        pageBody: `Quando a página chega ao topo, arrastar para baixo aciona o gesto de puxar para recarregar implementado diretamente na WebView.`,
        subTitle: `Histórico da WebView`,
        subBody: `O botão Voltar do aparelho navega primeiro pelo histórico interno da página aberta antes de voltar para a tela inicial do daxviw.`
      },
      {
        id: `sc-3`,
        name: `Agenda Local`,
        url: `agenda.example.com`,
        colorVar: `var(--avatar-teal)`,
        hasFavicon: false,
        pinned: false,
        pageTag: `Sem favicon detectado`,
        pageTitle: `Atalho com inicial automática`,
        pageBody: `Quando um site não disponibiliza favicon, o daxviw gera e salva internamente um ícone colorido com a letra inicial do nome do atalho.`,
        subTitle: `Links externos e downloads`,
        subBody: `Esquemas como mailto:, tel: e whatsapp: são encaminhados para os aplicativos do seu celular.`
      }
    ];

    const AVATAR_COLORS = [
      `var(--avatar-blue)`,
      `var(--avatar-orange)`,
      `var(--avatar-green)`,
      `var(--avatar-purple)`,
      `var(--avatar-teal)`
    ];

    const appState = {
      shortcuts: DEFAULT_SHORTCUTS.map((s) => ({ ...s })),
      theme: `light`,
      androidMode: `8plus`,
      currentScreen: `home`,
      activeShortcutId: null,
      historyStack: [],
      installSteps: { 1: false, 2: false, 3: false },
      events: [
        { tag: `Sistema`, text: `daxviw inicializado · tema acompanhando a configuração clara do Android.` },
        { tag: `SharedPreferences`, text: `3 atalhos carregados sem banco de dados.` }
      ]
    };

    let longPressTimer = null;
    let longPressTriggered = false;
    let ptrStartY = null;
    let ptrPulling = false;
    let toastTimer = null;

    function addEventLog(tag, text) {
      appState.events.unshift({ tag, text });
      if (appState.events.length > 5) {
        appState.events = appState.events.slice(0, 5);
      }
      renderEventLog();
    }

    function renderEventLog() {
      const container = document.getElementById(`event-log`);
      if (!container) return;
      container.innerHTML = appState.events.map((ev) => `
        <div class="event-item">
          <span class="event-tag">${escapeHtml(ev.tag)}</span>
          <span>${escapeHtml(ev.text)}</span>
        </div>
      `).join(``);
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, `&amp;`)
        .replace(/</g, `&lt;`)
        .replace(/>/g, `&gt;`)
        .replace(/"/g, `&quot;`);
    }

    function showPhoneToast(msg) {
      const toast = document.getElementById(`phone-toast`);
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add(`visible`);
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.remove(`visible`);
      }, 2600);
    }

    async function persistState() {
      if (!window.notebookAppApi || typeof window.notebookAppApi.setAppState !== `function`) return;
      try {
        await window.notebookAppApi.setAppState({
          shortcuts: appState.shortcuts,
          theme: appState.theme,
          androidMode: appState.androidMode,
          installSteps: appState.installSteps
        });
      } catch (_err) {
        // Ignore persistence errors outside sandbox host
      }
    }

    function renderShortcuts() {
      const listEl = document.getElementById(`shortcut-list`);
      const countEl = document.getElementById(`shortcut-count-label`);
      if (!listEl || !countEl) return;

      countEl.textContent = `${appState.shortcuts.length} ${appState.shortcuts.length === 1 ? `salvo` : `salvos`}`;

      if (appState.shortcuts.length === 0) {
        listEl.innerHTML = `
          <div class="dax-url-box" style="text-align: center; padding: 18px;">
            <span class="dax-url-label">Nenhum atalho salvo ainda. Digite um endereço acima e toque em “+ Salvar atalho”.</span>
          </div>
        `;
        return;
      }

      listEl.innerHTML = appState.shortcuts.map((sc) => {
        const initial = (sc.name.trim()[0] || `D`).toUpperCase();
        const iconContent = sc.hasFavicon
          ? `<i data-lucide="globe" width="18" height="18" aria-hidden="true"></i>`
          : escapeHtml(initial);
        return `
          <div class="dax-shortcut-item">
            <button
              type="button"
              class="dax-shortcut-main"
              onpointerdown="startLongPress('${escapeHtml(sc.id)}')"
              onpointerup="cancelLongPress()"
              onpointerleave="cancelLongPress()"
              onclick="handleShortcutTap('${escapeHtml(sc.id)}')"
            >
              <span class="dax-shortcut-avatar" style="background: ${sc.colorVar};">${iconContent}</span>
              <span class="dax-shortcut-text">
                <span class="dax-shortcut-name" style="display:block;">${escapeHtml(sc.name)}</span>
                <span class="dax-shortcut-url" style="display:block;">${escapeHtml(sc.url)}</span>
              </span>
            </button>
            <button
              type="button"
              class="dax-more-btn"
              aria-label="Opções de ${escapeHtml(sc.name)}"
              onclick="openShortcutOptions('${escapeHtml(sc.id)}')"
            >
              <i data-lucide="more-vertical" width="18" height="18" aria-hidden="true"></i>
            </button>
          </div>
        `;
      }).join(``);

      refreshIcons();
    }

    function renderLauncher() {
      const grid = document.getElementById(`launcher-grid`);
      if (!grid) return;

      const pinned = appState.shortcuts.filter((sc) => sc.pinned);
      const daxItem = `
        <button type="button" class="launcher-app" onclick="switchPhoneScreen('home')">
          <span class="launcher-app-icon" style="background: var(--primary);">D</span>
          <span class="launcher-app-label">daxviw</span>
        </button>
      `;

      const pinnedItems = pinned.map((sc) => {
        const initial = (sc.name.trim()[0] || `S`).toUpperCase();
        const badge = sc.hasFavicon
          ? `<i data-lucide="globe" width="22" height="22" aria-hidden="true"></i>`
          : escapeHtml(initial);
        return `
          <button type="button" class="launcher-app" onclick="openShortcutInWebView('${escapeHtml(sc.id)}', true)">
            <span class="launcher-app-icon" style="background: ${sc.colorVar};">${badge}</span>
            <span class="launcher-app-label">${escapeHtml(sc.name)}</span>
          </button>
        `;
      }).join(``);

      grid.innerHTML = daxItem + pinnedItems;
      refreshIcons();
    }

    function switchPhoneScreen(screenName) {
      appState.currentScreen = screenName;
      const home = document.getElementById(`screen-home`);
      const wv = document.getElementById(`screen-webview`);
      const launcher = document.getElementById(`screen-launcher`);
      if (!home || !wv || !launcher) return;

      home.style.display = screenName === `home` ? `flex` : `none`;
      wv.style.display = screenName === `webview` ? `flex` : `none`;
      launcher.style.display = screenName === `launcher` ? `flex` : `none`;

      if (screenName === `launcher`) {
        renderLauncher();
      }
    }

    function startLongPress(id) {
      longPressTriggered = false;
      if (longPressTimer) clearTimeout(longPressTimer);
      longPressTimer = setTimeout(() => {
        longPressTriggered = true;
        openShortcutOptions(id);
      }, 450);
    }

    function cancelLongPress() {
      if (longPressTimer) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
    }

    function handleShortcutTap(id) {
      if (longPressTriggered) {
        longPressTriggered = false;
        return;
      }
      openShortcutInWebView(id, false);
    }

    function runProgressBar() {
      const bar = document.getElementById(`webview-progress`);
      if (!bar) return;
      bar.classList.add(`loading`);
      bar.style.width = `25%`;
      setTimeout(() => {
        bar.style.width = `72%`;
      }, 140);
      setTimeout(() => {
        bar.style.width = `100%`;
      }, 320);
      setTimeout(() => {
        bar.classList.remove(`loading`);
        bar.style.width = `0%`;
      }, 560);
    }

    function openShortcutInWebView(id, fromLauncher) {
      const sc = appState.shortcuts.find((item) => item.id === id);
      if (!sc) return;

      appState.activeShortcutId = sc.id;
      appState.historyStack = [
        {
          domain: sc.url,
          tag: sc.pageTag || `Visualizador tela cheia`,
          title: sc.pageTitle || sc.name,
          body: sc.pageBody || `Conteúdo de ${sc.url} exibido em WebView sem barras de ferramentas, abas ou menus.`,
          isSubpage: false,
          shortcutRef: sc
        }
      ];

      renderWebViewPage();
      switchPhoneScreen(`webview`);
      runProgressBar();

      addEventLog(
        fromLauncher ? `Atalho da tela inicial` : `WebView tela cheia`,
        `Abrindo “${sc.name}” (${sc.url}) apenas com barra de progresso fina no topo.`
      );
    }

    function openCustomUrlInWebView(rawUrl, sourceTag) {
      const clean = (rawUrl || ``).trim().replace(/^https?:\/\//i, ``) || `site.example.com`;
      const existing = appState.shortcuts.find((s) => s.url.toLowerCase() === clean.toLowerCase());
      if (existing) {
        openShortcutInWebView(existing.id, false);
        return;
      }

      appState.activeShortcutId = null;
      appState.historyStack = [
        {
          domain: clean,
          tag: sourceTag || `Endereço aberto direto`,
          title: `Visualização em tela cheia: ${clean}`,
          body: `Esta página está sendo exibida sem barra de endereço ou abas. Arraste para baixo no topo para recarregar ou teste os links de ação abaixo.`,
          isSubpage: false,
          shortcutRef: null
        }
      ];

      renderWebViewPage();
      switchPhoneScreen(`webview`);
      runProgressBar();
      addEventLog(sourceTag || `WebView`, `Carregando ${clean} em tela cheia sem distrações.`);
    }

    function renderWebViewPage() {
      const current = appState.historyStack[appState.historyStack.length - 1];
      if (!current) return;

      const tagEl = document.getElementById(`wv-domain-tag`);
      const titleEl = document.getElementById(`wv-page-title`);
      const bodyEl = document.getElementById(`wv-page-body`);
      const actionsEl = document.getElementById(`wv-actions`);
      const scrollEl = document.getElementById(`webview-scroll`);
      if (!tagEl || !titleEl || !bodyEl || !actionsEl || !scrollEl) return;

      tagEl.textContent = `${current.domain} · ${current.tag}`;
      titleEl.textContent = current.title;
      bodyEl.textContent = current.body;
      scrollEl.scrollTop = 0;

      if (!current.isSubpage) {
        actionsEl.innerHTML = `
          <button type="button" class="web-sim-link" onclick="navigateToSubpage()">
            <span>Abrir página interna (testar botão Voltar)</span>
            <span class="scheme">/detalhes</span>
          </button>
          <button type="button" class="web-sim-link" onclick="triggerExternalScheme('mailto:', 'App de e-mail do aparelho')">
            <span>Enviar e-mail</span>
            <span class="scheme">mailto:</span>
          </button>
          <button type="button" class="web-sim-link" onclick="triggerExternalScheme('tel:', 'Discador do aparelho')">
            <span>Ligar agora</span>
            <span class="scheme">tel:</span>
          </button>
          <button type="button" class="web-sim-link" onclick="triggerExternalScheme('whatsapp:', 'WhatsApp instalado')">
            <span>Abrir conversa</span>
            <span class="scheme">whatsapp:</span>
          </button>
          <button type="button" class="web-sim-link" onclick="triggerExternalScheme('download', 'Navegador padrão do Android')">
            <span>Baixar arquivo .pdf</span>
            <span class="scheme">download</span>
          </button>
        `;
      } else {
        actionsEl.innerHTML = `
          <button type="button" class="web-sim-link" onclick="pressAndroidBack()">
            <span>Voltar para a página anterior do site</span>
            <span class="scheme">history.back()</span>
          </button>
        `;
      }
    }

    function navigateToSubpage() {
      const base = appState.historyStack[0];
      if (!base) return;
      const sc = base.shortcutRef;
      appState.historyStack.push({
        domain: base.domain,
        tag: `Subpágina (profundidade 2)`,
        title: sc ? sc.subTitle : `Detalhes de ${base.domain}`,
        body: sc ? sc.subBody : `Pressione o botão Voltar do Android para retornar à página inicial deste site antes de sair do visualizador.`,
        isSubpage: true,
        shortcutRef: sc
      });
      renderWebViewPage();
      runProgressBar();
      addEventLog(`Navegação interna`, `Histórico da WebView agora tem ${appState.historyStack.length} páginas.`);
    }

    function triggerExternalScheme(scheme, targetApp) {
      if (scheme === `download`) {
        showPhoneToast(`Download entregue ao ${targetApp}`);
        addEventLog(`Download`, `Link de arquivo entregue ao navegador padrão do sistema.`);
      } else {
        showPhoneToast(`Esquema ${scheme} aberto no ${targetApp}`);
        addEventLog(`Intent externo`, `Esquema ${scheme} redirecionado para o ${targetApp}.`);
      }
    }

    function pressAndroidBack() {
      const overlay = document.getElementById(`phone-overlay`);
      if (overlay && overlay.classList.contains(`open`)) {
        closeOverlay();
        return;
      }

      if (appState.currentScreen === `webview`) {
        if (appState.historyStack.length > 1) {
          appState.historyStack.pop();
          renderWebViewPage();
          addEventLog(`Botão Voltar`, `WebView voltou uma página no histórico do site antes de sair.`);
          showPhoneToast(`Voltou uma página do site`);
        } else {
          switchPhoneScreen(`home`);
          addEventLog(`Botão Voltar`, `Histórico no início; retornou à tela inicial do daxviw.`);
        }
        return;
      }

      if (appState.currentScreen === `home`) {
        switchPhoneScreen(`launcher`);
        addEventLog(`Botão Voltar`, `Saiu do aplicativo para a tela inicial do Android.`);
      }
    }

    function goToLauncher() {
      closeOverlay();
      switchPhoneScreen(`launcher`);
      addEventLog(`Android`, `Exibindo ícones fixados na tela inicial do aparelho.`);
    }

    function triggerPullToRefresh() {
      if (appState.currentScreen !== `webview`) {
        showPhoneToast(`Abra um site para usar puxar para recarregar`);
        return;
      }
      const banner = document.getElementById(`ptr-banner`);
      const text = document.getElementById(`ptr-text`);
      if (banner && text) {
        text.textContent = `Recarregando página…`;
        banner.classList.add(`visible`);
        runProgressBar();
        setTimeout(() => {
          banner.classList.remove(`visible`);
          showPhoneToast(`Página recarregada`);
        }, 620);
      }
      addEventLog(`Puxar para recarregar`, `Recarregamento manual no topo da WebView (sem bibliotecas externas).`);
    }

    function handleAddressSubmit(ev) {
      ev.preventDefault();
      const input = document.getElementById(`sim-url-input`);
      if (!input) return;
      openCustomUrlInWebView(input.value, `Digitado na tela inicial`);
    }

    function saveCurrentUrlAsShortcut() {
      const input = document.getElementById(`sim-url-input`);
      if (!input) return;
      const cleanUrl = input.value.trim().replace(/^https?:\/\//i, ``);
      if (!cleanUrl) {
        showPhoneToast(`Digite um endereço antes de salvar`);
        return;
      }

      const hostPart = cleanUrl.split(`/`)[0].split(`.`)[0] || `Site`;
      const niceName = hostPart.charAt(0).toUpperCase() + hostPart.slice(1);
      const colorVar = AVATAR_COLORS[appState.shortcuts.length % AVATAR_COLORS.length];
      const hasFavicon = appState.shortcuts.length % 2 === 0;

      const newShortcut = {
        id: `sc-${Date.now()}`,
        name: niceName,
        url: cleanUrl,
        colorVar,
        hasFavicon,
        pinned: false,
        pageTag: `Atalho salvo`,
        pageTitle: `${niceName} em tela cheia`,
        pageBody: `Este atalho foi salvo em SharedPreferences com ícone gravado em arquivos internos do aparelho.`,
        subTitle: `Navegação em ${niceName}`,
        subBody: `Use o botão Voltar abaixo para retornar à página principal deste atalho.`
      };

      appState.shortcuts.unshift(newShortcut);
      renderShortcuts();
      persistState();
      showPhoneToast(`Atalho “${niceName}” salvo`);
      addEventLog(
        `SharedPreferences`,
        `Atalho “${niceName}” salvo (${hasFavicon ? `favicon colorido` : `inicial “${niceName[0]}”`} gravado em arquivos internos).`
      );
    }

    function openOverlay(htmlContent) {
      const overlay = document.getElementById(`phone-overlay`);
      const sheet = document.getElementById(`phone-sheet`);
      if (!overlay || !sheet) return;
      sheet.innerHTML = htmlContent;
      overlay.classList.add(`open`);
      refreshIcons();
    }

    function closeOverlay() {
      const overlay = document.getElementById(`phone-overlay`);
      if (overlay) overlay.classList.remove(`open`);
    }

    function closeOverlayOnBackdrop(ev) {
      if (ev.target && ev.target.id === `phone-overlay`) {
        closeOverlay();
      }
    }

    function openShortcutOptions(id) {
      const sc = appState.shortcuts.find((item) => item.id === id);
      if (!sc) return;

      openOverlay(`
        <h4>${escapeHtml(sc.name)}</h4>
        <p>${escapeHtml(sc.url)}</p>
        <button type="button" class="sheet-option" onclick="openEditShortcutSheet('${escapeHtml(sc.id)}')">
          <i data-lucide="pencil" width="16" height="16" aria-hidden="true"></i>
          <span>Editar</span>
        </button>
        <button type="button" class="sheet-option" onclick="pinShortcutToHome('${escapeHtml(sc.id)}')">
          <i data-lucide="plus-square" width="16" height="16" aria-hidden="true"></i>
          <span>Criar atalho na tela inicial</span>
        </button>
        <button type="button" class="sheet-option danger" onclick="removeShortcut('${escapeHtml(sc.id)}')">
          <i data-lucide="trash-2" width="16" height="16" aria-hidden="true"></i>
          <span>Remover</span>
        </button>
        <div class="sheet-actions">
          <button type="button" class="dax-mini-pill" onclick="closeOverlay()">Cancelar</button>
        </div>
      `);
    }

    function openEditShortcutSheet(id) {
      const sc = appState.shortcuts.find((item) => item.id === id);
      if (!sc) return;

      openOverlay(`
        <h4>Editar atalho</h4>
        <div class="sheet-field">
          <label for="edit-sc-name">Nome</label>
          <input id="edit-sc-name" class="dax-input" type="text" value="${escapeHtml(sc.name)}">
        </div>
        <div class="sheet-field">
          <label for="edit-sc-url">Endereço</label>
          <input id="edit-sc-url" class="dax-input" type="text" value="${escapeHtml(sc.url)}">
        </div>
        <div class="sheet-actions">
          <button type="button" class="dax-mini-pill" onclick="closeOverlay()">Cancelar</button>
          <button type="button" class="dax-go-btn" onclick="saveEditedShortcut('${escapeHtml(sc.id)}')">Salvar</button>
        </div>
      `);
    }

    function saveEditedShortcut(id) {
      const nameInput = document.getElementById(`edit-sc-name`);
      const urlInput = document.getElementById(`edit-sc-url`);
      const sc = appState.shortcuts.find((item) => item.id === id);
      if (!nameInput || !urlInput || !sc) return;

      const nextName = nameInput.value.trim();
      const nextUrl = urlInput.value.trim().replace(/^https?:\/\//i, ``);
      if (!nextName || !nextUrl) {
        showPhoneToast(`Preencha nome e endereço`);
        return;
      }

      sc.name = nextName;
      sc.url = nextUrl;
      sc.colorVar = AVATAR_COLORS[(AVATAR_COLORS.indexOf(sc.colorVar) + 1) % AVATAR_COLORS.length];
      closeOverlay();
      renderShortcuts();
      persistState();
      showPhoneToast(`Atalho atualizado e ícone recriado`);
      addEventLog(`Editar atalho`, `“${nextName}” atualizado em SharedPreferences com ícone recriado em arquivos internos.`);
    }

    function pinShortcutToHome(id) {
      const sc = appState.shortcuts.find((item) => item.id === id);
      if (!sc) return;

      if (appState.androidMode === `8plus`) {
        openOverlay(`
          <h4>Adicionar à tela inicial?</h4>
          <p>O Android 8+ solicita confirmação antes de fixar o ícone personalizado “${escapeHtml(sc.name)}” no launcher.</p>
          <div class="sheet-actions">
            <button type="button" class="dax-mini-pill" onclick="closeOverlay()">Cancelar</button>
            <button type="button" class="dax-go-btn" onclick="confirmPinShortcut('${escapeHtml(sc.id)}')">Adicionar</button>
          </div>
        `);
      } else {
        confirmPinShortcut(id, true);
      }
    }

    function confirmPinShortcut(id, directFromLegacy) {
      const sc = appState.shortcuts.find((item) => item.id === id);
      if (!sc) return;
      sc.pinned = true;
      closeOverlay();
      persistState();
      showPhoneToast(`Atalho “${sc.name}” fixado na tela inicial`);
      addEventLog(
        directFromLegacy ? `Android 5–7` : `Android 8+`,
        directFromLegacy
          ? `Launcher criou o atalho “${sc.name}” diretamente com nome e ícone personalizados.`
          : `Usuário confirmou a fixação de “${sc.name}” na tela inicial do Android.`
      );
    }

    function removeShortcut(id) {
      const idx = appState.shortcuts.findIndex((item) => item.id === id);
      if (idx === -1) return;
      const removed = appState.shortcuts[idx];
      appState.shortcuts.splice(idx, 1);
      closeOverlay();
      renderShortcuts();
      persistState();
      showPhoneToast(`Atalho “${removed.name}” removido`);
      addEventLog(`SharedPreferences`, `Atalho “${removed.name}” removido da lista.`);
    }

    function openAboutSheet() {
      openOverlay(`
        <h4>Sobre o daxviw</h4>
        <p><strong>Versão:</strong> 1.3.1 (Daxviw.apk · ~55 KB)</p>
        <p><strong>Desenvolvedor:</strong> davidsonbpe (Davidson Bpe)</p>
        <p><strong>Repositório:</strong> github.com/davidsonbpe/daxviw</p>
        <p>Visualizador de sites leve e sem distrações para Android 5.0+.</p>
        <div class="sheet-actions">
          <button type="button" class="dax-go-btn" onclick="closeOverlay()">Fechar</button>
        </div>
      `);
      addEventLog(`Sobre`, `Exibida janela com versão (1.3.1), autor (davidsonbpe) e destino GitHub.`);
    }

    function simulateShareIntent() {
      openOverlay(`
        <h4>Compartilhar link com</h4>
        <p>Outro aplicativo enviou <span class="mono">artigo.example.com/leitura</span> para a folha de compartilhamento do Android.</p>
        <button type="button" class="sheet-option" onclick="acceptShareIntent()">
          <span class="dax-shortcut-avatar" style="width:28px;height:28px;border-radius:8px;background:var(--primary);font-size:0.85rem;">D</span>
          <span><strong>daxviw</strong> · Abrir direto no visualizador</span>
        </button>
        <div class="sheet-actions">
          <button type="button" class="dax-mini-pill" onclick="closeOverlay()">Cancelar</button>
        </div>
      `);
    }

    function acceptShareIntent() {
      closeOverlay();
      openCustomUrlInWebView(`artigo.example.com/leitura`, `Recebido via “Compartilhar”`);
    }

    function setPhoneTheme(mode) {
      appState.theme = mode === `dark` ? `dark` : `light`;
      const screen = document.getElementById(`phone-screen`);
      const lightBtn = document.getElementById(`btn-theme-light`);
      const darkBtn = document.getElementById(`btn-theme-dark`);
      if (screen) {
        screen.classList.toggle(`theme-dark`, appState.theme === `dark`);
      }
      if (lightBtn && darkBtn) {
        lightBtn.classList.toggle(`active`, appState.theme === `light`);
        darkBtn.classList.toggle(`active`, appState.theme === `dark`);
      }
      persistState();
      addEventLog(
        `Tema automático`,
        `Configuração do aparelho alterada para ${appState.theme === `dark` ? `escuro` : `claro`}; daxviw acompanhou automaticamente.`
      );
    }

    function setAndroidMode(mode) {
      appState.androidMode = mode === `5to7` ? `5to7` : `8plus`;
      const b8 = document.getElementById(`btn-android-8`);
      const b5 = document.getElementById(`btn-android-5`);
      if (b8 && b5) {
        b8.classList.toggle(`active`, appState.androidMode === `8plus`);
        b5.classList.toggle(`active`, appState.androidMode === `5to7`);
      }
      persistState();
      addEventLog(
        `Modo launcher`,
        appState.androidMode === `8plus`
          ? `Android 8+: fixar atalho solicitará diálogo de confirmação.`
          : `Android 5–7: fixar atalho criará o ícone diretamente no launcher.`
      );
    }

    function resetSimulatorData(btn) {
      if (btn && btn.dataset.armed !== `true`) {
        btn.dataset.armed = `true`;
        btn.textContent = `Confirmar restauração`;
        setTimeout(() => {
          if (btn.dataset.armed === `true`) {
            btn.dataset.armed = `false`;
            btn.textContent = `Restaurar atalhos padrão`;
          }
        }, 3500);
        return;
      }
      if (btn) {
        btn.dataset.armed = `false`;
        btn.textContent = `Restaurar atalhos padrão`;
      }
      appState.shortcuts = DEFAULT_SHORTCUTS.map((s) => ({ ...s }));
      closeOverlay();
      switchPhoneScreen(`home`);
      renderShortcuts();
      persistState();
      showPhoneToast(`Atalhos padrão restaurados`);
      addEventLog(`SharedPreferences`, `Lista padrão de atalhos restaurada.`);
    }

    function toggleInstallStep(stepNum) {
      appState.installSteps[stepNum] = !appState.installSteps[stepNum];
      renderInstallSteps();
      persistState();
    }

    function renderInstallSteps() {
      [1, 2, 3].forEach((num) => {
        const btn = document.getElementById(`step-btn-${num}`);
        if (!btn) return;
        const done = Boolean(appState.installSteps[num]);
        btn.classList.toggle(`done`, done);
        const span = btn.querySelector(`span`);
        if (span) {
          span.textContent = done ? `Passo ${num} concluído` : `Marcar passo ${num}`;
        }
      });
    }

    function copySha256() {
      const hashEl = document.getElementById(`sha256-value`);
      const statusEl = document.getElementById(`copy-status`);
      if (!hashEl || !statusEl) return;
      const hashText = hashEl.textContent.trim();

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hashText).then(() => {
          statusEl.textContent = `Hash SHA-256 copiado`;
        }).catch(() => {
          statusEl.textContent = `Selecione o hash acima para copiar`;
        });
      } else {
        statusEl.textContent = `Selecione o hash acima para copiar`;
      }
    }

    function setupPullToRefreshGesture() {
      const scrollEl = document.getElementById(`webview-scroll`);
      const banner = document.getElementById(`ptr-banner`);
      const text = document.getElementById(`ptr-text`);
      if (!scrollEl || !banner || !text) return;

      scrollEl.addEventListener(`pointerdown`, (ev) => {
        if (scrollEl.scrollTop <= 0) {
          ptrStartY = ev.clientY;
          ptrPulling = false;
        }
      });

      scrollEl.addEventListener(`pointermove`, (ev) => {
        if (ptrStartY === null) return;
        const delta = ev.clientY - ptrStartY;
        if (delta > 28 && scrollEl.scrollTop <= 0) {
          ptrPulling = true;
          banner.classList.add(`visible`);
          text.textContent = delta > 54 ? `Solte para recarregar` : `Puxe para recarregar`;
        }
      });

      function endPull() {
        if (ptrPulling) {
          triggerPullToRefresh();
        }
        ptrStartY = null;
        ptrPulling = false;
      }

      scrollEl.addEventListener(`pointerup`, endPull);
      scrollEl.addEventListener(`pointercancel`, endPull);
    }

    function setupScrollReveal() {
      const items = document.querySelectorAll(`.reveal`);
      if (!(`IntersectionObserver` in window)) {
        items.forEach((el) => el.classList.add(`in-view`));
        return;
      }
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(`in-view`);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });

      items.forEach((el) => observer.observe(el));
    }

    function refreshIcons() {
      if (window.lucide && typeof window.lucide.createIcons === `function`) {
        window.lucide.createIcons();
      }
    }

    async function initApp() {
      if (window.notebookAppApi && typeof window.notebookAppApi.getAppState === `function`) {
        try {
          const saved = await window.notebookAppApi.getAppState();
          if (saved && typeof saved === `object`) {
            if (Array.isArray(saved.shortcuts)) {
              appState.shortcuts = saved.shortcuts;
            }
            if (saved.theme === `dark` || saved.theme === `light`) {
              appState.theme = saved.theme;
            }
            if (saved.androidMode === `5to7` || saved.androidMode === `8plus`) {
              appState.androidMode = saved.androidMode;
            }
            if (saved.installSteps && typeof saved.installSteps === `object`) {
              appState.installSteps = saved.installSteps;
            }
          }
        } catch (_err) {
          // Proceed with defaults if getAppState is unavailable
        }
      }

      setPhoneTheme(appState.theme);
      setAndroidMode(appState.androidMode);
      renderShortcuts();
      renderInstallSteps();
      renderEventLog();
      setupPullToRefreshGesture();
      setupScrollReveal();
      refreshIcons();

      if (window.notebookAppApi && typeof window.notebookAppApi.notifyAppReady === `function`) {
        window.notebookAppApi.notifyAppReady();
      }
    }

    document.addEventListener(`DOMContentLoaded`, initApp);
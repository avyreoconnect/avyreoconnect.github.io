(() => {
  'use strict';
  const form = document.getElementById('beta-form');
  if (!form) return;
  const btn = document.getElementById('beta-submit');
  const feedback = document.getElementById('beta-feedback');
  const mode = document.getElementById('beta-mode');
  const config = window.AVYREO_BETA_CONFIG || {};
  const demo = location.protocol === 'file:' || (['localhost','127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('preview') === '1');
  const enabled = config.registrationEnabled === true;
  const endpoint = 'https://iacyarwauycpkposczrt.supabase.co/rest/v1/rpc/avyreo_register_beta_interest';
  const publicKey = 'sb_publishable_FdTHU-snnMjrabq7ErGloQ_jhfFa2b7';
  const validInstaller = (raw) => {
    try {
      const u = new URL(raw);
      return u.protocol === 'https:' && u.hostname === 'github.com' && !u.port && !u.username && !u.password && !u.search && !u.hash && /^\/avyreoconnect\/avyreoconnect\.github\.io\/releases\/download\/[A-Za-z0-9._-]+\/Avyreo(?:%20|-|\.)Connect_0\.10\.2_x64-setup\.exe$/.test(u.pathname) ? u.href : null;
    } catch { return null; }
  };
  const installer = validInstaller(config.installerUrl);
  const message = (kind, text) => { feedback.dataset.kind = kind; feedback.textContent = text; feedback.hidden = false; };
  const confirm = (name) => {
    document.getElementById('beta-entry').hidden = true;
    document.getElementById('beta-confirmation').hidden = false;
    document.getElementById('beta-confirm-label').textContent = demo ? 'SIMULAÇÃO LOCAL' : 'CADASTRO RECEBIDO';
    const title = document.getElementById('beta-confirm-title');
    title.textContent = `Bem-vindo(a), ${name.split(/\s+/)[0]}!`;
    document.getElementById('beta-confirm-text').textContent = demo ? 'Esta é uma demonstração. Nenhum dado foi enviado ou armazenado.' : 'Recebemos seu cadastro. Obrigado por fazer parte dessa etapa do Avyreo Connect.';
    const link = document.getElementById('beta-download-link');
    if (installer && !demo) { link.href = installer; link.hidden = false; }
    document.getElementById('beta-download-status').textContent = demo ? 'Download desativado nesta demonstração.' : installer ? 'Baixe somente pelo link oficial. Esta é uma versão experimental.' : 'O instalador ainda não foi liberado. Volte em breve ou acompanhe as informações do beta.';
    form.reset(); title.focus();
  };
  btn.disabled = !demo && !enabled;
  if (demo || !enabled) { mode.hidden = false; mode.textContent = demo ? 'Demonstração local: use dados fictícios. Nada será enviado.' : 'Inscrições temporariamente indisponíveis. Acompanhe a abertura do programa.'; }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (btn.disabled || !form.reportValidity()) return;
    const fields = new FormData(form);
    if (fields.get('website')) { message('error','Não foi possível enviar. Atualize a página e tente novamente.'); return; }
    const name = String(fields.get('name') || '').trim();
    if (name.length < 2) { message('error','Informe um nome válido.'); return; }
    if (demo) { confirm(name); return; }
    if (!enabled) return;
    btn.disabled = true; form.setAttribute('aria-busy','true'); btn.textContent = 'Enviando…'; feedback.hidden = true;
    try {
      const response = await fetch(endpoint, {method:'POST',headers:{apikey:publicKey,'Content-Type':'application/json'},body:JSON.stringify({p_name:name,p_email:String(fields.get('email')).trim(),p_purpose:fields.get('purpose'),p_consent:fields.get('consent')==='on',p_notice:'beta-interest-v1.4'}),signal:AbortSignal.timeout(12000),redirect:'error',credentials:'omit',cache:'no-store'});
      if (!response.ok || (await response.json())?.accepted !== true) throw new Error('request');
      confirm(name);
    } catch { message('error','Não foi possível confirmar seu cadastro agora. Tente novamente mais tarde. Seus dados continuam no formulário.'); }
    finally { btn.disabled = false; form.removeAttribute('aria-busy'); btn.textContent = 'Quero participar do Beta →'; }
  });
})();

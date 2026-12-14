(() => {
  'use strict';
  const gate = document.getElementById('gate');
  const library = document.getElementById('library');
  const form = document.getElementById('unlock-form');
  const password = document.getElementById('password');
  const feedback = document.getElementById('feedback');
  const list = document.getElementById('resume-list');
  const frame = document.getElementById('resume-frame');
  const download = document.getElementById('download');
  const submit = form.querySelector('button');
  const decode = value => Uint8Array.from(atob(value), char => char.charCodeAt(0));
  let pdfUrl = null;
  let busy = false;

  function clearPreview() {
    frame.removeAttribute('srcdoc');
    frame.src = 'about:blank';
    download.removeAttribute('href');
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    pdfUrl = null;
  }
  function showResume(resume, button) {
    clearPreview();
    for (const choice of list.children) choice.setAttribute('aria-pressed', String(choice === button));
    document.getElementById('preview-title').textContent = resume.title;
    pdfUrl = URL.createObjectURL(new Blob([decode(resume.pdf)], {type: 'application/pdf'}));
    download.href = pdfUrl;
    download.download = '王彦-' + resume.title + '.pdf';
    frame.srcdoc = resume.html;
  }
  function lock() {
    clearPreview();
    list.replaceChildren();
    document.getElementById('preview-title').textContent = '';
    library.hidden = true;
    gate.hidden = false;
    password.value = '';
    feedback.textContent = '';
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    if (!window.crypto?.subtle) {
      feedback.textContent = '请使用 HTTPS 或本地预览地址访问此栏目。';
      return;
    }
    busy = true;
    submit.disabled = true;
    feedback.textContent = '正在解锁…';
    try {
      const response = await fetch('./vault.json', {cache: 'no-store'});
      if (!response.ok) throw new Error('load');
      const vault = await response.json();
      const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.value), 'PBKDF2', false, ['deriveKey']);
      password.value = '';
      const key = await crypto.subtle.deriveKey(
        {name: 'PBKDF2', salt: decode(vault.salt), iterations: vault.iterations, hash: 'SHA-256'},
        material, {name: 'AES-GCM', length: 256}, false, ['decrypt']
      );
      const plain = await crypto.subtle.decrypt({name: 'AES-GCM', iv: decode(vault.iv)}, key, decode(vault.data));
      const {resumes} = JSON.parse(new TextDecoder().decode(plain));
      for (const resume of resumes) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'resume-choice';
        const title = document.createElement('strong');
        title.textContent = resume.title;
        const target = document.createElement('span');
        target.textContent = resume.target;
        button.append(title, target);
        button.addEventListener('click', () => showResume(resume, button));
        list.append(button);
      }
      gate.hidden = true;
      library.hidden = false;
      feedback.textContent = '';
      showResume(resumes[0], list.firstElementChild);
      document.getElementById('preview-title').focus();
    } catch (error) {
      lock();
      feedback.textContent = error.name === 'OperationError' ? '密码不正确，请重新输入。' : '解锁失败，请检查网络后重试。';
      password.focus();
    } finally {
      busy = false;
      submit.disabled = false;
    }
  });
  document.getElementById('lock').addEventListener('click', () => { lock(); password.focus(); });
  document.getElementById('print').addEventListener('click', () => frame.contentWindow.print());
  window.addEventListener('pagehide', lock);
})();

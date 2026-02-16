document.getElementById('year').textContent = new Date().getFullYear();

  // ===== LOGIN → SEND OTP =====
  const loginBtn = document.getElementById('loginBtn');
  const loginMsg = document.getElementById('loginMessage');

  loginBtn.addEventListener('click', async () => {
    const email = document.getElementById('adminEmail').value.trim();
    const pass  = document.getElementById('adminPassword').value.trim();
    if (!email || !pass){
      loginMsg.innerHTML = '<div class="alert alert-danger mb-0">Enter email and password.</div>';
      return;
    }
    // (Optional) store email if you want it later
    sessionStorage.setItem('adminEmail', email);

    loginBtn.disabled = true; loginBtn.textContent = 'Sending...';
    try{
      // Your backend/login.php checks password & sends OTP mail
      const res  = await fetch('backend/login.php', {
        method:'POST',
        headers:{'Content-Type':'application/x-www-form-urlencoded'},
        body:new URLSearchParams({password: pass})
      });
      const data = await res.json();
      if(data.status === 'ok'){
        document.getElementById('loginBox').style.display = 'none';
        document.getElementById('otpBox').style.display   = 'block';
        document.getElementById('otpEmailText').textContent = data.email || email;
        startResendTimer(); AI_OTP.focusFirst();
      }else{
        loginMsg.innerHTML = `<div class="alert alert-danger mb-0">${data.message || 'Login failed'}</div>`;
      }
    }catch{
      loginMsg.innerHTML = '<div class="alert alert-danger mb-0">Server error.</div>';
    }finally{
      loginBtn.disabled = false; loginBtn.textContent = 'Send OTP';
    }
  });

  // ===== OTP helpers (copy-paste solution) =====
  const otpBox   = document.getElementById('otpBox');
  const otpGrid  = document.getElementById('otpGrid');
  const otpInputs= Array.from(otpGrid.querySelectorAll('.otp-code'));
  const otpFull  = document.getElementById('otpFull');
  const verifyBtn= document.getElementById('verifyBtn');
  const otpMsg   = document.getElementById('otpMessage');

  function fillFromString(val){
    const s = String(val).replace(/\D/g,'').slice(0,6);
    otpInputs.forEach((el,i)=> el.value = s[i] || '');
    otpInputs[Math.min(s.length,5)].focus();
  }
  function currentCode(){ return otpInputs.map(i=>i.value).join(''); }
  function focusFirst(){ otpInputs[0].focus(); }

  otpBox.addEventListener('paste', e => {
    const clip = (e.clipboardData || window.clipboardData)?.getData('text') || '';
    if (/\d/.test(clip)) { e.preventDefault(); fillFromString(clip); }
  });
  otpFull.addEventListener('input', e => fillFromString(e.target.value));
  otpInputs.forEach((inp, idx) => {
    inp.addEventListener('input', e => {
      let v = e.target.value.replace(/\D/g,'');
      if (v.length > 1) {
        fillFromString(otpInputs.slice(0,idx).map(i=>i.value).join('') + v + otpInputs.slice(idx+1).map(i=>i.value).join(''));
        return;
      }
      e.target.value = v;
      if (v && idx < otpInputs.length-1) otpInputs[idx+1].focus();
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Backspace' && !e.target.value && idx>0) otpInputs[idx-1].focus();
      if (e.key === 'ArrowLeft' && idx>0) { e.preventDefault(); otpInputs[idx-1].focus(); }
      if (e.key === 'ArrowRight' && idx<otpInputs.length-1) { e.preventDefault(); otpInputs[idx+1].focus(); }
      if (e.key === 'Enter') { e.preventDefault(); verifyBtn.click(); }
    });
  });
  window.AI_OTP = { focusFirst, currentCode, fillFromString };

  // ===== VERIFY OTP → redirect to dashboard.html =====
  verifyBtn.addEventListener('click', async () => {
    const code = AI_OTP.currentCode();
    if (code.length !== 6) { otpMsg.innerHTML = '<div class="alert alert-warning mb-0">Enter the 6-digit code.</div>'; return; }
    verifyBtn.disabled = true; verifyBtn.textContent='Verifying...';
    try{
      const res  = await fetch('backend/verify_otp.php', {
        method:'POST',
        headers:{'Content-Type':'application/x-www-form-urlencoded'},
        body:new URLSearchParams({code})
      });
      const data = await res.json();
      if (data.status === 'ok') {
        // Server sets session and returns redirect
        window.location.href = data.redirect || 'dashboard.html';
      } else {
        otpMsg.innerHTML = `<div class="alert alert-danger mb-0">${data.message || 'Invalid or expired code.'}</div>`;
      }
    }catch{
      otpMsg.innerHTML = '<div class="alert alert-danger mb-0">Server error.</div>';
    }finally{
      verifyBtn.disabled = false; verifyBtn.textContent='Verify';
    }
  });

  // ===== Resend OTP (30s cooldown) =====
  const resendBtn = document.getElementById('resendBtn');
  const countdownEl = document.getElementById('resendCountdown');
  let resendTimer;
  function startResendTimer(){
    let t = 30;
    resendBtn.setAttribute('disabled','');
    countdownEl.textContent = t;
    clearInterval(resendTimer);
    resendTimer = setInterval(()=>{
      t--; countdownEl.textContent = t;
      if(t<=0){ clearInterval(resendTimer); resendBtn.removeAttribute('disabled'); resendBtn.textContent='Resend code'; }
    },1000);
  }
  resendBtn.addEventListener('click', async ()=>{
    resendBtn.disabled = true; resendBtn.textContent='Sending...';
    try{ await fetch('backend/resend_otp.php', {method:'POST'}); }catch{}
    resendBtn.textContent='Resend in ';
    const span=document.createElement('span'); span.id='resendCountdown'; span.textContent='30';
    resendBtn.appendChild(span); resendBtn.appendChild(document.createTextNode('s'));
    startResendTimer();
  });
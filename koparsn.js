// Simple client-side state and persistence
    const STORAGE_KEY = 'koparsn_account_v1';

    function loadState(){
      try{
        const raw = localStorage.getItem(STORAGE_KEY);
        if(!raw) return {balance:1000, tx:[]}; // démarrage avec 1000 XOF pour demo
        return JSON.parse(raw);
      }catch(e){
        console.error(e);
        return {balance:1000, tx:[]};
      }
    }

    function saveState(s){
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    }

    let state = loadState();

    // Helpers
    function fmt(n){
      return Number(n).toLocaleString('fr-FR', {minimumFractionDigits:2, maximumFractionDigits:2}) + ' XOF';
    }

    function updateUI(){
      document.getElementById('balanceDisplay').textContent = fmt(state.balance);
      document.getElementById('sideBalance').textContent = fmt(state.balance);
      const last = state.tx[0];
      document.getElementById('lastTx').textContent = last ? `${last.type} ${fmt(last.amount)} — ${last.note || ''} — ${new Date(last.date).toLocaleString()}` : 'Aucune opération';
      renderTxList();
    }

    function renderTxList(){
      const container = document.getElementById('txList');
      container.innerHTML = '';
      if(!state.tx.length){
        container.innerHTML = '<div class="muted">Aucune transaction pour le moment.</div>';
        return;
      }
      state.tx.forEach(t=>{
        const el = document.createElement('div'); el.className='tx';
        const left = document.createElement('div');
        left.innerHTML = `<div class="tx-type">${t.type}</div><div class="small">${t.note||''}</div>`;
        const right = document.createElement('div');
        right.innerHTML = `<div>${fmt(t.amount)}</div><div class="small">${new Date(t.date).toLocaleString()}</div>`;
        el.appendChild(left); el.appendChild(right);
        container.appendChild(el);
      });
    }

    function addTransaction(type, amount, note){
      const tx = {type, amount: Number(amount), note: note||'', date: new Date().toISOString()};
      state.tx.unshift(tx);
      saveState(state);
      updateUI();
    }

    // View navigation
    document.querySelectorAll('[data-view]').forEach(btn=>btn.addEventListener('click', e=>{
      const target = e.currentTarget.getAttribute('data-view');
      showView(target);
    }));

    function showView(name){
      document.querySelectorAll('#mainView > .card').forEach(c=>c.style.display='none');
      const target = document.getElementById('view-'+name);
      if(target) target.style.display='block';
      // set active nav
      document.querySelectorAll('.nav-links button').forEach(b=>b.classList.remove('active'));
      const navBtn = document.querySelector(`.nav-links button[data-view="${name}"]`);
      if(navBtn) navBtn.classList.add('active');
      window.scrollTo({top:0,behavior:'smooth'});
    }

    // Forms
    document.getElementById('formDeposit').addEventListener('submit', e=>{
      e.preventDefault();
      const amt = Number(document.getElementById('depositAmount').value);
      const note = document.getElementById('depositNote').value.trim();
      if(!amt || amt <=0){ alert('Entrez un montant valide.'); return; }
      state.balance += amt;
      addTransaction('DÉPÔT', amt, note);
      saveState(state);
      document.getElementById('depositAmount').value=''; document.getElementById('depositNote').value='';
      showView('home');
    });

    document.getElementById('formWithdraw').addEventListener('submit', e=>{
      e.preventDefault();
      const amt = Number(document.getElementById('withdrawAmount').value);
      const note = document.getElementById('withdrawNote').value.trim();
      if(!amt || amt <=0)
        { alert('Entrez un montant valide.');
             return; }
      if(amt > state.balance){ alert('Solde insuffisant.'); return; }
      state.balance -= amt;
      addTransaction('RETRAIT', amt, note);
      saveState(state);
      document.getElementById('withdrawAmount').value=''; document.getElementById('withdrawNote').value='';
      showView('home');
    });

    document.getElementById('clearTx').addEventListener('click', ()=>{
      if(!confirm('Effacer tout l\'historique des transactions ?')) return;
      state.tx = [];
      saveState(state);
      updateUI();
    });

    document.getElementById('exportTx').addEventListener('click', ()=>{
      const data = JSON.stringify(state, null, 2);
      const blob = new Blob([data], {type:'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'koparsn_transactions.json'; a.click(); URL.revokeObjectURL(url);
    });

    // Init
    updateUI();
    showView('home');
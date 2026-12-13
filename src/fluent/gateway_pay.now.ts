import { UiPage } from '@servicenow/sdk/core'

const GATEWAY_PAY_HTML = `<?xml version="1.0" encoding="utf-8" ?>
<j:jelly trim="false" xmlns:j="jelly:core" xmlns:g="glide" xmlns:j2="null" xmlns:g2="null">
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>KonnectFest Wallet Top-Up</title>
    <style>
      * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      html, body { margin: 0; padding: 6px 10px 24px; overflow: hidden; background: transparent; color: #032d42; width: 100%; }
      .card { width: 100%; max-width: 440px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(3, 45, 66, 0.12); border: 1px solid #e2e8f0; }
      .head { background: #032d42; color: #ffffff; padding: 18px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .head h1 { margin: 0; font-size: 17px; font-weight: 700; }
      .head p { margin: 4px 0 0; font-size: 12px; color: #62d84e; font-weight: 600; }
      .upi-pill { background: #ffffff; color: #032d42; border-radius: 10px; padding: 6px 12px; font-size: 12px; font-weight: 800; display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; }
      .body { padding: 18px 20px; }
      .lbl { display: block; font-size: 12.5px; font-weight: 700; color: #032d42; margin-bottom: 8px; }
      .chips { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
      .chip { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 6px; font-size: 13.5px; font-weight: 700; color: #032d42; cursor: pointer; transition: all 0.15s; }
      .chip.active { background: #62d84e; border-color: #62d84e; color: #032d42; }
      .inp { width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 14px; background: #f8fafc; color: #032d42; margin-bottom: 10px; }
      .inp:focus { outline: none; border-color: #032d42; background: #ffffff; }
      .btn-primary { width: 100%; padding: 12px 16px; border: none; border-radius: 999px; background: #62d84e; color: #032d42; font-size: 14px; font-weight: 700; cursor: pointer; margin-bottom: 8px; }
      .btn-primary:disabled { opacity: 0.6; cursor: wait; }
      .btn-sec { width: 100%; padding: 11px 16px; border: 1px solid #e2e8f0; border-radius: 999px; background: #f1f5f9; color: #032d42; font-size: 13.5px; font-weight: 700; cursor: pointer; }
      .upi-box { display: none; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 14px; margin-top: 4px; }
      .upi-meta { font-size: 12px; color: #475569; margin-bottom: 8px; line-height: 1.45; }
      .qr-wrap { text-align: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 10px; margin-bottom: 10px; }
      .qr-wrap img { width: 148px; height: 148px; display: block; margin: 0 auto 6px; border-radius: 8px; }
      .upi-open { display: inline-block; font-size: 12px; font-weight: 700; color: #032d42; background: #e2ecf1; padding: 6px 12px; border-radius: 999px; text-decoration: none; }
      .msg { font-size: 13px; margin-top: 10px; padding: 10px 12px; border-radius: 10px; display: none; }
      .msg.err { display: block; background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
      .msg.ok { display: block; background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
      .result-box { display: none; text-align: center; padding: 10px 4px 4px; }
      .result-icon { width: 58px; height: 58px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 800; margin-bottom: 10px; }
      .result-icon.ok { background: #dcfce7; color: #16a34a; }
      .result-icon.fail { background: #fee2e2; color: #dc2626; }
      .result-title { margin: 0 0 6px; font-size: 19px; font-weight: 800; color: #032d42; }
      .result-sub { margin: 0 0 14px; font-size: 13.5px; color: #475569; line-height: 1.45; }
      .result-summary { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 14px; text-align: left; margin-bottom: 16px; }
      .result-row { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid #eef2f6; font-size: 13px; gap: 8px; }
      .result-row:last-child { border-bottom: none; }
      .result-k { color: #64748b; font-weight: 600; }
      .result-v { color: #032d42; font-weight: 800; word-break: break-all; text-align: right; }
      .result-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .result-actions .btn-primary, .result-actions .btn-sec { margin-bottom: 0; }
      @media (max-width: 420px) {
        html, body { padding: 4px 6px 20px; }
        .head { padding: 14px 16px; }
        .body { padding: 14px 16px; }
        .chips { grid-template-columns: repeat(2, 1fr); }
        .result-actions { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="head">
        <div>
          <h1>KonnectFest Wallet Top-Up</h1>
          <p>Instant Digital Coupon Top-Up via UPI</p>
        </div>
        <span class="upi-pill">UPI &#9654;</span>
      </div>
      <div class="body">
        <div id="stepAmount">
          <label class="lbl" for="amtInput">Select or Enter Top-Up Amount (INR)</label>
          <div class="chips">
            <button type="button" class="chip" data-amt="100" onclick="pickAmt(100, this)">₹100</button>
            <button type="button" class="chip active" data-amt="250" onclick="pickAmt(250, this)">₹250</button>
            <button type="button" class="chip" data-amt="500" onclick="pickAmt(500, this)">₹500</button>
            <button type="button" class="chip" data-amt="1000" onclick="pickAmt(1000, this)">₹1000</button>
          </div>
          <input type="number" id="amtInput" class="inp" value="250" min="10" max="10000" placeholder="Enter amount (INR 10 - 10000)" />
          <button type="button" class="btn-primary" id="btnProceed" onclick="createOrder()">Proceed to Pay via UPI</button>
        </div>

        <div id="stepUpi" class="upi-box">
          <div class="upi-meta" id="orderMeta"></div>
          <div class="qr-wrap">
            <img id="upiQrImg" alt="Scan UPI QR to Pay" />
            <a id="upiDeepLink" class="upi-open" href="#" target="_blank">Open UPI App</a>
          </div>
          <label class="lbl" for="payerUpi">Your UPI ID (e.g. name@okaxis)</label>
          <input type="text" id="payerUpi" class="inp" placeholder="yourname@upi" />
          <label class="lbl" for="utrRef">12-Digit UPI UTR / Reference Number</label>
          <input type="text" id="utrRef" class="inp" inputmode="numeric" maxlength="12" placeholder="Enter exact 12-digit UTR" oninput="this.value=this.value.replace(/[^0-9]/g,'').slice(0,12)" />
          <button type="button" class="btn-primary" id="btnVerify" onclick="verifyUpi()">Verify &amp; Credit Coupons</button>
        </div>

        <div id="stepSuccess" class="result-box">
          <div class="result-icon ok">&#10003;</div>
          <h2 class="result-title">Top-Up Successful!</h2>
          <p class="result-sub">Your digital coupons have been credited to your KonnectFest wallet.</p>
          <div class="result-summary">
            <div class="result-row"><span class="result-k">Amount Credited</span><span class="result-v" id="okAmount">₹0</span></div>
            <div class="result-row"><span class="result-k">UTR Reference</span><span class="result-v" id="okUtr">-</span></div>
            <div class="result-row"><span class="result-k">New Balance</span><span class="result-v" id="okBalance">-</span></div>
          </div>
          <div class="result-actions">
            <button type="button" class="btn-sec" onclick="resetTopUp()">Top Up Again</button>
            <button type="button" class="btn-primary" onclick="goBack()">Go to Home</button>
          </div>
        </div>

        <div id="stepFailure" class="result-box">
          <div class="result-icon fail">&#10007;</div>
          <h2 class="result-title">Top-Up Failed</h2>
          <p class="result-sub" id="failReason">Payment verification could not be completed.</p>
          <div class="result-actions">
            <button type="button" class="btn-primary" onclick="retryUpi()">Try Again</button>
            <button type="button" class="btn-sec" onclick="goBack()">Go to Home</button>
          </div>
        </div>

        <div id="statusMsg" class="msg"></div>
        <button type="button" id="btnBackBottom" class="btn-sec" style="margin-top:10px;" onclick="goBack()">Back to Participant Portal</button>
      </div>
    </div>
    <script>
      var currentOrder = null;
      function syncFrameHeight() {
        try {
          var card = document.querySelector('.card');
          var h = (card ? card.offsetHeight : document.body.scrollHeight) + 36;
          if (window.frameElement) {
            window.frameElement.style.height = h + 'px';
          }
          if (window.parent) {
            window.parent.postMessage({ type: 'kfTopupHeight', height: h }, '*');
          }
        } catch (_e) {}
      }
      function pickAmt(val, btn) {
        document.getElementById('amtInput').value = val;
        var chips = document.querySelectorAll('.chip');
        for (var i = 0; i !== chips.length; i++) chips[i].className = 'chip';
        btn.className = 'chip active';
      }
      function showMsg(text, isOk) {
        var el = document.getElementById('statusMsg');
        el.textContent = text;
        el.className = 'msg ' + (isOk ? 'ok' : 'err');
        setTimeout(syncFrameHeight, 30);
      }
      window.addEventListener('load', syncFrameHeight);
      function clearMsg() {
        var el = document.getElementById('statusMsg');
        el.className = 'msg';
        el.textContent = '';
      }
      function goBack() {
        var params = new URLSearchParams(window.location.search);
        var ret = params.get('return_url') || '/konnectfest';
        if (window.top) {
          if (window.top !== window) {
            window.top.location.href = ret;
            return;
          }
        }
        window.location.href = ret;
      }
      function apiHeaders() {
        var tok = window.g_ck || '';
        if (!tok && window.parent) tok = window.parent.g_ck || '';
        if (!tok && window.top) tok = window.top.g_ck || '';
        var h = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
        if (tok) h['X-UserToken'] = tok;
        return h;
      }
      function createOrder() {
        clearMsg();
        var amt = parseFloat(document.getElementById('amtInput').value || '0');
        if (isNaN(amt) || Math.floor(amt) !== Math.max(10, Math.min(10000, Math.floor(amt)))) {
          if (isNaN(amt) || Math.max(10, amt) !== amt || Math.min(10000, amt) !== amt) {
            return showMsg('Please enter an amount between ₹10 and ₹10,000.', false);
          }
        }
        var btn = document.getElementById('btnProceed');
        btn.disabled = true;
        btn.textContent = 'Creating UPI Order...';
        fetch('/api/x_2327324_konnect/konnectfest/gateway/create_order', {
          method: 'POST',
          credentials: 'same-origin',
          headers: apiHeaders(),
          body: JSON.stringify({ amount: amt })
        })
          .then(function(r) { return r.json(); })
          .then(function(res) {
            var d = res.result || res;
            if (!d.success) {
              showMsg(d.message || 'Could not initiate top-up order.', false);
              return;
            }
            currentOrder = d;
            document.getElementById('stepAmount').style.display = 'none';
            document.getElementById('stepUpi').style.display = 'block';
            var pa = d.upiId || 'konnectfest@axisbank';
            var pn = d.upiPayeeName || 'KonnectFest 2026';
            var upiUri = 'upi://pay?pa=' + encodeURIComponent(pa) + '&pn=' + encodeURIComponent(pn) + '&am=' + encodeURIComponent(d.amount) + '&cu=INR&tn=' + encodeURIComponent(d.paymentNumber || d.orderId);
            document.getElementById('upiQrImg').onload = syncFrameHeight;
            document.getElementById('upiQrImg').src = 'https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=' + encodeURIComponent(upiUri);
            document.getElementById('upiDeepLink').href = upiUri;
            document.getElementById('orderMeta').innerHTML =
              '<strong>Amount:</strong> ₹' + d.amount + ' &bull; <strong>UPI:</strong> ' + pa + '<br/>' +
              '<strong>Payment Ref:</strong> ' + (d.paymentNumber || d.orderId);
            setTimeout(syncFrameHeight, 50);
            setTimeout(syncFrameHeight, 250);
          })
          .catch(function() { showMsg('Network error creating top-up order.', false); })
          .finally(function() {
            btn.disabled = false;
            btn.textContent = 'Proceed to Pay via UPI';
          });
      }
      function resetTopUp() {
        clearMsg();
        currentOrder = null;
        document.getElementById('payerUpi').value = '';
        document.getElementById('utrRef').value = '';
        document.getElementById('stepSuccess').style.display = 'none';
        document.getElementById('stepFailure').style.display = 'none';
        document.getElementById('stepUpi').style.display = 'none';
        document.getElementById('stepAmount').style.display = 'block';
        document.getElementById('btnBackBottom').style.display = 'block';
        setTimeout(syncFrameHeight, 50);
      }
      function retryUpi() {
        clearMsg();
        document.getElementById('stepFailure').style.display = 'none';
        document.getElementById('stepUpi').style.display = 'block';
        document.getElementById('btnBackBottom').style.display = 'block';
        setTimeout(syncFrameHeight, 50);
      }
      function showResult(isOk, reason, newBal) {
        clearMsg();
        document.getElementById('stepAmount').style.display = 'none';
        document.getElementById('stepUpi').style.display = 'none';
        document.getElementById('btnBackBottom').style.display = 'none';
        if (isOk) {
          document.getElementById('okAmount').textContent = '₹' + (currentOrder ? currentOrder.amount : '0');
          document.getElementById('okUtr').textContent = (document.getElementById('utrRef').value || '').trim();
          document.getElementById('okBalance').textContent = (typeof newBal === 'number') ? ('₹' + newBal.toFixed(2)) : 'Updated';
          document.getElementById('stepSuccess').style.display = 'block';
          document.getElementById('stepFailure').style.display = 'none';
        } else {
          document.getElementById('failReason').textContent = reason || 'Payment verification failed. Please check your UTR and try again.';
          document.getElementById('stepFailure').style.display = 'block';
          document.getElementById('stepSuccess').style.display = 'none';
        }
        setTimeout(syncFrameHeight, 50);
        setTimeout(syncFrameHeight, 200);
      }
      function verifyUpi() {
        clearMsg();
        if (!currentOrder) return;
        var upi = (document.getElementById('payerUpi').value || '').trim();
        var utr = (document.getElementById('utrRef').value || '').trim();
        if (!upi || upi.indexOf('@') === -1) {
          return showMsg('Please enter a valid UPI ID (e.g. name@okaxis).', false);
        }
        if (!/^\d{12}$/.test(utr)) {
          return showMsg('Please enter an exact 12-digit numeric UPI UTR / Reference number.', false);
        }
        var btn = document.getElementById('btnVerify');
        btn.disabled = true;
        btn.textContent = 'Verifying Payment...';
        fetch('/api/x_2327324_konnect/konnectfest/gateway/verify_checkout', {
          method: 'POST',
          credentials: 'same-origin',
          headers: apiHeaders(),
          body: JSON.stringify({
            orderId: currentOrder.orderId,
            paymentId: utr,
            payerUpi: upi,
            utrRef: utr
          })
        })
          .then(function(r) { return r.json(); })
          .then(function(res) {
            var d = res.result || res;
            if (!d.success) {
              showResult(false, d.message || 'Payment verification failed.');
              return;
            }
            showResult(true, '', d.newBalance);
          })
          .catch(function() { showResult(false, 'Network error verifying payment. Please try again.'); })
          .finally(function() {
            btn.disabled = false;
            btn.textContent = 'Verify & Credit Coupons';
          });
      }
    </script>
  </body>
  </html>
</j:jelly>`

export const uiPageGatewayPay = UiPage({
    $id: Now.ID['uipage_konnect_gateway_pay'],
    endpoint: 'x_2327324_konnect_gateway_pay.do',
    description: 'KonnectFest Participant Wallet UPI Top-Up Gateway UI Page',
    category: 'general',
    direct: true,
    html: GATEWAY_PAY_HTML,
})

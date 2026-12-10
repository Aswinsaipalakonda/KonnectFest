import { UiPage } from '@servicenow/sdk/core'

export const konnectPortalLoginPage = UiPage({
    $id: Now.ID['ui_page_konnect_portal_login'],
    endpoint: 'x_2327324_konnect_portal_login.do',
    description: 'Public auto-login bridge for KonnectFest email links (?u=email&p=password)',
    direct: true,
    html: `<?xml version="1.0" encoding="utf-8" ?>
<j:jelly trim="false" xmlns:j="jelly:core" xmlns:g="glide" xmlns:j2="null" xmlns:g2="null">
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>KonnectFest — Portal Sign In</title>
    <style>
      * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      body {
        margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #0f172a; padding: 20px;
      }
      .card {
        width: 100%; max-width: 420px; background: #ffffff; border-radius: 16px;
        padding: 32px; box-shadow: 0 20px 45px rgba(0, 0, 0, 0.25);
      }
      .brand { font-size: 22px; font-weight: 700; color: #1e3a8a; margin: 0 0 6px; }
      .sub { font-size: 14px; color: #475569; margin: 0 0 22px; }
      .field { margin-bottom: 14px; }
      label { display: block; font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 6px; }
      input[type="text"], input[type="password"] {
        width: 100%; padding: 11px 12px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 14px;
      }
      .btn {
        width: 100%; padding: 12px 16px; background: #2563eb; color: #fff; border: none;
        border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; margin-top: 8px;
      }
      .btn:hover { background: #1d4ed8; }
      .status { font-size: 13px; color: #0f766e; margin-top: 12px; text-align: center; min-height: 18px; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1 class="brand">KonnectFest Portal</h1>
      <p class="sub" id="subtitle">Signing you into your KonnectFest workspace...</p>
      <form id="loginForm" method="POST" action="/login.do">
        <input type="hidden" name="sys_action" value="sysverb_login" />
        <input type="hidden" name="sysparm_goto_url" id="gotoUrl" value="/konnectfest" />
        <input type="hidden" name="sysparm_referring_url" id="referringUrl" value="/konnectfest" />
        <div class="field">
          <label for="user_name">Email / Username</label>
          <input type="text" id="user_name" name="user_name" required="required" />
        </div>
        <div class="field">
          <label for="user_password">Password</label>
          <input type="password" id="user_password" name="user_password" required="required" />
        </div>
        <button type="submit" class="btn">Sign In to Portal</button>
      </form>
      <div class="status" id="statusMsg"></div>
    </div>
    <script>
      (function () {
        var params = new URLSearchParams(window.location.search || '');
        var u = (params.get('u') || '').trim();
        var p = (params.get('p') || '').trim();
        var target = (params.get('target') || '/konnectfest').trim();
        document.getElementById('gotoUrl').value = target;
        document.getElementById('referringUrl').value = target;
        if (u) document.getElementById('user_name').value = u;
        if (p) document.getElementById('user_password').value = p;
        if (u && p) {
          document.getElementById('statusMsg').textContent = 'Credentials detected — signing in automatically...';
          setTimeout(function () {
            document.getElementById('loginForm').submit();
          }, 250);
        } else {
          document.getElementById('subtitle').textContent = 'Enter your KonnectFest credentials to continue.';
        }
      })();
    </script>
  </body>
  </html>
</j:jelly>`,
})

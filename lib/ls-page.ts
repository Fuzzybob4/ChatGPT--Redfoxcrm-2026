export const page = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Client login | Lone Star Lighting Displays</title>
<link rel="icon" href="/ls-client-logo.png">
<link rel="stylesheet" href="/customer-portal/lone-star/client.css">
<script defer src="/customer-portal/lone-star/client.js"></script></head>
<body>
<header><a href="https://www.lonestarlightingdisplays.com/"><img src="/ls-client-logo.png" width="72" height="72" alt="Lone Star Lighting Displays"><span>Lone Star<small>Lighting Displays</small></span></a>
<a href="tel:+15127713091">(512) 771-3091</a></header>
<main>
<section id="welcome">
<div id="cover"><div><small>Lone Star Lighting Displays</small><h2>Your lighting, <em>all in one place.</em></h2><p>View your properties, upcoming visits, proposals and invoices.</p></div></div>
<div id="panel">
<small>Property portal</small>
<h1 id="title">Client login</h1>
<form method="post" id="entry">
<label for="email">Email address</label>
<input id="email" type="email" required maxlength="254" autocomplete="username" autocapitalize="none">
<div id="verify" hidden><label for="code">Verification code</label><input id="code" disabled autocomplete="one-time-code" autocapitalize="characters" maxlength="12" required></div>
<div id="pass"><label id="passlabel" for="password">Password</label>
<div id="field"><input id="password" type="password" required maxlength="256" autocomplete="current-password"><button id="show" class="link" type="button" aria-controls="password">Show</button></div></div>
<p role="status" id="message"></p>
<button id="go" type="submit">Sign in</button>
<button id="switch" class="link" type="button">Set up or reset password</button>
</form>
<p class="help">Need access? <a href="mailto:lonestarlightingdisplays@outlook.com?subject=Client%20portal%20access">Contact Lone Star</a></p>
<noscript>Please enable JavaScript to sign in.</noscript>
</div></section>
<section id="dashboard" hidden>
<div class="bar"><h1 tabindex="-1" id="heading">My properties</h1><button id="out">Sign out</button></div>
<div id="list"></div>
</section>
</main>
<footer><a href="https://www.lonestarlightingdisplays.com/">← Back to Lone Star</a><span>Powered by RedFox CRM</span></footer>
</body></html>`;

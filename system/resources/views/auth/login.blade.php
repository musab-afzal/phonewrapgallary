<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <meta name="viewport" content="width=device-width,initial-scale=1.0" />
    <link rel=icon href=/images/favicon.ico>
    <link rel="stylesheet" href="/css/master.css">
    <style>
      .auth-register-link {
        position: fixed;
        right: 24px;
        bottom: 24px;
        z-index: 10;
      }
    </style>

    <title>Stocky | Ultimate Inventory With POS</title>
  </head>

  <body class="text-left">
    <noscript>
      <strong>
        We're sorry but Stocky doesn't work properly without JavaScript
        enabled. Please enable it to continue.</strong
      >
    </noscript>

    <!-- built files will be auto injected -->
    <div class="loading_wrap" id="loading_wrap">
      <div class="loader_logo">
      <img src="/images/logo.png" class="" alt="logo" />

      </div>

      <div class="loading"></div>
    </div>
    <div id="login">
        <login-component></login-component>
      </div>
      <div class="auth-register-link">
        <a href="/register" class="text-muted">
          <u>Sign Up</u>
        </a>
      </div>

      <script src="/js/login.min.js?v={{ @filemtime(public_path('js/login.min.js')) ?: '4.0.6' }}"></script>
  </body>
</html>

    

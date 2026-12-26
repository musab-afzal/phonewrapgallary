<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <meta name="viewport" content="width=device-width,initial-scale=1.0" />
    <link rel=icon href=/images/favicon.ico>
    <link rel="stylesheet" href="/css/master.css">

    <title>Stocky | Register</title>

    <style>
      body.auth-register-page {
        min-height: 100vh;
        background: #f4f7fb;
        color: #1f2937;
      }

      .register-layout {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 32px 16px;
        background:
          linear-gradient(115deg, rgba(31, 41, 55, .76), rgba(15, 23, 42, .36)),
          url("/images/photo-wide-4.jpg") center / cover no-repeat;
      }

      .register-shell {
        width: min(1060px, 100%);
        display: grid;
        grid-template-columns: minmax(300px, .88fr) minmax(360px, 1.12fr);
        overflow: hidden;
        border-radius: 8px;
        background: #ffffff;
        box-shadow: 0 24px 70px rgba(15, 23, 42, .28);
      }

      .register-visual {
        position: relative;
        min-height: 620px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 36px;
        color: #ffffff;
        background:
          linear-gradient(180deg, rgba(25, 31, 44, .18), rgba(18, 24, 36, .86)),
          url("/images/photo-long-3.jpg") center / cover no-repeat;
      }

      .brand-lockup {
        display: inline-flex;
        align-items: center;
        gap: 12px;
      }

      .brand-lockup img {
        width: 54px;
        height: 54px;
        border-radius: 8px;
        background: rgba(255, 255, 255, .96);
        padding: 6px;
        box-shadow: 0 12px 28px rgba(0, 0, 0, .18);
      }

      .brand-lockup strong {
        display: block;
        font-size: 22px;
        line-height: 1;
        font-weight: 700;
      }

      .brand-lockup span {
        display: block;
        margin-top: 4px;
        color: rgba(255, 255, 255, .72);
        font-size: 12px;
      }

      .visual-copy h2 {
        max-width: 320px;
        margin-bottom: 14px;
        color: #ffffff;
        font-size: 34px;
        line-height: 1.14;
        font-weight: 700;
      }

      .visual-copy p {
        max-width: 340px;
        margin-bottom: 24px;
        color: rgba(255, 255, 255, .78);
        font-size: 14px;
        line-height: 1.7;
      }

      .register-form-panel {
        padding: 42px 46px;
      }

      .mobile-logo {
        display: none;
        width: 72px;
        height: 72px;
        margin: 0 auto 20px;
      }

      .register-heading {
        margin-bottom: 24px;
      }

      .register-heading h1 {
        margin-bottom: 8px;
        color: #111827;
        font-size: 28px;
        line-height: 1.2;
        font-weight: 700;
      }

      .register-heading p {
        margin-bottom: 0;
        color: #667085;
        font-size: 14px;
      }

      .register-form .form-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }

      .register-form .form-group {
        margin-bottom: 16px;
      }

      .register-form label {
        margin-bottom: 7px;
        color: #344054;
        font-size: 12px;
        font-weight: 700;
      }

      .register-form .form-control {
        height: 44px;
        border: 1px solid #d0d5dd;
        border-radius: 6px !important;
        background: #ffffff;
        color: #101828;
        font-size: 14px;
        transition: border-color .15s ease, box-shadow .15s ease;
      }

      .register-form .form-control:focus {
        border-color: #16a085;
        box-shadow: 0 0 0 4px rgba(22, 160, 133, .14);
      }

      .register-form .is-invalid {
        border-color: #f44336;
      }

      .register-form .invalid-feedback {
        margin-top: 6px;
        font-size: 12px;
      }

      .register-submit {
        height: 46px;
        border: 0;
        border-radius: 6px;
        background: #16a085;
        color: #ffffff;
        font-size: 14px;
        font-weight: 700;
        box-shadow: 0 12px 22px rgba(22, 160, 133, .28);
        transition: background .15s ease, transform .15s ease, box-shadow .15s ease;
      }

      .register-submit:hover,
      .register-submit:focus {
        background: #12846e;
        color: #ffffff;
        transform: translateY(-1px);
        box-shadow: 0 14px 26px rgba(22, 160, 133, .34);
      }

      .register-login-link {
        display: flex;
        justify-content: center;
        gap: 6px;
        margin-top: 22px;
        color: #667085;
        font-size: 13px;
      }

      .register-login-link a {
        color: #16a085;
        font-weight: 700;
      }

      @media (max-width: 991px) {
        .register-shell {
          grid-template-columns: 1fr;
          max-width: 560px;
        }

        .register-visual {
          display: none;
        }

        .register-form-panel {
          padding: 34px 30px;
        }

        .mobile-logo {
          display: block;
        }
      }

      @media (max-width: 575px) {
        .register-layout {
          padding: 18px 10px;
        }

        .register-form-panel {
          padding: 28px 20px;
        }

        .register-heading h1 {
          font-size: 24px;
        }

        .register-form .form-row {
          grid-template-columns: 1fr;
          gap: 0;
        }
      }
    </style>
  </head>

  <body class="text-left auth-register-page">
    <main class="register-layout">
      <section class="register-shell" aria-label="Register account">
        <aside class="register-visual" aria-hidden="true">
          <div class="brand-lockup">
            <img src="/images/logo.png" alt="">
            <div>
              <strong>Stocky</strong>
              <span>Inventory with POS</span>
            </div>
          </div>

          <div class="visual-copy">
            <h2>Stocky</h2>
            <p>Ultimate Inventory With POS</p>
          </div>
        </aside>

        <div class="register-form-panel">
          <img class="mobile-logo" src="/images/logo.png" alt="Stocky">

          <div class="register-heading">
            <h1>Create account</h1>
            <p>New Stocky account registration.</p>
          </div>

          <form class="register-form" method="POST" action="{{ route('register') }}">
            @csrf

            <div class="form-row">
              <div class="form-group">
                <label for="firstname">First Name</label>
                <input
                  id="firstname"
                  type="text"
                  class="form-control @error('firstname') is-invalid @enderror"
                  name="firstname"
                  value="{{ old('firstname') }}"
                  autocomplete="given-name"
                  required
                  autofocus
                >
                @error('firstname')
                  <span class="invalid-feedback" role="alert">{{ $message }}</span>
                @enderror
              </div>

              <div class="form-group">
                <label for="lastname">Last Name</label>
                <input
                  id="lastname"
                  type="text"
                  class="form-control @error('lastname') is-invalid @enderror"
                  name="lastname"
                  value="{{ old('lastname') }}"
                  autocomplete="family-name"
                  required
                >
                @error('lastname')
                  <span class="invalid-feedback" role="alert">{{ $message }}</span>
                @enderror
              </div>
            </div>

            <div class="form-group">
              <label for="username">Username</label>
              <input
                id="username"
                type="text"
                class="form-control @error('username') is-invalid @enderror"
                name="username"
                value="{{ old('username') }}"
                autocomplete="username"
                required
              >
              @error('username')
                <span class="invalid-feedback" role="alert">{{ $message }}</span>
              @enderror
            </div>

            <div class="form-group">
              <label for="email">Email Address</label>
              <input
                id="email"
                type="email"
                class="form-control @error('email') is-invalid @enderror"
                name="email"
                value="{{ old('email') }}"
                autocomplete="email"
                required
              >
              @error('email')
                <span class="invalid-feedback" role="alert">{{ $message }}</span>
              @enderror
            </div>

            <div class="form-group">
              <label for="phone">Phone</label>
              <input
                id="phone"
                type="text"
                class="form-control @error('phone') is-invalid @enderror"
                name="phone"
                value="{{ old('phone') }}"
                autocomplete="tel"
                required
              >
              @error('phone')
                <span class="invalid-feedback" role="alert">{{ $message }}</span>
              @enderror
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="password">Password</label>
                <input
                  id="password"
                  type="password"
                  class="form-control @error('password') is-invalid @enderror"
                  name="password"
                  autocomplete="new-password"
                  required
                >
                @error('password')
                  <span class="invalid-feedback" role="alert">{{ $message }}</span>
                @enderror
              </div>

              <div class="form-group">
                <label for="password-confirm">Confirm Password</label>
                <input
                  id="password-confirm"
                  type="password"
                  class="form-control"
                  name="password_confirmation"
                  autocomplete="new-password"
                  required
                >
              </div>
            </div>

            <button type="submit" class="btn btn-block register-submit">
              Sign Up
            </button>
          </form>

          <div class="register-login-link">
            <span>Already have an account?</span>
            <a href="/login">Sign In</a>
          </div>
        </div>
      </section>
    </main>
  </body>
</html>

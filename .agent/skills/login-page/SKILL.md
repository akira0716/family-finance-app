---
description: ログインページを作成する（Supabase Auth）
---

# ログイン機能 仕様書

## 1. プロジェクト基本情報
- **組織名:** akira's Org
- **プロジェクト名:** family-finance-app
- **プラットフォーム:** Supabase Auth (React Router v7 SPAモード)

## 2. 認証方式
### Google 認証 (メインプロバイダー)
- **方式:** OAuth 2.0
- **実装:** `supabase.auth.signInWithOAuth({ provider: 'google' })`
- **目的:** 夫婦が各々のアカウントで素早く安全にログインするため

### メールアドレス認証
- **機能:** サインアップ（新規登録）およびサインイン
- **バリデーション:**
  - メールアドレス: 形式チェック
  - パスワード: 8文字以上、英数字混合推奨
- **実装:** `signUpWithPassword`, `signInWithPassword` を使用

## 3. UI/UX 仕様
- **テーマカラー:** 楽天レッド (`#bf0000`) をアクセントに使用
- **構成要素:**
  - Googleログインボタン（目立たせる）
  - メールアドレス/パスワード入力フォーム
  - 「ログイン」と「新規登録」の表示切り替えリンク
- **フィードバック:**
  - 認証エラー時のトースト通知（またはエラーメッセージ表示）
  - 処理中のボタンのローディング状態（Disable化）

## 4. ルーティング & 認可（Auth Guard）
- **初期遷移:** ログイン成功後、デバイス判定を行い以下のページへ遷移
  - スマホ: `/mobile/add`
  - PC: `/desktop/dashboard`
- **アクセス制限:** 未ログインユーザーが保護されたルート（/mobile, /desktop 等）にアクセスした場合、このログインページへ強制リダイレクトする
- **セッション維持:** `onAuthStateChange` を利用し、アプリ再起動時もログイン状態を保持する

## 5. 開発上の注意点
- **環境変数:** `VITE_SUPABASE_URL` および `VITE_SUPABASE_ANON_KEY` を使用
- **リダイレクト設定:** Supabaseコンソールの `Authentication > URL Configuration` に、開発環境（localhost）と本番環境のURLを登録すること
@echo off
SET "PATH=C:\Program Files\nodejs;%PATH%"
SET "CLOUDFLARE_API_TOKEN=cfut_jE1rPENZ7MQzKMMI3l1VgvRv4sYqgdIDsFz4Hkfvd4a60b34"
echo Current Node version:
node -v
echo Starting Cloudflare Pages deployment...
npx -y wrangler pages deploy dist --project-name coffee-world --branch main
if %ERRORLEVEL% NEQ 0 (
  echo Deployment failed with error level %ERRORLEVEL%
  exit /b %ERRORLEVEL%
)
echo Deployment finished!

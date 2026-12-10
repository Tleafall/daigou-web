# 重設後台管理員密碼（由 重設管理員密碼.bat 呼叫）
# 也可用來替新的人建立管理員帳號（輸入一個還沒註冊過的 Email 即可）。
# 密碼只在這台電腦上處理，不會存進任何檔案。
$ErrorActionPreference = 'Continue'
try { $host.UI.RawUI.WindowTitle = '重設管理員密碼' } catch {}
Set-Location -LiteralPath (Split-Path $PSScriptRoot -Parent)

function Stop-Here($code) {
  Write-Host ''
  try { Read-Host '按 Enter 鍵關閉視窗' | Out-Null } catch {}
  exit $code
}

function Get-Plain($secure) {
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
}

Write-Host ''
Write-Host '  ============================================'
Write-Host '     重設後台管理員密碼'
Write-Host '  ============================================'
Write-Host '  輸入要重設的後台登入 Email 和新密碼。'
Write-Host '  輸入密碼時畫面不會顯示任何字，這是正常的。'
Write-Host ''

$email = (Read-Host '  後台登入 Email').Trim()
if ($email -notmatch '^[^\s@]+@[^\s@]+\.[^\s@]+$') {
  Write-Host ''
  Write-Host '  [錯誤] Email 格式不對，請重新雙擊再試一次。' -ForegroundColor Red
  Stop-Here 1
}

$p1 = Get-Plain (Read-Host '  新密碼（至少 8 碼）' -AsSecureString)
$p2 = Get-Plain (Read-Host '  再輸入一次新密碼' -AsSecureString)
if ($p1 -ne $p2) {
  Write-Host ''
  Write-Host '  [錯誤] 兩次輸入的密碼不一樣，請重新雙擊再試一次。' -ForegroundColor Red
  Stop-Here 1
}
if ($p1.Length -lt 8) {
  Write-Host ''
  Write-Host '  [錯誤] 密碼至少要 8 碼，請重新雙擊再試一次。' -ForegroundColor Red
  Stop-Here 1
}

Write-Host ''
Write-Host '  處理中，請稍候...'
# 密碼用環境變數傳，不放命令列（避免 & ^ % " 空白 等符號被吃掉或被別的程式看到）
$env:ADMIN_NEW_PASSWORD = $p1
npm run create-admin --silent -- $email
$code = $LASTEXITCODE
Remove-Item Env:ADMIN_NEW_PASSWORD -ErrorAction SilentlyContinue
$p1 = $null; $p2 = $null

Write-Host ''
if ($code -eq 0) {
  Write-Host '  ============================================'
  Write-Host '     [完成] 密碼已更新，可以用新密碼登入後台。' -ForegroundColor Green
  Write-Host '  ============================================'
  Write-Host '  如果剛剛密碼打錯太多次被暫時鎖住，還是要等 15 分鐘才能登入。'
  Stop-Here 0
} else {
  Write-Host '  [錯誤] 沒有成功。請把這個畫面拍照，傳給工程師。' -ForegroundColor Red
  Stop-Here 1
}

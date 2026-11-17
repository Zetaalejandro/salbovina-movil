$ErrorActionPreference='Stop'
$env:VITE_APP_MODE='connected'
$env:SALBOVINA_KEYSTORE=(Resolve-Path '.tools/signing/salbovina-production.p12').Path
$secure=Get-Content '.tools/signing/password.dpapi' | ConvertTo-SecureString
$ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
 $env:SALBOVINA_STORE_PASSWORD=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
 npm.cmd run android:prepare
 if($LASTEXITCODE -ne 0){throw 'Falló preparación web/Android.'}
 node scripts/android-release.mjs
 if($LASTEXITCODE -ne 0){throw 'Falló compilación Release.'}
} finally {
 $env:SALBOVINA_STORE_PASSWORD=$null
 [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
}

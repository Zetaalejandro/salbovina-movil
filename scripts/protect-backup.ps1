param([string]$Source='backups/2026-11-12-integral',[string]$Destination='backups/2026-11-12-secondary')
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Security
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$sourcePath=(Resolve-Path -LiteralPath $Source).Path
$destinationPath=[IO.Path]::GetFullPath((Join-Path (Get-Location) $Destination))
if(Test-Path -LiteralPath (Join-Path $destinationPath 'salbovina-backup.dpapi')){throw 'La segunda copia ya existe; no sobrescribir.'}
New-Item -ItemType Directory -Path $destinationPath -Force | Out-Null
$acl=New-Object Security.AccessControl.DirectorySecurity
$acl.SetAccessRuleProtection($true,$false)
$sid=[Security.Principal.WindowsIdentity]::GetCurrent().User
$acl.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule($sid,'FullControl','ContainerInherit,ObjectInherit','None','Allow')))
Set-Acl -LiteralPath $destinationPath -AclObject $acl
$manifest=Get-Content -LiteralPath (Join-Path $sourcePath 'manifest.json') -Raw | ConvertFrom-Json
$stream=New-Object IO.MemoryStream
$zip=New-Object IO.Compression.ZipArchive($stream,[IO.Compression.ZipArchiveMode]::Create,$true)
foreach($name in @($manifest.files.path)+@('manifest.json')){
 $file=[IO.Path]::GetFullPath((Join-Path $sourcePath $name))
 if(!$file.StartsWith($sourcePath+[IO.Path]::DirectorySeparatorChar)){throw 'Ruta inválida.'}
 [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file,$name,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
}
$zip.Dispose()
$plain=$stream.ToArray()
$encrypted=[Security.Cryptography.ProtectedData]::Protect($plain,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
$target=Join-Path $destinationPath 'salbovina-backup.dpapi'
[IO.File]::WriteAllBytes($target,$encrypted)
$decoded=[Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($target),$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
$sha=[Security.Cryptography.SHA256]::Create()
if([Convert]::ToBase64String($sha.ComputeHash($plain)) -ne [Convert]::ToBase64String($sha.ComputeHash($decoded))){throw 'El archivo descifrado no coincide.'}
$memory=New-Object IO.MemoryStream(,$decoded)
$readZip=New-Object IO.Compression.ZipArchive($memory,[IO.Compression.ZipArchiveMode]::Read)
foreach($file in $manifest.files){
 $entry=$readZip.GetEntry($file.path)
 if(!$entry -or $entry.Length -ne $file.bytes){throw 'Falta un archivo o tamaño incorrecto.'}
 $reader=$entry.Open();$hash=([BitConverter]::ToString($sha.ComputeHash($reader))).Replace('-','').ToLowerInvariant();$reader.Dispose()
 if($hash -ne $file.sha256){throw 'Hash de archivo incorrecto.'}
}
$readZip.Dispose();$memory.Dispose();$stream.Dispose();$sha.Dispose()
[Array]::Clear($plain,0,$plain.Length);[Array]::Clear($decoded,0,$decoded.Length)
$report=@{verifiedAt=[DateTime]::UtcNow.ToString('o');files=$manifest.files.Count;encryption='Windows DPAPI CurrentUser';archiveSha256=(Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash;warning='Depende del perfil Windows actual. No sustituye copia externa con clave recuperable independiente.'}
$report | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $destinationPath 'verification.json')
$report | ConvertTo-Json

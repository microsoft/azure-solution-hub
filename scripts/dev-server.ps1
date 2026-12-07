# Local dev server for docs/ with live reload (no Node/Python required).
# Usage: pwsh scripts/dev-server.ps1 [-Port 5500]
param([int]$Port = 5500)

$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\docs'))

if (-not ('DevReload' -as [type])) {
  Add-Type -TypeDefinition @"
using System; using System.IO; using System.Threading;
public static class DevReload {
  public static long Version = DateTime.UtcNow.Ticks;
  static FileSystemWatcher w;
  public static void Watch(string path) {
    w = new FileSystemWatcher(path);
    w.IncludeSubdirectories = true;
    w.NotifyFilter = NotifyFilters.LastWrite | NotifyFilters.FileName | NotifyFilters.DirectoryName;
    FileSystemEventHandler h = (s, e) => Interlocked.Exchange(ref Version, DateTime.UtcNow.Ticks);
    w.Changed += h; w.Created += h; w.Deleted += h;
    w.Renamed += (s, e) => Interlocked.Exchange(ref Version, DateTime.UtcNow.Ticks);
    w.EnableRaisingEvents = true;
  }
}
"@
}
[DevReload]::Watch($root)

$mime = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.mjs' = 'text/javascript; charset=utf-8'; '.json' = 'application/json; charset=utf-8'; '.md' = 'text/markdown; charset=utf-8'
  '.txt' = 'text/plain; charset=utf-8'; '.xml' = 'application/xml; charset=utf-8'; '.svg' = 'image/svg+xml'
  '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.gif' = 'image/gif'; '.webp' = 'image/webp'
  '.ico' = 'image/x-icon'; '.woff' = 'font/woff'; '.woff2' = 'font/woff2'; '.pdf' = 'application/pdf'; '.mp4' = 'video/mp4'
}

$reloadSnippet = "<script>(function(){var v=null;setInterval(function(){fetch('/__livereload',{cache:'no-store'}).then(function(r){return r.text()}).then(function(t){if(v===null)v=t;else if(t!==v)location.reload()}).catch(function(){})},700)})();</script>"

$listener = [Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Serving $root at http://localhost:$Port/ (live reload on). Ctrl+C to stop."

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $res = $ctx.Response
    try {
      $res.Headers['Cache-Control'] = 'no-store'
      $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)

      if ($path -eq '/__livereload') {
        $bytes = [Text.Encoding]::UTF8.GetBytes([string][DevReload]::Version)
        $res.ContentType = 'text/plain'
      } else {
        $file = [IO.Path]::GetFullPath((Join-Path $root $path.TrimStart('/')))
        if (Test-Path -LiteralPath $file -PathType Container) { $file = Join-Path $file 'index.html' }
        if (-not $file.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $file -PathType Leaf)) {
          $res.StatusCode = 404
          $bytes = [Text.Encoding]::UTF8.GetBytes('404 Not Found')
        } else {
          $ext = [IO.Path]::GetExtension($file).ToLowerInvariant()
          $res.ContentType = $mime[$ext] ?? 'application/octet-stream'
          if ($ext -eq '.html') {
            $html = [IO.File]::ReadAllText($file)
            $idx = $html.LastIndexOf('</body>', [StringComparison]::OrdinalIgnoreCase)
            $html = if ($idx -ge 0) { $html.Insert($idx, $reloadSnippet) } else { $html + $reloadSnippet }
            $bytes = [Text.Encoding]::UTF8.GetBytes($html)
          } else {
            $bytes = [IO.File]::ReadAllBytes($file)
          }
        }
      }
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } catch {
      Write-Warning $_
    } finally {
      $res.Close()
    }
  }
} finally {
  $listener.Stop()
}

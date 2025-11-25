import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Download, Smartphone, Wifi, WifiOff, QrCode, Check, X } from "lucide-react";
import { getDeviceInfo, getCapabilityMessage, type DeviceInfo } from "@/lib/nfc-capabilities";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PWAInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    setDeviceInfo(getDeviceInfo());

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    setIsInstalling(true);
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
      }
    } catch (error) {
      console.error("Error installing PWA:", error);
    } finally {
      setIsInstalling(false);
      setDeferredPrompt(null);
    }
  };

  const nfcMessage = deviceInfo ? getCapabilityMessage(deviceInfo.nfcCapability) : null;

  const getNFCIcon = () => {
    if (!deviceInfo) return <WifiOff className="w-4 h-4" />;
    switch (deviceInfo.nfcCapability) {
      case "web-nfc":
        return <Wifi className="w-4 h-4 text-green-500" />;
      case "ndef-url":
        return <Wifi className="w-4 h-4 text-yellow-500" />;
      case "qr-only":
        return <QrCode className="w-4 h-4 text-blue-500" />;
      default:
        return <WifiOff className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getNFCBadgeVariant = () => {
    if (!deviceInfo) return "secondary";
    switch (deviceInfo.nfcCapability) {
      case "web-nfc":
        return "default";
      case "ndef-url":
        return "secondary";
      default:
        return "outline";
    }
  };

  if (isInstalled) {
    return (
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="w-full justify-start gap-2"
            data-testid="button-pwa-status"
          >
            <Check className="w-4 h-4 text-green-500" />
            <span className="text-xs">App Instalada</span>
            {getNFCIcon()}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="w-5 h-5" />
              SICREP App
            </DialogTitle>
            <DialogDescription>
              Aplicación instalada correctamente
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
              <Check className="w-5 h-5 text-green-500" />
              <div>
                <p className="font-medium text-sm">PWA Instalada</p>
                <p className="text-xs text-muted-foreground">Acceso rápido desde tu dispositivo</p>
              </div>
            </div>

            {deviceInfo && nfcMessage && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm">Capacidades NFC</h4>
                <div className="flex items-center gap-3 p-3 rounded-lg border">
                  {getNFCIcon()}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm">{nfcMessage.title}</p>
                      <Badge variant={getNFCBadgeVariant()} className="text-xs">
                        {deviceInfo.nfcCapability.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{nfcMessage.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2 p-2 rounded border">
                    {deviceInfo.canReadNFC ? (
                      <Check className="w-3 h-3 text-green-500" />
                    ) : (
                      <X className="w-3 h-3 text-red-500" />
                    )}
                    <span>Lectura NFC</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded border">
                    {deviceInfo.canWriteNFC ? (
                      <Check className="w-3 h-3 text-green-500" />
                    ) : (
                      <X className="w-3 h-3 text-red-500" />
                    )}
                    <span>Escritura NFC</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded border">
                    {deviceInfo.hasGeolocation ? (
                      <Check className="w-3 h-3 text-green-500" />
                    ) : (
                      <X className="w-3 h-3 text-red-500" />
                    )}
                    <span>Geolocalización</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded border">
                    <Check className="w-3 h-3 text-green-500" />
                    <span>Modo Offline</span>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  Plataforma: {deviceInfo.platform.toUpperCase()} | 
                  Navegador: {deviceInfo.browser.toUpperCase()}
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full justify-start gap-2"
          data-testid="button-pwa-install"
        >
          <Download className="w-4 h-4" />
          <span className="text-xs">Instalar App</span>
          {getNFCIcon()}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            Instalar SICREP
          </DialogTitle>
          <DialogDescription>
            Instala la aplicación para acceso rápido y funciones offline
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Beneficios de la App</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                Acceso rápido desde pantalla de inicio
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                Funciona sin conexión a internet
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                Escaneo NFC/QR para validación
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                Evaluaciones de terreno offline
              </li>
            </ul>
          </div>

          {deviceInfo && nfcMessage && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Tu dispositivo</h4>
              <div className="flex items-center gap-3 p-3 rounded-lg border">
                {getNFCIcon()}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{nfcMessage.title}</p>
                    <Badge variant={getNFCBadgeVariant()} className="text-xs">
                      {deviceInfo.nfcCapability.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{nfcMessage.description}</p>
                </div>
              </div>
            </div>
          )}

          {deferredPrompt ? (
            <Button 
              onClick={handleInstall} 
              disabled={isInstalling}
              className="w-full"
              data-testid="button-install-confirm"
            >
              {isInstalling ? (
                <>Instalando...</>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Instalar Ahora
                </>
              )}
            </Button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Para instalar SICREP:
              </p>
              {deviceInfo?.platform === "ios" ? (
                <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
                  <li>Toca el botón Compartir en Safari</li>
                  <li>Selecciona "Agregar a Inicio"</li>
                  <li>Confirma tocando "Agregar"</li>
                </ol>
              ) : (
                <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
                  <li>Abre el menú del navegador (tres puntos)</li>
                  <li>Selecciona "Instalar aplicación"</li>
                  <li>Confirma la instalación</li>
                </ol>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

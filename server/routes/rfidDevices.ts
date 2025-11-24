import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { insertRFIDDeviceSchema, insertRFIDDeviceLogSchema } from "@shared/schema";

function requireAuth(req: Request, res: Response, next: any) {
  if (!req.session.user) {
    return res.status(401).json({ message: "No autenticado" });
  }
  next();
}

function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: any) => {
    if (!req.session.user) {
      return res.status(401).json({ message: "No autenticado" });
    }
    if (!allowedRoles.includes(req.session.user.role)) {
      return res.status(403).json({ message: "No autorizado para esta acción" });
    }
    next();
  };
}

export function registerRFIDDeviceRoutes(app: Express) {
  // Get all RFID devices
  app.get("/api/rfid-devices", requireAuth, async (req: Request, res: Response) => {
    try {
      const deviceStatus = req.query.status as string | undefined;
      const companyId = req.query.companyId as string | undefined;
      const tecnicoId = req.query.tecnicoId as string | undefined;

      let devices;
      if (deviceStatus) {
        devices = await storage.getRFIDDevicesByStatus(deviceStatus);
      } else if (companyId) {
        devices = await storage.getRFIDDevicesByCompany(companyId);
      } else if (tecnicoId) {
        devices = await storage.getRFIDDevicesByTecnico(tecnicoId);
      } else {
        devices = await storage.getAllRFIDDevices();
      }

      res.json(devices);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get single RFID device
  app.get("/api/rfid-devices/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const device = await storage.getRFIDDevice(req.params.id);
      if (!device) {
        return res.status(404).json({ message: "Dispositivo no encontrado" });
      }
      
      const logs = await storage.getRFIDDeviceLogsByDevice(device.id);
      res.json({ ...device, logs });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create new RFID device
  app.post(
    "/api/rfid-devices",
    requireAuth,
    requireRole("admin", "tecnico_rfid"),
    async (req: Request, res: Response) => {
      try {
        const validatedData = insertRFIDDeviceSchema.parse(req.body);
        const device = await storage.createRFIDDevice(validatedData);

        // Log device creation
        await storage.createRFIDDeviceLog({
          deviceId: device.id,
          tipoEvento: "registro",
          descripcion: `Dispositivo registrado: ${device.numeroSerie}`,
          usuarioId: req.session.user?.id || "",
          ipAddress: req.ip || "",
          estado: device.estado,
        });

        res.json(device);
      } catch (error: any) {
        res.status(400).json({ message: error.message });
      }
    }
  );

  // Update RFID device
  app.patch(
    "/api/rfid-devices/:id",
    requireAuth,
    requireRole("admin", "tecnico_rfid"),
    async (req: Request, res: Response) => {
      try {
        const currentDevice = await storage.getRFIDDevice(req.params.id);
        if (!currentDevice) {
          return res.status(404).json({ message: "Dispositivo no encontrado" });
        }

        const validatedData = insertRFIDDeviceSchema.partial().parse(req.body);
        const updatedDevice = await storage.updateRFIDDevice(req.params.id, validatedData);

        // Log status changes
        if (validatedData.estado && validatedData.estado !== currentDevice.estado) {
          await storage.createRFIDDeviceLog({
            deviceId: req.params.id,
            tipoEvento: "cambio_estado",
            descripcion: `Cambio de estado: ${currentDevice.estado} → ${validatedData.estado}`,
            usuarioId: req.session.user?.id || "",
            ipAddress: req.ip || "",
            estado: validatedData.estado,
          });
        }

        res.json(updatedDevice);
      } catch (error: any) {
        res.status(400).json({ message: error.message });
      }
    }
  );

  // Delete RFID device
  app.delete(
    "/api/rfid-devices/:id",
    requireAuth,
    requireRole("admin", "tecnico_rfid"),
    async (req: Request, res: Response) => {
      try {
        const device = await storage.getRFIDDevice(req.params.id);
        if (!device) {
          return res.status(404).json({ message: "Dispositivo no encontrado" });
        }

        await storage.deleteRFIDDevice(req.params.id);

        // Log deletion
        await storage.createRFIDDeviceLog({
          deviceId: req.params.id,
          tipoEvento: "eliminacion",
          descripcion: `Dispositivo eliminado: ${device.numeroSerie}`,
          usuarioId: req.session.user?.id || "",
          ipAddress: req.ip || "",
        });

        res.json({ message: "Dispositivo eliminado" });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  // Perform device diagnostics
  app.post(
    "/api/rfid-devices/:id/diagnostico",
    requireAuth,
    requireRole("tecnico_rfid", "admin"),
    async (req: Request, res: Response) => {
      try {
        const device = await storage.getRFIDDevice(req.params.id);
        if (!device) {
          return res.status(404).json({ message: "Dispositivo no encontrado" });
        }

        // Simulate diagnostics
        const diagnosticos = {
          conectividad: Math.random() > 0.1 ? "OK" : "ERROR",
          tasaLectura: (Math.random() * 5 + 95).toFixed(1),
          latencia: Math.floor(Math.random() * 300 + 50),
          uptime: (Math.random() * 3 + 96).toFixed(1),
          temperatura: (Math.random() * 10 + 25).toFixed(1),
        };

        await storage.updateRFIDDevice(req.params.id, {
          estado: (diagnosticos.conectividad === "OK" ? "online" : "diagnostico") as any,
          tasaLectura: parseFloat(diagnosticos.tasaLectura),
          latenciaPromedio: Math.floor(Math.random() * 300 + 50),
          uptime: parseFloat(diagnosticos.uptime),
        });

        await storage.createRFIDDeviceLog({
          deviceId: req.params.id,
          tipoEvento: "diagnostico",
          descripcion: `Diagnóstico ejecutado: ${diagnosticos.conectividad}`,
          usuarioId: req.session.user?.id || "",
          ipAddress: req.ip || "",
          latencia: diagnosticos.latencia.toString(),
          tasaLectura: diagnosticos.tasaLectura,
          uptime: diagnosticos.uptime,
        });

        res.json({
          deviceId: req.params.id,
          diagnosticos,
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  // Get device logs
  app.get("/api/rfid-devices/:id/logs", requireAuth, async (req: Request, res: Response) => {
    try {
      const logs = await storage.getRFIDDeviceLogsByDevice(req.params.id);
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get RFID devices dashboard stats
  app.get("/api/rfid-devices-stats", requireAuth, async (req: Request, res: Response) => {
    try {
      const allDevices = await storage.getAllRFIDDevices();
      const onlineDevices = allDevices.filter((d) => d.estado === "online");
      const offlineDevices = allDevices.filter((d) => d.estado === "offline");
      const maintenanceDevices = allDevices.filter((d) => d.estado === "en_mantenimiento");

      const avgUptime =
        allDevices.length > 0
          ? (
              allDevices.reduce((sum, d) => sum + parseFloat(d.uptime?.toString() || "0"), 0) /
              allDevices.length
            ).toFixed(2)
          : 0;

      const avgReadRate =
        allDevices.length > 0
          ? (
              allDevices.reduce((sum, d) => sum + parseFloat(d.tasaLectura?.toString() || "0"), 0) /
              allDevices.length
            ).toFixed(2)
          : 0;

      res.json({
        dispositvosTotales: allDevices.length,
        online: onlineDevices.length,
        offline: offlineDevices.length,
        enMantenimiento: maintenanceDevices.length,
        porcentajeOnline: ((onlineDevices.length / allDevices.length) * 100).toFixed(1),
        uptimePromedio: avgUptime,
        tasaLecturaPromedio: avgReadRate,
        deviceTypes: {
          lector_fijo: allDevices.filter((d) => d.tipo === "lector_fijo").length,
          portal_rfid: allDevices.filter((d) => d.tipo === "portal_rfid").length,
          tunel_rfid: allDevices.filter((d) => d.tipo === "tunel_rfid").length,
          scanner_movil: allDevices.filter((d) => d.tipo === "scanner_movil").length,
          middleware: allDevices.filter((d) => d.tipo === "middleware").length,
        },
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
}

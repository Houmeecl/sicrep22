/**
 * User Generation Service
 * Servicio para generación automática de usuarios al iniciar acreditación
 */

import { db } from "../db";
import { users, providers, certifications } from "../../shared/schema";
import { eq } from "drizzle-orm";
import { hash } from "@node-rs/argon2";

/**
 * Generar nombre de usuario único basado en RUT
 */
function generateUsername(rut: string, companyName: string): string {
  // Limpiar RUT (quitar puntos y guión)
  const cleanRut = rut.replace(/[.-]/g, '');

  // Tomar primeras letras del nombre de empresa (sin espacios)
  const companyPrefix = companyName
    .replace(/\s+/g, '')
    .substring(0, 4)
    .toLowerCase();

  // Formato: empresa + últimos 4 dígitos del RUT
  const rutSuffix = cleanRut.substring(cleanRut.length - 5, cleanRut.length - 1);

  return `${companyPrefix}${rutSuffix}`;
}

/**
 * Generar contraseña temporal segura
 */
function generateTemporaryPassword(): string {
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lowercase = 'abcdefghjkmnpqrstuvwxyz';
  const numbers = '23456789';
  const special = '@#$%';

  let password = '';

  // 2 mayúsculas
  for (let i = 0; i < 2; i++) {
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
  }

  // 2 minúsculas
  for (let i = 0; i < 2; i++) {
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
  }

  // 3 números
  for (let i = 0; i < 3; i++) {
    password += numbers[Math.floor(Math.random() * numbers.length)];
  }

  // 1 carácter especial
  password += special[Math.floor(Math.random() * special.length)];

  // Mezclar caracteres
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

/**
 * Generar email temporal si no se proporciona
 */
function generateTemporaryEmail(rut: string): string {
  const cleanRut = rut.replace(/[.-]/g, '');
  return `temp_${cleanRut}@sicrep.temp`;
}

/**
 * Crear usuario automáticamente al iniciar acreditación
 */
export async function createUserForCertification(
  providerId: string,
  email?: string,
  fullName?: string
): Promise<{
  success: boolean;
  userId?: string;
  username?: string;
  temporaryPassword?: string;
  isTemporary: boolean;
  error?: string;
}> {
  try {
    // Obtener información del proveedor
    const provider = await db
      .select()
      .from(providers)
      .where(eq(providers.id, providerId))
      .limit(1);

    if (provider.length === 0) {
      return {
        success: false,
        error: "Proveedor no encontrado",
        isTemporary: false,
      };
    }

    const providerData = provider[0];

    // Verificar si ya existe un usuario para este proveedor
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.providerId, providerId))
      .limit(1);

    if (existingUser.length > 0) {
      return {
        success: true,
        userId: existingUser[0].id,
        username: existingUser[0].username,
        isTemporary: false,
      };
    }

    // Generar credenciales
    const username = generateUsername(providerData.rut, providerData.name);
    const temporaryPassword = generateTemporaryPassword();
    const hashedPassword = await hash(temporaryPassword, {
      memoryCost: 19456,
      timeCost: 2,
      outputLen: 32,
      parallelism: 1,
    });

    const userEmail = email || providerData.email || generateTemporaryEmail(providerData.rut);
    const userFullName = fullName || providerData.contactName || providerData.name;

    // Crear usuario
    const newUser = await db
      .insert(users)
      .values({
        username,
        password: hashedPassword,
        email: userEmail,
        fullName: userFullName,
        role: "proveedor",
        providerId: providerId,
        active: true,
        requiresPasswordChange: true, // Forzar cambio de contraseña en primer login
      })
      .returning();

    return {
      success: true,
      userId: newUser[0].id,
      username: newUser[0].username,
      temporaryPassword,
      isTemporary: true,
    };
  } catch (error: any) {
    console.error("Error creating user for certification:", error);
    return {
      success: false,
      error: error.message || "Error al crear usuario",
      isTemporary: false,
    };
  }
}

/**
 * Verificar si un proveedor tiene usuario
 */
export async function providerHasUser(providerId: string): Promise<boolean> {
  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.providerId, providerId))
    .limit(1);

  return existingUser.length > 0;
}

/**
 * Obtener usuario de un proveedor
 */
export async function getUserByProviderId(providerId: string) {
  const user = await db
    .select()
    .from(users)
    .where(eq(users.providerId, providerId))
    .limit(1);

  return user.length > 0 ? user[0] : null;
}

/**
 * Enviar credenciales por email (mock - integrar con servicio de email)
 */
export async function sendCredentialsEmail(
  email: string,
  username: string,
  temporaryPassword: string,
  providerName: string
): Promise<boolean> {
  // TODO: Integrar con servicio de email real (SendGrid, AWS SES, etc.)

  console.log(`
  ========================================
  CREDENCIALES GENERADAS - SICREP
  ========================================

  Proveedor: ${providerName}
  Email: ${email}
  Usuario: ${username}
  Contraseña temporal: ${temporaryPassword}

  IMPORTANTE:
  - Esta es una contraseña temporal
  - Deberá cambiarla en su primer inicio de sesión
  - No comparta estas credenciales

  Acceda a: https://sicrep.com/login

  ========================================
  `);

  // Simular envío exitoso
  return true;
}

/**
 * Workflow completo: Crear usuario y enviar credenciales
 */
export async function createAndNotifyUser(
  providerId: string,
  email?: string,
  fullName?: string
): Promise<{
  success: boolean;
  username?: string;
  userId?: string;
  credentialsSent: boolean;
  message?: string;
  error?: string;
}> {
  // Crear usuario
  const result = await createUserForCertification(providerId, email, fullName);

  if (!result.success) {
    return {
      success: false,
      credentialsSent: false,
      error: result.error,
    };
  }

  // Si es un usuario nuevo con contraseña temporal, enviar credenciales
  if (result.isTemporary && result.temporaryPassword) {
    const provider = await db
      .select()
      .from(providers)
      .where(eq(providers.id, providerId))
      .limit(1);

    const providerName = provider[0]?.name || "Proveedor";
    const emailToSend = email || provider[0]?.email || "";

    const emailSent = await sendCredentialsEmail(
      emailToSend,
      result.username!,
      result.temporaryPassword,
      providerName
    );

    return {
      success: true,
      username: result.username,
      userId: result.userId,
      credentialsSent: emailSent,
      message: emailSent
        ? `Usuario creado exitosamente. Credenciales enviadas a ${emailToSend}`
        : "Usuario creado pero no se pudieron enviar las credenciales por email",
    };
  }

  // Usuario ya existía
  return {
    success: true,
    username: result.username,
    userId: result.userId,
    credentialsSent: false,
    message: "Usuario ya existente - no se generaron nuevas credenciales",
  };
}

/**
 * Actualizar último acceso del usuario
 */
export async function updateLastLogin(userId: string) {
  await db
    .update(users)
    .set({
      lastLoginAt: new Date(),
    })
    .where(eq(users.id, userId));
}

/**
 * Forzar cambio de contraseña
 */
export async function setPasswordChangeRequired(userId: string, required: boolean) {
  await db
    .update(users)
    .set({
      requiresPasswordChange: required,
    })
    .where(eq(users.id, userId));
}

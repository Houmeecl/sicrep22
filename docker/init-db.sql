-- SICREP - Script de inicialización de base de datos
-- Este script se ejecuta automáticamente cuando el contenedor PostgreSQL se inicia por primera vez

-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Crear el tipo enum para roles de usuario
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM (
        'admin',
        'gerente_general',
        'manager_operaciones',
        'cps',
        'evaluador',
        'auditor',
        'comite',
        'proveedor',
        'sustentabilidad_empresas',
        'viewer',
        'analista',
        'coordinador',
        'tecnico',
        'inspector',
        'supervisor'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Crear el tipo enum para estados de certificación
DO $$ BEGIN
    CREATE TYPE certification_status AS ENUM (
        'borrador',
        'en_revision',
        'aprobado',
        'rechazado',
        'expirado'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Mensaje de confirmación
DO $$ BEGIN
    RAISE NOTICE 'Base de datos SICREP inicializada correctamente';
END $$;
